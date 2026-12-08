"""Bounded local MP4 export from VMotion browser recordings."""
import argparse,json,subprocess,tempfile,os,hashlib
from pathlib import Path

def probe(path):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-protocol_whitelist","file,pipe","-show_streams","-show_format","-of","json",str(path)],timeout=15))
def convert(src,out):
    src=src.resolve(strict=True);out=out.absolute()
    if src.suffix.lower()!=".webm" or not 0<src.stat().st_size<=100*1024*1024 or out.suffix.lower()!=".mp4" or out.exists() or out.is_symlink() or not out.parent.is_dir():raise ValueError("New MP4 and bounded WebM required")
    meta=probe(src);v=[s for s in meta["streams"] if s["codec_type"]=="video"];a=[s for s in meta["streams"] if s["codec_type"]=="audio"]
    if len(v)!=1 or len(a)>1 or (v[0]["width"],v[0]["height"])!=(720,1280):raise ValueError("Expected one 720x1280 video and at most one audio stream")
    with tempfile.TemporaryDirectory(dir=out.parent) as d:
        temp=Path(d)/"export.mp4"
        subprocess.run(["ffmpeg","-nostdin","-v","error","-protocol_whitelist","file,pipe","-threads","2","-i",str(src),"-t","62","-map","0:v:0","-map","0:a:0?","-c:v","libx264","-preset","ultrafast","-threads","2","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart",str(temp)],check=True,timeout=120)
        report=probe(temp);duration=float(report["format"]["duration"])
        if not 0<duration<=60.5:raise ValueError("Invalid recording duration")
        if not any(s["codec_name"]=="h264" for s in report["streams"]):raise ValueError("Invalid export")
        os.link(temp,out)
    with out.open("rb") as f:digest=hashlib.file_digest(f,"sha256").hexdigest()
    return {"duration":duration,"bytes":out.stat().st_size,"sha256":digest,"review_required":True}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("webm",type=Path);p.add_argument("mp4",type=Path);a=p.parse_args();print(json.dumps(convert(a.webm,a.mp4),indent=2))
