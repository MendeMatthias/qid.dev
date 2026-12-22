# qid.dev

Static landing page for [qid.dev](https://qid.dev) — the post-quantum identity library.

Self-contained, zero external requests. The qID source repository is private until the
independent audit completes; see the site for status.

Deploy: Cloudflare serves this repo as it is (Worker `qid-dev` with static files, see
`wrangler.jsonc`; no build). This repository is the canonical copy of the site: change
the pages here. The old copy under `site/` in the qID repository is out of date; do not copy it
over this one. A push to `main` is live in about a minute; verify with `curl -sI https://qid.dev/`. The only code is `worker/range.js`,
which sends films in pieces so phones can play them. GitHub Pages was the host until
9 December 2026; `CNAME` and `.nojekyll` are left from it.

Paths:
- `/` the landing page (`index.html`).
- `/connect` the live qID Connect demo (`connect/index.html`): a self-contained
  build of qID Connect that runs the real widget, verifier, and signer in the browser, so
  anyone can try the flow with no wallet and no backend. Canonical source lives in the
  qID Connect repo at `examples/browser-demo/`.
- `/brand/` the brand guidelines: logo, fonts, colours, parts, spinner, icons. The logo files
  to download sit next to the page.
- `/og/` the Open Graph cards used by the pages.
- `/qid-paper.pdf` the technical paper.

Response headers: `_headers` is read by Cloudflare (see `wrangler.jsonc`) and sets HSTS, nosniff, frame and
referrer rules, and a Content-Security-Policy per page that lists that page's inline
scripts, inline styles and style attributes by hash. The pages under `/articles/` have none and
share one rule. It is generated: after changing any of
those on a page, run `node tools/build-headers.mjs` and commit `_headers`. The `headers`
check fails the push otherwise.
