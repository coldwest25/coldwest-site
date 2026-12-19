"""Offline pre-publish checks for the static Cold West site. No network or secrets."""
import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote

ORIGIN = "https://coldwest.sa"
HOST = "coldwest.sa"
VERIFY = re.compile(r"google[a-f0-9]+\.html")
AUXILIARY = {"marketing-sync-privacy.html"}
SECRET = {
    "private key": re.compile(r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----"),
    "GitHub credential": re.compile(r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})\b"),
    "AWS access key": re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"),
    "Supabase secret": re.compile(r"\bsb_secret_[A-Za-z0-9_-]{20,}\b"),
}
TEXT_TYPES = {".html", ".htm", ".css", ".js", ".mjs", ".json", ".xml", ".txt", ".svg", ".md", ".yaml", ".yml"}

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = set()
        self.tags = []
        self.title = ""
        self.in_title = False
        self.jsonld = []
        self.in_jsonld = False
        self.buffer = ""
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if a.get("id"):
            if a["id"] in self.ids:
                self.duplicates.add(a["id"])
            self.ids.add(a["id"])
        if tag == "a" and a.get("name"):
            self.ids.add(a["name"])
        if tag == "title":
            self.in_title = True
        if tag == "script" and a.get("type", "").lower() == "application/ld+json":
            self.in_jsonld = True
            self.buffer = ""

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script" and self.in_jsonld:
            self.jsonld.append(self.buffer)
            self.in_jsonld = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_jsonld:
            self.buffer += data

    def meta(self, key, attr="name"):
        return [a.get("content", "") for t, a in self.tags if t == "meta" and a.get(attr, "").lower() == key]

    def links(self, rel):
        return [a.get("href", "") for t, a in self.tags if t == "link" and rel in a.get("rel", "").lower().split()]

def public_path(name):
    if name == "index.html":
        return "/"
    if name.endswith("/index.html"):
        return "/" + name[:-len("index.html")]
    return "/" + name

def check(root):
    errors, warnings = [], []
    def error(file, reason):
        errors.append((file, reason))
    def warn(file, reason):
        warnings.append((file, reason))

    files = {}
    for p in sorted(root.rglob("*")):
        name = p.relative_to(root).as_posix()
        if ".git" in p.relative_to(root).parts or "__pycache__" in p.relative_to(root).parts:
            continue
        if p.is_symlink():
            error(name, "symlink not allowed in publish tree")
        elif p.is_file():
            files[name] = p
            if p.name == ".env" or p.name.startswith(".env.") or p.suffix.lower() in {".pem", ".key", ".p12", ".pfx", ".sqlite", ".sql"}:
                error(name, "potentially private file in repository")
    sources = {}
    for name, p in files.items():
        if p.suffix.lower() in TEXT_TYPES:
            try:
                sources[name] = p.read_text(encoding="utf-8")
            except (UnicodeError, OSError):
                error(name, "unreadable UTF-8 text")
    for name, source in sources.items():
        # Scan patterns, not arbitrary high entropy text. Never print a potential secret.
        for label, pattern in SECRET.items():
            if pattern.search(source):
                error(name, "possible " + label + " (value redacted)")
    for required in ("index.html", "CNAME", "robots.txt", "sitemap.xml", ".nojekyll"):
        if required not in files:
            error(required, "required file missing")
    if "CNAME" in files and files["CNAME"].read_text().strip() != HOST:
        error("CNAME", "unexpected custom domain")

    pages = {n: Page(s) for n, s in sources.items() if n.endswith(".html") and not VERIFY.fullmatch(n) and not n.startswith(".github/")}
    indexable = set()
    canonicals = {}
    def reference(source, raw):
        if not raw:
            return
        value = raw.strip()
        try:
            url = urlsplit(urljoin(ORIGIN + public_path(source), value))
            port = url.port
        except ValueError:
            error(source, "malformed URL")
            return
        if url.scheme in {"javascript", "vbscript"}:
            error(source, "unsafe URL scheme")
            return
        if url.scheme == "http":
            error(source, "insecure HTTP reference")
            return
        if url.scheme != "https" or url.hostname != HOST:
            return
        if url.username or url.password or port not in (None, 443):
            error(source, "unexpected origin attributes")
            return
        path = unquote(url.path).lstrip("/")
        if not path or path.endswith("/"):
            path += "index.html"
        elif path not in files and path + "/index.html" in files:
            path += "/index.html"
        if path not in files:
            # Only the path is reported, never a query string.
            error(source, "missing internal target: " + path)
        elif url.fragment and path in pages and unquote(url.fragment) not in pages[path].ids:
            error(source, "missing anchor in " + path + ": " + unquote(url.fragment))

    for name, page in pages.items():
        if not page.title.strip():
            error(name, "missing title")
        if sum(t == "h1" for t, _ in page.tags) != 1:
            error(name, "expected exactly one H1")
        if page.duplicates:
            error(name, "duplicate HTML id(s)")
        for t, a in page.tags:
            for attr in ("href", "src", "poster", "action", "xlink:href"):
                if a.get(attr):
                    reference(name, a[attr])
            if t == "img" and "alt" not in a:
                error(name, "image missing alt attribute")
            if a.get("srcset") and not a["srcset"].strip().startswith("data:"):
                for item in a["srcset"].split(","):
                    bits = item.strip().split()
                    if bits:
                        reference(name, bits[0])
            if t == "meta" and a.get("property") in ("og:image", "og:url"):
                reference(name, a.get("content", ""))
            if any(k.lower().startswith("on") for k in a):
                error(name, "inline event handler")
        for block in page.jsonld:
            try:
                json.loads(block)
            except json.JSONDecodeError:
                error(name, "invalid JSON-LD")
        if name in AUXILIARY or any("noindex" in x.lower() for x in page.meta("robots")):
            continue
        canonical = page.links("canonical")
        target = ORIGIN + public_path(name)
        if canonical != [target]:
            error(name, "expected one canonical matching its public URL")
        else:
            indexable.add(target)
            if target in canonicals:
                error(name, "duplicate canonical")
            canonicals[target] = name
        desc = page.meta("description")
        if len(desc) != 1 or not desc[0].strip():
            error(name, "missing or duplicate meta description")
        elif len(desc[0]) > 165:
            warn(name, "meta description longer than 165 characters")
        for key in ("og:title", "og:description", "og:image", "og:url"):
            if not any(page.meta(key, "property")):
                error(name, "missing " + key)
        if not page.jsonld:
            warn(name, "no JSON-LD")
        if not any(t == "meta" and a.get("http-equiv", "").lower() == "content-security-policy" for t, a in page.tags):
            error(name, "missing Content-Security-Policy meta tag")
    for name, source in sources.items():
        if name.endswith(".css") and not name.startswith(".github/"):
            for match in re.finditer(r"url\(\s*(['\"]?)(.*?)\1\s*\)", source, flags=re.I):
                reference(name, match.group(2))
    if "sitemap.xml" in sources:
        try:
            tree = ET.fromstring(sources["sitemap.xml"])
            tag = "{http://www.sitemaps.org/schemas/sitemap/0.9}loc"
            locs = [(n.text or "").strip() for n in tree.iter(tag)]
            if len(locs) != len(set(locs)):
                error("sitemap.xml", "duplicate URL")
            if set(locs) != indexable:
                error("sitemap.xml", "URL coverage mismatch: missing " + str(len(indexable - set(locs))) + ", unexpected " + str(len(set(locs) - indexable)))
        except ET.ParseError:
            error("sitemap.xml", "invalid XML")
    if "robots.txt" in sources and f"Sitemap: {ORIGIN}/sitemap.xml" not in sources["robots.txt"].splitlines():
        error("robots.txt", "missing sitemap declaration")
    return errors, warnings, len(pages), len(indexable)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, nargs="?", default=Path("."))
    args = parser.parse_args()
    errors, warnings, pages, indexed = check(args.root.resolve())
    for path, message in errors:
        print(f"ERROR {path}: {message}")
    for path, message in warnings:
        print(f"WARN {path}: {message}")
    print(f"Checked {pages} content pages; {indexed} indexable; {len(errors)} errors; {len(warnings)} warnings")
    return int(bool(errors))

if __name__ == "__main__":
    sys.exit(main())
