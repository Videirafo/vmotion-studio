"""Encode a verified local PNG sequence at exact frame rate. No network."""
import argparse,hashlib,json,os,math,re,struct,subprocess,tempfile,wave
from pathlib import Path

def require(ok,msg):
    if not ok:raise ValueError(msg)
def encode(root,out,audio=None):
    root=root.resolve(strict=True);out=out.absolute()
    manifest=root/"frames.json"
    require(manifest.is_file() and not manifest.is_symlink() and manifest.stat().st_size<=40000,"Invalid receipt")
    j=json.loads(manifest.read_text());fps=j.get("fps");n=j.get("frames");w=j.get("width");h=j.get("height")
    require(j.get("schema")==1 and type(fps) is int and fps in (12,24,30) and type(n) is int and 0<n<=12*fps and (w,h) in ((720,720),(720,1280),(1080,1080),(1080,1920)) and type(j.get("audioRequired")) is bool and j.get("firstFrameReplay") is True,"Invalid manifest")
    require(isinstance(j.get("hashes"),list) and len(j["hashes"])==n and all(isinstance(x,str) and re.fullmatch("[a-f0-9]{64}",x) for x in j["hashes"]),"Hashes required")
    require(out.suffix.lower()==".mp4" and not out.exists() and not out.is_symlink() and out.parent.is_dir(),"New MP4 required")
    require(not j["audioRequired"] or audio is not None,"Full timeline WAV required")
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        d=Path(temp)
        total_bytes=0
        for i,digest in enumerate(j["hashes"]):
            name=f"frame-{i:05d}.png";p=root/name
            require(p.is_file() and not p.is_symlink() and 24<=p.stat().st_size<=5*1024*1024,"Invalid PNG")
            total_bytes+=p.stat().st_size;require(total_bytes<=256*1024*1024,"Frame sequence exceeds 256 MiB")
            b=p.read_bytes();require(hashlib.sha256(b).hexdigest()==digest and b[:8]==b"\x89PNG\r\n\x1a\n" and b[12:16]==b"IHDR" and struct.unpack(">II",b[16:24])==(w,h),"Frame mismatch")
            (d/name).write_bytes(b)
        args=["ffmpeg","-nostdin","-v","error","-protocol_whitelist","file,pipe","-threads","2","-framerate",str(fps),"-i",str(d/"frame-%05d.png")]
        if audio:
            require(audio.is_file() and not audio.is_symlink() and audio.stat().st_size<=5*1024*1024,"Invalid WAV")
            with wave.open(str(audio),"rb") as f:
                require(f.getnchannels() in (1,2) and f.getsampwidth()==2 and f.getframerate() in (24000,44100,48000),"PCM16 WAV required")
                require(abs(f.getnframes()/f.getframerate()-n/fps)<=.04,"WAV must match timeline")
            args+=["-i",str(audio.resolve()),"-map","0:v:0","-map","1:a:0","-c:a","aac","-b:a","128k"]
        else:args+=["-an"]
        dest=d/"video.mp4"
        args+=["-frames:v",str(n),"-t",str(n/fps),"-c:v","libx264","-threads","2","-pix_fmt","yuv420p","-preset","veryfast","-crf","21","-movflags","+faststart",str(dest)]
        subprocess.run(args,check=True,timeout=120)
        report=json.loads(subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_streams","-show_format","-of","json",str(dest)],timeout=30))
        video=[s for s in report["streams"] if s["codec_type"]=="video"];sound=[s for s in report["streams"] if s["codec_type"]=="audio"]
        require(len(video)==1 and (video[0]["width"],video[0]["height"])==(w,h) and video[0]["codec_name"]=="h264" and int(video[0]["nb_read_frames"])==n and video[0]["avg_frame_rate"]==f"{fps}/1" and len(sound)==int(audio is not None),"Output mismatch")
        require(abs(float(report["format"]["duration"])-n/fps)<=.06,"Duration mismatch")
        if audio:require(sound[0]["codec_name"]=="aac" and abs(float(sound[0]["duration"])-n/fps)<=.10,"Audio duration mismatch")
        os.link(dest,out)
    return {"frames":n,"fps":fps,"duration":n/fps,"width":w,"height":h,"audio":bool(audio),"sha256":hashlib.sha256(out.read_bytes()).hexdigest(),"review_required":True}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("frames",type=Path);p.add_argument("mp4",type=Path);p.add_argument("--audio",type=Path);a=p.parse_args();print(json.dumps(encode(a.frames,a.mp4,a.audio),indent=2))
