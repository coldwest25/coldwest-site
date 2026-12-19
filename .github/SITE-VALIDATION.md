# Site validation

The read-only workflow checks the checked-out static site before review. No install, remote requests, deployment, or credentials are used.

Run from the repository root:
```sh
python3 .github/site-check-test.py
python3 .github/site-check.py .
node --check script.js
```

Blocking: internal file/anchor references in HTML, CSS URLs, required files, custom domain, accessible image markup, title/H1, canonical URLs, description and Open Graph metadata, sitemap coverage, malformed JSON-LD, missing CSP on indexable pages, HTTP references, inline event handlers, risky file names and selected high-confidence secret patterns (values are never printed). The existing privacy page is a non-marketing auxiliary page; the filename-matched Google verification page is not HTML content. Description length is advisory. No external link availability, visual/browser tests, complete secret detection, or runtime security assurance is claimed.

Use the status check **Site pre-publish checks** when a maintainer sets a main-branch ruleset. That is a separate administrator action. No publishing configuration is changed by this workflow.
