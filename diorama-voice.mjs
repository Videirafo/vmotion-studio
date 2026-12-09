import {synthesize,getClip,putClip} from "./story-voice-client.mjs?v=direct7";
export function createDialogue(){
 let ctx=null,clips=[null,null],sources=[],signature="";
 const key=p=>JSON.stringify([p.line1,p.voice1,p.line2,p.voice2]);
 const segment=(p,i)=>({text:p["line"+(i+1)].trim(),action:"explain",voice:p["voice"+(i+1)]});
 function reset(p){if(signature!==key(p)){stop();clips=[null,null];signature=key(p)}}
 async function prepare(p,generate,status=()=>{}){reset(p);if(!p.line1.trim()&&!p.line2.trim())return true;ctx??=new AudioContext();await ctx.resume();for(let i=0;i<2;i++){const s=segment(p,i);if(!s.text){clips[i]=null;continue}if(!clips[i]){let raw;try{raw=await getClip(s,s.voice)}catch{}if(!raw&&generate){raw=await synthesize(s.text,s.voice,s.action,m=>status("Fala "+(i+1)+": "+m));try{await putClip(s,s.voice,raw)}catch{}}if(raw)clips[i]=await ctx.decodeAudioData(raw.slice(0))}if(clips[i]&&clips[i].duration>p.duration/2+.02)throw Error("Fala "+(i+1)+" excede metade da duração. Aumente a cena ou encurte o texto.")}
 return ready(p)}
 function ready(p){return [0,1].every(i=>!segment(p,i).text||clips[i]&&clips[i].duration<=p.duration/2+.02)}
 function stop(){for(const s of sources){try{s.stop()}catch{}s.disconnect()}sources=[]}
 function start(p,t=0,dest=null){stop();if(!ctx)return;const base=ctx.currentTime+.08;for(let i=0;i<2;i++){const b=clips[i],at=i*p.duration/2,skip=Math.max(0,t-at);if(!b||skip>=b.duration)continue;const s=ctx.createBufferSource();s.buffer=b;s.connect(dest||ctx.destination);s.start(base+Math.max(0,at-t),skip);sources.push(s)}return .08}
 function meter(p,t,i){const b=clips[i],local=t-i*p.duration/2;if(!b||local<0||local>=b.duration)return 0;const a=b.getChannelData(0),n=Math.floor(local*b.sampleRate);let sum=0,count=0;for(let k=n;k<Math.min(a.length,n+Math.round(b.sampleRate*.035));k+=4){sum+=a[k]**2;count++}return Math.min(1,Math.sqrt(sum/Math.max(1,count))*5)}
 return {prepare,ready,start,stop,reset,meter,parts:p=>[0,1].map(i=>({text:segment(p,i).text,seconds:p.duration/2,buffer:clips[i]})),destination:()=>ctx?.createMediaStreamDestination(),has:()=>clips.some(Boolean)};
}
