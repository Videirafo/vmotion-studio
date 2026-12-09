// Shared, bounded production envelope for the existing native editors.
import {validate as story} from "./story.mjs?v=identity9";
import {validate as diorama} from "./diorama-core.mjs?v=production21";
const check=(v,m)=>{if(!v)throw Error(m)};
export function compileJob(engine,plan,fps=24){
 check(["story","diorama"].includes(engine)&&[12,24,30].includes(fps),"Motor ou FPS inválido.");
 const p=structuredClone(engine==="story"?story(plan):diorama(plan));
 check(engine==="story"?!p.characters.some(c=>c.avatarId):!p.avatarId&&!p.modelId,"O render offline inicial não transporta mídia privada. Use personagens originais ou exporte no editor.");
 const seconds=engine==="story"?p.scenes.reduce((n,s)=>n+s.seconds,0):p.duration;
 check(seconds<=12,"Primeiro render offline: até 12 segundos por trabalho.");
 const dialogue=engine==="story"?p.scenes.some(s=>s.text.trim()):!!(p.line1.trim()||p.line2.trim());
 const effects=engine==="story"&&p.scenes.some(s=>["effect","music","ambience"].some(k=>s[k]&&s[k]!=="none"));
 return {schema:"vmotion.production/1",engine,fps,width:720,height:engine==="story"?1280:720,frames:seconds*fps,audioRequired:dialogue||effects,plan:p};
}
export function validateJob(j){check(j?.schema==="vmotion.production/1","Contrato inválido.");const p=compileJob(j.engine,j.plan,j.fps);for(const k of ["width","height","frames","audioRequired"])check(j[k]===p[k],"Metadados divergentes.");return p}
export function frameTime(job,i){check(Number.isInteger(i)&&i>=0&&i<job.frames,"Quadro fora do intervalo.");return i/job.fps}
