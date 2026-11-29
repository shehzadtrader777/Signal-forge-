import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {ScopedDemoAccountRegistry} from './scopedDemoAccountRegistryServer';
import {preflightAccountSelection,type ScopedExchangeAccount} from './scopedExchangeAccount';
const a:ScopedExchangeAccount={id:'sandbox-a',ownerUid:'user-a',exchange:'BINANCE',environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false};
test('registry persists scoped metadata and blocks reassignment and cross-owner access',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'forge-accounts-'));
 const file=path.join(dir,'registry.sqlite');
 try {
  const store=new ScopedDemoAccountRegistry(file);
  try {
   assert.equal(store.registerVerifiedDemoMetadata(a),true);
   assert.equal(store.registerVerifiedDemoMetadata({...a,ownerUid:'user-b'}),false);
   assert.equal(store.registerVerifiedDemoMetadata({...a,id:'unsafe',withdrawalPermission:true}),false);
   assert.equal(store.registerVerifiedDemoMetadata({...a,id:'live',credentialEnvironment:'LIVE'}),false);
   assert.deepEqual(store.listForOwner('user-b'),[]);
   assert.equal(store.revokeForOwner('user-b',a.id),false);
  } finally {store.close();}
  const reopened=new ScopedDemoAccountRegistry(file);
  try {
   assert.equal(preflightAccountSelection('user-a','DEMO','BINANCE',a.id,reopened.listForOwner('user-a')).ok,true);
   assert.equal(preflightAccountSelection('user-b','DEMO','BINANCE',a.id,reopened.listForOwner('user-b')).ok,false);
   assert.equal(preflightAccountSelection('user-a','LIVE','BINANCE',a.id,reopened.listForOwner('user-a')).ok,false);
   assert.equal(reopened.revokeForOwner('user-a',a.id),true);
   assert.deepEqual(reopened.listForOwner('user-a'),[]);
  } finally {reopened.close();}
 } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
