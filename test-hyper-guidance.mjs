import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {readGuidance,PIN} from "./hyper-guidance.mjs";
const fixture={schema:"videira.creative-guidance/1",skill_revision:PIN,decision:"REVIEW_REQUIRED",dispatch:false,rendered:false,patterns:["storyboard"],instruction:"Orientação sintética",deliverables:["roteiro"],acceptance:["scope","security","privacy","cost","tests","evidence"]};
assert.deepEqual(readGuidance(fixture).patterns,["storyboard"]);
for(const change of [{skill_revision:"wrong"},{dispatch:true},{rendered:true},{patterns:[]},{acceptance:["cost"]},{instruction:3}])assert.throws(()=>readGuidance({...fixture,...change}));
console.log("HYPER_GUIDANCE_CONTRACT_PASS");

if(process.env.HYPERVIDEIRA_SKILL_REPO){const raw=execFileSync("python3",["-B","local-ai/prompt_bridge.py","--skill-repo",process.env.HYPERVIDEIRA_SKILL_REPO],{input:"roteiro video storyboard",encoding:"utf8"});assert.ok(readGuidance(JSON.parse(raw)).patterns.includes("storyboard"));console.log("LIVE_PIN_PARITY_PASS")}
