import assert from "node:assert/strict";
import {example,validate,locate,cues,mouthAt,voiceFor,VOICES} from "./story.mjs";
assert.equal(validate(example).scenes.length,4);assert.equal(locate(example,4).i,1);assert.equal(locate(example,16).local,4);
const track=cues({mouthCues:[{start:0,end:.3,value:"A"},{start:.3,end:.8,value:"D"}]},1);
assert.equal(mouthAt(track,.5),"D");assert.equal(mouthAt(track,.9),"X");
assert.throws(()=>cues({mouthCues:[{start:0,end:2,value:"A"}]},1));
assert.throws(()=>validate({...example,scenes:[{...example.scenes[0],seconds:100}]}));
console.log("STORY_CONTRACT_PASS");

assert.equal(voiceFor(example,0),"pm_alex");assert.equal(voiceFor(example,1),"pf_dora");assert.equal(Object.keys(VOICES).length,6);const invalid=structuredClone(example);invalid.characters[0].voice="bad";assert.throws(()=>validate(invalid));console.log("VOICE_CAST_CONTRACT_PASS");

import {WORLD_NAMES,STYLES,CAMERAS,ATMOS,AMBIENCE,cameraFrame,ambientType,ambientBuffer} from "./story-worlds.mjs";
assert.equal(Object.keys(WORLD_NAMES).length,16);assert.equal(Object.keys(STYLES).length,6);for(const world of Object.keys(WORLD_NAMES)){const p=structuredClone(example);Object.assign(p.scenes[0],{world,style:"cinema",camera:"push",weather:"rain",ambience:"auto"});validate(p);assert.equal(ambientType(p.scenes[0]),"rain")};for(const camera of Object.keys(CAMERAS))for(const shot of ["wide","left","right"])for(const t of [0,2,4]){const {zoom,target}=cameraFrame({seconds:4,camera,shot},t);assert(zoom>=1&&Math.abs(target-360)<=360*(zoom-1)/zoom+1e-6)};const bad=structuredClone(example);bad.scenes[0].style="invalid";assert.throws(()=>validate(bad));console.log("WORLD_STYLE_CAMERA_CONTRACT_PASS");

import {characterChoices,sceneChoices,pose,scoreBuffer} from "./story-performance.mjs";
for(const [field,options] of Object.entries(characterChoices))for(const option of Object.keys(options)){const p=structuredClone(example);p.characters[0][field]=option;validate(p)}
for(const [field,options] of Object.entries(sceneChoices))for(const option of Object.keys(options)){const p=structuredClone(example);p.scenes[0][field]=option;validate(p)}
for(const motion of ["walk","run","dance","wave"]){assert.notDeepEqual(pose(motion,0),pose(motion,.47))};const badMotion=structuredClone(example);badMotion.scenes[0].motion="bad";assert.throws(()=>validate(badMotion));
const fake={sampleRate:8000,createBuffer:(c,n)=>{const a=new Float32Array(n);return {getChannelData:()=>a}}};for(const music of ["suspense","emotion","adventure","humor"]){const a=scoreBuffer(fake,music,2).getChannelData(0);assert(a.some(x=>Math.abs(x)>.001));assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<.1))};console.log("CAST_MOTION_MUSIC_CONTRACT_PASS");

import {BLOCKING,INTERACTION,TRANSITIONS,staging} from "./story-direction.mjs";for(const [field,opts] of Object.entries({blocking:BLOCKING,interaction:INTERACTION,transition:TRANSITIONS}))for(const v of Object.keys(opts)){const p=structuredClone(example);p.scenes[0][field]=v;validate(p)};assert.notEqual(staging({...example.scenes[0],blocking:"approach"},0,0).x,staging({...example.scenes[0],blocking:"approach"},0,4).x);assert.equal(staging({...example.scenes[0],interaction:"react"},1,1).reaction,true);console.log("DIRECTION_CONTRACT_PASS");
