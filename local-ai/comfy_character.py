"""Local ComfyUI text-to-image and image-to-image adapter. No cloud, no custom/API nodes, no installs."""
import argparse
import base64
import hashlib
import json
import re
import time
import uuid
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, build_opener, ProxyHandler, HTTPRedirectHandler

STYLES={"cartoon":"professional 2D animated character, clean expressive shapes",
        "comic":"professional comic book character illustration, ink contours",
        "render":"stylized high quality 3D character illustration, detailed fabric",
        "realistic":"polished realistic digital character illustration"}
BASE="http://127.0.0.1:8188"
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):raise ValueError("Redirect denied")
OPENER=build_opener(ProxyHandler({}),NoRedirect())
def require(ok,msg):
    if not ok:raise ValueError(msg)
def parse_job(path):
    require(path.stat().st_size<=900000,"Job too large")
    j=json.loads(path.read_text(encoding="utf-8"))
    base={"schema","kind","name","style","traits","composition","reference","seed"}
    require(isinstance(j,dict),"Invalid job")
    require((type(j.get("schema")) is int and j["schema"]==1 and set(j)==base and j["kind"]=="character-img2img") or (type(j.get("schema")) is int and j["schema"]==2 and set(j)==base|{"prompt"} and j["kind"] in ("character-img2img","character-txt2img")),"Invalid job fields")
    require(isinstance(j["style"],str) and j["style"] in STYLES and j["composition"] in ("same","full"),"Invalid job type")
    if j["schema"]==2:require(isinstance(j["prompt"],str) and len(j["prompt"])<=600,"Invalid prompt")
    for k,n in (("name",60),("traits",400)):
        require(isinstance(j[k],str) and len(j[k])<=n,"Invalid text")
    require(type(j["seed"]) is int and 0<=j["seed"]<2**32,"Invalid seed")
    if j["kind"]=="character-txt2img":
        require(j["reference"] is None and j["composition"]=="full" and bool(j["prompt"].strip()),"Text generation requires a prompt and no reference")
        return j,None,None
    require(isinstance(j["reference"],str) and len(j["reference"])<=800000,"Invalid image")
    m=re.fullmatch(r"data:image/(png|jpeg);base64,([A-Za-z0-9+/=]+)",j["reference"])
    require(m is not None,"Invalid image data")
    raw=base64.b64decode(m[2],validate=True)
    require((m[1]=="png" and raw.startswith(bytes.fromhex("89504e470d0a1a0a"))) or (m[1]=="jpeg" and raw.startswith(bytes.fromhex("ffd8ff"))),"Invalid image signature")
    return j,raw,m[1]
def graph(j,checkpoint,filename):
    require(re.fullmatch(r"[A-Za-z0-9_. -]{1,160}\.safetensors",checkpoint) is not None and ".." not in checkpoint,"Use a reviewed local safetensors checkpoint basename")
    text_mode=j["kind"]=="character-txt2img"
    positive=STYLES[j["style"]]+", "+j.get("prompt","")
    if not text_mode:positive+=", same person as reference, preserve facial structure, hairstyle, beard, outfit colors and clothing details, accessories, proportions; "+j["traits"]
    else:positive+=", full-body character, neutral standing pose, both arms visible, clean light plain background, consistent outfit"
    if not text_mode and j["composition"]=="full":positive+=", full-body character illustration, neutral standing pose; missing anatomy is estimated"
    elif not text_mode:positive+=", keep reference framing and pose"
    def n(c,**inputs):return {"class_type":c,"inputs":inputs}
    g={"1":n("CheckpointLoaderSimple",ckpt_name=checkpoint),
      "2":n("LoadImage",image=filename),
      "3":n("VAEEncode",pixels=["2",0],vae=["1",2]),
      "4":n("CLIPTextEncode",clip=["1",1],text=positive),
      "5":n("CLIPTextEncode",clip=["1",1],text="generic substitute face, different hairstyle, different clothing, extra limbs, malformed hands, watermark, text"),
      "6":n("KSampler",model=["1",0],positive=["4",0],negative=["5",0],latent_image=["3",0],seed=j["seed"],steps=24,cfg=6.0,sampler_name="euler",scheduler="normal",denoise=1.0 if text_mode else .45 if j["composition"]=="same" else .65),
      "7":n("VAEDecode",samples=["6",0],vae=["1",2]),
      "8":n("SaveImage",images=["7",0],filename_prefix="VMotionCharacter")}
    if text_mode:
        del g["2"];g["3"]=n("EmptyLatentImage",width=512,height=768,batch_size=1)
    return g
def request(path,data=None,ctype=None,limit=2**20):
    h={"Content-Type":ctype} if ctype else {}
    with OPENER.open(Request(BASE+path,data=data,headers=h),timeout=15) as r:
        raw=r.read(limit+1);require(len(raw)<=limit,"Response too large");return raw
def json_call(path,data=None):
    return json.loads(request(path,None if data is None else json.dumps(data).encode(),"application/json" if data is not None else None))
def run(job,checkpoint,output,timeout=900):
    j,raw,ext=parse_job(job)
    require(output.suffix.lower()==".png" and not output.exists() and output.parent.is_dir(),"New PNG output required")
    # Fixed graph, not arbitrary uploaded workflows.
    graph(j,checkpoint,"placeholder.png")
    options=json_call("/object_info/CheckpointLoaderSimple")
    names=options["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0]
    require(checkpoint in names,"Reviewed checkpoint not installed")
    filename=None
    if raw is not None:
        filename="vmotion-"+uuid.uuid4().hex+"."+("jpg" if ext=="jpeg" else ext)
        boundary=uuid.uuid4().hex
        header=("--"+boundary+"\r\nContent-Disposition: form-data; name=\"image\"; filename=\""+filename+"\"\r\nContent-Type: image/"+ext+"\r\n\r\n").encode()
        upload=json.loads(request("/upload/image",header+raw+("\r\n--"+boundary+"--\r\n").encode(),"multipart/form-data; boundary="+boundary))
        require(upload.get("name")==filename and upload.get("subfolder","")=="" and upload.get("type","input")=="input","Unexpected image receipt")
    prompt=graph(j,checkpoint,filename)
    receipt=json_call("/prompt",{"prompt":prompt,"client_id":uuid.uuid4().hex})
    pid=receipt.get("prompt_id","")
    require(isinstance(pid,str) and re.fullmatch(r"[A-Za-z0-9-]{1,80}",pid) and not receipt.get("node_errors"),"Prompt rejected")
    print(json.dumps({"prompt_id":pid,"state":"queued","local":True}),flush=True)
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        history=json_call("/history/"+pid)
        if pid in history:
            result=history[pid];require(result.get("status",{}).get("status_str")!="error","ComfyUI generation failed")
            images=result.get("outputs",{}).get("8",{}).get("images",[])
            if images:
                item=images[0]
                require(item.get("type")=="output" and isinstance(item.get("filename"),str) and re.fullmatch(r"[A-Za-z0-9_. -]{1,200}\.png",item["filename"]) and item.get("subfolder","")=="","Unexpected output receipt")
                data=request("/view?"+urlencode({"filename":item["filename"],"subfolder":"","type":"output"}),limit=20*1024*1024)
                require(data.startswith(bytes.fromhex("89504e470d0a1a0a")),"PNG output required")
                with output.open("xb") as f:f.write(data)
                return {"sha256":hashlib.sha256(data).hexdigest(),"reference_sha256":hashlib.sha256(raw).hexdigest() if raw is not None else None,"prompt_id":pid,"review_required":True,"publication_authorized":False}
            if result.get("status",{}).get("completed"):raise ValueError("Completed without an image")
        time.sleep(2)
    raise TimeoutError("Polling limit reached; the local ComfyUI job may still be running. Inspect its queue before retrying.")
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("job",type=Path);p.add_argument("checkpoint");p.add_argument("output",type=Path);p.add_argument("--reviewed-local-checkpoint",action="store_true");a=p.parse_args()
    require(a.reviewed_local_checkpoint,"Confirm checkpoint license, local runtime, cost and hardware before execution")
    print(json.dumps(run(a.job,a.checkpoint,a.output),indent=2))
if __name__=="__main__":main()
