import assert from "node:assert/strict";
import {example,validate,locate,cues,mouthAt,voiceFor,VOICES} from "./story.mjs";
assert.equal(validate(example).scenes.length,4);assert.equal(locate(example,4).i,1);assert.equal(locate(example,16).local,4);
const track=cues({mouthCues:[{start:0,end:.3,value:"A"},{start:.3,end:.8,value:"D"}]},1);
assert.equal(mouthAt(track,.5),"D");assert.equal(mouthAt(track,.9),"X");
assert.throws(()=>cues({mouthCues:[{start:0,end:2,value:"A"}]},1));
assert.throws(()=>validate({...example,scenes:[{...example.scenes[0],seconds:100}]}));
console.log("STORY_CONTRACT_PASS");

assert.equal(voiceFor(example,0),"pm_alex");assert.equal(voiceFor(example,1),"pf_dora");assert.equal(Object.keys(VOICES).length,4);const invalid=structuredClone(example);invalid.characters[0].voice="bad";assert.throws(()=>validate(invalid));console.log("VOICE_CAST_CONTRACT_PASS");

import {WORLD_NAMES,STYLES,CAMERAS,ATMOS,AMBIENCE,cameraFrame,ambientType,ambientBuffer} from "./story-worlds.mjs";
assert.equal(Object.keys(WORLD_NAMES).length,16);assert.equal(Object.keys(STYLES).length,6);for(const world of Object.keys(WORLD_NAMES)){const p=structuredClone(example);Object.assign(p.scenes[0],{world,style:"cinema",camera:"push",weather:"rain",ambience:"auto"});validate(p);assert.equal(ambientType(p.scenes[0]),"rain")};for(const camera of Object.keys(CAMERAS))for(const shot of ["wide","left","right"])for(const t of [0,2,4]){const {zoom,target}=cameraFrame({seconds:4,camera,shot},t);assert(zoom>=1&&Math.abs(target-360)<=360*(zoom-1)/zoom+1e-6)};const bad=structuredClone(example);bad.scenes[0].style="invalid";assert.throws(()=>validate(bad));console.log("WORLD_STYLE_CAMERA_CONTRACT_PASS");
