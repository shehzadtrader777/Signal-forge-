import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {evaluateTradingDeskHoldout,type WatchStudyPlan,type WatchStudySample} from '../src/lib/tradingDeskHoldout';
const MAX_BYTES=32*1024*1024;
const record=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v:unknown,keys:readonly string[]):v is Record<string,unknown>=>record(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
function main(){
 if(process.argv.length!==3||process.env.SF_OFFLINE_RESEARCH_ONLY!=='YES'){
  console.error('Refused: offline opt-in and one JSON input file required.');process.exitCode=2;return;
 }
 let fd:number|undefined;
 try{
  if(typeof fs.constants.O_NOFOLLOW!=='number'||typeof fs.constants.O_NONBLOCK!=='number')throw Error('UNSUPPORTED_HOST');
  fd=fs.openSync(process.argv[2],fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
  const stat=fs.fstatSync(fd);
  if(!stat.isFile()||stat.size<1||stat.size>MAX_BYTES)throw Error('INVALID_INPUT');
  const bytes=Buffer.alloc(stat.size+1);let length=0;
  while(length<bytes.length){const n=fs.readSync(fd,bytes,length,bytes.length-length,null);if(n===0)break;length+=n;}
  if(length!==stat.size)throw Error('INPUT_CHANGED');
  const payload=bytes.subarray(0,length),data:unknown=JSON.parse(payload.toString('utf8'));
  if(!exact(data,['schemaVersion','plan','samples'])||data.schemaVersion!==1||!exact(data.plan,['symbol','interval','holdoutStartMs','holdoutEndMs','minSamples','frictionBps','provenance'])||!Array.isArray(data.samples)||data.samples.length>10000||!data.samples.every(s=>exact(s,['closeAtMs','observedAtMs','binanceWindow','bybitWindow','outcomeObservedAtMs','binanceOutcomeWindow','bybitOutcomeWindow'])))throw Error('INVALID_ENVELOPE');
  const report=evaluateTradingDeskHoldout(data.samples as unknown as WatchStudySample[],data.plan as unknown as WatchStudyPlan);
  console.log(JSON.stringify({inputSha256:createHash('sha256').update(payload).digest('hex'),...report},null,2));
  if(!report.ok)process.exitCode=1;
 }catch{console.error('Offline study input rejected. No raw data printed.');process.exitCode=1;}
 finally{if(fd!==undefined)fs.closeSync(fd);}
}
main();
