import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FinancialSettlementLedger } from './financialSettlementLedgerServer.mjs';
import { ScopedSettlementReadServer } from './scopedSettlementReadServer.mjs';
import { ScopedDemoAccountRegistry } from './scopedDemoAccountRegistryServer.ts';

const principal = {uid:'tenant-a',emailVerified:true};
const selection = {mode:'DEMO',exchange:'BINANCE',accountId:'registry-a'};
const binding = {id:'registry-a',ownerUid:'tenant-a',exchange:'BINANCE',environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false,ledgerAccountRef:'ledger-a'};
const event = {environment:'TESTNET',venue:'BINANCE',uid:'tenant-a',accountRef:'ledger-a',settlementId:'fill-a',realizedPnlMicroUsd:1250000,currency:'USD',settledAtMs:1700000000000,provenance:'VERIFIED_EXCHANGE_SETTLEMENT'};

test('read-only settlement adapter checks both bindings, preserves exact PnL and refuses cross-tenant access', async () => {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-scoped-read-'));
  const db=path.join(dir,'ledger.sqlite');
  let reader, writer;
  let activeBinding=binding;
  try {
    writer=new FinancialSettlementLedger(db, async key=>({
      ...event,
      ...(key==='loss'?{settlementId:'fill-b',realizedPnlMicroUsd:-500000}:{}),
      ...(key==='foreign'?{uid:'tenant-b',accountRef:'ledger-b'}:{}),
      ...(key==='other'?{accountRef:'ledger-other'}:{}),
    }));
    for(const key of ['first','loss','foreign','other']) await writer.ingest(key);
    writer.close();writer=undefined;
    reader=new ScopedSettlementReadServer(db,()=>activeBinding);
    const first=reader.readPage(principal,selection,{limit:1});
    assert.equal(first.realizedPnlMicroUsd,'750000');
    assert.equal(first.settlementCount,2);
    assert.equal(first.executionAllowed,false);
    assert.equal(first.environment,'TESTNET');
    assert.equal(first.records[0].settlementId,'fill-b');
    assert.equal(first.records[0].realizedPnlMicroUsd,'-500000');
    const second=reader.readPage(principal,selection,{before:first.nextCursor});
    assert.deepEqual(second.records.map(r=>r.settlementId),['fill-a']);
    assert.equal(second.nextCursor,null);
    assert.throws(()=>reader.readPage({...principal,emailVerified:false},selection),/VERIFIED_ACCOUNT_REQUIRED/);
    assert.throws(()=>reader.readPage({...principal,uid:'tenant-b'},selection),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
    for(const mode of ['PAPER','LIVE']) assert.throws(()=>reader.readPage(principal,{...selection,mode}),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
    assert.throws(()=>reader.readPage(principal,{...selection,exchange:'BYBIT'}),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
    assert.throws(()=>reader.readPage(principal,{...selection,accountId:'registry-other'}),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
    assert.throws(()=>reader.readPage(principal,selection,{limit:101}),/INVALID_PAGE_LIMIT/);
    assert.throws(()=>reader.readPage(principal,selection,{before:{settledAtMs:0,settlementId:'fill-a'}}),/INVALID_PAGE_CURSOR/);
    for(const change of [{enabled:false},{sandboxVerified:false},{withdrawalPermission:true},{credentialEnvironment:'LIVE'},{ledgerAccountRef:'ledger-b'},{ledgerAccountRef:'missing'}]){
      activeBinding={...binding,...change};
      assert.throws(()=>reader.readPage(principal,selection),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
    }
    activeBinding=null;
    assert.throws(()=>reader.readPage(principal,selection),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
    assert.equal(typeof reader.ingest,'undefined');
  } finally {reader?.close();writer?.close();fs.rmSync(dir,{recursive:true,force:true});}
});

test('reader requires a pre-existing scoped ledger and never creates one',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-read-missing-'));
  const db=path.join(dir,'missing.sqlite');
  try {
    assert.throws(()=>new ScopedSettlementReadServer(db,()=>binding));
    assert.equal(fs.existsSync(db),false);
    fs.writeFileSync(db,'');
    assert.throws(()=>new ScopedSettlementReadServer(db,()=>binding));
    assert.equal(fs.statSync(db).size,0);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

test('scoped read adapter is not activated before approved settlement provider integration',()=>{
  const server=fs.readFileSync(new URL('../../server.ts',import.meta.url),'utf8');
  assert.doesNotMatch(server,/scopedSettlementReadServer|ScopedSettlementReadServer/);
});

test('persistent registry and read-only ledger work together without inferring provider account IDs',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-settlement-registry-'));
 const db=path.join(dir,'ledger.sqlite');
 let registry,writer,reader;
 try {
  registry=new ScopedDemoAccountRegistry(path.join(dir,'registry.sqlite'));
  const {ledgerAccountRef,...metadata}=binding;
  assert.equal(registry.registerVerifiedDemoMetadata(metadata),true);
  writer=new FinancialSettlementLedger(db,async()=>event);
  await writer.ingest('verified-fixture');
  writer.close();writer=undefined;
  reader=new ScopedSettlementReadServer(db,(uid,venue,id)=>registry.lookupSettlementBinding(uid,venue,id));
  assert.throws(()=>reader.readPage(principal,selection),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
  assert.equal(registry.bindVerifiedSettlementAccount(principal.uid,selection.exchange,selection.accountId,ledgerAccountRef),true);
  assert.equal(reader.readPage(principal,selection).realizedPnlMicroUsd,'1250000');
  assert.equal(registry.revokeForOwner(principal.uid,selection.accountId),true);
  assert.throws(()=>reader.readPage(principal,selection),/SETTLEMENT_ACCOUNT_UNAVAILABLE/);
 }finally{reader?.close();writer?.close();registry?.close();fs.rmSync(dir,{recursive:true,force:true});}
});
