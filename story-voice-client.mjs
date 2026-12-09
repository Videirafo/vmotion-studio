// Local browser voice worker client and bounded persistent WAV cache.
let worker=null,job=null;
export function synthesize(text,voice,action,onProgress=()=>{}){
 if(job)return Promise.reject(Error("Já existe uma locução em geração."));
 if(!["pf_dora","pm_alex","pm_santa","dora_suave","dora_viva"].includes(voice))return Promise.reject(Error("Faber está disponível na demonstração. Escolha Alex, Dora ou Santa para gerar novas falas."));
 return new Promise((resolve,reject)=>{
  const finish=(err,buffer)=>{clearTimeout(job?.timeout);job=null;if(err){worker?.terminate();worker=null;reject(err)}else resolve(buffer)};
  try{worker??=new Worker(new URL("./story-voice-worker.mjs?v=direct7",import.meta.url),{type:"module"});job={timeout:setTimeout(()=>finish(Error("Tempo limite do motor. Tente novamente com uma fala curta.")),240000)};worker.onmessage=({data:d})=>{if(d.type==="progress")onProgress(d.message);else if(d.type==="result"&&d.wav instanceof ArrayBuffer)finish(null,d.wav);else if(d.type==="error")finish(Error(d.message))};worker.onerror=()=>finish(Error("Motor neural indisponível neste navegador ou rede."));worker.postMessage({text,voice,action})}catch(e){finish(e)}
 })
}
const key=(s,voice)=>JSON.stringify([s.text,voice,s.action]);
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open("vmotion-neural-audio",1);r.onupgradeneeded=()=>r.result.createObjectStore("clips",{keyPath:"key"});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
export async function getClip(s,voice){const d=await db();try{return await new Promise((res,rej)=>{const r=d.transaction("clips").objectStore("clips").get(key(s,voice));r.onsuccess=()=>res(r.result?.wav||null);r.onerror=()=>rej(r.error)})}finally{d.close()}}
export async function putClip(s,voice,wav){if(!(wav instanceof ArrayBuffer)||wav.byteLength>600000)throw Error("Áudio inválido");const d=await db();try{await new Promise((res,rej)=>{const t=d.transaction("clips","readwrite"),store=t.objectStore("clips");store.put({key:key(s,voice),wav,at:Date.now()});const r=store.getAll();r.onsuccess=()=>{const entries=r.result.sort((a,b)=>b.at-a.at);for(const v of entries.slice(0+24))store.delete(v.key)};t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}finally{d.close()}}
