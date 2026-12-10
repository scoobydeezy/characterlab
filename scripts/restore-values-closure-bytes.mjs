// M564: restore the Values closure plan's frozen working bytes in a checkout whose files hold committed (LF) content.
// The frozen plan hashed the original Windows working copy; each artifact is the committed content with LF, CRLF, or
// LF for its first `split` lines then CRLF. The documented test correction keeps its corrected bytes. Nothing else changes.
// Usage (inside the target checkout): node scripts/restore-values-closure-bytes.mjs [--write]
import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>JSON.parse(fs.readFileSync(p));
const plan=read('docs/planning/values-integration-matrix-rev1/plan.json'),correction=read('docs/planning/values-integration-development-rev1/phase-fixture-correction.json');
const variant=(lf,split)=>{const lines=lf.toString('latin1').split('\n'),last=lines.pop();return Buffer.from(lines.map((l,i)=>l+(i<split?'\n':'\r\n')).join('')+last,'latin1');};
// The checker also authenticates the closure's evidence files and the preserved pre-correction source.
const closure=read('docs/planning/values-integration-matrix-rev1/closure.json');
const targets=[...plan.artifacts,...closure.evidence.filter(e=>!plan.artifacts.some(a=>a.path===e.path)),{path:correction.preservedSource,sha256:correction.frozenSha256}];
const manifest=targets.map(a=>{
 const now=fs.readFileSync(a.path),lf=Buffer.from(now.toString('latin1').replaceAll('\r\n','\n'),'latin1'),n=lf.toString('latin1').split('\n').length-1;
 const want=a.path===correction.frozenPath?correction.correctedSha256:a.sha256;
 let found=null;
 if(sha(lf)===want)found={class:'lf'};else for(let split=0;split<n&&!found;split++)if(sha(variant(lf,split))===want)found=split===0?{class:'crlf'}:{class:'split',split};
 assert(found,'no line-ending variant for '+a.path);
 const bytes=found.class==='lf'?lf:variant(lf,found.split??0);assert.equal(sha(bytes),want);
 assert.equal(Buffer.from(bytes.toString('latin1').replaceAll('\r\n','\n'),'latin1').equals(lf),true);
 if(process.argv.includes('--write'))fs.writeFileSync(a.path,bytes);
 return {path:a.path,...found,sha256:want,...(a.path===correction.frozenPath?{correction:true}:{})};
});
// --frozen-test (replay only): the runs predate the phase50 correction, so the qualifier's graph hashes the frozen test.
if(process.argv.includes('--frozen-test')){const frozen=fs.readFileSync(correction.preservedSource);assert.equal(sha(frozen),correction.frozenSha256);fs.writeFileSync(correction.frozenPath,frozen);}
const counts=manifest.reduce((c,m)=>({...c,[m.class]:(c[m.class]??0)+1}),{});
console.log(JSON.stringify({artifacts:plan.artifacts.length,targets:manifest.length,counts,manifest}));
