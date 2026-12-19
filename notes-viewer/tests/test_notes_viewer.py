import http.server
import json
import os
import socketserver
import threading
import unittest
from functools import partial
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
MODULE = ROOT / "notes-viewer"
MANIFEST = MODULE / "notes" / "manifest.json"

try:
    from playwright.sync_api import expect, sync_playwright
except ImportError:
    expect = None
    sync_playwright = None


class StaticSiteTests(unittest.TestCase):
    def test_manifest_lists_valid_existing_notes(self):
        payload = json.loads(MANIFEST.read_text(encoding="utf-8"))
        notes = payload["notes"]
        self.assertGreaterEqual(len(notes), 1)

        ids = [note["id"] for note in notes]
        self.assertEqual(len(ids), len(set(ids)), "note ids must be unique")

        for note in notes:
            with self.subTest(note=note["id"]):
                self.assertRegex(note["id"], r"^[a-zA-Z0-9][a-zA-Z0-9_-]*$")
                self.assertTrue(note["title"].strip())
                self.assertTrue(note["course"].strip())
                self.assertRegex(note["date"], r"^\d{4}-\d{2}-\d{2}$")
                self.assertTrue(note["summary"].strip())
                self.assertTrue(note["tags"])
                self.assertTrue(all(isinstance(tag, str) and tag.strip() for tag in note["tags"]))

                markdown_path = MODULE / note["file"]
                self.assertTrue(markdown_path.is_file(), markdown_path)
                markdown = markdown_path.read_text(encoding="utf-8")
                self.assertRegex(markdown, r"(?m)^## \S")
                self.assertNotIn("<script", markdown.lower())

    def test_viewer_assets_are_local_and_present(self):
        index = (MODULE / "index.html").read_text(encoding="utf-8")
        self.assertNotRegex(index, r'(?:src|href)="https?://')
        self.assertIn('content="dark"', index)
        self.assertIn("default-src 'self'", index)

        assets = [
            "styles.css",
            "app.js",
            "favicon.svg",
            "vendor/marked.umd.js",
            "vendor/purify.min.js",
            "vendor/katex/katex.min.js",
            "vendor/katex/katex.min.css",
            "vendor/marked-katex-extension.umd.js",
        ]
        styles = (MODULE / "styles.css").read_text(encoding="utf-8")
        for asset in assets:
            self.assertTrue((MODULE / asset).is_file(), asset)
            if asset != "favicon.svg":
                self.assertIn(asset, index)

        self.assertNotRegex(styles, r"url\(['\"]?https?://")
        self.assertNotIn("@font-face", styles)
        self.assertNotIn("Newsreader Variable", styles)
        self.assertNotIn("Manrope Variable", styles)
        self.assertIn("color-scheme: dark;", styles)
        self.assertIn(
            '--font: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;',
            styles,
        )
        self.assertNotIn("#f5f2ea", styles)

    def test_shared_pages_workflow_publishes_and_tests_the_module(self):
        workflow = (ROOT / ".github" / "workflows" / "deploy-pages.yml").read_text(
            encoding="utf-8"
        )
        self.assertIn("cp -r notes-viewer _site/notes-viewer", workflow)
        self.assertIn("rm -rf _site/notes-viewer/tests", workflow)
        self.assertIn("python -m unittest discover -s notes-viewer/tests", workflow)
        self.assertIn("notes-viewer/", workflow)


if sync_playwright is not None:

    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, format, *args):
            pass


    class TestServer(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True
        request_queue_size = 64


    class ViewerBrowserTests(unittest.TestCase):
        @classmethod
        def setUpClass(cls):
            cls.notes = json.loads(MANIFEST.read_text(encoding="utf-8"))["notes"]
            cls.server = TestServer(
                ("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT))
            )
            cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
            cls.thread.start()
            cls.origin = f"http://127.0.0.1:{cls.server.server_address[1]}"
            cls.base_url = cls.origin + "/notes-viewer/"
            cls.playwright = sync_playwright().start()
            try:
                cls.browser = cls.playwright.chromium.launch(
                    headless=True, args=["--no-sandbox"]
                )
            except Exception as error:
                cls.playwright.stop()
                cls.stop_server()
                if os.environ.get("CI"):
                    raise
                raise unittest.SkipTest(f"Chromium is unavailable: {error}")

        @classmethod
        def stop_server(cls):
            cls.server.shutdown()
            cls.server.server_close()
            cls.thread.join(timeout=5)

        @classmethod
        def tearDownClass(cls):
            cls.browser.close()
            cls.playwright.stop()
            cls.stop_server()

        def require_two_notes(self):
            if len(self.notes) < 2:
                self.skipTest("the viewer checks need at least two notes")

        def open_page(self, width=1440, height=1000, mobile=False, clipboard=False):
            context = self.browser.new_context(
                viewport={"width": width, "height": height},
                is_mobile=mobile,
                has_touch=mobile,
            )
            context.set_default_timeout(10000)
            self.addCleanup(context.close)
            if clipboard:
                context.grant_permissions(
                    ["clipboard-read", "clipboard-write"], origin=self.origin
                )
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(f"pageerror: {error}"))
            page.on(
                "console",
                lambda message: errors.append(f"console: {message.text}")
                if message.type == "error"
                else None,
            )
            return page, errors

        def open_note(self, page, suffix=""):
            page.goto(self.base_url + suffix, wait_until="networkidle")
            page.wait_for_selector(".note-title")

        def wait_for_title(self, page, title):
            page.wait_for_function(
                "(title) => document.querySelector('.note-title')?.textContent === title",
                arg=title,
            )

        def wait_for_focus(self, page, element_id=None, class_name=None):
            if element_id:
                page.wait_for_function(
                    "(id) => document.activeElement?.id === id", arg=element_id
                )
            if class_name:
                page.wait_for_function(
                    "(name) => document.activeElement?.classList.contains(name)",
                    arg=class_name,
                )

        def test_first_note_shows_sidebar(self):
            page, errors = self.open_page()
            self.open_note(page, "?note=" + self.notes[0]["id"])
            first = self.notes[0]

            self.assertEqual(page.locator(".note-title").text_content(), first["title"])
            self.assertEqual(page.locator(".note-link").count(), len(self.notes))
            self.assertTrue(page.locator("#sidebar").is_visible())
            self.assertEqual(
                page.locator("#sidebar-toggle").get_attribute("aria-expanded"), "true"
            )
            toggle_box = page.locator("#sidebar-toggle").bounding_box()
            search_box = page.locator("#note-search").bounding_box()
            self.assertIsNotNone(toggle_box)
            self.assertIsNotNone(search_box)
            self.assertAlmostEqual(search_box["y"], toggle_box["y"], delta=1)
            self.assertGreater(search_box["x"], toggle_box["x"] + toggle_box["width"])
            self.assertLess(search_box["x"] - (toggle_box["x"] + toggle_box["width"]), 12)
            sidebar_text = page.locator("#sidebar").inner_text()
            self.assertNotIn("Study desk", sidebar_text)
            self.assertNotIn("Lecture notes", sidebar_text)
            self.assertEqual(
                page.locator(".sidebar-heading, .brand, .sidebar-summary, .sidebar-foot").count(),
                0,
            )
            self.assertTrue(page.url.endswith("?note=" + first["id"]))
            self.assertEqual(page.title(), first["title"] + " — Lecture notes")
            self.assertEqual(page.locator(".note-course").count(), 0)
            self.assertEqual(
                page.locator(".note-meta, .note-summary, .toc-rail, .toc-mobile").count(),
                0,
            )
            self.assertEqual(
                page.locator('.note-link[aria-current="page"]').get_attribute("data-note-id"),
                first["id"],
            )
            self.assertGreater(page.locator(".prose h2").count(), 0)
            title_style = page.locator(".note-title").evaluate(
                "node => ({family: getComputedStyle(node).fontFamily, size: parseFloat(getComputedStyle(node).fontSize)})"
            )
            self.assertIn("Inter", title_style["family"])
            self.assertLessEqual(title_style["size"], 32)
            self.assertEqual(errors, [])

        def test_sidebar_switches_notes_and_history(self):
            self.require_two_notes()
            first, second = self.notes[0], self.notes[1]
            page, errors = self.open_page()
            self.open_note(page, "?note=" + first["id"])

            page.locator('.note-link[data-note-id="' + second["id"] + '"]').click()
            self.wait_for_title(page, second["title"])
            self.assertTrue(page.url.endswith("?note=" + second["id"]))
            self.assertEqual(page.locator("#topbar-title").text_content(), second["title"])
            self.assertEqual(
                page.locator('.note-link[aria-current="page"]').get_attribute("data-note-id"),
                second["id"],
            )
            self.wait_for_focus(page, element_id="note-title")
            self.assertEqual(page.evaluate("window.scrollY"), 0)

            page.go_back()
            self.wait_for_title(page, first["title"])
            page.go_forward()
            self.wait_for_title(page, second["title"])
            self.assertEqual(errors, [])

        def test_search_filters_notes_and_keyboard_shortcut_works(self):
            page, errors = self.open_page()
            self.open_note(page, "?note=" + self.notes[0]["id"])

            search = page.locator("#note-search")
            target = self.notes[-1]
            search.fill(target["title"])
            target_links = page.locator('.note-link[data-note-id="' + target["id"] + '"]')
            self.assertEqual(target_links.count(), 1)

            search.fill("zzzz-no-such-note")
            self.assertEqual(page.locator(".note-link").count(), 0)
            self.assertIn("No notes match", page.locator("#notes-nav").inner_text())
            page.locator(".sidebar-message button").click()
            self.assertEqual(page.locator(".note-link").count(), len(self.notes))

            page.locator("body").click(position={"x": 1000, "y": 600})
            page.keyboard.press("/")
            self.wait_for_focus(page, element_id="note-search")
            page.keyboard.type("zzzz-no-such-note")
            self.assertEqual(page.locator(".note-link").count(), 0)
            page.keyboard.press("Escape")
            self.assertEqual(page.locator(".note-link").count(), len(self.notes))
            self.assertEqual(errors, [])

        def test_sidebar_toggle_persists_on_desktop(self):
            page, errors = self.open_page()
            self.open_note(page, "?note=" + self.notes[0]["id"])

            toggle = page.locator("#sidebar-toggle")
            toggle.click()
            page.wait_for_function(
                "document.querySelector('#app').dataset.sidebar === 'closed'"
            )
            self.assertEqual(toggle.get_attribute("aria-expanded"), "false")
            self.assertEqual(
                page.evaluate("localStorage.getItem('notes-viewer:sidebar')"), "closed"
            )
            page.wait_for_timeout(360)
            self.assertTrue(page.locator(".note-title").is_visible())

            page.reload(wait_until="networkidle")
            page.wait_for_selector(".note-title")
            self.assertEqual(page.locator("#app").get_attribute("data-sidebar"), "closed")
            toggle.click()
            page.wait_for_function(
                "document.querySelector('#app').dataset.sidebar === 'open'"
            )
            self.assertEqual(toggle.get_attribute("aria-expanded"), "true")
            self.assertEqual(errors, [])

        def test_heading_deep_links(self):
            page, errors = self.open_page()
            first = self.notes[0]
            self.open_note(page, "?note=" + first["id"])

            heading = page.locator(".prose h2, .prose h3").first
            if heading.count() == 0:
                self.skipTest("the first note has no section headings")
            heading_id = heading.get_attribute("id")
            self.assertTrue(heading_id)

            page.goto(
                self.base_url + "?note=" + first["id"] + "#" + heading_id,
                wait_until="networkidle",
            )
            page.wait_for_selector(".note-title")
            page.wait_for_timeout(1000)
            heading_top = page.locator("#" + heading_id).evaluate(
                "node => node.getBoundingClientRect().top"
            )
            self.assertGreater(heading_top, 50)
            self.assertLess(heading_top, 150)
            self.assertEqual(page.locator(".note-title").text_content(), first["title"])
            self.assertTrue(page.locator("#print-button").is_enabled())
            self.assertEqual(errors, [])

        def test_markdown_math_tables_tasks_and_code_render(self):
            page, errors = self.open_page(clipboard=True)
            fixture_manifest = {
                "version": 1,
                "notes": [
                    {
                        "id": "fixture-note",
                        "title": "Fixture note",
                        "course": "Test course",
                        "date": "2026-01-02",
                        "summary": "A small fixture.",
                        "tags": ["fixture"],
                        "file": "notes/fixture.md",
                    }
                ],
            }
            fixture_markdown = "\n".join(
                [
                    "## A heading with $x^2$",
                    "",
                    "Inline set $A=\\{1,2\\}$ and a matrix:",
                    "",
                    "$$",
                    "\\begin{pmatrix}",
                    "1 & 2 \\\\",
                    "3 & 4",
                    "\\end{pmatrix}",
                    "$$",
                    "",
                    "| Name | Value |",
                    "| --- | --- |",
                    "| alpha | 1 |",
                    "",
                    "- [x] Finished",
                    "- [ ] Pending",
                    "",
                    "> A useful quote.",
                    "",
                    "```python",
                    "print(\"hello\")",
                    "```",
                    "",
                    "[Example](https://example.com)",
                ]
            )
            page.route(
                "**/notes/manifest.json",
                lambda route: route.fulfill(
                    status=200,
                    content_type="application/json",
                    body=json.dumps(fixture_manifest),
                ),
            )
            page.route(
                "**/notes/fixture.md",
                lambda route: route.fulfill(
                    status=200,
                    content_type="text/markdown; charset=utf-8",
                    body=fixture_markdown,
                ),
            )
            page.goto(self.base_url, wait_until="networkidle")
            page.wait_for_selector(".note-title")

            self.assertEqual(page.locator(".note-title").text_content(), "Fixture note")
            self.assertGreater(page.locator(".prose .katex").count(), 0)
            self.assertEqual(page.locator(".prose .katex-error").count(), 0)
            self.assertEqual(page.locator(".prose math").count(), page.locator(".prose .katex").count())
            self.assertEqual(page.locator(".prose table").count(), 1)
            self.assertEqual(page.locator(".table-scroll").count(), 1)
            self.assertEqual(page.locator(".task-list-item").count(), 2)
            self.assertEqual(page.locator(".code-block").count(), 1)
            self.assertEqual(page.locator(".prose blockquote").count(), 1)
            self.assertEqual(page.locator("#a-heading-with-x2").count(), 1)
            external = page.locator(".prose a", has_text="Example")
            self.assertEqual(external.get_attribute("target"), "_blank")
            self.assertIn("noopener", external.get_attribute("rel"))

            copy = page.locator(".code-copy")
            copy.click()
            expect(copy).to_have_text("Copied")
            clipboard = page.evaluate("navigator.clipboard.readText()")
            self.assertIn('print("hello")', clipboard)
            self.assertEqual(errors, [])

        def test_sidebar_does_not_move_or_cover_the_centered_note(self):
            self.require_two_notes()
            for width in (1200, 1366, 1440, 1640, 1800):
                with self.subTest(width=width):
                    page, errors = self.open_page(width=width, height=900)
                    self.open_note(page, "?note=" + self.notes[0]["id"])

                    def note_metrics():
                        box = page.locator(".note-view").bounding_box()
                        sidebar = page.locator("#sidebar").bounding_box()
                        return {
                            "left": box["x"],
                            "center": box["x"] + box["width"] / 2,
                            "width": box["width"],
                            "sidebar_right": sidebar["x"] + sidebar["width"],
                            "document_center": page.evaluate(
                                "document.documentElement.clientWidth / 2"
                            ),
                        }

                    before = note_metrics()
                    self.assertAlmostEqual(before["center"], before["document_center"], delta=1)
                    self.assertGreater(before["left"], before["sidebar_right"])
                    context = page.locator(".topbar-context").bounding_box()
                    self.assertGreater(context["x"], before["sidebar_right"])
                    self.assertTrue(
                        page.evaluate(
                            "document.documentElement.scrollWidth === document.documentElement.clientWidth"
                        )
                    )

                    page.locator("#sidebar-toggle").click()
                    page.wait_for_function(
                        "document.querySelector('#app').dataset.sidebar === 'closed'"
                    )
                    page.wait_for_timeout(380)

                    after = note_metrics()
                    self.assertAlmostEqual(after["center"], before["center"], delta=1)
                    self.assertAlmostEqual(after["width"], before["width"], delta=1)
                    self.assertEqual(errors, [])

        def test_mobile_drawer_focus_and_overflow(self):
            self.require_two_notes()
            first, second = self.notes[0], self.notes[1]
            page, errors = self.open_page(width=390, height=844, mobile=True)
            self.open_note(page, "?note=" + first["id"])

            self.assertEqual(page.locator("#app").get_attribute("data-sidebar"), "closed")
            self.assertEqual(page.locator(".toc-rail, .toc-mobile").count(), 0)
            self.assertTrue(
                page.evaluate(
                    "document.documentElement.scrollWidth === document.documentElement.clientWidth"
                )
            )

            page.locator("#sidebar-toggle").click()
            page.wait_for_function(
                "document.querySelector('#app').dataset.sidebar === 'open'"
            )
            self.wait_for_focus(page, class_name="note-link")
            self.assertTrue(page.locator(".scrim").is_visible())
            self.assertTrue(page.evaluate("document.body.classList.contains('drawer-open')"))

            page.keyboard.press("Escape")
            self.wait_for_focus(page, element_id="sidebar-toggle")
            self.assertEqual(page.locator("#app").get_attribute("data-sidebar"), "closed")
            self.assertFalse(page.locator(".scrim").is_visible())

            page.keyboard.press("/")
            self.wait_for_focus(page, element_id="note-search")
            page.wait_for_timeout(120)
            self.assertEqual(page.evaluate("document.activeElement?.id"), "note-search")
            page.keyboard.press("Escape")
            self.wait_for_focus(page, element_id="sidebar-toggle")

            page.locator("#sidebar-toggle").click()
            page.wait_for_function(
                "document.querySelector('#app').dataset.sidebar === 'open'"
            )
            page.locator('.note-link[data-note-id="' + second["id"] + '"]').click()
            self.wait_for_title(page, second["title"])
            self.wait_for_focus(page, element_id="note-title")
            self.assertEqual(page.locator("#app").get_attribute("data-sidebar"), "closed")
            self.assertTrue(page.url.endswith("?note=" + second["id"]))
            self.assertTrue(
                page.evaluate(
                    "document.documentElement.scrollWidth === document.documentElement.clientWidth"
                )
            )
            self.assertEqual(errors, [])

        def test_markdown_is_sanitized_before_rendering(self):
            first = self.notes[0]
            page, errors = self.open_page()
            payload = "\n".join(
                [
                    "## Safety check",
                    "",
                    "Safe **Markdown**.",
                    "",
                    '<script>window.__notesXss = "script"</script>',
                    '<iframe src="https://example.com"></iframe>',
                    '<a href="javascript:alert(1)" onclick="alert(2)">unsafe link</a>',
                    '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" onerror="window.__notesXss = \'image\'">',
                    '<p style="position:fixed;inset:0">styled paragraph</p>',
                ]
            )
            page.route(
                "**/" + first["file"],
                lambda route: route.fulfill(
                    status=200, content_type="text/markdown; charset=utf-8", body=payload
                ),
            )
            self.open_note(page, "?note=" + first["id"])

            self.assertIn("Safety check", page.locator("#note-content").inner_text())
            self.assertIn("Safe Markdown.", page.locator("#note-content").inner_text())
            self.assertEqual(page.locator("#note-content script").count(), 0)
            self.assertEqual(page.locator("#note-content iframe").count(), 0)
            self.assertEqual(page.locator("#note-content [onclick]").count(), 0)
            self.assertEqual(page.locator("#note-content [onerror]").count(), 0)
            self.assertEqual(page.locator("#note-content [style]").count(), 0)
            link = page.locator("#note-content a", has_text="unsafe link")
            href = link.get_attribute("href") or ""
            self.assertFalse(href.lower().startswith("javascript:"))
            self.assertIsNone(page.evaluate("window.__notesXss"))
            self.assertEqual(errors, [])


if __name__ == "__main__":
    unittest.main()
