import unittest
from unittest.mock import patch
from render_job import Handler, PUBLIC

class MimeTests(unittest.TestCase):
    def test_module_mime_independent_of_registry(self):
        handler=object.__new__(Handler)
        with patch("mimetypes.guess_type",return_value=("text/plain",None)):
            self.assertEqual(handler.guess_type("offline-render.mjs"),"text/javascript")
            self.assertEqual(handler.guess_type("3d/three.module.js"),"text/javascript")
    def test_allowlist_remains_exact(self):
        self.assertIn("offline-render.mjs",PUBLIC)
        self.assertNotIn("private-job.json",PUBLIC)
        self.assertNotIn(".git/config",PUBLIC)
if __name__=="__main__":unittest.main()
