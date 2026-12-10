export const PIN="944be8a2ee6c43e3230e4d4366b8932dc66fba04";
const checks=["cost","evidence","privacy","scope","security","tests"];
export function readGuidance(x){
 if(!x||x.schema!=="videira.creative-guidance/1"||x.skill_revision!==PIN||x.decision!=="REVIEW_REQUIRED"||x.dispatch!==false||x.rendered!==false||!Array.isArray(x.patterns)||x.patterns.length<1||x.patterns.length>8||!x.patterns.every(v=>typeof v==="string"&&/^[a-z0-9-]{1,64}$/.test(v))||typeof x.instruction!=="string"||x.instruction.length>16000||!Array.isArray(x.deliverables)||x.deliverables.length>8||!x.deliverables.every(v=>typeof v==="string"&&v.length<=2000)||!Array.isArray(x.acceptance)||x.acceptance.length!==6||[...x.acceptance].sort().join(",")!==checks.join(","))throw Error("Orientação incompatível com a revisão homologada.");
 return {patterns:x.patterns.slice(),instruction:x.instruction,deliverables:x.deliverables.slice(),acceptance:checks.slice(),revision:PIN};
}
export function attach(root=document){
 const file=root.getElementById("hyper-guidance-file"),out=root.getElementById("hyper-guidance-output"),status=root.getElementById("hyper-guidance-status"),clear=root.getElementById("hyper-guidance-clear");
 if(!file||!out||!status||!clear)return;
 let revision=0;
 function reset(){revision++;file.value="";out.textContent="";status.textContent="Nenhuma orientação carregada.";}
 clear.addEventListener("click",reset);
 file.addEventListener("change",async()=>{const token=++revision;out.textContent="";try{const f=file.files[0];if(!f||f.size>32768)throw Error("Selecione um JSON de até 32 KiB.");const report=readGuidance(JSON.parse(await f.text()));if(token!==revision)return;out.textContent=[report.patterns.join(" · "),report.instruction,...report.deliverables, "Revisar: "+report.acceptance.join(", ")].join("\n\n");status.textContent="Revisão "+report.revision.slice(0,12)+" · somente orientação.";}catch(e){if(token===revision)status.textContent=e.message;}});
}
if(typeof document!=="undefined")attach();
