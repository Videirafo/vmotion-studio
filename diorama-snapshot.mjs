// Export a static world-space mesh snapshot, excluding image planes and outline shells.
export function snapshot(stage,p,t){
 stage.scene.updateMatrixWorld(true);const meshes=[];let total=0;
 stage.scene.traverseVisible(o=>{if(!o.isMesh||o.material?.map||o.material?.side===1||o.material?.transparent)return;const a=o.geometry.attributes.position;if(!a)return;total+=a.count;if(total>180000)throw Error("Cena acima do limite de geometria.");const e=o.matrixWorld.elements,v=[];for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);v.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}const indices=o.geometry.index?Array.from(o.geometry.index.array):Array.from({length:a.count},(_,i)=>i);meshes.push({vertices:v,indices,color:"#"+o.material.color.getHexString()})});
 return {schema:1,kind:"vmotion-diorama-snapshot",title:p.title,time:t,meshes,camera:{position:stage.camera.position.toArray(),quaternion:stage.camera.quaternion.toArray(),zoom:stage.camera.zoom},excluded:"Image planes, outline shells and transparent meshes; static geometry only."}
}
