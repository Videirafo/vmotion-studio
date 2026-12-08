(function(root){'use strict';
const baseURL=(()=>{try{return new URL('.',document.currentScript?.src||document.baseURI)}catch{return new URL('https://example.invalid/biblioteca/')}})();
const palette={ink:'#111111',paper:'#F4F1EA',teal:'#4A6B6E',slate:'#2C3E50',wood:'#6E4726',accent:'#4ADE80'};
// Herbert is an editorial symbolic figure, not a likeness. All others are fictional/generic.
const cast={
 pedro:{name:'Pedro',skin:'#E7BD96',hair:'#3D3028',style:'side',coat:'#4A6B6E',trim:'#D6E3DC',outfit:'zip',signature:'Celular e jaqueta petróleo'},
 seller:{name:'Vendedor',skin:'#B98765',hair:'#25282B',style:'sweep',coat:'#2C3E50',trim:'#E7E4DA',outfit:'tie',signature:'Gravata e crachá'},
 waiter:{name:'Garçom',skin:'#C99872',hair:'#392B26',style:'cap',coat:'#777D70',trim:'#F4F1EA',outfit:'apron',signature:'Avental e bandeja'},
 colleague:{name:'Colega',skin:'#805943',hair:'#25221E',style:'bun',coat:'#9B7958',trim:'#F4F1EA',outfit:'cardigan',signature:'Coque e cardigan'},
 simon:{name:'Herbert Simon',skin:'#DFC7AA',hair:'#ABA69B',style:'bald',coat:'#6E4726',trim:'#F4F1EA',outfit:'tie',glasses:true,signature:'Óculos e placa de identificação'},
 executive:{name:'Executivo',skin:'#D5A17D',hair:'#342C28',style:'side',coat:'#394B55',trim:'#EEEAE1',outfit:'tie',signature:'Terno e gravata'},
 researcher:{name:'Pesquisadora',skin:'#B77F59',hair:'#362922',style:'long',coat:'#DBD9CF',trim:'#4A6B6E',outfit:'lab',glasses:true,signature:'Jaleco e óculos'},
 investigator:{name:'Investigadora',skin:'#E8B994',hair:'#7C4A2F',style:'bun',coat:'#535D64',trim:'#F4F1EA',outfit:'tie',signature:'Pasta e crachá'},
 teacher:{name:'Professor',skin:'#79513D',hair:'#28221F',style:'cap',coat:'#9A805E',trim:'#E3D9BE',outfit:'cardigan',glasses:true,signature:'Cardigan e livro'},
 creator:{name:'Criadora',skin:'#EAC6A6',hair:'#553629',style:'long',coat:'#8C7F97',trim:'#F4F1EA',outfit:'zip',signature:'Jaqueta e cabelo longo'},
 audience:{name:'Usuário',skin:'#C29B77',hair:'#4D3D30',style:'sweep',coat:'#737C69',trim:'#E4DFD0',outfit:'zip',signature:'Roupa neutra'}
};
const main=['pedro','seller','waiter','colleague'];
const expressions=['neutral','happy','surprised','thoughtful','worried','angry','sad','deadpan','panic'];
const poses=['idle','talk','point','hold','walk','celebrate','shrug'];
const views=['front','threeQuarter','profile','back'];
const dialogueCast={12:'pedro',13:'seller',14:'pedro',15:'seller',26:'pedro',27:'seller',28:'pedro',29:'seller',36:'pedro',37:'waiter',44:'colleague',45:'pedro'};


const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const cues={12:['thoughtful','point'],13:['deadpan','talk'],14:['worried','shrug'],15:['deadpan','point'],26:['thoughtful','talk'],27:['deadpan','talk'],28:['surprised','shrug'],29:['happy','point'],36:['deadpan','shrug'],37:['happy','hold'],44:['thoughtful','talk'],45:['deadpan','talk']};
function performance({id,frame,timing,pose,expression}){
 const q=Math.floor(frame/2)*2,p=timing?.phrases.find(p=>p.start_frame<=q&&q<p.end_frame_exclusive),speaker=p?.kind==='dialogue'?dialogueCast[p.id]:null;
 const talking=speaker===id, listening=Boolean(speaker&&!talking),t=p?(q-p.start_frame)/Math.max(1,p.end_frame_exclusive-p.start_frame):0;
 const envelope=talking?smooth(t/.20)*smooth((1-t)/.20):0;
 const gesture=envelope*(.68+.32*Math.sin(t*Math.PI*2)**2);
 const cue=talking?cues[p.id]:null;
 if(listening){pose=pose==='hold'?'hold':'idle';expression=id==='pedro'?'thoughtful':'deadpan'}
 if(cue){expression=cue[0];pose=cue[1]}
 if(!speaker&&id==='pedro'&&p?.id===3){expression=t<.55?'happy':'surprised';pose='hold'}
 if(!speaker&&id==='pedro'&&p?.id===10){expression='worried';pose='shrug'}
 return {pose,expression,gesture,headTilt:talking?gesture*(id==='pedro'?-4:3):0,eyeShift:talking?gesture*1.4:0,talking,listening};
}



const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function selectView(facing,cameraAngle){const d=((cameraAngle-facing+540)%360+360)%360-180; const a=Math.abs(d);return {view:a<=25?'front':a<=70?'threeQuarter':a<=115?'profile':'back',mirror:d>0};}
function speechAt(timing,frame,id){const f=Math.max(0,Math.floor(frame/2)*2);const p=timing.phrases.find(p=>p.start_frame<=f&&f<p.end_frame_exclusive);return p&&p.kind==='dialogue'&&dialogueCast[p.id]===id?clamp(timing.mouth_open_by_frame[f]||0):0;}
function animationState({id,frame=0,timing,pose='idle',expression='neutral',view='front',mirror=false,preview=false}){const q=Math.floor(frame/2)*2;const seed=Object.keys(cast).indexOf(id)*17;const mouth=timing?speechAt(timing,q,id):0;const speaking=timing?.phrases.some(p=>p.kind==='dialogue'&&dialogueCast[p.id]===id&&p.start_frame<=q&&q<p.end_frame_exclusive);const acting=performance({id,frame:q,timing,pose,expression});return {id,view,mirror,...acting,mouth,blink:!preview&&q>0&&(q+seed)%96<4,breath:Math.sin(q/30*2.1+seed)*1.5,walk:Math.sin(q/30*8)*17};}
const ink='#111111';const path=(d,fill='none',stroke=ink,w=3,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke.length===9?stroke.slice(0,7):stroke}" stroke-opacity="${stroke.length===9?parseInt(stroke.slice(7),16)/255:1}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell=(x,y,rx,ry,fill,stroke='none',w=0)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke.length===9?stroke.slice(0,7):stroke}" stroke-opacity="${stroke.length===9?parseInt(stroke.slice(7),16)/255:1}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,r,fill,stroke='none',sw=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
function phone(x=0,y=0){return `<g transform="translate(${x} ${y})">${rect(-17,-29,34,58,7,'#152126',ink,3)}${rect(-12,-22,24,43,3,'#4ADE80')}${rect(-7,-19,14,4,2,'#18372D')}${path('M-8 -8H8M-8 0H5M-8 8H8','none','#E2FCEB',2)}${ell(0,25,2,2,'#B6C9C3')}</g>`;}
function renderCharacter(s){const c=cast[s.id];if(!c||!views.includes(s.view)||!expressions.includes(s.expression)||!poses.includes(s.pose))throw Error('Invalid rig state');const back=s.view==='back',prof=s.view==='profile',three=s.view==='threeQuarter',rx=prof?47:three?55:58,dx=prof?22:three?12:0,body=prof?0.69:three?.88:1;const e=s.expression;const q=s.pose==='walk'?(s.walk||15):0;const g=s.gesture||0;const mouth=clamp(s.mouth||0);const eyes=s.blink?1:e==='surprised'||e==='panic'?8:5;const bx=e==='angry'?-5:e==='worried'||e==='sad'||e==='panic'?5:0;let a='';const line=(d,w=3,color=ink)=>path(d,'none',color,w);const hand=(x,y)=>ell(x,y,7,8,c.skin,ink,2);a+=`<ellipse data-shadow="true" cx="110" cy="396" rx="52" ry="8" fill="#111111" opacity=".12"/>`;a+=line(`M94 298L${89+q} 381M126 298L${131-q} 381`,7);for(const x of [89+q,131-q])a+=ell(x,386,19,8,'#25292B',ink,2)+line(`M${x-7} 383h10`,1.7,'#72787A');a+=`<g transform="translate(110 ${s.breath||0}) scale(${body} 1) translate(-110 0)">`;if(c.style==='long')a+=path('M56 83Q46 130 46 182L68 210H151L174 180Q174 120 160 83Z',c.hair,ink,3);a+=path('M79 150Q110 141 141 150Q169 165 167 202L164 278Q162 307 110 312Q58 307 56 278L53 202Q51 165 79 150Z','url(#coatTone)',ink,3.5);a+=path('M59 280Q110 296 161 280L158 299Q110 315 63 298Z','#111111','none',0,'opacity=".20"');a+=line('M66 175Q59 198 64 232',3,'#FFFFFF55')+line('M151 175Q160 205 156 245',2,'#11111155');if(back){a+=line('M76 164Q110 180 144 164M110 181V285',2,'#11111166');}else{a+=path('M83 153L110 177L137 153L129 189L110 182L91 189Z',c.trim,ink,2);if(c.outfit==='tie'||c.outfit==='lab'){a+=path('M104 180H116L120 190L114 239L110 246L106 239L100 190Z','#273B3C',ink,2)+path('M82 166L70 190L85 204L78 215L110 257L94 181Z',c.coat,ink,2)+path('M138 166L150 190L135 204L142 215L110 257L126 181Z',c.coat,ink,2)+rect(132,217,20,14,2,c.trim,ink,1.5);}else if(c.outfit==='apron'){a+=path('M83 184L137 184L149 293Q110 305 71 293Z','#F4F1EA',ink,2)+rect(94,248,32,26,3,'#D4D2C8',ink,1.5)+line('M84 186L78 155M136 186L142 155',4);}else{a+=line('M110 183V296',2.5,'#172A2D')+rect(105,184,10,14,2,c.trim,ink,1)+path('M70 242H96V263H74Z',c.coat,ink,1.7)+path('M124 242H150L146 263H124Z',c.coat,ink,1.7);if(c.outfit==='cardigan')for(let i=0;i<4;i++)a+=ell(110,215+i*19,3,3,c.trim,ink,1);}}a+='</g>';
if(s.pose==='point')a+=line(`M152 190Q170 199 ${178+9*g} ${204-33*g}L${190+11*g} ${207-45*g}`,5)+hand(190+11*g,207-45*g);else if(s.pose==='hold'){a+=line('M62 192L45 239L96 228',5)+line('M158 192L175 239L124 228',5)+hand(96,228)+hand(124,228)+(s.id==='waiter'?ell(110,219,44,8,'#C7C4B8',ink,2)+ell(110,212,27,8,'#F4F1EA',ink,2):phone(110,227));}else if(s.pose==='celebrate'||s.pose==='shrug'){const y=s.pose==='celebrate'?127:206-25*g;a+=line(`M64 191L39 202L27 ${y}M156 191L181 202L193 ${y}`,5)+hand(27,y)+hand(193,y);}else if(s.pose==='talk'||s.pose==='walk'){a+=line(`M66 192L${48-q/2} 229L${73-q/2} ${s.pose==='talk'?252-46*g:266}M154 192L${172+q/2} 229L${147+q/2} 266`,4.5)+hand(73-q/2,s.pose==='talk'?206:266)+hand(147+q/2,266);}else{a+=line('M67 186Q63 218 69 255M153 186Q157 218 151 255',2.5,'#11111177');}
a+=`<g transform="translate(${s.pose==='talk'?Math.sin((s.breath||0)*.7)*1.4:0} ${s.breath||0}) rotate(${s.headTilt||0} 110 150)">`;a+=ell(110,94,rx,59,'url(#skinTone)',ink,3.5)+path(`M${110-rx+6} 110Q${110-rx+16} 149 110 151Q${110+rx-10} 149 ${110+rx-5} 113Q${110+rx-20} 134 110 137Q${110-rx+18} 132 ${110-rx+6} 110Z`,'#5C3629','none',0,'opacity=".16"')+line(`M${110-rx+10} 80Q${110-rx+13} 52 96 43`,3,'#FFFFFF77');if(c.style==='bun')a+=ell(110+(prof?-32:0),35,21,18,c.hair,ink,2.5);if(back&&c.style==='bald'){a+=path(`M${110-rx} 88Q${110-rx+7} 112 110 113Q${110+rx-7} 112 ${110+rx} 88L${110+rx-6} 127Q110 151 ${110-rx+6} 127Z`,c.hair,ink,2.5);}else if(back){a+=path(`M${110-rx} 90Q${110-rx-3} 32 110 32Q${110+rx+3} 32 ${110+rx} 90L${110+rx-7} 126Q110 143 ${110-rx+7} 126Z`,c.hair,ink,2.5)+line('M87 52Q105 40 133 54',3,'#FFFFFF44');}else{if(c.style==='bald')a+=path(`M${110-rx} 94Q${110-rx-2} 58 ${110-rx+13} 49L${110-rx+19} 91L${110-rx+9} 112Z`,c.hair,ink,2)+path(`M${110+rx} 94Q${110+rx} 59 ${110+rx-13} 49L${110+rx-17} 91L${110+rx-9} 112Z`,c.hair,ink,2);else a+=path(`M${110-rx} 88Q${110-rx-5} 35 110 33Q${110+rx+5} 35 ${110+rx} 82Q${110+dx} ${c.style==='sweep'?52:65} ${110-rx} 88Z`,c.hair,ink,2.5)+line(`M${110-rx+13} 61Q110 42 ${110+rx-13} 55`,3,'#FFFFFF44')+line(`M${110-rx+16} 70Q110 54 ${110+rx-16} 63`,1.8,'#FFFFFF33');const xx=prof?[110+dx]:[110+dx-19,110+dx+19];for(const [i,x] of xx.entries()){const r=three&&i===1?3.2:4.5;a+=ell(x+(s.eyeShift||0),99,r,eyes,ink)+line(`M${x-8} ${85+(i===0?bx:-bx)}L${x+8} ${85-(i===0?bx:-bx)}`,2.2);if(c.glasses)a+=rect(x-11,89,22,20,5,'none',ink,2);}if(c.glasses&&!prof)a+=line(`M${xx[0]+11} 97H${xx[1]-11}`,2);const mx=110+dx;if(mouth>.035)a+=ell(mx,125,7+mouth*5,2+mouth*9,'#492A29',ink,2);else if(e==='surprised')a+=ell(mx,124,6,8,'#492A29',ink,1.5);else if(e==='panic')a+=rect(mx-11,119,22,11,3,'#F4F1EA',ink,2)+line(`M${mx-10} 124H${mx+10}`,1);else{const mid=e==='happy'?139:e==='neutral'?131:e==='sad'||e==='worried'||e==='angry'?115:124;a+=line(`M${mx-11} 124Q${mx} ${mid} ${mx+11} 124`,2.5);}if(e==='panic')a+=path(`M${110+rx-5} 99q15 20 0 24q-10-4 0-24Z`,'#A6D2DD',ink,1.5);if(e==='thoughtful')a+=line(`M${mx-7} 137h10`,1.3,'#805E48');}a+='</g>';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 420" width="220" height="420"><defs><radialGradient id="skinTone" cx="36%" cy="28%" r="82%"><stop offset="0" stop-color="#fff7e9"/><stop offset=".31" stop-color="${c.skin}"/><stop offset="1" stop-color="${c.skin}"/></radialGradient><linearGradient id="coatTone" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0" stop-color="${c.coat}"/><stop offset=".60" stop-color="${c.coat}"/><stop offset="1" stop-color="#26383b"/></linearGradient></defs><g ${s.mirror?'transform="translate(220 0) scale(-1 1)"':''}>${a}</g></svg>`;}

const sets=(()=>{
// Canonical scene data: metres, +Y up, +Z front. No external visual assets.
const C={ink:'#111111',paper:'#F4F1EA',teal:'#4A6B6E',slate:'#2C3E50',wood:'#6E4726',accent:'#4ADE80',wall:'#D8CBB5',floor:'#B8B5A5',dark:'#344344',glass:'#A7C3C3',yellow:'#D7B46C',white:'#EAE5D8'};

const worlds={};
function make(id,name,{outdoor=false,sky='#B9CDD0',wall=C.wall,light='day',camera=[6.7,4.5,8.0],target=[0,1.45,-1.3]}={}){
 const w={id,name,sky,light,bounds:[-9,9,-7,9],camera:{position:camera,target,fov:45},objects:[],characters:[],labels:[]}; worlds[id]=w;
 w.box=(id,x,y,z,sx,sy,sz,color,solid=false,outline=true)=>w.objects.push({id,type:'box',position:[x,y,z],size:[sx,sy,sz],color,solid,outline});
 w.cylinder=(id,x,y,z,r,h,color,solid=false)=>w.objects.push({id,type:'cylinder',position:[x,y,z],radius:r,height:h,color,solid,outline:true});
 w.label=(text,x,y,z,width=2.6)=>w.labels.push({text,position:[x,y,z],width});
 w.person=(id,x,z,facing=0,pose='idle',expression='neutral')=>w.characters.push({id,position:[x,0,z],height:1.8,facing,pose,expression});
 w.box('floor',0,-.13,1,18,.26,16,outdoor?'#9CACA0':C.floor,false,false);
 if(!outdoor){w.box('back-wall',0,3.35,-6.9,18,6.7,.2,wall,true);w.box('left-wall',-8.9,3.35,1,.2,6.7,16,wall,true);w.box('skirting',0,.15,-6.73,18,.3,.10,C.wood);for(let x=-7;x<=7;x+=3.5)w.box('wall-panel-'+x,x,3.0,-6.76,.045,4.3,.04,'#A99D8B',false,false);for(let x=-8;x<=8;x+=2)w.box('floor-seam-'+x,x,.002,1,.018,.006,16,'#9B998D',false,false);}
 return w;
}
function desk(w,id,x,z,col=C.wood){w.box(id+'-top',x,.88,z,2.6,.16,1.15,col,true);for(const dx of [-1.1,1.1])for(const dz of [-.42,.42])w.box(id+`-leg-${dx}-${dz}`,x+dx,.40,z+dz,.13,.8,.13,C.dark);}
function screen(w,id,x,y,z,col=C.accent){w.box(id+'-bezel',x,y,z,1.35,.90,.14,C.ink);w.box(id+'-display',x,y,z+.08,1.19,.72,.025,col);for(let i=0;i<3;i++)w.box(id+'-line-'+i,x-.1,y+.22-i*.19,z+.10,.75-i*.10,.045,.016,C.paper,false,false);w.box(id+'-stand',x,y-.58,z,.13,.27,.13,C.dark);}
function window(w,id,x,y,z){w.box(id+'-frame',x,y,z,3.1,2.4,.12,C.wood);w.box(id+'-glass',x,y,z+.08,2.85,2.12,.06,C.glass);w.box(id+'-mullion',x,y,z+.13,.12,2.12,.05,C.paper);w.box(id+'-crossbar',x,y,z+.13,2.85,.11,.05,C.paper);}
function shelf(w,id,x,z){w.box(id+'-back',x,1.65,z,2.7,3.3,.22,C.wood,true);for(let j=0;j<4;j++){w.box(id+'-shelf-'+j,x,.25+j*.82,z+.32,2.7,.12,.68,C.wood);for(let k=0;k<8;k++)w.box(id+`-book-${j}-${k}`,x-1.06+k*.30,.56+j*.82,z+.35,.23,.47+(k%3)*.07,.37,[C.teal,C.yellow,C.slate,C.paper][(j+k)%4]);}}
function plant(w,id,x,z){w.cylinder(id+'-pot',x,.32,z,.33,.64,C.wood,true);w.cylinder(id+'-stem',x,.85,z,.055,.75,C.wood);for(let i=0;i<4;i++)w.box(id+'-leaf-'+i,x+(i%2?.19:-.19),1.05+i*.13,z+(i%2?.12:-.1),.49,.15,.34,'#66816C');}
function phone(w,id,x,y,z,s=1){w.box(id+'-body',x,y,z,.74*s,1.30*s,.13*s,C.ink);w.box(id+'-screen',x,y,z+.08*s,.60*s,1.09*s,.02*s,C.accent);for(let i=0;i<3;i++)w.box(id+'-line-'+i,x,y+(.30-i*.25)*s,z+.1*s,.40*s,.07*s,.02*s,C.paper,false,false);}
function clock(w,x,y,z){w.box('clock-frame',x,y,z,2.0,2.0,.18,C.dark);w.box('clock-face',x,y,z+.12,1.8,1.8,.05,C.paper);w.box('clock-hand-1',x,y+.3,z+.16,.085,.62,.05,C.ink);w.box('clock-hand-2',x+.32,y,z+.16,.65,.08,.05,C.ink);}
{
 const w=make('apartment','Apartamento de Pedro',{light:'warm',camera:[6.7,4.3,8.0]});window(w,'window',3.4,3.4,-6.65);w.box('rug',-1,.025,-.3,6.2,.05,4.2,'#81958B');w.box('sofa-base',-4.3,.43,-3.7,3.6,.82,1.4,C.teal,true);w.box('sofa-back',-4.3,1.05,-4.18,3.6,.93,.42,C.teal,true);for(let i=0;i<3;i++)w.box('sofa-cushion-'+i,-5.45+i*1.15,.9,-3.48,1.06,.24,.85,'#648487');desk(w,'coffee-table',-4.3,-.9);w.box('book',-4.7,1.0,-.8,.60,.10,.44,C.yellow);plant(w,'plant',6,-4.8);shelf(w,'shelf',-5.8,-6.5);w.person('pedro',.6,.8,25,'hold','thoughtful');phone(w,'hero',2.7,2.45,-2.9,1.4);w.label('UMA MENSAGEM',2.7,3.62,-2.8,3.0);w.label('NOTIFICAÇÕES',4.2,1.8,-2.6,2.7);
}
{
 const w=make('study','Gabinete de Herbert Simon — 1971',{light:'warm',wall:'#D6C5A4'});shelf(w,'books',-5.7,-6.5);shelf(w,'books2',-2.6,-6.5);window(w,'window',5.3,3.4,-6.65);desk(w,'writing',-3.5,-2.3);w.box('papers',-3.5,1.02,-2.3,1.0,.07,.75,C.paper);w.box('board-frame',3,2.9,-5.9,5.2,2.35,.25,C.wood);w.box('board',3,2.9,-5.74,4.98,2.13,.06,C.dark);w.label('INFORMAÇÃO ↑',3,3.25,-5.66,3.9);w.label('ATENÇÃO ↓',3,2.45,-5.66,3.9);w.person('simon',.4,.7,25,'point','thoughtful');w.label('HERBERT SIMON',.5,2.45,.25,2.8);plant(w,'plant',6.8,-4.5);
}
{
 const w=make('city','Cidade das mil lojas',{outdoor:true,sky:'#C1D4D8',camera:[1.0,5.0,8.3],target:[0,1.7,-2.0]});w.box('road',0,.025,1,5.5,.05,16,'#65777B',false,false);for(let z=-5;z<9;z+=2)w.box('road-mark-'+z,0,.056,z,.13,.01,.9,C.paper,false,false);for(const [i,x] of [-6.2,-2.1,2.1,6.2].entries()){let h=3.6+i%2*.8;w.box('store-'+i,x,h/2,-4.7,3.6,h,3.1,[C.teal,'#B1A080','#889A9B','#B9A78B'][i],true);w.box('roof-'+i,x,h+.1,-4.7,3.8,.22,3.3,C.dark);w.box('shop-window-'+i,x,1.5,-3.09,2.8,1.75,.09,i===2?C.accent:C.glass);w.box('awning-'+i,x,2.65,-2.85,3.35,.20,.65,C.wood);w.label(['NOTÍCIAS','VÍDEOS','VITRINE','OFERTAS'][i],x,3.1,-3.04,2.8);}for(const x of [-6,6]){w.cylinder('post-'+x,x,1.55,3,.075,3.1,C.dark,true);w.box('lamp-'+x,x,3.1,3,.38,.22,.38,C.yellow);}clock(w,0,4.2,-2.95);w.person('pedro',-1.3,1.1,90,'shrug','worried');w.person('seller',1.3,1.1,-90,'point','deadpan');w.label('24 HORAS',0,5.57,-2.82,2.2);
}
{
 const w=make('factory','Fábrica de publicidade',{wall:'#BECBC7',camera:[1.1,4.8,8.3]});for(let x of [-5.4,0,5.4]){w.box('belt-base-'+x,x,.6,-3.25,3.8,1.2,2.0,C.slate,true);w.box('belt-'+x,x,1.25,-3.25,3.8,.16,2.0,C.dark);for(let j=0;j<5;j++){w.box('belt-stripe-'+x+'-'+j,x-1.5+j*.75,1.35,-3.25,.055,.02,1.9,C.paper,false,false);w.cylinder('coin-'+x+'-'+j,x-1.5+j*.75,1.51,-3.1,.22,.28,C.accent);}}for(const x of [-5.4,5.4]){w.box('machine-'+x,x,2.4,-5.65,2.8,3.8,1.5,C.teal,true);screen(w,'screen-'+x,x,2.8,-4.85);}w.box('counter',0,3.3,-6.2,5.2,1.3,.4,C.dark);w.label('US$ 196 BILHÕES+',0,3.3,-5.97,4.8);w.person('pedro',-1.6,1.1,90,'hold','surprised');w.person('seller',1.6,1.1,-90,'point','neutral');w.label('PUBLICIDADE',0,2.25,-2.1,3.5);
}
{
 const w=make('restaurant','Restaurante infinito',{light:'warm',wall:'#D8C4A7',camera:[1.1,4.6,8.3]});window(w,'window',4.8,3.3,-6.65);for(const x of [-5.2,4.8]){w.cylinder('table-'+x,x,.94,-2.9,1.12,.14,C.wood,true);w.cylinder('table-leg-'+x,x,.44,-2.9,.15,.9,C.dark);for(let i=0;i<3;i++){w.cylinder('plate-'+x+'-'+i,x-.65+i*.65,1.04,-2.9,.24,.055,C.paper);w.cylinder('food-'+x+'-'+i,x-.65+i*.65,1.15,-2.9,.12,.18,C.yellow);}}w.box('counter',-3.4,1.1,-5.8,6.3,2.2,1.3,C.teal,true);w.label('RECOMENDAÇÕES',-3.4,3.1,-5.05,4.2);w.person('pedro',-1.5,1.2,90,'shrug','deadpan');w.person('waiter',1.5,1.2,-90,'hold','neutral');w.box('menu',5.6,2.8,-4.9,2.2,1.4,.18,C.dark);w.label('MAIS UM?',5.6,2.8,-4.78,2.0);plant(w,'plant',6.8,4.5);
}
{
 const w=make('lab','Laboratório de atenção — 2015',{wall:'#D5DEDA',camera:[1.1,4.6,8.3]});desk(w,'test-desk',-4.3,-2.6,C.white);screen(w,'test',-4.3,1.55,-2.7,'#A6BEB9');desk(w,'monitor-desk',4.5,-2.6,C.white);screen(w,'monitor',4.5,1.55,-2.7,'#A6BEB9');w.box('board',0,3.1,-6.3,5,2.0,.25,C.slate);w.label('TAREFA DE ATENÇÃO',0,3.45,-6.14,4.6);w.label('NOTIFICAÇÃO',0,2.7,-6.14,3.1);w.person('researcher',-1.6,.6,70,'point','thoughtful');w.person('audience',1.5,.6,-70,'idle','neutral');phone(w,'test-phone',0,1.9,-2.8,1.2);
}
{
 const w=make('office','Escritório de Pedro',{wall:'#C7D1CF',camera:[1.1,4.6,8.3]});window(w,'window',4.7,3.4,-6.65);desk(w,'desk',-3.8,-2.2);screen(w,'computer',-3.8,1.58,-2.4,'#A8BEBB');w.box('keyboard',-3.8,1.01,-1.8,.9,.07,.33,C.dark);desk(w,'desk2',4.5,-2.5);screen(w,'computer2',4.5,1.58,-2.7,'#A8BEBB');shelf(w,'books',-5.9,-6.5);w.person('pedro',-1.5,1.0,90,'hold','worried');w.person('colleague',1.5,1.0,-90,'shrug','thoughtful');phone(w,'notification',.1,2.7,-3,1.4);w.label('PROMOÇÃO',.1,3.75,-2.85,2.7);
}
{
 const w=make('library','Biblioteca e comunidade digital',{light:'warm'});shelf(w,'books',-5.9,-6.5);shelf(w,'books2',-2.9,-6.5);shelf(w,'books3',.2,-6.5);window(w,'window',5.5,3.4,-6.65);desk(w,'class-table',-4.9,-2.4);w.box('lesson-board',4.2,2.8,-4.8,3.8,2.2,.2,C.teal,true);w.label('AULAS E CULTURA',4.2,3.1,-4.66,3.5);w.label('COMUNIDADES',4.2,2.3,-4.66,3.2);w.person('teacher',-2.6,1.3,25,'point','happy');w.person('pedro',0,1.3,25,'hold','happy');w.person('creator',2.6,1.3,25,'idle','happy');
}
{
 const w=make('data','Central de dados e investigação',{sky:'#859DA7',wall:'#96A9AD',light:'cool',camera:[6.8,4.7,8.2]});for(let i=0;i<5;i++){let x=-6.2+i*3.1;w.box('rack-'+i,x,1.9,-4.65,2.2,3.8,2.1,C.slate,true);for(let j=0;j<6;j++){w.box('server-'+i+'-'+j,x,.5+j*.53,-3.57,1.95,.38,.08,'#576C75');w.box('status-'+i+'-'+j,x+.73,.5+j*.53,-3.51,.16,.12,.03,j%3===0?C.accent:'#96A99C');}}desk(w,'investigation-desk',-4.7,-.4);w.box('folder',-4.7,1.02,-.4,.95,.1,.66,C.yellow);w.person('investigator',-1.3,1.3,25,'point','thoughtful');w.person('executive',1.3,1.3,25,'idle','deadpan');w.label('DADOS PESSOAIS',0,4.25,-3.45,4.2);
}
// Strip builder methods for canonical serializable scene data.
const sets=Object.fromEntries(Object.entries(worlds).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([_,x])=>typeof x!=='function'))]));
const ranges=[['apartment',1,5],['study',6,7],['city',8,18],['factory',19,31],['data',32,33],['restaurant',34,38],['lab',39,40],['office',41,45],['city',46,47],['library',48,50],['data',51,53],['apartment',54,56],['city',57,60]];
function worldAtPhrase(id){return ranges.find(r=>id>=r[1]&&id<=r[2])?.[0]??'apartment';}

return sets;})();

const narrator={id:"private-assets-not-included",poses:[],expressions:[]};
const spriteFiles={};

const storageKey='vmotion-library-selection-1';
const names={neutral:'Neutro',happy:'Feliz',surprised:'Surpreso',thoughtful:'Pensativo',worried:'Preocupado',angry:'Bravo',sad:'Triste',deadpan:'Seco',panic:'Pânico',idle:'Repouso',talk:'Falando',point:'Apontar',hold:'Segurar',walk:'Caminhar',celebrate:'Celebrar',shrug:'Dar de ombros',front:'Frente',threeQuarter:'Três quartos',profile:'Perfil',back:'Costas',threequarter:'Três quartos',welcome:'Receber',speak:'Falar',think:'Pensar'};
const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
function validate(p){if(!p||p.schema!=='vmotion-character/1'||!own(sets,p.world))throw Error('Seleção de biblioteca inválida.');let q={schema:p.schema,kind:p.kind,id:p.id,pose:p.pose,world:p.world};if(p.kind==='rig'){if(!own(cast,p.id)||!poses.includes(p.pose)||!views.includes(p.view)||!expressions.includes(p.expression))throw Error('Pose, vista ou expressão inválida.');q.view=p.view;q.expression=p.expression;}else if(p.kind==='sprite'){if(p.id!==narrator.id||!own(spriteFiles,p.pose))throw Error('Pose de narrador inválida.');}else throw Error('Tipo de personagem inválido.');return q;}
function svg(p,frame=0,animate=false){const q=validate(p);if(q.kind!=='rig')throw Error('Somente rig SVG');let s=animationState({id:q.id,frame,pose:q.pose,expression:q.expression,view:q.view,preview:!animate});if(animate){s.gesture=.5+.5*Math.sin(frame/30*3);s.headTilt=q.pose==='talk'?Math.sin(frame/30*3)*3:0;s.mouth=q.pose==='talk'?.35+.25*Math.sin(frame/30*11):0;}return renderCharacter(s);}
function motionSvg(p,frame,state){const q=validate(p);if(q.kind!=='rig')throw Error('Apenas rig procedural');const s=animationState({id:q.id,frame,pose:q.pose,expression:q.expression,view:q.view});s.gesture=clamp(state.gesture);s.headTilt=Math.max(-12,Math.min(12,state.headTilt));s.mouth=clamp(state.mouth);return renderCharacter(s);}
function asset(name){return new URL('assets/'+name,baseURL).href;}
const cache=new Map();function prepare(p){const q=validate(p),key=JSON.stringify(q);if(cache.has(key))return cache.get(key).promise;if(cache.size>=80){for(const [k,v] of cache){if(v.ready){cache.delete(k);break}}}const img=new Image();const e={img,ready:false,promise:null};e.promise=new Promise((ok,no)=>{img.onload=()=>{e.ready=true;ok(img)};img.onerror=()=>{cache.delete(key);no(Error('Não foi possível carregar o personagem.'))};img.src=q.kind==='sprite'?asset(spriteFiles[q.pose]):'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(q));});cache.set(key,e);return e.promise;}
function ready(p){try{return !!cache.get(JSON.stringify(validate(p)))?.ready}catch{return false}}
function draw(c,w,h,p,t){const q=validate(p),e=cache.get(JSON.stringify(q));if(!e?.ready)return false;const img=e.img;const maxH=Math.min(h*.47,Math.min(w,h)*.54),maxW=w*.56;const factor=Math.min(maxH/img.height,maxW/img.width);const iw=img.width*factor,ih=img.height*factor;const y=h*.73-ih+Math.sin(t*2.1)*1.4;c.drawImage(img,(w-iw)/2,y,iw,ih);return true;}
function selection(p){const q=validate(p);localStorage.setItem(storageKey,JSON.stringify(q));return q;}
function pending(){const s=localStorage.getItem(storageKey);return s?validate(JSON.parse(s)):null;}
function describe(p){const q=validate(p);return (q.kind==='rig'?cast[q.id].name:'Narrador Motion Pro')+' · '+(names[q.pose]||q.pose);}
root.VMotionLibrary=Object.freeze({cast,views,poses,expressions,narrator,sets,names,validate,svg,motionSvg,asset,prepare,ready,draw,selection,pending,describe,storageKey,spriteFiles});
})(typeof window!=='undefined'?window:globalThis);
