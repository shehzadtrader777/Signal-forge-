import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ScopedSettlementIngestServer } from './scopedSettlementIngestServer.mjs';
import { ScopedSettlementReadServer } from './scopedSettlementReadServer.mjs';

const principal={uid:'user-a',emailVerified:true};
const selection={mode:'DEMO',exchange:'BINANCE',accountId:'registry-a'};
const binding={id:'registry-a',ownerUid:'user-a',exchange:'BINANCE',environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false,ledgerAccountRef:'ledger-a'};
const receipt={uid:'user-a',venue:'BINANCE',accountRef:'ledger-a',settlementId:'fill-a',environment:'TESTNET',currency:'USD',provenance:'VERIFIED_EXCHANGE_SETTLEMENT',realizedPnlMicroUsd:1250000,settledAtMs:1700000000000};

test('offline ingestion requires matching trusted binding and exact settlement evidence',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-scoped-ingest-'));
 const db=path.join(dir,'ledger.sqlite');
 let writer,reader;
 let currentBinding=binding, evidence=receipt, calls=0, revoke=false;
 try {
  const lookup=()=>currentBinding;
  assert.throws(()=>new ScopedSettlementIngestServer(db,lookup),/TRUSTED_SETTLEMENT_DEPENDENCIES_REQUIRED/);
  writer=new ScopedSettlementIngestServer(db,lookup,async scope=>{
   calls++;
   assert.deepEqual(scope,{uid:'user-a',venue:'BINANCE',accountId:'registry-a',accountRef:'ledger-a',environment:'TESTNET',settlementId:'fill-a'});
   assert.equal(Object.isFrozen(scope),true);
   if(revoke)currentBinding=null;
   return evidence;
  });
  await assert.rejects(writer.ingestReference({...principal,emailVerified:false},selection,'fill-a'),/VERIFIED_ACCOUNT_REQUIRED/);
  await assert.rejects(writer.ingestReference({...principal,uid:'user-b'},selection,'fill-a'),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
  for(const mode of ['LIVE','PAPER'])await assert.rejects(writer.ingestReference(principal,{...selection,mode},'fill-a'),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
  assert.equal(calls,0);
  for(const bad of [{uid:'user-b'},{venue:'BYBIT'},{accountRef:'foreign'},{settlementId:'different'},{environment:'LIVE'},{currency:'USDT'},{provenance:'BROWSER_SUBMITTED'}]){
   evidence={...receipt,...bad};
   await assert.rejects(writer.ingestReference(principal,selection,'fill-a'),/SETTLEMENT_EVIDENCE_MISMATCH/);
  }
  evidence={...receipt,realizedPnlMicroUsd:1.5};
  await assert.rejects(writer.ingestReference(principal,selection,'fill-a'),/INVALID_SETTLEMENT_AMOUNT/);
  evidence=receipt;revoke=true;
  await assert.rejects(writer.ingestReference(principal,selection,'fill-a'),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
  currentBinding=binding;revoke=false;
  reader=new ScopedSettlementReadServer(db,lookup);
  assert.throws(()=>reader.readPage(principal,selection),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
  assert.deepEqual(await writer.ingestReference(principal,selection,'fill-a'),{inserted:true});
  assert.deepEqual(await writer.ingestReference(principal,selection,'fill-a'),{inserted:false});
  assert.equal(reader.readPage(principal,selection).realizedPnlMicroUsd,'1250000');
  evidence={...receipt,realizedPnlMicroUsd:9000000};
  await assert.rejects(writer.ingestReference(principal,selection,'fill-a'),/SETTLEMENT_REPLAY_CONFLICT/);
  assert.equal(reader.readPage(principal,selection).settlementCount,1);
 }finally{reader?.close();writer?.close();fs.rmSync(dir,{recursive:true,force:true});}
});

test('scoped writer is not wired to runtime before independent provider approval',()=>{
 const server=fs.readFileSync(new URL('../../server.ts',import.meta.url),'utf8');
 assert.doesNotMatch(server,/scopedSettlementIngestServer|ScopedSettlementIngestServer/);
});
