import { test } from 'node:test';
import assert from 'node:assert/strict';
import { preflightAccountSelection, type ScopedExchangeAccount } from './scopedExchangeAccount';
const a: ScopedExchangeAccount={id:'demo-a',ownerUid:'u1',exchange:'BINANCE',environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false};
test('paper requires no exchange; demo requires an owned verified sandbox account',()=>{
  assert.deepEqual(preflightAccountSelection('u1','PAPER',null,null,[]),{ok:true,mode:'PAPER',accountId:null});
  assert.equal(preflightAccountSelection('u1','PAPER','BINANCE',a.id,[a]).ok,false);
  assert.equal(preflightAccountSelection('u1','DEMO','BINANCE',a.id,[a]).ok,true);
  assert.equal(preflightAccountSelection('u2','DEMO','BINANCE',a.id,[a]).ok,false);
  assert.equal(preflightAccountSelection('u1','DEMO','OKX',a.id,[a]).ok,false);
});
test('staging denies live and mismatched or unsafe credentials',()=>{
  assert.equal(preflightAccountSelection('u1','LIVE','BINANCE',a.id,[a]).ok,false);
  for(const row of [{...a,credentialEnvironment:'LIVE' as const},{...a,environment:'LIVE' as const},{...a,enabled:false},{...a,sandboxVerified:false},{...a,withdrawalPermission:true}]) {
    assert.equal(preflightAccountSelection('u1','DEMO','BINANCE',a.id,[row]).ok,false);
  }
  assert.equal(preflightAccountSelection('u1','DEMO','BINANCE',a.id,[a,a]).ok,false);
  assert.equal(preflightAccountSelection('','DEMO','BINANCE',a.id,[a]).ok,false);
});
