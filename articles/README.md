# Articles

Each article is one text file, `articles/<slug>/article.md`. A script makes the page, the list at
`/articles/`, the RSS feed, and the article entries in `sitemap.xml` and `llms.txt`.
Do not edit an `index.html` in here by hand: the next run writes over it.

## Add the next article

1. `node articles/build.mjs new <slug>` makes `articles/<slug>/article.md` with every part it needs.
   The slug is the address, in small letters: `what-is-q-day`.
2. Fill in every `TODO`.
3. `node articles/build.mjs card <slug>` makes the share card. It needs Chrome, Edge or Brave, and
   macOS for the last step. Look at the picture.
4. `node articles/build.mjs` writes the page and everything around it. It stops and says what is
   wrong if something is missing.
5. Open a pull request. A merge to `main` is live in about a minute, so merge on the day in `date:`.

To change an article, edit `article.md`, set `updated:` (and `checked:` if you read the sources
again), then do step 4. `node articles/build.mjs --check` tells you if a page is out of date, and the
`check` run fails if one is.

The security headers need no step: everything under `/articles/` shares one rule in `_headers`. That
rule allows no inline script or style here, so scripts go in `article.js` and styles in `article.css`.

## The settings at the top

| Setting | What it is |
|---|---|
| `title` | The question, as people search for it. Shown on the page |
| `seo_title` | For search results, at most 60 characters |
| `description` | For search results, the list, the feed and share cards, 70 to 160 characters |
| `summary` | The short answer at the top. It answers the question in the first two sentences |
| `qid` | The box under the short answer: what qID does about it, with a link to the part that explains it |
| `date`, `updated` | Written `2026-12-24` |
| `checked` | The day the sources were opened and read. Shown above the sources |
| `card_title`, `card_text` | The words on the share card |
| `draft: yes` | Optional. Leaves the article out of everything until the line is gone |

The file itself is public at once, draft or not: this repository is served as it is.

## The text

Headings (`##`, `###`), paragraphs, lists (`- ` or `1. `), tables, `**bold**`, `` `code` `` and
`[links](/faq/)`. Anything else stops the script. A picture is a line of its own:

    ![What the picture shows, for people who cannot see it](file.svg "The line under it")

An `.svg` goes into the page and follows light and dark. Use the `d-*` classes at the drawing part
of `article.css`, 400 units wide, so that the words can be read on a phone. A `.jpg` works too.

To make a drawing move, give each part one `m-*` class (how it comes) and one `t*` class (when, half
a second apart, `t1` to `t12`). Draw the finished picture: people who turn motion off see exactly that.
The button to stop it or play it again comes by itself.

A sample, such as real values or code, stands between two lines of three backticks, with its title on
the first one and no empty line inside:

    ```What the site keeps
    name   anna
    ```

Only use values that are real, and say how to repeat them. A line that starts with `> ` is the one
sentence to remember. Use it once or twice in an article.

The last two parts are always `## Read next` and `## Sources`, each one list.

## The rules

- Open the primary source of every outside fact on the day you write it, and link it. A search
  result or another blog is not a source.
- Say what a source says, no more. "Plans to" is not "will".
- Say clearly and early what qID does about Q-Day. The strongest line that is true: when RSA and
  elliptic curves fall, a qID sign-in does not fall with them, because it is not signed with them.
- Never write that somebody with qID cannot be hacked, and never call it unbreakable. It is not true
  of any login, and the questions page says so.
- Explain in this order: one person and one login, a sample with numbers, a drawing, then the detail.
- Every article says what qID does not do, and that the independent human audit has not happened yet.
  The script checks for the second one. When the audit is done, change the check in `build.mjs`.
- Treat other products fairly. Say where they are enough without qID.
- For a definition, link to [postquantum.wiki](https://postquantum.wiki) and do not repeat it.
- Plain short English. No long dashes: the script refuses them.
