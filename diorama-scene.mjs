import * as T from "./3d/three.module.js";
import {sample} from "./diorama-core.mjs";
export function makeDiorama(p){
 const scene=new T.Scene();scene.background=new T.Color("#ffffff");
 const toon=p.look!=="pixel",outline=toon;
 const mat=new Map(),gradient=new T.DataTexture(new Uint8Array([85,160,255]),3,1,T.RedFormat);gradient.minFilter=gradient.magFilter=T.NearestFilter;gradient.needsUpdate=true;
 function material(c){if(!mat.has(c))mat.set(c,toon?new T.MeshToonMaterial({color:c,gradientMap:gradient}):new T.MeshStandardMaterial({color:c,roughness:.86}));return mat.get(c)}
 const ink=new T.MeshBasicMaterial({color:"#292a36",side:T.BackSide});
 function mesh(parent,geo,color,x,y,z,edge=true){const m=new T.Mesh(geo,material(color));m.position.set(x,y,z);parent.add(m);if(outline&&edge){const shell=new T.Mesh(geo,ink);shell.scale.setScalar(1.045);m.add(shell)}return m}
 const box=(o,w,h,d,c,x,y,z,e=true)=>mesh(o,new T.BoxGeometry(w,h,d),c,x,y,z,e);
 const ball=(o,r,c,x,y,z)=>mesh(o,new T.SphereGeometry(r,12,8),c,x,y,z);
 const cyl=(o,r,h,c,x,y,z,r2=r)=>mesh(o,new T.CylinderGeometry(r,r2,h,12),c,x,y,z);
 const group=(o,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);o.add(g);return g};
 box(scene,6,.42,5.4,"#5c514b",0,-.29,0);box(scene,6,.17,5.4,p.world==="space"?"#a6a4b3":p.world==="pool"?"#dac9a8":"#b1be91",0,-.005,0,false);
 // rear half reserved for furniture; front half reserved for the cast
 function tree(x,z){cyl(scene,.12,1.0,"#785d44",x,.58,z);ball(scene,.49,"#608c58",x,1.23,z);ball(scene,.35,"#85a76b",x+.2,1.52,z)}
 function table(x,z){cyl(scene,.42,.12,"#ae7955",x,.68,z);cyl(scene,.08,.6,"#5e5149",x,.31,z);for(const dx of [-.64,.64]){box(scene,.4,.12,.4,"#d1aa78",x+dx,.37,z);for(const a of [-.14,.14])for(const b of [-.14,.14])box(scene,.06,.34,.06,"#725b49",x+dx+a,.18,z+b)}}
 function house(x,z,c){box(scene,2.2,1.65,1.25,c,x,.90,z);const roof=mesh(scene,new T.ConeGeometry(1.67,.64,4),"#8c5c53",x,2.02,z);roof.rotation.y=Math.PI/4;box(scene,.5,.91,.05,"#594d48",x,.56,z+.65);for(const a of [-.73,.73])box(scene,.48,.47,.07,"#b6d6d8",x+a,1.11,z+.66)}
 const moving=[];
 switch(p.world){
 case"cafe":house(-1.35,-1.65,"#dfb98a");table(1.65,-1.15);for(let i=0;i<6;i++)box(scene,.35,.11,.27,i%2?"#d98165":"#e8cf9e",-2.25+i*.36,1.48,-.96);break;
 case"park":tree(-2.1,-1.8);tree(2.0,-1.65);box(scene,2,.16,.47,"#b3895e",0,.4,-1.2);box(scene,2,.47,.12,"#b3895e",0,.7,-1.42);for(const x of [-.8,.8])box(scene,.12,.35,.36,"#4b5754",x,.2,-1.2);break;
 case"pool":box(scene,4.85,.13,2.35,"#e8e4d7",0,.10,-1.48);box(scene,4.6,.11,2.12,"#63b4cb",0,.15,-1.48);for(const z of [-2.15,-.83])for(let i=0;i<15;i++)box(scene,.24,.024,.045,i%2?"#f3ddd2":"#4b7298",-2.1+i*.3,.22,z,false);for(let i=0;i<7;i++){const r=box(scene,.4,.015,.025,"#b5e2df",-1.8+i*.6,.18,-1.2);moving.push(r)}for(const x of [-2.35,2.35]){box(scene,.13,.85,.13,"#f1eee4",x,.52,-1.25);box(scene,.35,.10,.13,"#f1eee4",x,.92,-1.25)}break;
 case"market":for(const x of [-1.65,1.65]){box(scene,2.1,.7,.65,"#91624e",x,.44,-1.7);for(const d of [-.95,.95])box(scene,.09,1.1,.09,"#654d45",x+d,1.12,-1.7);for(let i=0;i<6;i++)box(scene,.35,.12,.95,i%2?"#ecbf74":"#b96762",x-.875+i*.35,1.7,-1.7);for(let i=0;i<5;i++)ball(scene,.13,i%2?"#db8d50":"#93a56a",x-.7+i*.34,.94,-1.6)}break;
 case"clinic":house(0,-1.65,"#d7e2de");box(scene,.22,.6,.06,"#519e96",0,1.31,-.99);box(scene,.6,.22,.06,"#519e96",0,1.31,-.98);for(const x of [-2.35,2.35]){cyl(scene,.23,.4,"#a77a5f",x,.28,-1.35);ball(scene,.34,"#729e76",x,.69,-1.35)}break;
 case"space":box(scene,3.4,.95,1.5,"#b9bdc8",0,.56,-1.65);for(let i=0;i<3;i++)box(scene,.62,.4,.07,"#506e91",-.94+i*.94,.71,-.86);const mast=cyl(scene,.08,1.2,"#7d8291",1.1,1.6,-1.65);const dish=mesh(scene,new T.CylinderGeometry(.5,.18,.16,16),"#d7dbe1",1.1,2.25,-1.65);dish.rotation.z=.65;moving.push(dish);break;
 }
 function actor(c,i){const r=group(scene),hips=group(r,0,.6,0);box(hips,.47,.49,.32,c,0,.25,0);ball(hips,.27,"#e1b38e",0,.78,0);const hair=ball(hips,.28,i?"#715247":"#40352f",0,.89,-.04);hair.scale.y=.65;for(const x of [-.085,.085])ball(hips,.027,"#34303b",x,.80,.244);const mouth=box(hips,.09,.027,.025,"#77483d",0,.69,.249);const arms=[],legs=[];for(const d of [-1,1]){const arm=group(hips,d*.30,.44,0);box(arm,.15,.24,.17,c,0,-.10,0);const elbow=group(arm,0,-.23,0);box(elbow,.13,.22,.14,"#e1b38e",0,-.10,0);arms.push([arm,elbow]);const leg=group(hips,d*.13,0,0);box(leg,.17,.27,.2,"#3e5067",0,-.13,0);const knee=group(leg,0,-.27,0);box(knee,.16,.22,.18,"#3e5067",0,-.10,0);box(knee,.20,.12,.32,"#38343d",0,-.25,.06);legs.push([leg,knee])}return {r,hips,arms,legs,mouth}}
 const actors=[actor(p.shirt,0),actor(p.second,1)];const shadows=actors.map(()=>{const m=new T.Mesh(new T.CircleGeometry(.4,24),new T.MeshBasicMaterial({color:"#39434b",transparent:true,opacity:.19,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.y=.65;scene.add(m);return m});
 scene.add(new T.HemisphereLight("#fff7e9","#a69ba0",1.35));const light=new T.DirectionalLight("#fff3d9",1.7);light.position.set(5,8,6);scene.add(light);const fill=new T.DirectionalLight("#a8cce4",.55);fill.position.set(-4,3,-4);scene.add(fill);
 const camera=new T.OrthographicCamera(-4.5,4.5,4.5,-4.5,.1,60);
 function evaluate(t,settings=p){for(const [i,s] of sample(settings,t).entries()){const a=actors[i];a.r.position.set(s.x,.085,s.z);shadows[i].position.set(s.x,.0855,s.z);a.r.rotation.y=s.heading;for(const [j,[leg,knee]] of a.legs.entries()){leg.rotation.x=s.leg*(j?1:-1);knee.rotation.x=Math.max(0,-leg.rotation.x)*.8}for(const [j,[arm,elbow]] of a.arms.entries()){arm.rotation.x=s.arm*(j?1:-1);arm.rotation.z=s.wave&&j?2.2+s.arm:(j?1:-1)*.15;elbow.rotation.x=s.wave&&j?-.5:-.15}a.mouth.scale.y=1+s.mouth*2}for(const [i,m] of moving.entries()){if(p.world==="pool")m.position.z=-1.2+.12*Math.sin(t*2*Math.PI/p.duration+i);else m.rotation.y=t*2*Math.PI/p.duration}const az=settings.orbit*Math.PI/180,el=settings.elevation*Math.PI/180;camera.position.set(13*Math.cos(el)*Math.sin(az),13*Math.sin(el),13*Math.cos(el)*Math.cos(az));camera.lookAt(0,.45,0);camera.zoom=settings.zoom;camera.updateProjectionMatrix();scene.updateMatrixWorld(true)}
 function dispose(){const geometries=new Set(),materials=new Set();scene.traverse(x=>{if(x.geometry)geometries.add(x.geometry);if(x.material)materials.add(x.material)});geometries.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());gradient.dispose()}
 return {scene,camera,evaluate,dispose};
}
