import assert from "node:assert/strict";
import {example,validate,locate,cues,mouthAt,voiceFor,VOICES} from "./story.mjs";
assert.equal(validate(example).scenes.length,4);assert.equal(locate(example,4).i,1);assert.equal(locate(example,16).local,4);
const track=cues({mouthCues:[{start:0,end:.3,value:"A"},{start:.3,end:.8,value:"D"}]},1);
assert.equal(mouthAt(track,.5),"D");assert.equal(mouthAt(track,.9),"X");
assert.throws(()=>cues({mouthCues:[{start:0,end:2,value:"A"}]},1));
assert.throws(()=>validate({...example,scenes:[{...example.scenes[0],seconds:100}]}));
console.log("STORY_CONTRACT_PASS");

assert.equal(voiceFor(example,0),"pm_alex");assert.equal(voiceFor(example,1),"pf_dora");assert.equal(Object.keys(VOICES).length,4);const invalid=structuredClone(example);invalid.characters[0].voice="bad";assert.throws(()=>validate(invalid));console.log("VOICE_CAST_CONTRACT_PASS");
