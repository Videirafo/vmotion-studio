// Private local story snapshots. No network or server storage.
import {validate,cues} from "./story.mjs?v=audit8";
import {validAvatar} from "./puppet.mjs?v=identity3";
const MAX=14*1024*1024,ID=/^[a-f0-9-]{36}$/;
function check(ok,message){if(!ok)throw Error(message)}
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
function to64(b){let s="";const a=new Uint8Array(b);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
function from64(s){check(typeof s==="string"&&s.length<=800000&&/^[A-Za-z0-9+/=]+$/.test(s),"Áudio inválido.");return Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer}
export function pcm(b){
 const rate=24000,n=Math.ceil(b.duration*rate);check(n>0&&n<=288600,"Áudio acima de 12 segundos.");
 const raw=new ArrayBuffer(44+n*2),v=new DataView(raw),tag=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 tag(0,"RIFF");v.setUint32(4,raw.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,n*2,true);
 const channels=Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i));for(let i=0;i<n;i++){const x=i*b.sampleRate/rate,j=Math.min(b.length-1,Math.floor(x)),k=Math.min(b.length-1,j+1),f=x-Math.floor(x);let y=0;for(const a of channels)y+=(a[j]*(1-f)+a[k]*f)/channels.length;check(Number.isFinite(y),"Amostra inválida.");v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,y))*32767),true)}return raw
}
export async function pack(plan,audio,mouth,assets=[]){
 const p=structuredClone(validate(plan));const clips=[];for(let i=0;i<p.scenes.length;i++){const b=audio[i];if(!b){clips.push(null);continue}check(b.duration<=p.scenes[i].seconds+.025,"Áudio excede cena.");const raw=pcm(b),v=mouth[i]||[];cues({mouthCues:v},b.duration);clips.push({wav:to64(raw),sha256:await hash(raw),mouth:v})}
 const ids=new Set(p.characters.map(c=>c.avatarId).filter(Boolean));const selected=assets.filter(a=>ids.has(a.id)&&a.kind==="full-character"&&a.rig&&validAvatar(a));check(selected.length===ids.size,"Arte pessoal ausente. Reimporte antes de salvar.");
 const result={schema:1,kind:"vmotion-story-package",plan:p,clips,assets:structuredClone(selected)};check(JSON.stringify(result).length<=MAX,"Projeto acima do limite.");return result
}
export async function unpack(data,ctx){
 check(data&&data.schema===1&&data.kind==="vmotion-story-package"&&JSON.stringify(data).length<=MAX,"Pacote inválido.");const p=validate(data.plan);
 check(Array.isArray(data.clips)&&data.clips.length===p.scenes.length&&Array.isArray(data.assets)&&data.assets.length<=2,"Pacote incompleto.");
 const ids=new Set(p.characters.map(c=>c.avatarId).filter(Boolean));check(data.assets.length===ids.size&&new Set(data.assets.map(a=>a.id)).size===ids.size&&data.assets.every(a=>validAvatar(a)&&a.kind==="full-character"&&a.rig&&ids.has(a.id)),"Arte pessoal inválida.");
 const audio=[],mouth=[];for(const [i,c] of data.clips.entries()){if(c===null){audio.push(null);mouth.push(null);continue}const b=from64(c.wav);check(await hash(b)===c.sha256,"Hash de áudio inválido.");const v=new DataView(b);check(b.byteLength>=44&&v.getUint32(0)===0x52494646&&v.getUint32(8)===0x57415645&&v.getUint16(20,true)===1&&v.getUint16(22,true)===1&&v.getUint32(24,true)===24000&&v.getUint16(34,true)===16&&v.getUint32(40,true)===b.byteLength-44,"WAV inválido.");check((b.byteLength-44)/48000<=p.scenes[i].seconds+.025,"Áudio excede cena.");const decoded=await ctx.decodeAudioData(b);audio.push(decoded);mouth.push(cues({mouthCues:c.mouth},decoded.duration))}return {plan:structuredClone(p),audio,mouth,assets:structuredClone(data.assets)}
}
function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open("vmotion-story-projects",1);r.onupgradeneeded=()=>{r.result.createObjectStore("stories",{keyPath:"id"});r.result.createObjectStore("catalog",{keyPath:"id"})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function transaction(names,mode,fn){const d=await db();try{return await new Promise((res,rej)=>{const t=d.transaction(names,mode);let value;try{fn(t,x=>value=x)}catch(e){t.abort();rej(e)}t.oncomplete=()=>res(value);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||Error("Operação cancelada."))})}finally{d.close()}}
export async function listStories(){return transaction(["catalog"],"readonly",(t,set)=>{const r=t.objectStore("catalog").getAll();r.onsuccess=()=>set(r.result.sort((a,b)=>b.updated-a.updated))})}
export async function loadStory(id){check(ID.test(id),"Projeto inválido.");return transaction(["stories"],"readonly",(t,set)=>{const r=t.objectStore("stories").get(id);r.onsuccess=()=>set(r.result?.data||null)})}
export async function saveStory(id,data){check(data?.kind==="vmotion-story-package"&&JSON.stringify(data).length<=MAX,"Pacote inválido.");if(id)check(ID.test(id),"ID inválido.");id=id||crypto.randomUUID();const updated=Date.now();return transaction(["stories","catalog"],"readwrite",(t,set)=>{const c=t.objectStore("catalog"),s=t.objectStore("stories"),r=c.getAllKeys();r.onsuccess=()=>{if(r.result.length>=20&&!r.result.includes(id)){t.abort();return}c.put({id,title:data.plan.title||"Sem título",updated,scenes:data.plan.scenes.length,voiced:data.clips.filter(Boolean).length});s.put({id,data});set(id)}})}
export async function deleteStory(id){check(ID.test(id),"ID inválido.");return transaction(["stories","catalog"],"readwrite",t=>{t.objectStore("stories").delete(id);t.objectStore("catalog").delete(id)})}
