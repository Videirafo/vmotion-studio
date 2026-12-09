import tempfile,unittest,shutil,subprocess
from pathlib import Path
from story_export import convert
class ExportTests(unittest.TestCase):
 def test_existing_and_invalid(self):
  with tempfile.TemporaryDirectory() as d:
   root=Path(d);src=root/"in.webm";src.write_bytes(b"invalid");out=root/"out.mp4";out.write_bytes(b"keep")
   with self.assertRaises(ValueError):convert(src,out)
   self.assertEqual(out.read_bytes(),b"keep")
 @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"FFmpeg unavailable")
 def test_fullhd_real(self):
  with tempfile.TemporaryDirectory() as d:
   root=Path(d);src=root/"in.webm";out=root/"out.mp4"
   subprocess.run(["ffmpeg","-nostdin","-v","error","-f","lavfi","-i","color=c=blue:s=1080x1920:r=12","-f","lavfi","-i","sine=frequency=440:sample_rate=24000","-t","0.5","-c:v","libvpx","-deadline","realtime","-threads","2","-c:a","libopus",str(src)],check=True,timeout=35)
   r=convert(src,out)
   self.assertEqual((r["width"],r["height"],r["video"],r["audio"]),(1080,1920,"h264","aac"))
   self.assertGreater(r["bytes"],0);self.assertTrue(r["review_required"])
   with self.assertRaises(ValueError):convert(src,out)
if __name__=="__main__":unittest.main()
