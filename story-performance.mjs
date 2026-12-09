// Original 2D character profiles, articulated performance and hand-held props.
export const PROFILES={adult:"Adulto",woman:"Mulher adulta",child:"Infantil",elder:"Idoso"};
export const HAIR={short:"Curto",long:"Longo",curly:"Cacheado",bun:"Coque",bald:"Sem cabelo"};
export const CLOTHES={casual:"Casual",jacket:"Jaqueta",dress:"Vestido",uniform:"Uniforme",formal:"Social",historic:"Histórico"};
export const ACCESSORIES={none:"Nenhum",glasses:"Óculos",hat:"Chapéu",scarf:"Cachecol",beard:"Barba"};
export const MOTIONS={talk:"Atuação do diálogo",walk:"Caminhar",run:"Correr",dance:"Dançar",wave:"Acenar",point:"Apontar",hold:"Segurar objeto"};
export const PROPS={none:"Nenhum",book:"Livro",phone:"Celular",cup:"Caneca",flower:"Flor",ball:"Bola",mic:"Microfone"};
export const MUSIC={none:"Sem trilha",suspense:"Suspense",emotion:"Emoção",adventure:"Aventura",humor:"Humor"};
export const LOOKS={classic:"Original",anime:"Anime 2D",historic:"Ilustração histórica",chibi:"Cartoon mini",documentary:"Documentário ilustrado",volume:"Cartoon com volume 2.5D"};
export const defaultCast=i=>({profile:i===1?"woman":"adult",hairStyle:i===1?"long":"short",outfit:"casual",accessory:"none",look:"classic"});
export const characterChoices={profile:PROFILES,hairStyle:HAIR,outfit:CLOTHES,accessory:ACCESSORIES,look:LOOKS};
export const sceneChoices={motion:MOTIONS,prop:PROPS,music:MUSIC};
export function validOptions(o,choices){return Object.entries(choices).every(([k,v])=>o[k]===undefined||typeof o[k]==="string"&&Object.hasOwn(v,o[k]))}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function rect(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function line(g,pts,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineJoin="round";g.lineCap="round";g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
function poly(g,pts,c){g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}
export function pose(m,t,action="calm",active=true){const k=active?1:.16,f=m==="run"?10:m==="walk"?5:4,s=Math.sin(t*f),q=Math.cos(t*f);let step=0,bob=0,lean=0,arms=[[-85,52,-103,75],[85,52,103,75]];
 const lift={explain:44,question:33,surprise:70,happy:62,sad:5,calm:8}[action]||8;
 if(m==="walk"||m==="run"){step=s*(m==="run"?57:30);bob=-Math.abs(q)*(m==="run"?20:7);lean=m==="run"?.10:.025;arms=[[-73,50,-65+s*42,88], [73,50,65-s*42,88]]}
 else if(m==="dance"){step=s*38;bob=-Math.abs(s)*16;lean=s*.14;arms=[[-90,0,-122,-30+q*25],[90,0,122,-30-q*25]]}
 else if(m==="wave")arms=[[-78,55,-92,90],[90,-30,108+s*20,-95+q*8]];
 else if(m==="point")arms=[[-78,55,-92,90],[106,8,148,-4]];
 else if(m==="hold")arms=[[-79,52,-93,85],[79,27,102,4]];
 else arms=[[-85,55-lift*.55*k,-108,78-lift*k+s*10*k],[85,55-lift*.55*k,108,78-lift*k-s*10*k]];
 return {step:step*k,bob:bob*k,lean:lean*k,arms}
}
function object(g,type,x,y){g.save();g.translate(x,y);switch(type){case"book":rect(g,-25,-30,50,60,5,"#4c536e");rect(g,-21,-26,42,50,3,"#f1e4be");line(g,[[0,-25],[0,24]],"#8a7569",2);break;case"phone":rect(g,-17,-29,34,58,7,"#192b3c");rect(g,-13,-23,26,42,3,"#83c3d2");break;case"cup":rect(g,-19,-18,38,38,7,"#eee4cf");g.strokeStyle="#eee4cf";g.lineWidth=6;g.strokeRect(16,-12,12,20);break;case"flower":line(g,[[0,26],[0,-12]],"#51805a",5);for(let i=0;i<6;i++)oval(g,Math.cos(i*Math.PI/3)*12,-14+Math.sin(i*Math.PI/3)*12,9,9,"#e28a9b");oval(g,0,-14,7,7,"#f4d184");break;case"ball":oval(g,0,0,25,25,"#d67d56");line(g,[[-21,0],[21,0]],"#f3d9c3",3);break;case"mic":rect(g,-7,-5,14,48,5,"#343647");oval(g,0,-12,13,19,"#8994a6");break}g.restore()}
export function drawActor(g,c,x,y,t,action,active,mouth,side,motion="talk",prop="none"){
 const p={...defaultCast(side===-1?1:0),...c},m=active?motion:"talk",v=pose(m,t,action,active),child=p.profile==="child",elder=p.profile==="elder",female=p.profile==="woman",mini=p.look==="chibi",anime=p.look==="anime",hist=p.look==="historic",vol=p.look==="volume";
 const body=child?.76:mini?.78:elder?.94:1,head=child?1.10:mini?1.27:anime?1.04:1,ink=hist?"#593d31":p.look==="documentary"?"#46565b":"#30333c";
 g.save();g.translate(x+(active&&["walk","run"].includes(m)?Math.sin(t*(m==="run"?1.9:1.1))*35:0),y+v.bob+(1-body)*210);g.scale(body,body);g.rotate(v.lean);oval(g,0,285,112,21,"#26334b25");
 for(const d of [-1,1]){const foot=d*38+d*v.step,knee=d*39+d*v.step*.42,dy=(m==="run"||m==="walk")?Math.max(0,Math.sin(t*(m==="run"?10:5))*d)*20:0;line(g,[[d*34,143],[knee,213-dy*.4],[foot,270-dy]],p.pants,30);rect(g,foot-23,263-dy,47,21,10,"#24313b")}
 if(p.hairStyle==="long"){oval(g,0,-105,83,111,p.hair);rect(g,-78,-126,156,160,36,p.hair)}
 for(let i=0;i<2;i++){const d=i?1:-1,[ex,ey,hx,hy]=v.arms[i];line(g,[[d*51,8],[ex,ey],[hx,hy]],ink,33);line(g,[[d*51,8],[ex,ey]],p.shirt,27);line(g,[[ex,ey],[hx,hy]],p.skin,22);oval(g,hx,hy,13,13,p.skin)}
 const width=female?116:child?124:142;
 if(p.outfit==="dress"){poly(g,[[-width/2,-14],[width/2,-14],[48,85],[85,173],[-85,173],[-48,85]],p.shirt);line(g,[[-47,85],[47,85]],"#f5dce0",8)}
 else{rect(g,-width/2,-15,width,170,32,ink);rect(g,-width/2+4,-11,width-8,162,29,p.shirt)}
 if(p.look==="documentary"){line(g,[[-width/2+12,100],[width/2-12,100]],"#ffffff45",2);rect(g,-20,25,40,14,3,"#d1cec0")}if(vol){const shade=g.createLinearGradient(-70,0,70,0);shade.addColorStop(0,"#ffffff26");shade.addColorStop(.55,"#ffffff00");shade.addColorStop(1,"#00000035");rect(g,-width/2+5,-8,width-10,145,24,shade)}
 if(["jacket","formal","historic","uniform"].includes(p.outfit)){line(g,[[-2,0],[0,142]],ink,3);poly(g,[[-42,-8],[-7,32],[-24,59],[-53,11]],"#ffffff30");poly(g,[[42,-8],[7,32],[24,59],[53,11]],"#ffffff30");for(let j=0;j<4;j++)oval(g,8,49+j*23,3,3,"#e4c79a")}
 if(p.outfit==="formal")poly(g,[[0,8],[-10,28],[0,92],[10,28]],"#a45461");
 if(p.outfit==="uniform")rect(g,24,40,22,18,3,"#eed6a4");
 if(p.outfit==="historic")rect(g,-width/2,112,width,12,3,"#856745");
 if(p.accessory==="scarf"){rect(g,-33,-18,66,20,6,"#be775b");rect(g,19,-4,18,67,5,"#be775b")}
 rect(g,-16,-51,32,46,12,p.skin);g.save();g.translate(0,-108);g.rotate((action==="sad"?-.055:action==="question"?.055:0)+Math.sin(t*3)*.015);g.scale(head,head);
 const face=anime?68:elder?69:72;oval(g,0,0,face+3,82,ink);oval(g,0,0,face,79,p.skin);oval(g,-face,7,9,16,p.skin);oval(g,face,7,9,16,p.skin);
 if(p.hairStyle==="curly"){for(let j=0;j<9;j++)oval(g,-65+j*16,-61-Math.sin(j*Math.PI/8)*20,18,21,p.hair)}
 else if(p.hairStyle!=="bald"){g.fillStyle=p.hair;g.beginPath();g.moveTo(-70,-9);g.quadraticCurveTo(-88,-94,0,-90);g.quadraticCurveTo(90,-94,70,-7);g.quadraticCurveTo(23,-51,-7,-40);g.quadraticCurveTo(-42,-31,-68,-49);g.closePath();g.fill();if(p.hairStyle==="bun")oval(g,0,-96,34,27,p.hair)}
 if(elder){line(g,[[-46,22],[-35,26]],"#875e50",2);line(g,[[35,26],[46,22]],"#875e50",2)}
 const blink=Math.abs((t+side*.2)%3.6-3.3)<.075;
 for(const d of [-1,1]){const rx=anime?21:15,ry=blink?1.5:anime?23:16;oval(g,d*27,-7,rx,ry,"#fff7e7");if(!blink){oval(g,d*27+side*2,-5,anime?10:6,anime?14:8,ink);if(anime)oval(g,d*27-2,-11,3,4,"#fff")}const brow=action==="sad"?d*7:action==="surprise"?-8:0;line(g,[[d*27-13,-32+brow],[d*27+13,-30-brow]],p.hair,5)}
 if(female||anime){for(const d of [-1,1])line(g,[[d*40,-17],[d*48,-24]],ink,2)}
 line(g,[[0,2],[-4,13],[4,14]],"#9b644e",3);
 if(p.accessory==="beard"){oval(g,0,42,47,33,p.hair);oval(g,0,25,24,15,p.skin)}
 if(p.accessory==="glasses"){g.strokeStyle=ink;g.lineWidth=4;for(const d of [-1,1]){g.beginPath();g.roundRect(d*27-23,-29,46,41,10);g.stroke()}line(g,[[-4,-12],[4,-12]],ink,4)}
 if(p.accessory==="hat"){rect(g,-70,-92,140,42,12,"#47546b");rect(g,-85,-59,170,12,4,"#303c50")}
 if(mouth==="X"||mouth==="A")line(g,[[-13,34],[0,action==="happy"?42:action==="sad"?30:36],[13,34]],"#71423c",4);else{const dims={B:[17,5],C:[16,10],D:[16,18],E:[11,12],F:[6,8],G:[15,6],H:[12,14]},[rx,ry]=dims[mouth]||[12,9];oval(g,0,35,rx,ry,"#67393c");if(ry>8)oval(g,0,35+ry*.48,rx*.6,ry*.3,"#d68c87")}
 g.restore();if(active&&prop!=="none"){const hand=v.arms[1];object(g,prop,hand[2],hand[3]-12)}g.restore()
}
export function scoreBuffer(ctx,kind,seconds){if(!Object.hasOwn(MUSIC,kind)||kind==="none"||!Number.isFinite(seconds)||seconds<=0||seconds>12)throw Error("Trilha inválida");const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*seconds),ctx.sampleRate),a=b.getChannelData(0),patterns={suspense:[48,51,54,49],emotion:[60,64,67,69,65,64,62,60],adventure:[55,62,67,69,67,62],humor:[60,67,64,72,65,62]};const notes=patterns[kind],beat={suspense:.72,emotion:.65,adventure:.38,humor:.31}[kind];for(let i=0;i<a.length;i++){const t=i/ctx.sampleRate,n=Math.floor(t/beat),u=t%beat,f=440*2**((notes[n%notes.length]-69)/12),env=Math.min(1,u/.035)*Math.exp(-u*(kind==="emotion"?2:5))*Math.min(1,t/.12,(seconds-t)/.25);a[i]=Math.max(0,env)*(.035*Math.sin(2*Math.PI*f*t)+.018*Math.sin(2*Math.PI*f*2*t)+.018*Math.sin(2*Math.PI*f*.5*t))}return b}
