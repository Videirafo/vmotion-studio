// Private soundtrack + exact viseme tracks; v1 remains readable.
import {validate as story,cues} from "./story.mjs?v=identity9";
import {validate as diorama} from "./diorama-core.mjs?v=production21";
const check=(v,m)=>{if(!v)throw Error(m)};
export function compileJob(engine,plan,fps=24){check(["story","diorama"].includes(engine)&&[12,24,30].includes(fps),"Motor ou FPS inválido.");const p=structuredClone(engine==="story"?story(plan):diorama(plan));check(engine==="story"?!p.characters.some(c=>c.avatarId):!p.avatarId&&!p.modelId,"Arte pessoal ou modelo privado ainda não transportado no render offline.");const seconds=engine==="story"?p.scenes.reduce((n,s)=>n+s.seconds,0):p.duration;check(seconds<=12,"Render offline: até 12 segundos por trabalho.");const dialogue=engine==="story"?p.scenes.some(s=>s.text.trim()):!!(p.line1.trim()||p.line2.trim());const effects=engine==="story"&&p.scenes.some(s=>["effect","music","ambience"].some(k=>s[k]&&s[k]!=="none"));return {schema:"vmotion.production/1",engine,fps,width:720,height:engine==="story"?1280:720,frames:seconds*fps,audioRequired:dialogue||effects,plan:p}}
export function compileFullJob(engine,plan,fps=24,tracks=[],audio=null){
 const j=compileJob(engine,plan,fps);const duration=j.frames/j.fps,parts=engine==="story"?plan.scenes.map(s=>s.seconds):[duration/2,duration/2];
 check(Array.isArray(tracks)&&tracks.length===parts.length,"Faixas de boca incompletas.");
 const mouth=tracks.map((t,i)=>cues({mouthCues:t||[]},parts[i]));
 if(audio!==null)check(audio&&typeof audio.wav==="string"&&audio.wav.length<=800000&&/^[A-Za-z0-9+/=]+$/.test(audio.wav)&&typeof audio.sha256==="string"&&/^[a-f0-9]{64}$/.test(audio.sha256),"Trilha inválida.");
 check(!j.audioRequired||audio!==null,"Gere e aplique todas as locuções antes de exportar.");
 return {...j,schema:"vmotion.production/2",width:1080,height:engine==="story"?1920:1080,mouth,audio};
}
export function validateJob(j){check(["vmotion.production/1","vmotion.production/2"].includes(j?.schema),"Contrato inválido.");const p=j.schema.endsWith("/2")?compileFullJob(j.engine,j.plan,j.fps,j.mouth,j.audio):compileJob(j.engine,j.plan,j.fps);for(const k of ["width","height","frames","audioRequired"])check(j[k]===p[k],"Metadados divergentes.");return p}
export function frameTime(job,i){check(Number.isInteger(i)&&i>=0&&i<job.frames,"Quadro fora do intervalo.");return i/job.fps}
export function timeline(job){let frame=0;const durations=job.engine==="story"?job.plan.scenes.map(s=>s.seconds):[job.plan.duration/2,job.plan.duration/2];return durations.map((d,i)=>{const start=frame;frame+=d*job.fps;return {index:i,start,end:frame,text:job.engine==="story"?job.plan.scenes[i].text:job.plan["line"+(i+1)]}})}
