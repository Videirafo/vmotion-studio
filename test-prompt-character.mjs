import assert from "node:assert/strict";
import {compilePrompt,storyFromCharacter,createJob,PRESETS} from "./prompt-character.mjs";
const {character:c}=compilePrompt("Mulher adulta, cabelo cacheado castanho, jaqueta azul, calça preta, óculos, anime","Lia");
assert.equal(c.profile,"woman");assert.equal(c.hairStyle,"curly");assert.equal(c.outfit,"jacket");assert.equal(c.shirt,"#346ba7");assert.equal(c.pants,"#20232b");assert.equal(c.voice,"pf_dora");assert.equal(c.look,"anime");
for(const [name,p] of PRESETS)assert.equal(storyFromCharacter(compilePrompt(p,name).character).scenes.length,1);
const j=createJob({mode:"text",name:"QA",style:"cartoon",prompt:"Homem de camisa preta",traits:"",composition:"same",reference:null,seed:4});assert.equal(j.kind,"character-txt2img");assert.equal(j.reference,null);assert.equal(j.composition,"full");
assert.throws(()=>compilePrompt(""));assert.throws(()=>createJob({...j,mode:"reference"}));
console.log("PROMPT_CHARACTER_CONTRACT_PASS");
