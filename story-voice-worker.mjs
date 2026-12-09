// VMotion neural synthesis runs in a dedicated worker; text never enters a request URL/body.
const HF="https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/";
const CDN="https://cdn.jsdelivr.net/npm/";
const files={
 "onnx/model_quantized.onnx":[92361116,"fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478"],
 "tokenizer.json":[3497,"77a02c8e164413299b4b4c403b14f8e0e1c1b727db4d46a09d6327b861060a34"],
 "voices/pf_dora.bin":[522240,"3da7b5b2d91847ebf5646f57631af6ececae3c29a89cd300f06edf9aa6cfe9ee"],
 "voices/pm_alex.bin":[522240,"0175c753f59c54e7fd5a995bedef0c5ff2fb67e0043dd3dcb2ae74ec2acbeb2a"],
 "voices/pm_santa.bin":[522240,"8b012db3185778afe2e45a62cbad69db73021774fe68dda634bcc748a982eede"]
};
const voices=["pf_dora","pm_alex","pm_santa","dora_suave","dora_viva"];
let session,ort,phonemize,vocab,busy=false;const styles=new Map();
const progress=message=>postMessage({type:"progress",message});
async function asset(path){
 const [size,hash]=files[path],url=HF+path;let cache;
 try{cache=await caches.open("vmotion-kokoro-v7")}catch{}
 let response=await cache?.match(url);
 if(!response)response=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer"});
 if(!response.ok)throw Error("Falha no download do modelo ou voz.");
 const copy=response.clone(),data=await response.arrayBuffer();
 const actual=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),v=>v.toString(16).padStart(2,"0")).join("");
 if(data.byteLength!==size||actual!==hash){await cache?.delete(url);throw Error("Integridade do modelo inválida.")}
 try{await cache?.put(url,copy)}catch{}
 return data
}
async function init(){
 if(session)return;
 progress("Carregando motor neural e fonemizador PT-BR…");
 ort=await import(CDN+"onnxruntime-web@1.20.1/dist/ort.wasm.min.mjs");
 const espeak=await import(CDN+"espeak-phonemizer@0.2.0/dist/espeak.mjs");await espeak.initialize(CDN+"espeak-phonemizer@0.2.0/dist/");await espeak.setVoice("pt-br");phonemize=text=>espeak.getPhonemes(text).map(x=>x.phonemes+(x.terminator||""));
 ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=CDN+"onnxruntime-web@1.20.1/dist/";
 vocab=JSON.parse(new TextDecoder().decode(await asset("tokenizer.json"))).model.vocab;
 progress("Carregando modelo neural (92 MB na primeira vez)…");
 session=await ort.InferenceSession.create(new Uint8Array(await asset("onnx/model_quantized.onnx")),{executionProviders:["wasm"],graphOptimizationLevel:"all"});
}
function wave(a){const b=new ArrayBuffer(44+a.length*2),v=new DataView(b),tag=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));tag(0,"RIFF");v.setUint32(4,b.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint32(28,48000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,a.length*2,true);let peak=0;for(const x of a){if(!Number.isFinite(x))throw Error("Áudio inválido.");peak=Math.max(peak,Math.abs(x))}if(peak<.001)throw Error("Áudio vazio.");for(let i=0;i<a.length;i++)v.setInt16(44+i*2,Math.round(a[i]*Math.min(1,.85/peak)*32767),true);return b}
self.onmessage=async({data:j})=>{if(busy)return;busy=true;try{
 if(typeof j.text!=="string"||!j.text.trim()||j.text.length>160||!voices.includes(j.voice))throw Error("Selecione uma voz Kokoro e escreva até 160 caracteres.");
 await init();progress("Gerando a locução em português…");
 const base=j.voice.startsWith("dora_")?"pf_dora":j.voice;
 if(!styles.has(base))styles.set(base,new Float32Array(await asset("voices/"+base+".bin")));
 const ph=(await phonemize(j.text,"pt-br")).join(" ").replaceAll("tʃ","ʧ").replaceAll("dʒ","ʤ");
 const tokens=Array.from(ph).map(c=>vocab[c]).filter(n=>Number.isInteger(n)&&n>0);
 if(!tokens.length||tokens.length>500)throw Error("Texto não pôde ser fonemizado; divida a fala.");
 let speed={question:.99,explain:.98,sad:.90,happy:1.04,surprise:1.06,calm:.94}[j.action]||.98;
 if(j.voice==="dora_suave")speed*=.92;if(j.voice==="dora_viva")speed*=1.08;
 const style=styles.get(base).slice(tokens.length*256,(tokens.length+1)*256);
 const output=await session.run({input_ids:new ort.Tensor("int64",BigInt64Array.from([0,...tokens,0],BigInt),[1,tokens.length+2]),style:new ort.Tensor("float32",style,[1,256]),speed:new ort.Tensor("float32",Float32Array.of(speed),[1])});
 const a=output[session.outputNames[0]].data;
 if(a.length>24_000*12)throw Error("Fala acima de 12 segundos. Divida em duas cenas.");
 const wav=wave(a);postMessage({type:"result",wav},[wav]);
 }catch(e){postMessage({type:"error",message:String(e?.message||e).slice(0,350)})}finally{busy=false}};
