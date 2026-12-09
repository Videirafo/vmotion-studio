import assert from "node:assert/strict";
import {validSprite,frameAt,readCharacterPackage,characterPackage,clearBorder} from "./character-library.mjs";
import {validAvatar} from "./puppet.mjs";
const image="data:image/png;base64,AAAA";
const a={kind:"full-character",id:"qa-art",name:"QA",original:image,full:image,rig:null,sprite:{action:"explain",frames:4,fps:6,sheet:image}};
assert(validSprite(a.sprite));assert(validAvatar(a));assert.equal(frameAt(.18,4,6),1);assert.equal(frameAt(1,4,6),2);
assert.deepEqual(readCharacterPackage(characterPackage(a),validAvatar),a);
assert(!validAvatar({...a,sprite:{...a.sprite,frames:100}}));
assert.throws(()=>readCharacterPackage({schema:1,kind:"other",avatar:a},validAvatar));
const w=5,h=5,data=new Uint8ClampedArray(w*h*4).fill(255);
for(let y=1;y<4;y++)for(let x=1;x<4;x++)if(x!==2||y!==2){const j=(y*w+x)*4;data[j]=data[j+1]=data[j+2]=0;}
const c={width:w,height:h,getContext:()=>({getImageData:()=>({data}),putImageData:()=>{}})};
assert.equal(clearBorder(c),16);assert.equal(data[(2*w+2)*4+3],255);assert.equal(data[(w+1)*4+3],255);
console.log("CHARACTER_PRIVATE_PACKAGE_AND_FRAME_CONTRACT_PASS");
