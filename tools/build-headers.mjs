#!/usr/bin/env node
// Writes /_headers, the response headers Cloudflare sends for this site.
//
//   node tools/build-headers.mjs          rewrite _headers
//   node tools/build-headers.mjs --check  fail if _headers does not match the pages (CI runs this)
//
// Every page gets a Content-Security-Policy that names, by SHA-256 hash, exactly the inline
// <script> and <style> blocks and style="" attributes that page contains. So after ANY edit to
// an inline script, an inline style or a style attribute, run this tool and commit _headers,
// or the browser will refuse the edited block. The check in .github/workflows/check.yml fails
// the push if you forget.
//
// Pages in a folder listed in ONE_RULE share one policy instead. They may hold no inline code,
// and a new page there changes nothing in _headers.
//
// No dependencies. Needs Node 18 or newer.

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "_headers");
const MAX_LINE = 2000; // Cloudflare limit for one line of _headers
const MAX_RULES = 100; // Cloudflare limit for rules in _headers

// Headers for every response.
const EVERYWHERE = [
  ["Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"],
  ["X-Content-Type-Options", "nosniff"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["X-Frame-Options", "DENY"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()"],
];

// Files that other sites load from their own pages. Sites embed the hosted qID Connect widget
// with  import { mountQidConnect } from "https://qid.dev/connect/widget.js"  and a browser
// fetches a module script from another site in CORS mode: without Access-Control-Allow-Origin
// it refuses the file and the widget never loads. GitHub Pages sent this header on every file;
// Cloudflare sends it only when told to. Cross-Origin-Resource-Policy lets sites that isolate
// themselves (Cross-Origin-Embedder-Policy) load the files too. The files are public and no
// request to them carries a cookie, so "*" gives nothing away.
const SHARED = {
  "/connect/*": [
    ["Access-Control-Allow-Origin", "*"],
    ["Cross-Origin-Resource-Policy", "cross-origin"],
  ],
};

// What a page may load when nothing below says otherwise.
const BASE = {
  "default-src": ["'none'"],
  "script-src": ["'self'"],
  "style-src": ["'self'"],
  "img-src": ["'self'", "data:"],
  "media-src": ["'self'"],
  "font-src": ["'self'"],
  "connect-src": ["'self'"],
  "manifest-src": ["'self'"],
  "base-uri": ["'none'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'none'"],
};

// Pages that need more than the base, with the reason.
const EXTRA = {
  // Reads the BTX chain tip from api.btxscan.io and fetches a picture from a URL the visitor
  // types in; shows and saves pictures as blob: URLs.
  "/forge/": { "connect-src": ["'self'", "https:"], "img-src": ["'self'", "data:", "blob:", "https:"] },
  // Saves the visitor's own file as a blob: URL.
  "/mintstudio/": { "img-src": ["'self'", "data:", "blob:"] },
  // The live qID Connect widget adds its own <style> element at run time, as it does on any
  // site that embeds it. Its text is built in JavaScript, so it cannot be listed by hash.
  "/connect/": { "style-src": ["'self'", "'unsafe-inline'"] },
};

// Folders whose pages, and everything else in them, share one rule. The articles grow by a page
// every other day, and with a rule each they would use up MAX_RULES. The key is the rule and the
// value says how to repair a page with inline code, which stops this tool.
// Cloudflare joins the headers of all rules that match an address, and a browser then holds the
// page to every policy it gets. So nothing below such a folder may have a rule of its own.
const ONE_RULE = {
  "/articles/*": "Article pages are made by articles/build.mjs: put scripts in articles/article.js and styles in articles/article.css.",
};

const sha = (text) => "'sha256-" + createHash("sha256").update(text, "utf8").digest("base64") + "'";

// The HTML parser turns CRLF into LF before a browser hashes a block, so do the same.
const lf = (s) => s.replace(/\r\n?/g, "\n");

const decodeAttr = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

function htmlFiles(dir, found = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name === ".git" || name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) htmlFiles(path, found);
    else if (name.endsWith(".html")) found.push(path);
  }
  return found;
}

// The URL Cloudflare serves a file at: /a/index.html -> /a/, /b.html -> /b
function urlOf(file) {
  const rel = "/" + relative(ROOT, file).split(sep).join("/");
  if (rel.endsWith("/index.html")) return rel.slice(0, -"index.html".length);
  return rel.slice(0, -".html".length);
}

function inlineHashes(url, html) {
  const scripts = new Set(), styles = new Set(), attrs = new Set();
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const tag = m[1];
    if (/\bsrc\s*=/.test(tag)) continue;
    const type = (tag.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    // Data blocks such as application/ld+json are never run, so they need no entry.
    if (type && type !== "module" && !/javascript|ecmascript/i.test(type)) continue;
    scripts.add(sha(m[2]));
  }
  for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) styles.add(sha(m[1]));
  // Attributes are only looked for outside script and style blocks.
  const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  for (const m of markup.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)) attrs.add(sha(decodeAttr(m[1])));
  for (const m of markup.matchAll(/\sstyle\s*=\s*'([^']*)'/gi)) attrs.add(sha(decodeAttr(m[1])));
  if (/\son[a-z]+\s*=\s*["']/i.test(markup)) throw new Error(`${url} has an inline event handler (onclick=...): move it into a script`);
  return { scripts: [...scripts].sort(), styles: [...styles].sort(), attrs: [...attrs].sort() };
}

// What a page has inline, in words, or "" for a page without inline code.
function inlineCode({ scripts, styles, attrs }) {
  return [[scripts, "<script>"], [styles, "<style>"], [attrs, 'style=""']]
    .filter(([found]) => found.length).map(([, name]) => name).join(", ");
}

function policyFor(url, { scripts, styles, attrs }) {
  const p = structuredClone(BASE);
  Object.assign(p, structuredClone(EXTRA[url] || {}));
  p["script-src"].push(...scripts);
  if (!p["style-src"].includes("'unsafe-inline'")) {
    p["style-src"].push(...styles);
    if (attrs.length) p["style-src"].push("'unsafe-hashes'", ...attrs);
  }
  return Object.entries(p).map(([k, v]) => `${k} ${v.join(" ")}`).join("; ") + "; upgrade-insecure-requests";
}

function build() {
  const pages = htmlFiles(ROOT).map((file) => {
    const url = urlOf(file);
    return { url, inline: inlineHashes(url, lf(readFileSync(file, "utf8"))) };
  });
  // Each page carries its own policy and the catch-all rule carries none. Cloudflare applies
  // the rules in alphabetical order, not file order, so "/" runs before "/*": a policy on "/*"
  // could not be taken off the front page again and the page would be held to both.
  // So PDFs and other files outside the ONE_RULE folders are sent without a policy, and so is the
  // not-found page, unless the unknown address is in such a folder.
  const lines = [
    "# Made by tools/build-headers.mjs. Do not edit by hand: run that tool after changing",
    "# an inline script, an inline style or a style attribute on any page.",
    "",
    "/*",
    ...EVERYWHERE.map(([k, v]) => `  ${k}: ${v}`),
    "",
  ];
  for (const [path, headers] of Object.entries(SHARED)) {
    lines.push(path, ...headers.map(([k, v]) => `  ${k}: ${v}`), "");
  }
  // A rule goes by the address asked for, so /articles/* is also sent with the not-found page when
  // an article address is mistyped. That page has an inline style: the shared policy lists it.
  const notFound = pages.find((p) => p.url === "/404");
  if (!notFound) throw new Error("404.html is missing: wrangler.jsonc serves it for unknown addresses");
  const folderOf = (url) => Object.keys(ONE_RULE).find((rule) => url.startsWith(rule.slice(0, -1)));
  const wrong = pages.filter((p) => folderOf(p.url) && inlineCode(p.inline));
  if (wrong.length) {
    throw new Error(wrong.map((p) => `${p.url} has inline code (${inlineCode(p.inline)}), but all pages under ${folderOf(p.url)} share one policy that allows none. ${ONE_RULE[folderOf(p.url)]}`).join("\n"));
  }
  const rulesWithPolicy = [
    ...pages.filter((p) => p.url !== "/404" && !folderOf(p.url)), // no rule can list the unknown addresses
    ...Object.keys(ONE_RULE).map((rule) => ({ url: rule, inline: notFound.inline })),
  ];
  for (const { url, inline } of rulesWithPolicy.sort((a, b) => (a.url < b.url ? -1 : 1))) {
    lines.push(url, `  Content-Security-Policy: ${policyFor(url, inline)}`, "");
  }
  const tooLong = lines.filter((l) => l.length > MAX_LINE);
  if (tooLong.length) throw new Error(`a line is over ${MAX_LINE} characters, which Cloudflare refuses: ${tooLong[0].slice(0, 80)}...`);
  const rules = lines.filter((l) => l.startsWith("/")).length;
  if (rules > MAX_RULES) throw new Error(`${rules} rules, Cloudflare allows ${MAX_RULES}`);
  return lines.join("\n");
}

let text;
try {
  text = build();
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
if (process.argv.includes("--check")) {
  const have = existsSync(OUT) ? lf(readFileSync(OUT, "utf8")) : "";
  if (have !== text) {
    console.error("_headers does not match the pages. An inline script, inline style or style attribute changed.");
    console.error("Run:  node tools/build-headers.mjs   and commit _headers.");
    process.exit(1);
  }
  console.log("_headers matches the pages.");
} else {
  writeFileSync(OUT, text);
  console.log(`_headers written: ${text.split("\n").filter((l) => l.startsWith("/")).length} rules.`);
}
