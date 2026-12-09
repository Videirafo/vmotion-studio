// Browser-only project registry. Personal images remain in the separate avatar library.
const KEY="vmotion-local-projects-v1";
const ID=/^[a-z0-9-]{1,60}$/;
export function projects(){try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v.filter(p=>p&&ID.test(p.id)&&["2d","3d","diorama"].includes(p.kind)&&typeof p.title==="string"&&p.data&&typeof p.data==="object").slice(0,30):[]}catch{return []}}
export function projectById(id,kind){return projects().find(p=>p.id===id&&p.kind===kind)||null}
export function requestedProject(kind){return projectById(new URLSearchParams(location.search).get("project")||"",kind)}
export function saveProject(kind,title,data,id=null){if(!["2d","3d","diorama"].includes(kind)||typeof title!=="string"||!title.trim()||title.length>100||!data||typeof data!=="object"||JSON.stringify(data).length>32000)throw Error("Projeto inválido");const old=projects();if(id&&!old.some(p=>p.id===id&&p.kind===kind))throw Error("Projeto não encontrado");if(!id&&old.length>=30)throw Error("Limite de 30 projetos. Exclua um antes.");const p={id:id||crypto.randomUUID(),kind,title:title.trim(),data,updated:Date.now()};localStorage.setItem(KEY,JSON.stringify([p,...old.filter(x=>x.id!==p.id)]));return p}
export function deleteProject(id){localStorage.setItem(KEY,JSON.stringify(projects().filter(p=>p.id!==id)))}
