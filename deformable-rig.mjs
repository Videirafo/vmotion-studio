import * as T from "./3d/three.module.js";
// Continuous ring geometry with normalized two-bone weights at the bend.
export function deformableLimb(upper,lower,radius,materials){
 const positions=[],indices=[],skinIndices=[],weights=[],rings=20,sides=12,geometry=new T.BufferGeometry();
 for(let j=0;j<=rings;j++){const y=-(upper+lower)*j/rings,w=Math.max(0,Math.min(1,(-y-upper+.075)/.15));const taper=j===0||j===rings?.76:1;
 for(let k=0;k<sides;k++){const a=2*Math.PI*k/sides;positions.push(Math.cos(a)*radius*taper,y,Math.sin(a)*radius*taper);skinIndices.push(0,1,0,0);weights.push(1-w,w,0,0)}}
 for(let j=0;j<rings;j++){const start=indices.length;for(let k=0;k<sides;k++){const a=j*sides+k,b=j*sides+(k+1)%sides,c=a+sides,d=b+sides;indices.push(a,b,c,b,d,c)}geometry.addGroup(start,indices.length-start,j/rings<upper/(upper+lower)?0:1)}
 geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));geometry.setAttribute("skinIndex",new T.Uint16BufferAttribute(skinIndices,4));geometry.setAttribute("skinWeight",new T.Float32BufferAttribute(weights,4));geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.SkinnedMesh(geometry,materials),root=new T.Bone(),bend=new T.Bone();bend.position.y=-upper;root.add(bend);mesh.add(root);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton([root,bend]));mesh.frustumCulled=false;
 return {mesh,bend};
}
export function faceMorph(material){const g=new T.SphereGeometry(1,16,10);g.scale(.047,.013,.014);const a=g.attributes.position,targets=[];for(const name of ["open","round","smile"]){const v=[];for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);v.push(name==="round"?x*.58:x,name==="open"?y*3.4:name==="round"?y*2.5:y+Math.abs(x)*.32,z)}const attr=new T.Float32BufferAttribute(v,3);attr.name=name;targets.push(attr)}g.morphAttributes.position=targets;const m=new T.Mesh(g,material);return m}
export function faceWeights(code,level=0,expression="neutral"){const open={A:0,B:.18,C:.55,D:1,E:.55,F:.30,G:.14,H:.28,X:0},round={E:.75,F:1};return [code?open[code]??0:Math.max(0,Math.min(1,level)),code?round[code]??0:0,expression==="happy"?.45:0]}
