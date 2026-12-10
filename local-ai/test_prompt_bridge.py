import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import prompt_bridge as bridge

class PromptBridgeTests(unittest.TestCase):
    def test_empty_or_large_brief(self):
        for task in ("", " ", "x" * 4001, None):
            with self.assertRaises(ValueError):
                bridge.compose(".", task)

    def test_missing_revision_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(subprocess.CalledProcessError):
                bridge.compose(tmp, "roteiro de video")

    def test_wrong_revision_fails(self):
        with patch.object(bridge.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, b"0"*40, b"")):
            with self.assertRaises(ValueError):
                bridge.compose(".", "roteiro de video")

    @unittest.skipUnless(os.environ.get("HYPERVIDEIRA_SKILL_REPO"), "Reviewed checkout required")
    def test_live_reviewed_skill(self):
        report = bridge.compose(Path(os.environ["HYPERVIDEIRA_SKILL_REPO"]), "roteiro video storyboard locucao")
        self.assertIn("storyboard", report["patterns"])
        self.assertEqual(report["skill_revision"], bridge.SKILL_REVISION)
        self.assertEqual(report["decision"], "REVIEW_REQUIRED")
        self.assertFalse(report["dispatch"])
        self.assertFalse(report["rendered"])
