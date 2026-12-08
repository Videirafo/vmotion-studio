export const CATALOG=[["paper","Origami","Dobras e vincos","#E6DDC9","#9E6241","#F8EBCF"],["mosaic","Mosaico","Peças independentes","#172A35","#2B9D9A","#E8C66B"],["quilling","Quilling","Espirais de papel","#EDE0D4","#A74936","#315B66"],["enamel","Cloisonné","Cor contida em células","#182B36","#178D80","#E7B866"],["embroidery","Bordado","Pontos progressivos","#E6D7BD","#923D51","#366650"],["wood","Marchetaria","Encaixe de lâminas","#392D24","#A7754C","#EBD1A0"],["glass","Vidro","Refração estilizada","#0F2838","#55B9CF","#D8F5F6"],["neon","Neon","Segmentos luminosos","#121428","#CC64EE","#72E0EC"],["ceramic","Kintsugi","Costuras douradas","#E1DAD1","#35565D","#AE7728"]];
export function geometry(kind,t){
 if(!CATALOG.some(row=>row[0]===kind)||!Number.isFinite(t))throw Error('Material ou tempo inválido');
 const p=Math.max(0,Math.min(1,t)),q=Math.sin(Math.PI*p);
 if(kind==='paper')return [['poly',[[200,65],[200-145*(.35+.65*q),215],[200,330],[200,215]],0],['poly',[[200,65],[200+145*(.35+.65*q),215],[200,330],[200,215]],1],['line',[[200,65],[200,330]],1]];
 if(kind==='mosaic')return Array.from({length:36},(_,i)=>{const x=i%6,y=Math.floor(i/6),v=7*Math.sin(6*p+x+y);return ['rect',[55+x*49+v,55+y*49,92+x*49+v,92+y*49],(x+y)%2]});
 if(kind==='quilling')return [[115,115],[285,115],[115,285],[285,285]].map(([cx,cy])=>['line',Array.from({length:150},(_,k)=>{const r=7+k*.34*(.6+.4*q);return [cx+r*Math.cos(k*.17),cy+r*Math.sin(k*.17)]}),Number(cx>200)]);
 if(kind==='enamel')return [['poly',[[200,50],[340,130],[340,270],[200,350],[60,270],[60,130]],1],['poly',[[200,70],[320,140],[320,260],[200,330],[80,260],[80,140]],0],['ellipse',[125,125,275,125+150*(.2+.8*p)],1]];
 if(kind==='embroidery')return Array.from({length:Math.max(1,Math.floor(35*p))},(_,k)=>['line',[[200+105*Math.cos(k*.18),200+105*Math.sin(k*.18)],[200+132*Math.cos(k*.18+.06),200+132*Math.sin(k*.18+.06)]],k%2]);
 if(kind==='wood')return Array.from({length:5},(_,k)=>{const z=(-1)**k*(1-p);return ['poly',[[200+z*80,55+k*47],[335+z*40,100+k*47],[200+z*80,145+k*47],[65+z*40,100+k*47]],k%2]});
 if(kind==='glass'){const r=75+35*q;return [['ellipse',[200-r,200-r,200+r,200+r],0],['ellipse',[200-r+15,200-r+15,200+r-15,200+r-15],1],['ellipse',[170-r*.4,140,170+r*.3,180],1]]}
 if(kind==='neon')return Array.from({length:Math.max(1,Math.floor(12*p))},(_,k)=>['line',[[200+135*Math.cos(k*Math.PI/6),200+135*Math.sin(k*Math.PI/6)],[200+135*Math.cos((k+1)*Math.PI/6),200+135*Math.sin((k+1)*Math.PI/6)]],k%2]);
 return [['poly',[[80,105],[190,65],[175,205],[80,290]],0],['poly',[[190,65],[320,105],[330,290],[175,205]],0],['poly',[[80,290],[175,205],[330,290],[200,345]],0],['line',[[190,65],[175,205],[80,290]],1],['line',[[175,205],[175+155*p,205+85*p]],1]];
}
export function draw(ctx,kind,t){
 const [, , ,bg,a,b]=CATALOG.find(row=>row[0]===kind);
 ctx.fillStyle=bg;ctx.fillRect(0,0,400,400);ctx.lineJoin='round';ctx.lineCap='round';
 for(const [type,c,i] of geometry(kind,t)){ctx.fillStyle=[a,b][i];ctx.strokeStyle=[a,b][i];ctx.lineWidth=kind==='neon'?9:5;
  if(type==='rect'){ctx.fillRect(c[0],c[1],c[2]-c[0],c[3]-c[1]);continue}
  ctx.beginPath();if(type==='ellipse'){ctx.ellipse((c[0]+c[2])/2,(c[1]+c[3])/2,(c[2]-c[0])/2,(c[3]-c[1])/2,0,0,Math.PI*2);ctx.stroke();continue}
  c.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));if(type==='poly'){ctx.closePath();ctx.fill()}else ctx.stroke();
 }
}
