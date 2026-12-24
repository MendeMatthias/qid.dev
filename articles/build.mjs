#!/usr/bin/env node
// Makes /articles/ from the article.md files. How to write one: articles/README.md
//
//   node articles/build.mjs new <slug>    start a new article from a template
//   node articles/build.mjs card <slug>   make its share card, card.jpg (needs Chrome, Edge or Brave)
//   node articles/build.mjs               write every page, the list, the feed, and the
//                                         article entries in sitemap.xml and llms.txt
//   node articles/build.mjs --check       change nothing, fail if any of those is out of date
//
// No dependencies. Needs Node 18 or newer.

import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const SITE = "https://qid.dev";

// Articles that live at their own older address. The list reads their title, text and date
// from the page itself, so there is no second copy to keep up to date.
const ELSEWHERE = ["/24-words/"];

const read = (path) => readFileSync(join(ROOT, path), "utf8").replace(/\r\n?/g, "\n");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const slugOf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const longDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// ---------- the text of an article ----------

// A small part of Markdown, on purpose: headings, paragraphs, lists, tables, one picture per
// line, samples between ``` lines, "> " for the one thing to remember, **bold**, `code` and
// [links](address). Anything else stops the build with a message, so a typing mistake cannot
// reach the site as broken text.
function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      if (!/^(https:\/\/|\/|#)/.test(href)) throw new Error(`a link must start with https://, / or #: ${href}`);
      const away = href.startsWith("https://") || href.endsWith(".pdf");
      return `<a href="${href}"${away ? ' target="_blank" rel="noopener"' : ""}>${label}</a>`;
    })
    // Names with a hyphen and numbers such as 500 000 stay on one line. Tags are skipped, so an
    // address is never touched.
    .replace(/<[^>]+>|\b(?:P-\d{3}|Q-Day|ML-KEM(?:-\d{3,4})?|ML-DSA(?:-\d\d)?|SLH-DSA|\d{1,3}(?: \d{3})+)\b/g, (m) => (m.startsWith("<") ? m : `<span class="nb">${m}</span>`));
}

function jpegSize(buf, name) {
  for (let i = 2; i < buf.length; ) {
    const marker = buf[i + 1], length = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    i += 2 + length;
  }
  throw new Error(`${name} is not a JPEG`);
}

function picture(slug, alt, file, caption) {
  const path = join(HERE, slug, file);
  if (!alt) throw new Error(`the picture ${file} needs a description for people who cannot see it`);
  let html;
  if (file.endsWith(".svg")) {
    // A drawing goes into the page itself, so it follows light and dark (classes d-* in article.css).
    html = readFileSync(path, "utf8").trim().replace("<svg ", `<svg role="img" aria-label="${esc(alt)}" `);
    if (/\sstyle=|<style|<script/.test(html)) throw new Error(`${file}: use the d-* classes, not styles or scripts`);
  } else if (file.endsWith(".jpg")) {
    const { width, height } = jpegSize(readFileSync(path), file);
    html = `<img src="/articles/${slug}/${file}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${esc(alt)}" />`;
  } else throw new Error(`pictures are .svg or .jpg: ${file}`);
  // m-* classes move, see "Motion" in article.css. article.js starts them when they are in view.
  const moves = /class="[^"]*\bm-/.test(html) ? ' class="moves"' : "";
  return `<figure${moves}>${html}${caption ? `<figcaption>${inline(caption)}</figcaption>` : ""}</figure>`;
}

function block(slug, lines) {
  const first = lines[0];
  const all = (re) => lines.every((l) => re.test(l));
  if (first.startsWith("### ")) return `<h3>${inline(first.slice(4))}</h3>`;
  if (first.startsWith("![")) {
    const m = first.match(/^!\[([^\]]*)\]\(([^)\s]+)(?: "([^"]*)")?\)$/);
    if (!m || lines.length > 1) throw new Error(`a picture is written ![description](file.svg "caption"): ${first}`);
    return picture(slug, m[1], m[2], m[3]);
  }
  if (first.startsWith("```")) {
    const label = first.slice(3).trim();
    if (!label || lines.length < 3 || lines.at(-1) !== "```") throw new Error(`a sample is \`\`\` and its title, the lines without an empty one, and \`\`\`: ${first}`);
    // tabindex: long lines scroll inside the box, so it must be reachable with the keyboard.
    return `<figure class="sample"><figcaption>${inline(label)}</figcaption><pre tabindex="0"><code>${esc(lines.slice(1, -1).join("\n"))}</code></pre></figure>`;
  }
  if (all(/^> /)) return `<p class="remember">${inline(lines.map((l) => l.slice(2)).join(" "))}</p>`;
  if (all(/^- /)) return `<ul>\n${lines.map((l) => `  <li>${inline(l.slice(2))}</li>`).join("\n")}\n</ul>`;
  if (all(/^\d+\. /)) return `<ol>\n${lines.map((l) => `  <li>${inline(l.replace(/^\d+\. /, ""))}</li>`).join("\n")}\n</ol>`;
  if (all(/^\|.*\|$/)) {
    const rows = lines.map((l) => l.slice(1, -1).split("|").map((c) => c.trim()));
    if (rows.length < 3 || !rows[1].every((c) => /^-+$/.test(c))) throw new Error(`the second line of a table is |---|---|: ${first}`);
    if (rows.some((r) => r.length !== rows[0].length)) throw new Error(`every row of a table needs ${rows[0].length} cells: ${first}`);
    const head = rows[0].map((c) => `<th scope="col">${inline(c)}</th>`).join("");
    const body = rows.slice(2).map((r) => `<tr><th scope="row">${inline(r[0])}</th>${r.slice(1).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`);
    // tabindex: a box that scrolls sideways must be reachable with the keyboard.
    return `<div class="table${rows[0].length > 3 ? " many" : ""}" role="region" aria-label="Table: ${esc(rows[0].filter(Boolean).join(", "))}" tabindex="0"><table>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${body.join("\n")}\n</tbody>\n</table></div>`;
  }
  if (/^(#|>|\||!|- |\* |\d+\. |```|<)/.test(first)) throw new Error(`not understood: ${first}`);
  return `<p>${inline(lines.join(" "))}</p>`;
}

function parse(slug) {
  const source = readFileSync(join(HERE, slug, "article.md"), "utf8").replace(/\r\n?/g, "\n");
  const m = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error("the file starts with the settings between two --- lines");
  const a = { slug, url: `/articles/${slug}/` };
  for (const line of m[1].split("\n").filter((l) => l.trim())) {
    const at = line.indexOf(": ");
    if (at < 0) throw new Error(`a setting is written name: value, not: ${line}`);
    a[line.slice(0, at)] = line.slice(at + 2).trim();
  }

  const sections = m[2].split(/^## /m);
  if (sections.shift().trim()) throw new Error("the text starts with a ## heading. The short answer goes into summary:");
  a.sections = sections.map((s) => {
    const [heading, ...rest] = s.split("\n");
    const blocks = rest.join("\n").split(/\n\s*\n/).map((b) => b.split("\n").map((l) => l.trimEnd()).filter(Boolean)).filter((b) => b.length);
    return { heading: heading.trim(), id: slugOf(heading), blocks };
  });
  const take = (name) => {
    const at = a.sections.findIndex((s) => s.heading === name);
    if (at < 0) throw new Error(`the section "## ${name}" is missing`);
    const [s] = a.sections.splice(at, 1);
    if (s.blocks.length !== 1 || !s.blocks[0].every((l) => l.startsWith("- "))) throw new Error(`"## ${name}" is one list`);
    return s.blocks[0].map((l) => l.slice(2));
  };
  a.related = take("Read next");
  a.sources = take("Sources");

  const words = [a.summary, a.qid, ...a.sections.flatMap((s) => [s.heading, ...s.blocks.flat()])].join(" ").split(/\s+/).length;
  a.words = words;
  a.minutes = Math.max(1, Math.round(words / 200));
  check(a, source);
  return a;
}

// ---------- the rules every article keeps ----------

function check(a, source) {
  const wrong = [];
  for (const name of ["title", "seo_title", "description", "summary", "qid", "date", "updated", "checked", "card_title", "card_text"])
    if (!a[name]) wrong.push(`the setting ${name}: is missing`);
  if (wrong.length === 0) {
    if (a.seo_title.length > 60) wrong.push(`seo_title is ${a.seo_title.length} characters, search results cut it after 60`);
    if (a.description.length > 160) wrong.push(`description is ${a.description.length} characters, search results cut it after 160`);
    if (a.description.length < 70) wrong.push("description is under 70 characters");
    for (const d of ["date", "updated", "checked"]) if (!/^\d{4}-\d\d-\d\d$/.test(a[d])) wrong.push(`${d} is written 2026-12-24`);
    if (a.updated < a.date) wrong.push("updated is before date");
  }
  if (/[\u2013\u2014]/.test(source)) wrong.push("long dash found: use a comma, a full stop or a new sentence");
  if (/\bTODO\b/.test(source)) wrong.push("a TODO is left");
  if (a.sources.some((s) => !/\]\((https:\/\/|\/)/.test(s))) wrong.push("every source needs a link");
  const ids = a.sections.map((s) => s.id);
  if (new Set(ids).size !== ids.length) wrong.push("two sections have the same heading");
  for (const [, id] of source.matchAll(/\]\(#([^)\s]+)\)/g)) if (!ids.includes(id)) wrong.push(`there is no part #${id} on the page`);
  // The honest limits are part of every article: what qID does not do, and the missing audit.
  if (!/independent human audit/i.test(source)) wrong.push('the sentence about the independent human audit is missing');
  const card = join(HERE, a.slug, "card.jpg");
  if (!existsSync(card)) wrong.push(`no share card yet: node articles/build.mjs card ${a.slug}`);
  else {
    const { width, height } = jpegSize(readFileSync(card), "card.jpg");
    if (width !== 1200 || height !== 630) wrong.push(`card.jpg is ${width}x${height}, it must be 1200x630`);
  }
  if (wrong.length) throw new Error("\n  - " + wrong.join("\n  - "));
}

// ---------- pages ----------

const json = (data) => JSON.stringify(data, null, 2).replace(/</g, "\\u003c");

function page({ url, title, ogTitle, description, image, imageAlt, type, data, main, extraHead = "", current }) {
  const nav = [["/", "Overview"], ["/articles/", "Articles"], ["/explainer/", "Film"], ["/faq/", "Questions"], ["/for/", "Who can use it"], ["/#security", "Security"]];
  return `<!doctype html>
<!-- Made by articles/build.mjs from the article.md files. Do not edit by hand. -->
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${SITE}${url}" />
<link rel="alternate" type="application/rss+xml" title="qID articles" href="/articles/feed.xml" />
<meta property="og:title" content="${esc(ogTitle)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:type" content="${type}" />
<meta property="og:url" content="${SITE}${url}" />
<meta property="og:site_name" content="qID" />
<meta property="og:image" content="${SITE}${image}" />
<meta property="og:image:type" content="image/jpeg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(imageAlt)}" />
${extraHead}<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(ogTitle)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${SITE}${image}" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#050607" />
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f3f7f4" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="icon" href="/favicon.ico" sizes="32x32" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="manifest" href="/site.webmanifest" />
<script type="application/ld+json">
${json(data)}
</script>
<link rel="preload" href="/assets/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/assets/fonts/instrument-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/articles/article.css" />
<link rel="stylesheet" href="/assets/qid.css" />
<script src="/assets/theme.js"></script>
</head>
<body>

<header>
  <div class="nav">
    <a class="logo" href="/">${read("articles/logo.svg").trim()}</a>
    <nav class="nav-links" aria-label="Main">
${nav.map(([href, label]) => `      <a href="${href}"${href === current ? ' aria-current="page"' : ""}>${label}</a>`).join("\n")}
      <button id="themeToggle" aria-label="Toggle color theme" title="Toggle theme">◐</button>
    </nav>
  </div>
</header>

<main>
<div class="wrap">

${main}

</div>
</main>

<footer>
  <div class="foot">
    <div>© 2026 qID · Apache-2.0 license</div>
    <nav class="foot-links" aria-label="Footer">
      <a href="/">qid.dev</a>
      <a href="/articles/">Articles</a>
      <a href="/articles/feed.xml">RSS</a>
      <a href="/explainer/">Film</a>
      <a href="/faq/">Questions</a>
      <a href="/for/">Who can use it</a>
      <a href="/#work-with-us">Work with us</a>
      <a href="/contact/">Contact</a>
      <a href="/connect/integrate/" target="_blank" rel="noopener">Integrate</a>
      <a href="/history/">Timeline</a>
      <a href="/qid-paper.pdf" target="_blank" rel="noopener">Paper</a>
    </nav>
  </div>
</footer>

<script src="/articles/article.js"></script>
</body>
</html>
`;
}

const crumbData = (...steps) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })),
});
const crumbs = (last) =>
  `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">qID</a></li>${last ? `<li><a href="/articles/">Articles</a></li><li aria-current="page">${esc(last)}</li>` : '<li aria-current="page">Articles</li>'}</ol></nav>`;

const cardAlt = (a) => `A light card with the glass-slab qID logo and a glass q-shaped key; text: ${a.card_title} ${a.card_text} qid.dev/articles`;

function articlePage(a) {
  const org = { "@type": "Organization", "@id": `${SITE}/#org`, name: "bonuz technology DMCC", url: `${SITE}/`, logo: { "@type": "ImageObject", url: `${SITE}/icon-512.png`, width: 512, height: 512 } };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": SITE + a.url,
        headline: a.title,
        description: a.description,
        url: SITE + a.url,
        mainEntityOfPage: SITE + a.url,
        image: `${SITE}${a.url}card.jpg`,
        inLanguage: "en",
        datePublished: a.date,
        dateModified: a.updated,
        wordCount: a.words,
        author: { "@type": "Organization", name: "qID", url: `${SITE}/` },
        publisher: org,
        isPartOf: { "@id": `${SITE}/#website` },
        citation: a.sources.flatMap((s) => [...s.matchAll(/\]\((https:\/\/[^)\s]+)\)/g)].map((m) => m[1])),
      },
      crumbData(["qID", "/"], ["Articles", "/articles/"], [a.title, a.url]),
    ],
  };
  const changed = a.updated !== a.date ? ` · updated <time datetime="${a.updated}">${longDate(a.updated)}</time>` : "";
  const main = `<article>
${crumbs(a.title.split("?")[0].split(":")[0] + (a.title.includes("?") ? "?" : ""))}
<p class="kicker"><time datetime="${a.date}">${longDate(a.date)}</time> · ${a.minutes} minute read${changed}</p>
<h1>${inline(a.title)}</h1>
<p class="summary">${inline(a.summary)}</p>
<p class="answer"><b>What qID does about it.</b> ${inline(a.qid)}</p>

<details class="toc"><summary>In this article</summary>
<ul>
${a.sections.map((s) => `  <li><a href="#${s.id}">${inline(s.heading)}</a></li>`).join("\n")}
</ul>
</details>

<div class="prose">

${a.sections.map((s) => `<section id="${s.id}" aria-labelledby="${s.id}-h">
<h2 id="${s.id}-h">${inline(s.heading)}</h2>
${s.blocks.map((b) => block(a.slug, b)).join("\n")}
</section>`).join("\n\n")}

</div>

<div class="related">
<h2>Read next</h2>
<ul>
${a.related.map((r) => `  <li>${inline(r)}</li>`).join("\n")}
</ul>
</div>

<div class="sources">
<h2>Sources</h2>
<p>Opened and read on ${longDate(a.checked)}.</p>
<ul>
${a.sources.map((s) => `  <li>${inline(s)}</li>`).join("\n")}
</ul>
</div>
</article>

<div class="cta">
  <a class="btn btn-primary" href="https://bonuz.id/app" target="_blank" rel="noopener">Try qID on bonuz ID</a>
  <a class="btn btn-ghost" href="/explainer/">Watch the film, 2 min</a>
  <a class="btn btn-ghost" href="/articles/">All articles</a>
  <a class="btn btn-ghost" href="/faq/">Questions and answers</a>
</div>`;
  return page({
    url: a.url, title: a.seo_title, ogTitle: a.title, description: a.description, type: "article",
    image: `${a.url}card.jpg`, imageAlt: cardAlt(a), data, main,
    extraHead: `<meta property="article:published_time" content="${a.date}" />\n<meta property="article:modified_time" content="${a.updated}" />\n`,
  });
}

// An article at an older address, read from its own page.
function elsewhere(url) {
  const html = read(`${url.slice(1)}index.html`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((m) => { const d = JSON.parse(m[1]); return d["@graph"] || [d]; })
    .find((d) => d["@type"] === "Article");
  if (!ld) throw new Error(`${url} has no Article data to read`);
  const text = html.match(/<meta property="og:description" content="([^"]*)"/);
  const minutes = html.match(/(\d+) minute read/);
  return { url, title: ld.headline, description: unesc(text[1]), date: ld.datePublished, updated: ld.dateModified, minutes: minutes && Number(minutes[1]) };
}

const INDEX = {
  title: "Articles on Q-Day, passkeys and post-quantum login | qID",
  description: "Plain articles about Q-Day, passkeys and post-quantum sign-in. One question each, a short answer first, and every fact linked to its source.",
};

function indexPage(list) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE}/articles/`,
        url: `${SITE}/articles/`,
        name: "qID articles",
        description: INDEX.description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: { "@type": "ItemList", itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + a.url, name: a.title })) },
      },
      crumbData(["qID", "/"], ["Articles", "/articles/"]),
    ],
  };
  const main = `${crumbs()}
<h1>Articles</h1>
<p class="lede">What Q-Day means for the things you sign in to. Each article answers one question, gives the short answer first and links every fact to its source. Each one also says what qID does not do.</p>

<ul class="list">
${list.map((a) => `<li><article class="card">
  <p class="kicker"><time datetime="${a.date}">${longDate(a.date)}</time>${a.minutes ? ` · ${a.minutes} minute read` : ""}</p>
  <h2><a href="${a.url}">${inline(a.title)}</a></h2>
  <p>${inline(a.description)}</p>
</article></li>`).join("\n")}
</ul>

<p class="feed">New articles also come as an <a href="/articles/feed.xml">RSS feed</a>. For short definitions of single terms, see <a href="https://postquantum.wiki" target="_blank" rel="noopener">postquantum.wiki</a>.</p>`;
  return page({
    url: "/articles/", title: INDEX.title, ogTitle: "qID articles: Q-Day, passkeys and post-quantum login", description: INDEX.description,
    type: "website", image: "/articles/card.jpg", imageAlt: cardAlt(INDEX_CARD), data, main, current: "/articles/",
  });
}

function feed(list) {
  const when = (iso) => new Date(iso + "T08:00:00Z").toUTCString();
  const newest = list.map((a) => a.updated).sort().at(-1);
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>qID articles</title>
  <link>${SITE}/articles/</link>
  <description>${esc(INDEX.description)}</description>
  <language>en</language>
  <lastBuildDate>${when(newest)}</lastBuildDate>
  <atom:link href="${SITE}/articles/feed.xml" rel="self" type="application/rss+xml" />
${list.map((a) => `  <item>
    <title>${esc(a.title)}</title>
    <link>${SITE}${a.url}</link>
    <guid isPermaLink="true">${SITE}${a.url}</guid>
    <pubDate>${when(a.date)}</pubDate>
    <description>${esc(a.description)}</description>
  </item>`).join("\n")}
</channel>
</rss>
`;
}

// sitemap.xml and llms.txt belong to the whole site. Only the part between the marks is ours.
function sitemap(own, list) {
  const START = "  <!-- articles: made by articles/build.mjs -->\n", END = "  <!-- end of articles -->\n";
  const entry = (url, day, p) => `  <url>\n    <loc>${SITE}${url}</loc>\n    <lastmod>${day}</lastmod>\n    <changefreq>${p === "0.9" ? "weekly" : "monthly"}</changefreq>\n    <priority>${p}</priority>\n  </url>\n`;
  const newest = list.map((a) => a.updated).sort().at(-1);
  const part = START + entry("/articles/", newest, "0.9") + own.map((a) => entry(a.url, a.updated, "0.8")).join("") + END;
  const text = read("sitemap.xml");
  if (text.includes(START)) return text.slice(0, text.indexOf(START)) + part + text.slice(text.indexOf(END) + END.length);
  return text.replace("</urlset>", part + "</urlset>");
}

function llms(own) {
  const HEAD = "## Articles\n";
  const part = `${HEAD}
Plain articles on Q-Day, passkeys and post-quantum sign-in, each with its sources and with what qID
does not do. List: ${SITE}/articles/ (RSS: ${SITE}/articles/feed.xml)

${own.map((a) => `- ${a.title} (${a.date}): ${SITE}${a.url}\n  ${a.summary.replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")}`).join("\n")}

`;
  const text = read("llms.txt");
  const at = text.indexOf("\n" + HEAD);
  if (at >= 0) {
    const next = text.indexOf("\n## ", at + HEAD.length);
    return text.slice(0, at + 1) + part + text.slice(next + 1);
  }
  const before = "## Live properties\n";
  if (!text.includes(before)) throw new Error("llms.txt has no Live properties section to put the articles before");
  return text.replace(before, part + before);
}

// ---------- share cards ----------

const INDEX_CARD = { card_title: "Q-Day, passkeys and login, in plain words.", card_text: "One question per article. Every fact with its source." };

// The same card as og/src/site-cards.html, with the words of one article.
function card(words, out) {
  const browser = [
    process.env.BROWSER_APP,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].find((p) => p && existsSync(p));
  if (!browser) throw new Error("no Chrome, Edge or Brave found. Set BROWSER_APP to the program file.");
  const cards = read("og/src/site-cards.html");
  const css = cards.match(/<style>([\s\S]*?)<\/style>/)[1].replaceAll("url(/assets/", `url(${pathToFileURL(join(ROOT, "assets"))}/`).replace(/\.card \{ display: none; \}[\s\S]*$/, "");
  const logo = cards.match(/<svg class="lg"[\s\S]*?<\/svg>/)[0];
  const html = `<!doctype html><meta charset="utf-8" /><style>${css}</style>
<section class="card"><img class="key" src="${pathToFileURL(join(ROOT, "og/src/q-key-glass.png"))}" alt="" />
<div class="txt"><div class="chip">qid.dev/articles</div>${logo}
<h1${words.card_title.length > 34 ? ' class="long"' : ""}>${esc(words.card_title)}</h1><p class="sub">${esc(words.card_text)}</p></div></section>`;
  const dir = mkdtempSync(join(tmpdir(), "qid-card-"));
  try {
    writeFileSync(join(dir, "card.html"), html);
    execFileSync(browser, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--allow-file-access-from-files", `--user-data-dir=${join(dir, "profile")}`,
      "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=4000", `--screenshot=${join(dir, "card.png")}`, pathToFileURL(join(dir, "card.html")).href], { stdio: "ignore", timeout: 60000 });
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "85", join(dir, "card.png"), "--out", out], { stdio: "ignore" });
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  const { width, height } = jpegSize(readFileSync(out), out);
  if (width !== 1200 || height !== 630) throw new Error(`the card came out ${width}x${height}, not 1200x630`);
  console.log(`${out.slice(ROOT.length + 1)} written. Look at it before you commit.`);
}

// ---------- commands ----------

const settings = (slug) => {
  const head = readFileSync(join(HERE, slug, "article.md"), "utf8").split("\n---")[0];
  return Object.fromEntries([...head.matchAll(/^(\w+): (.*)$/gm)].map((m) => [m[1], m[2].trim()]));
};
const slugs = () => readdirSync(HERE, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(HERE, d.name, "article.md"))).map((d) => d.name).sort();

function build(checkOnly) {
  const own = [], failed = [];
  for (const slug of slugs()) {
    // draft: yes keeps an article out of everything until the line is removed.
    if (settings(slug).draft === "yes") { console.log(`${slug}: draft, left out`); continue; }
    try { own.push(parse(slug)); } catch (e) { failed.push(`articles/${slug}/article.md: ${e.message}`); }
  }
  if (failed.length) { console.error(failed.join("\n")); process.exit(1); }

  const newestFirst = (x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : x.url < y.url ? -1 : 1);
  own.sort(newestFirst);
  const list = [...own, ...ELSEWHERE.map(elsewhere)].sort(newestFirst);
  const files = new Map([
    ...own.map((a) => [`articles/${a.slug}/index.html`, articlePage(a)]),
    ["articles/index.html", indexPage(list)],
    ["articles/feed.xml", feed(list)],
    ["sitemap.xml", sitemap(own, list)],
    ["llms.txt", llms(own)],
  ]);

  const old = [...files].filter(([path, text]) => !existsSync(join(ROOT, path)) || read(path) !== text).map(([path]) => path);
  const leftover = slugs().filter((s) => !own.some((a) => a.slug === s) && existsSync(join(HERE, s, "index.html"))).map((s) => `articles/${s}/index.html`);
  if (checkOnly) {
    if (old.length || leftover.length) {
      console.error(`Out of date: ${[...old, ...leftover].join(", ")}\nRun:  node articles/build.mjs`);
      process.exit(1);
    }
    console.log(`${own.length} articles, all up to date.`);
    return;
  }
  for (const path of old) writeFileSync(join(ROOT, path), files.get(path));
  for (const path of leftover) rmSync(join(ROOT, path));
  console.log(old.length || leftover.length ? `Written: ${[...old, ...leftover].join(", ")}` : "Nothing changed.");
  const today = new Date().toISOString().slice(0, 10);
  for (const a of own) if (a.date > today) console.log(`Note: ${a.slug} is dated ${a.date}. Do not merge it before that day, or change the date.`);
}

function start(slug) {
  if (!slug || slug !== slugOf(slug)) throw new Error("give a slug such as what-is-q-day");
  if (existsSync(join(HERE, slug))) throw new Error(`articles/${slug} exists already`);
  const today = new Date().toISOString().slice(0, 10);
  mkdirSync(join(HERE, slug));
  writeFileSync(join(HERE, slug, "article.md"), `---
title: TODO the question, as people search for it
seo_title: TODO at most 60 characters | qID
description: TODO 70 to 160 characters, for search results and share cards.
summary: TODO the answer in two or three sentences. It stands alone at the top of the page.
qid: TODO what qID does about it, as strong as it is true. [How it works, and what it does not cover](#how-qid-helps)
date: ${today}
updated: ${today}
checked: ${today}
card_title: TODO a few words for the share card.
card_text: TODO one line under it.
---
## TODO first heading

TODO text.

## How qID helps

TODO what qID does here, and what it does not do. The independent human audit has not happened yet.

## Read next

- [TODO a related page](/faq/)

## Sources

- TODO publisher, title, date: [TODO](https://example.org)
`);
  console.log(`articles/${slug}/article.md is ready to fill in. Then: node articles/build.mjs card ${slug}`);
}

const [command, slug] = process.argv.slice(2);
try {
  if (command === "new") start(slug);
  else if (command === "card") slug === "index" ? card(INDEX_CARD, join(HERE, "card.jpg")) : card(settings(slug), join(HERE, slug, "card.jpg"));
  else if (command === "--check") build(true);
  else if (command === undefined) build(false);
  else throw new Error(`unknown command ${command}. See the top of articles/build.mjs`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
