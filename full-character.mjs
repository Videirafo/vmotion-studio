import {frameAt} from "./character-library.mjs?v=identity9";
// Original image-based illustration and manual two-arm rig. No network or model calls.
export function fit(w,h,maxW,maxH){const scale=Math.min(maxW/w,maxH/h);return {w:w*scale,h:h*scale}}
export function sourceCanvas(image,max=560){const d=fit(image.naturalWidth||image.width,image.naturalHeight||image.height,max,max),c=document.createElement("canvas");c.width=Math.max(1,Math.round(d.w));c.height=Math.max(1,Math.round(d.h));c.getContext("2d").drawImage(image,0,0,c.width,c.height);return c}
export function illustrated(source,style="original"){
 const c=sourceCanvas(source,560);if(style==="original")return c;
 const g=c.getContext("2d"),im=g.getImageData(0,0,c.width,c.height),{width:w,height:h,data}=im,raw=new Uint8ClampedArray(data);
 const step=style==="comic"?32:20;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(!raw[i+3])continue;
  const left=(y*w+Math.max(0,x-1))*4,right=(y*w+Math.min(w-1,x+1))*4,up=(Math.max(0,y-1)*w+x)*4,down=(Math.min(h-1,y+1)*w+x)*4;
  let edge=0;for(let k=0;k<3;k++)edge+=Math.abs(raw[left+k]-raw[right+k])+Math.abs(raw[up+k]-raw[down+k]);
  const dark=style==="comic"?Math.min(.55,Math.max(0,(edge-95)/430)):Math.min(.18,Math.max(0,(edge-130)/800));
  for(let k=0;k<3;k++){
   let sum=raw[i+k]*4,n=4;for(const j of [left,right,up,down]){let delta=0;for(let z=0;z<3;z++)delta+=Math.abs(raw[i+z]-raw[j+z]);if(delta<95&&raw[j+3]>200){sum+=raw[j+k];n++}}
   const smooth=sum/n;data[i+k]=Math.max(0,Math.min(255,Math.round((Math.round(smooth/step)*step*(style==="comic"?.85:.65)+raw[i+k]*(style==="comic"?.15:.35))*(1-dark))))
  }
 }
 g.putImageData(im,0,0);return c
}
export function polygonCut(source,points){if(points.length<3)throw Error("Marque pelo menos três pontos do contorno.");const c=sourceCanvas(source),g=c.getContext("2d");g.globalCompositeOperation="destination-in";g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x*c.width,y*c.height):g.moveTo(x*c.width,y*c.height));g.closePath();g.fill();g.globalCompositeOperation="source-over";return c}
export const jointNames=["Ombro esquerdo na tela","Cotovelo esquerdo na tela","Punho esquerdo na tela","Ombro direito na tela","Cotovelo direito na tela","Punho direito na tela"];
export function validRig(r){return r&&Array.isArray(r.points)&&r.points.length===6&&r.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1))&&typeof r.width==="number"&&r.width>=.025&&r.width<=.15}
function distance(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/Math.max(1e-8,dx*dx+dy*dy)));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
export function makeRig(image,rig){
 if(!validRig(rig))throw Error("Marque as seis articulações.");
 const c=sourceCanvas(image),w=c.width,h=c.height,pts=rig.points.map(([x,y])=>[x*w,y*h]),radius=rig.width*w;
 const segments=[[0,1],[1,2],[3,4],[4,5]];
 for(const [a,b] of segments)if(Math.hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1])<w*.04)throw Error("Articulações muito próximas.");
 const src=c.getContext("2d").getImageData(0,0,w,h),layers=Array.from({length:5},()=>{const l=document.createElement("canvas");l.width=w;l.height=h;return l}),pixels=layers.map(l=>l.getContext("2d").createImageData(w,h));
 let transparent=0;for(let i=3;i<src.data.length;i+=4)if(src.data[i]<16)transparent++;if(transparent<w*h*.015)throw Error("Remova o fundo ou marque o contorno antes de articular os braços.");
 const counts=[0,0,0,0,0];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(!src.data[i+3])continue;let selected=0,best=radius;
  for(let j=0;j<4;j++){const [a,b]=segments[j],d=distance(x,y,pts[a],pts[b]);if(d<best){best=d;selected=j+1}}
  pixels[selected].data.set(src.data.subarray(i,i+4),i);counts[selected]++;
 }
 if(counts.some(n=>n<20))throw Error("Uma parte está vazia; ajuste o contorno e as articulações.");
 layers.forEach((l,i)=>l.getContext("2d").putImageData(pixels[i],0,0));
 return {layers,pts,w,h}
}
export function drawFull(g,p,x,y,size,t,action="idle",intensity=1){
 const image=p.images.full,rig=p.prepared,sprite=p.spritePrepared;if(sprite&&action===sprite.action){const d=fit(sprite.w,sprite.h,290,350),frame=frameAt(t,sprite.frames,sprite.fps);g.save();g.translate(x,y);g.scale(size,size);g.drawImage(sprite.image,frame*sprite.w,0,sprite.w,sprite.h,-d.w/2,-155,d.w,d.h);g.restore();return}const d=fit(image.naturalWidth,image.naturalHeight,290,350);
 g.save();g.translate(x,y);g.scale(size,size);g.translate(-d.w/2,-155);
 if(!rig){g.drawImage(image,0,0,d.w,d.h);g.restore();return}
 g.scale(d.w/rig.w,d.h/rig.h);
 const k=Math.max(0,Math.min(1,intensity)),s=Math.sin(t*4),v=Math.sin(t*6);
 let l=0,r=0,el=0,er=0;
 switch(action){case "explain":l=-.25-.12*s;r=.25+.15*s;el=-.2;er=.23+.17*s;break;case "wave":r=1.15;er=.7+.25*v;break;case "point":r=.85;er=.35;break;case "present":l=-.45;r=.45;el=-.18;er=.18;break;case "think":r=.3;er=.75;break;case "happy":l=-.65;r=.65;el=-.2*v;er=.2*v;break;case "surprise":l=-.45;r=.45;el=-.3;er=.3;break;case "walk":l=.2*s;r=-.2*s;break;}
 g.drawImage(rig.layers[0],0,0);
 for(const [base,j,a,b] of [[0,1,l,el],[3,3,r,er]]){
  const [sx,sy]=rig.pts[base],[ex,ey]=rig.pts[base+1];
  g.save();g.translate(sx,sy);g.rotate(-a*k);g.translate(-sx,-sy);g.drawImage(rig.layers[j],0,0);
  g.translate(ex,ey);g.rotate(-b*k);g.translate(-ex,-ey);g.drawImage(rig.layers[j+1],0,0);g.restore();
 }
 g.restore()
}
