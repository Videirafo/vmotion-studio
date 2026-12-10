import json
import os
import tempfile
import unittest
from pathlib import Path
from guided_route import prepare

class GuidedRouteTest(unittest.TestCase):
    @unittest.skipUnless(os.environ.get("HYPERVIDEIRA_SKILL_REPO"), "Reviewed checkout required")
    def test_private_handoff(self):
        with tempfile.TemporaryDirectory() as tmp:
            job = Path(tmp) / "job.json"
            job.write_text(json.dumps(dict(schema="vmotion.production/2", engine="story",
                           width=1080, height=1920, fps=24, frames=96)))
            workers = [dict(id="pc", kind="pc", vmotion_runtime_verified=True),
                       dict(id="cloud", kind="kaggle", vmotion_runtime_verified=True)]
            result = prepare(os.environ["HYPERVIDEIRA_SKILL_REPO"], "roteiro video", job, workers)
            self.assertFalse(result["dispatch"])
            self.assertTrue(result["review_required"])
            self.assertEqual(result["route_request"]["job"]["data_class"], "private")
            self.assertEqual(len(result["route_request"]["workers"]), 1)
            self.assertIn("storyboard", result["guidance"]["patterns"])
