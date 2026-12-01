import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,symlinkSync,rmSync,truncateSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('../../scripts/run-trading-desk-holdout.ts',import.meta.url));
const t=1800057600000,w=60000;
function window(venue:'BINANCE'|'BYBIT',end:number){
 return Array.from({length:21},(_,i)=>{
  const start=end+(i-21)*w,close=start+w===t?101.9:start+w===t+w?103:100,high=Math.max(102,close),volume=start+w===t?160:100;
  return venue==='BINANCE'?[start,100,high,98,close,1,start+w-1,volume]:[start,100,high,98,close,1,volume];
 });
}
const fixture={schemaVersion:1,plan:{symbol:'BTCUSDT',interval:'1m',holdoutStartMs:t,holdoutEndMs:t+2*w,minSamples:1,frictionBps:5,provenance:'SYNTHETIC_FIXTURE'},samples:[{closeAtMs:t,observedAtMs:t+2000,binanceWindow:window('BINANCE',t),bybitWindow:window('BYBIT',t),outcomeObservedAtMs:t+w+2000,binanceOutcomeWindow:window('BINANCE',t+w),bybitOutcomeWindow:window('BYBIT',t+w)}]};
function run(path:string,optIn=true){
 // Explicit minimal environment: do not pass inherited provider credentials.
 return spawnSync(process.execPath,['--import','tsx',script,path],{encoding:'utf8',timeout:20000,maxBuffer:1024*1024,env:{PATH:process.env.PATH||'',HOME:process.env.HOME||'',SF_OFFLINE_RESEARCH_ONLY:optIn?'YES':'NO'}});
}
test('offline runner rejects unapproved invocation and emits hash-linked aggregate only',()=>{
 const dir=mkdtempSync(join(tmpdir(),'forge-study-'));
 try{
  const path=join(dir,'study.json'),bytes=JSON.stringify(fixture);writeFileSync(path,bytes);
  const denied=run(path,false);assert.equal(denied.status,2);assert.equal(denied.stdout,'');
  const result=run(path);assert.equal(result.status,0,result.stderr);
  const out=JSON.parse(result.stdout);
  assert.equal(out.inputSha256,createHash('sha256').update(bytes).digest('hex'));
  assert.equal(out.ok,true);assert.equal(out.near.agreement,1);
  assert.equal(out.independentEvidenceVerified,false);assert.equal(out.publicationAllowed,false);assert.equal(out.executionAllowed,false);
  assert.equal(result.stdout.includes('binanceWindow'),false);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('offline runner refuses malformed, extra-field, oversized and symlink input without echoing contents',()=>{
 const dir=mkdtempSync(join(tmpdir(),'forge-study-'));
 try{
  const path=join(dir,'study.json'),link=join(dir,'alias.json');
  for(const bytes of ['not-json PRIVATE_MARKER',JSON.stringify({...fixture,unexpected:'PRIVATE_MARKER'})]){
   writeFileSync(path,bytes);const result=run(path);assert.equal(result.status,1);assert.equal(result.stdout,'');assert.equal(result.stderr.includes('PRIVATE_MARKER'),false);
  }
  writeFileSync(path,JSON.stringify(fixture));symlinkSync(path,link);
  const linked=run(link);assert.equal(linked.status,1);assert.equal(linked.stdout,'');
  truncateSync(path,32*1024*1024+1);
  const oversized=run(path);assert.equal(oversized.status,1);assert.equal(oversized.stdout,'');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
