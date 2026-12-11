import data from './breadth.json';
import reference from './breadthBaseline.json';
import {runBreadthArm,manifestHash,readBreadthManifest} from './breadthRunner';
import type {BreadthManifest} from './breadthTypes';
import type {BreadthMessage} from './breadthSession';
const manifest=readBreadthManifest(data);
self.onmessage=async(e:MessageEvent<{id:number;ids:string[]}>)=>{const {id,ids}=e.data,send=(m:Omit<BreadthMessage,'id'>)=>self.postMessage({id,...m});
 try{
  if(!Array.isArray(ids)||ids.length<1||ids.length>15||new Set(ids).size!==ids.length||ids.some(id=>!manifest.cases.some(c=>c.id===id)))throw Error('Invalid fixed comparison selection.');
  if(await manifestHash(manifest)!==reference.manifest)throw Error('The reference does not belong to these source bytes.');
  for(const caseId of ids){const c=manifest.cases.find(c=>c.id===caseId)!;for(let arm=0;arm<2;arm++){
   send({kind:'start',caseId,arm});const {result}=await runBreadthArm(manifest,c,arm,at=>send({kind:'progress',caseId,arm,at}));send({kind:'row',result});
  }}send({kind:'done'});
 }catch(e){send({kind:'error',error:e instanceof Error?e.message:String(e)});}
};
