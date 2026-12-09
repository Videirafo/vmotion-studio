// Existing Compute Lab synthetic motion contract, deliberately lossy gesture mapping.
export function importComputeMotion(input){
 if(input?.schema!=="videira.motion.v1"||input.fps!==24||input.units!=="m"||input.axes!=="Z up"||input.character?.id!=="synthetic-demo"||!Array.isArray(input.frames)||input.frames.length<24||input.frames.length>2160)throw Error("Movimento experimental incompatível.");
 const frames=input.frames;for(const [i,f] of frames.entries()){if(!Number.isFinite(f?.time_s)||Math.abs(f.time_s-i/24)>1e-6||!["right_hand","right_elbow"].every(k=>Array.isArray(f.joints?.[k])&&f.joints[k].length===3&&f.joints[k].every(v=>Number.isFinite(v)&&Math.abs(v)<=10)))throw Error("Amostra inválida.")}
 const n=Math.min(60,frames.length);return Array.from({length:n},(_,i)=>{const f=frames[Math.round(i*(frames.length-1)/(n-1))];return +Math.max(0,Math.min(1,(f.joints.right_hand[2]-f.joints.right_elbow[2]+.24)/.48)).toFixed(4)});
}
export function gestureAt(keys,u){if(!keys?.length)return null;const t=Math.max(0,Math.min(1,u))*(keys.length-1),i=Math.floor(t);return keys[i]+(keys[Math.min(i+1,keys.length-1)]-keys[i])*(t-i)}
export function facialAt(t,level,expression){const blink=Math.max(0,1-Math.abs((t%3.1)-2.8)/.09);return {blink:1-.93*blink,jaw:.025+.075*level,brow:expression==="surprise"?.16:expression==="happy"?.08:0,tilt:Math.sin(t*2)*.035}}
