import unittest,tempfile,struct,zlib,json,hashlib,wave,shutil,math
from pathlib import Path
from encode_frames import encode

def png(w,h):
    def chunk(k,b):return struct.pack(">I",len(b))+k+b+struct.pack(">I",zlib.crc32(k+b))
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+chunk(b"IDAT",zlib.compress((b"\0"+bytes([80,100,120])*w)*h))+chunk(b"IEND",b"")
class FramesTest(unittest.TestCase):
    def test_audio_and_hash_gate(self):
        with tempfile.TemporaryDirectory() as temp:
            p=Path(temp);b=png(720,720);n=12
            for i in range(n):(p/f"frame-{i:05d}.png").write_bytes(b)
            j=dict(schema=1,width=720,height=720,fps=12,frames=n,audioRequired=True,firstFrameReplay=True,hashes=[hashlib.sha256(b).hexdigest()]*n)
            (p/"frames.json").write_text(json.dumps(j))
            with self.assertRaises(ValueError):encode(p,p/"missing.mp4")
            audio=p/"voice.wav"
            with wave.open(str(audio),"wb") as f:
                f.setparams((1,2,24000,0,"NONE","not compressed"));f.writeframes(b"".join(struct.pack("<h",int(1500*math.sin(i*2*math.pi*440/24000))) for i in range(24000)))
            (p/"frame-00000.png").write_bytes(b+b"x")
            with self.assertRaises(ValueError):encode(p,p/"bad.mp4",audio)
            (p/"frame-00000.png").write_bytes(b)
            if shutil.which("ffmpeg") and shutil.which("ffprobe"):
                r=encode(p,p/"ok.mp4",audio);self.assertEqual(r["frames"],12);self.assertTrue(r["audio"]);self.assertEqual(r["duration"],1)
                with self.assertRaises(ValueError):encode(p,p/"ok.mp4",audio)
if __name__=="__main__":unittest.main()
