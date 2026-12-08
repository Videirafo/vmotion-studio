import {CATALOG,draw} from './materials.mjs';
const $=id=>document.getElementById(id),c=$('canvas'),ctx=c.getContext('2d');
for(const [id,name] of CATALOG)$('material').add(new Option(name,id));
let raf=0,playing=false,start=0;
function render(){const row=CATALOG.find(r=>r[0]===$('material').value);$('materialInfo').textContent=row[2];draw(ctx,row[0],Number($('time').value)/1000)}
function stop(){cancelAnimationFrame(raf);playing=false;$('play').textContent='Reproduzir'}
function loop(t){if(!playing)return;if(!start)start=t;$('time').value=String(Math.min(1000,Math.round((t-start)/4)));render();if(Number($('time').value)>=1000)stop();else raf=requestAnimationFrame(loop)}
$('material').onchange=()=>{stop();$('time').value='0';render()};$('time').oninput=()=>{stop();render()};
$('play').onclick=()=>{if(playing)stop();else{start=0;playing=true;$('play').textContent='Pausar';raf=requestAnimationFrame(loop)}};
$('export').onclick=()=>{const a=document.createElement('a');a.download='material-'+$('material').value+'.png';a.href=c.toDataURL('image/png');a.click()};render();
