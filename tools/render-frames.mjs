// Local CDP frame exporter; run against an isolated Chrome instance on loopback.
import {readFileSync,writeFileSync,mkdirSync,statSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {validateJob} from "../production-job.mjs";
const [port,url,src,out]=process.argv.slice(2);
if(!/^\d{1,5}$/.test(port||"")||+port<1024||+port>65535||!/^http:\/\/127\.0\.0\.1:\d{1,5}\/offline-render\.html$/.test(url||""))throw Error("Use CDP e página offline em loopback.");
if(statSync(src).size>1500000)throw Error("Job too large");
const job=validateJob(JSON.parse(readFileSync(src,"utf8")));mkdirSync(out,{recursive:false});
const pages=await(await fetch("http://127.0.0.1:"+port+"/json/list",{signal:AbortSignal.timeout(5000)})).json();
const page=pages.find(p=>p.type==="page"&&p.url==="about:blank");if(!page)throw Error("Use um Chrome de QA isolado, com aba about:blank.");
const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});let seq=0;const pending=new Map();ws.onmessage=e=>{const d=JSON.parse(e.data);if(pending.has(d.id)){pending.get(d.id)(d);pending.delete(d.id)}};
async function send(method,params){const id=++seq;const result=await new Promise((res,rej)=>{const timer=setTimeout(()=>{pending.delete(id);rej(Error("CDP timeout"))},15000);pending.set(id,d=>{clearTimeout(timer);res(d)});ws.send(JSON.stringify({id,method,params}))});if(result.error)throw Error(result.error.message);return result.result}
async function ev(expression){const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
try{await send("Page.navigate",{url});let ready=false;for(let i=0;i<80;i++){try{ready=await ev("!!window.vmotionFrames")}catch{}if(ready)break;await new Promise(r=>setTimeout(r,200))}if(!ready)throw Error("Motor offline indisponível.");
await ev("vmotionFrames.open("+JSON.stringify({...job})+")");const first=await ev("vmotionFrames.draw(0)");const hashes=[];let bytes=0;
for(let i=0;i<job.frames;i++){const data=await ev("vmotionFrames.draw("+i+")");if(!data.startsWith("data:image/png;base64,"))throw Error("Frame inválido");const b=Buffer.from(data.slice(22),"base64");bytes+=b.length;if(bytes>256*1024*1024||b.length>5*1024*1024)throw Error("Frame too large");writeFileSync(join(out,"frame-"+String(i).padStart(5,"0")+".png"),b,{flag:"wx"});hashes.push(createHash("sha256").update(b).digest("hex"))}
const replay=await ev("vmotionFrames.draw(0)");if(first!==replay)throw Error("Repetição do quadro divergente.");writeFileSync(join(out,"frames.json"),JSON.stringify({schema:1,width:job.width,height:job.height,fps:job.fps,frames:job.frames,audioRequired:job.audioRequired,hashes,firstFrameReplay:true}),{flag:"wx"});console.log("FRAME_SEQUENCE_PASS",job.engine,job.frames);
}finally{ws.close()}
