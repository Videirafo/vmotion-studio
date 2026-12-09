import assert from "node:assert/strict";
import {DEFAULT,validate,fromPrompt,cameraAt,ballAt,dialogueAt} from "./diorama-core.mjs";
import {parseGLB} from "./diorama-assets.mjs";
import {makeDiorama} from "./diorama-scene.mjs";
import {snapshot} from "./diorama-snapshot.mjs";
const legacy={schema:1,title:"old",world:"park",look:"pixel",action:"walk",duration:8,orbit:35,elevation:34,zoom:1,shirt:"#d47756",second:"#408c91"};
assert.equal(validate(legacy).profile1,"classic");assert.equal(fromPrompt("Academia cartoon, exercício e cortes").world,"gym");assert.equal(fromPrompt("Academia cartoon, exercício e cortes").camera,"cuts");
assert.equal(cameraAt({...DEFAULT,camera:"cuts"},3).shot,2);assert.equal(ballAt(DEFAULT,0).y,.24);assert(ballAt(DEFAULT,.6).y>1);assert.equal(dialogueAt({...DEFAULT,line2:"test"},4).text,"test");
assert.throws(()=>validate({...DEFAULT,modelId:"../bad"}));
function glb(){const j={asset:{version:"2.0"},buffers:[{byteLength:36}],bufferViews:[{buffer:0,byteLength:36}],accessors:[{bufferView:0,componentType:5126,count:3,type:"VEC3"}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],nodes:[{mesh:0}],scenes:[{nodes:[0]}],scene:0};const str=JSON.stringify(j),n=Math.ceil(str.length/4)*4,b=new ArrayBuffer(28+n+36),d=new DataView(b);d.setUint32(0,0x46546c67,true);d.setUint32(4,2,true);d.setUint32(8,b.byteLength,true);d.setUint32(12,n,true);d.setUint32(16,0x4e4f534a,true);new Uint8Array(b,20,n).fill(32);new Uint8Array(b,20,str.length).set(new TextEncoder().encode(str));d.setUint32(20+n,36,true);d.setUint32(24+n,0x004e4942,true);new Float32Array(b,28+n,9).set([0,0,0,1,0,0,0,1,0]);return b}
const b=glb(),m=parseGLB(b);assert.equal(m.indices.length,3);assert.equal(m.positions.length,9);assert.throws(()=>parseGLB(new ArrayBuffer(20)));
const p=validate({...DEFAULT,world:"gym",profile1:"sport",action:"bounce",camera:"cuts",prop:"plant"}),stage=makeDiorama(p,m);stage.evaluate(2,p);const s=snapshot(stage,p,2);assert(s.meshes.length>30);assert(s.meshes.every(x=>x.indices.length%3===0));stage.dispose();console.log("DIORAMA_PRODUCTION_CONTRACT_PASS");
