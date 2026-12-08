import {validateTrack,sampleTrack} from './offline-track.mjs';
const $=id=>document.getElementById(id),ctx=$('path').getContext('2d');let track=null;
function draw(){if(!track)return;const p=track.poses,s=sampleTrack(track,Number($('seek').value));const xs=p.map(x=>x.position[0]),zs=p.map(x=>x.position[2]),loX=Math.min(...xs),loZ=Math.min(...zs),scale=Math.min(560/Math.max(1,Math.max(...xs)-loX),280/Math.max(1,Math.max(...zs)-loZ));const xy=v=>[40+(v[0]-loX)*scale,320-(v[2]-loZ)*scale];ctx.clearRect(0,0,640,360);ctx.strokeStyle='#7de2c6';ctx.lineWidth=3;ctx.beginPath();p.forEach((v,i)=>{const [x,y]=xy(v.position);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();ctx.fillStyle='#ffbc73';ctx.beginPath();ctx.arc(...xy(s.position),8,0,Math.PI*2);ctx.fill();$('status').textContent=JSON.stringify(s,null,2)}
function load(data){track=validateTrack(data);$('seek').min=track.poses[0].ms;$('seek').max=track.poses.at(-1).ms;$('seek').value=$('seek').min;$('seek').disabled=false;draw()}
$('seek').addEventListener('input',draw);
$('file').addEventListener('change',async()=>{try{const f=$('file').files[0];if(!f)return;if(f.size>262144)throw Error('Arquivo muito grande');load(JSON.parse(await f.text()))}catch(e){$('status').textContent=e.message}});
$('demo').addEventListener('click',()=>load({
  "schema": 1,
  "transport": "offline",
  "remote_execution": false,
  "poses": [
    {
      "ms": 0,
      "position": [
        0,
        0,
        0
      ],
      "quaternion": [
        1,
        0,
        0,
        0
      ]
    },
    {
      "ms": 1000,
      "position": [
        2,
        4,
        6
      ],
      "quaternion": [
        0,
        0,
        0,
        1
      ]
    },
    {
      "ms": 2000,
      "position": [
        4,
        4,
        6
      ],
      "quaternion": [
        0,
        0,
        0,
        -1
      ]
    }
  ]
}));
