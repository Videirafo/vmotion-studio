import {validateJob} from "../production-job.mjs";
let raw="";for await(const chunk of process.stdin){raw+=chunk;if(raw.length>1500000)throw Error("limit")}
const j=validateJob(JSON.parse(raw));console.log(JSON.stringify({engine:j.engine,width:j.width,height:j.height,frames:j.frames,fps:j.fps,seconds:j.frames/j.fps,audio:!!j.audio,audioRequired:j.audioRequired}));
