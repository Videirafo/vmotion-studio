export function validateTrack(d){
 const keys=(o,n)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===n.length&&n.every(k=>Object.hasOwn(o,k));
 const vec=(v,n,b)=>Array.isArray(v)&&v.length===n&&v.every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=b);
 if(!keys(d,['schema','transport','remote_execution','poses'])||d.schema!==1||d.transport!=='offline'||d.remote_execution!==false||!Array.isArray(d.poses)||!d.poses.length||d.poses.length>10000)throw Error('Contrato inválido');
 let last=-1;
 const poses=d.poses.map(p=>{
 if(!keys(p,['ms','position','quaternion'])||!Number.isInteger(p.ms)||p.ms<=last||p.ms>3600000||!vec(p.position,3,10000)||!vec(p.quaternion,4,1)||Math.abs(p.quaternion.reduce((s,x)=>s+x*x,0)-1)>.001)throw Error('Pose inválida');
 last=p.ms;return {ms:p.ms,position:[...p.position],quaternion:[...p.quaternion]};
 });return {schema:1,transport:'offline',remote_execution:false,poses};
}
const unit=q=>{const n=Math.hypot(...q);return q.map(x=>x/n)};
export function sampleTrack(track,ms){
 if(!Number.isFinite(ms))throw Error('Tempo inválido');
 const p=track.poses;
 let lo=0,hi=p.length-1;
 ms=Math.max(p[0].ms,Math.min(ms,p[hi].ms));
 while(hi-lo>1){const mid=(hi+lo)>>1;if(p[mid].ms<=ms)lo=mid;else hi=mid}
 const a=p[lo],b=p[hi],t=b.ms===a.ms?0:(ms-a.ms)/(b.ms-a.ms);
 const u=unit(a.quaternion);let v=unit(b.quaternion),dot=u.reduce((s,x,i)=>s+x*v[i],0);
 if(dot<0){v=v.map(x=>-x);dot=-dot}
 dot=Math.min(1,dot);
 const q=dot>.9995?u.map((x,i)=>x+t*(v[i]-x)):(()=>{const angle=Math.acos(dot),den=Math.sin(angle);return u.map((x,i)=>(Math.sin((1-t)*angle)*x+Math.sin(t*angle)*v[i])/den)})();
 return {ms,position:a.position.map((x,i)=>x+t*(b.position[i]-x)),quaternion:unit(q)};
}
