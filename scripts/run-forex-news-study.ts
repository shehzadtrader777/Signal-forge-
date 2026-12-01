import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {evaluateOfflineNewsEnvelope} from '../src/lib/forexNewsStudyEnvelope';
const MAX_BYTES=32*1024*1024;
function main(){
 if(process.argv.length!==3||process.env.SF_OFFLINE_RESEARCH_ONLY!=='YES'){
  console.error('Refused: explicit offline research opt-in and one JSON input file required.');process.exitCode=2;return;
 }
 let fd:number|undefined;
 try{
  fd=fs.openSync(process.argv[2],fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
  const stat=fs.fstatSync(fd);
  if(!stat.isFile()||stat.size<1||stat.size>MAX_BYTES)throw Error('INVALID_INPUT');
  const bytes=Buffer.alloc(stat.size+1);
  let length=0;
  while(length<bytes.length){const n=fs.readSync(fd,bytes,length,bytes.length-length,null);if(n===0)break;length+=n;}
  if(length!==stat.size)throw Error('INPUT_CHANGED');
  const payload=bytes.subarray(0,length);
  const parsed:unknown=JSON.parse(payload.toString('utf8'));
  const report=evaluateOfflineNewsEnvelope(parsed);
  console.log(JSON.stringify({inputSha256:createHash('sha256').update(payload).digest('hex'),...report},null,2));
  if(!report.ok)process.exitCode=1;
 }catch{
  console.error('Offline study input rejected. No raw data printed.');process.exitCode=1;
 }finally{if(fd!==undefined)fs.closeSync(fd);}
}
main();
