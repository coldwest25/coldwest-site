"""Regression tests for site-check: all fixtures synthetic and local."""
import importlib.util
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location("site_check", Path(__file__).with_name("site-check.py"))
checker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checker)

BASE = """<!doctype html><html lang="ar"><head><title>Test</title>
<meta name="description" content="A synthetic page">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'">
<link rel="canonical" href="https://coldwest.sa/">
<meta property="og:title" content="Test"><meta property="og:description" content="Test">
<meta property="og:url" content="https://coldwest.sa/"><meta property="og:image" content="/image.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage"}</script>
</head><body><h1 id="top">Test</h1><img src="image.png" alt=""><a href="#top">Top</a></body></html>"""

class CheckTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.write("index.html", BASE)
        self.write("CNAME", "coldwest.sa\n")
        self.write("robots.txt", "Sitemap: https://coldwest.sa/sitemap.xml\n")
        self.write("sitemap.xml", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://coldwest.sa/</loc></url></urlset>')
        self.write(".nojekyll", "")
        self.write("image.png", "")

    def write(self, path, text):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")

    def errors(self):
        return [message for _, message in checker.check(self.root)[0]]

    def test_valid(self):
        self.assertEqual(self.errors(), [])

    def test_missing_anchor_and_asset(self):
        self.write("index.html", BASE.replace('href="#top"', 'href="#missing"').replace('src="image.png"', 'src="absent.png"'))
        self.assertTrue(any("missing anchor" in e for e in self.errors()))
        self.assertTrue(any("missing internal target" in e for e in self.errors()))

    def test_seo_and_accessibility(self):
        self.write("index.html", BASE.replace("<h1", "<h2").replace("</h1>", "</h2>").replace('alt=""', "").replace('name="description"', 'name="other"'))
        for text in ("H1", "alt", "meta description"):
            self.assertTrue(any(text in e for e in self.errors()))

    def test_security(self):
        self.write("index.html", BASE.replace('href="#top"', 'href="http://example.test" onclick="alert(1)"'))
        self.write(".env", "")
        self.write("fixture.txt", "gh" + "p_" + "X" * 36)
        errors = self.errors()
        for text in ("insecure HTTP", "inline event", "private file", "credential"):
            self.assertTrue(any(text in e for e in errors))
        self.assertFalse(any("X" * 36 in e for e in errors))

    def test_invalid_jsonld_and_sitemap(self):
        self.write("index.html", BASE.replace('{"@context":', '{"broken":, "@context":'))
        self.write("sitemap.xml", "<broken>")
        self.assertTrue(any("JSON-LD" in e for e in self.errors()))
        self.assertTrue(any("invalid XML" in e for e in self.errors()))

if __name__ == "__main__":
    unittest.main()
