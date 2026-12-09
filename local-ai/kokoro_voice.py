"""Local Kokoro PT-BR voice bank, fixed verified v1.1 assets. CPU, no network."""
import argparse,base64,hashlib,json,subprocess,tempfile,wave
from pathlib import Path
VOICES=("pf_dora","pm_alex","pm_santa")
ASSETS={"kokoro-v1.0.int8.onnx":"ae315a79b623f244700e4afb9246c46a26066782e049ba174bf3ba433970ee9c","voices-v1.0.bin":"bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d"}
SPEED={"question":.99,"explain":.98,"sad":.90,"happy":1.04,"surprise":1.06,"calm":.94}
class VoiceBank:
 def __init__(self,root):
  import onnxruntime as ort
  from kokoro_onnx import Kokoro
  for name,digest in ASSETS.items():
   with (root/name).open("rb") as f:
    if hashlib.file_digest(f,"sha256").hexdigest()!=digest:raise ValueError("Model digest mismatch")
  opts=ort.SessionOptions();opts.intra_op_num_threads=2;opts.inter_op_num_threads=1
  self.session=ort.InferenceSession(str(root/"kokoro-v1.0.int8.onnx"),sess_options=opts,providers=["CPUExecutionProvider"])
  if {i.name:i.type for i in self.session.get_inputs()}!={"input_ids":"tensor(int64)","style":"tensor(float)","speed":"tensor(float)"}:raise ValueError("Unexpected graph")
  self.engine=Kokoro.from_session(self.session,str(root/"voices-v1.0.bin"))
 def samples(self,text,voice,action):
  import numpy as np
  if voice not in VOICES or not isinstance(text,str) or not 0<len(text.strip())<=160:raise ValueError("Invalid voice or dialogue")
  phonemes=self.engine.tokenizer.phonemize(text,"pt-br")
  tokens=self.engine.tokenizer.tokenize(phonemes)
  if not 0<len(tokens)<=500:raise ValueError("Phoneme length")
  a=self.session.run(None,{"input_ids":np.asarray([[0,*tokens,0]],dtype=np.int64),"style":np.asarray(self.engine.get_voice_style(voice)[len(tokens)],dtype=np.float32),"speed":np.asarray([SPEED.get(action,.98)],dtype=np.float32)})[0].reshape(-1)
  if not np.isfinite(a).all() or len(a)==0 or np.max(np.abs(a))<.001:raise ValueError("Invalid audio")
  # Trim only low-energy exterior silence; add short lead and tail, no time stretching.
  active=np.flatnonzero(np.abs(a)>.008)
  if len(active)==0:raise ValueError("Silent audio")
  a=a[max(0,active[0]-720):min(len(a),active[-1]+960)]
  return np.concatenate([np.zeros(1920),a,np.zeros(2880)])
 def wav(self,text,voice,action,seconds):
  import numpy as np,io
  a=self.samples(text,voice,action)
  if len(a)>seconds*24000:raise ValueError("Speech exceeds scene: extend duration")
  f=io.BytesIO()
  with wave.open(f,"wb") as w:
   w.setparams((1,2,24000,0,"NONE","not compressed"));w.writeframes((np.clip(a,-1,1)*32767).astype("<i2").tobytes())
  return f.getvalue()
def bundle(plan,bank):
 from story_voice import validate
 scenes=validate(plan)
 result=[]
 for s in scenes:
  voice=plan["characters"][s["speaker"]].get("voice",VOICES[1 if s["speaker"]==0 else 0])
  raw=bank.wav(s["text"],voice,s.get("action","calm"),s["seconds"])
  result.append(dict(text=s["text"],seconds=s["seconds"],speaker=s["speaker"],voice=voice,wav=base64.b64encode(raw).decode(),sha256=hashlib.sha256(raw).hexdigest()))
 return dict(schema=1,scenes=result,listening_approved=False,phonemes_aligned=False)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("story",type=Path);p.add_argument("model_dir",type=Path);p.add_argument("output",type=Path);a=p.parse_args()
 if a.story.stat().st_size>32000 or a.output.exists():raise ValueError("Bounded story and new output required")
 result=bundle(json.loads(a.story.read_text()),VoiceBank(a.model_dir));raw=json.dumps(result,ensure_ascii=False).encode()
 if len(raw)>12*1024*1024:raise ValueError("Bundle too large")
 with a.output.open("xb") as f:f.write(raw)
 print("Generated",len(result["scenes"]),"scenes; listening review required")
