"""Generate private browser voice bundles using the reviewed HyperVideiraSkill Piper adapter."""
import argparse,base64,json,sys
from pathlib import Path
import tempfile

def require(ok,msg):
    if not ok:raise ValueError(msg)

def validate(p):
    require(isinstance(p,dict) and p.get("schema")==1 and isinstance(p.get("characters"),list) and len(p["characters"])==2,"Invalid story")
    scenes=p.get("scenes")
    require(isinstance(scenes,list) and 1<=len(scenes)<=12,"Invalid scenes")
    for s in scenes:
        require(isinstance(s,dict) and type(s.get("seconds")) is int and 2<=s["seconds"]<=12 and type(s.get("speaker")) is int and s["speaker"] in (0,1),"Invalid scene")
        require(isinstance(s.get("text"),str) and 0<len(s["text"].strip())<=160 and all(ord(c)>=32 for c in s["text"]),"Invalid dialogue")
    require(sum(s["seconds"] for s in scenes)<=60,"Story exceeds 60 seconds")
    return scenes

def generate(plan,engine,models,piper,output):
    scenes=validate(plan)
    require(not output.exists() and output.parent.is_dir() and output.suffix==".json","New private JSON required")
    engine=engine.resolve(strict=True)
    require((engine/"scripts/neural_voice.py").is_file(),"Reviewed HyperVideiraSkill required")
    sys.path.insert(0,str(engine))
    from scripts.neural_voice import synthesize
    receipts=[]
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        for i,s in enumerate(scenes):
            source=models[s["speaker"]].resolve(strict=True)
            m=json.loads(source.read_text(encoding="utf-8"))
            speech={"language":"pt-BR","model":m["model"],"fps":30,"frames":s["seconds"]*30,"segments":[{"start":0,"end":s["seconds"]*30,"text":s["text"],"delivery":"neutral"}]}
            wav=Path(folder)/f"scene-{i}.wav"
            report=synthesize(speech,source.parent,wav,piper)
            receipts.append(dict(text=s["text"],seconds=s["seconds"],speaker=s["speaker"],wav=base64.b64encode(wav.read_bytes()).decode("ascii"),sha256=report["audio_sha256"]))
    data={"schema":1,"scenes":receipts,"listening_approved":False,"phonemes_aligned":False}
    raw=json.dumps(data,ensure_ascii=False).encode()
    require(len(raw)<=12*1024*1024,"Bundle exceeds browser limit")
    with output.open("xb") as f:f.write(raw)
    return {"scenes":len(receipts),"bytes":len(raw),"distinct_model_plans":models[0].resolve()!=models[1].resolve(),"listening_approved":False}
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("story",type=Path);p.add_argument("engine",type=Path);p.add_argument("model_a",type=Path);p.add_argument("model_b",type=Path);p.add_argument("piper",type=Path);p.add_argument("output",type=Path)
    a=p.parse_args();require(a.story.stat().st_size<=32000,"Story too large")
    print(json.dumps(generate(json.loads(a.story.read_text(encoding="utf-8")),a.engine,[a.model_a,a.model_b],a.piper,a.output)))
if __name__=="__main__":main()
