import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { ScopedDemoCredentialVault } from './scopedDemoCredentialVaultServer.mjs';

test('offline scoped vault encrypts credentials, rejects foreign accounts and requires verified read-only permission evidence',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-vault-'));
 const file=path.join(dir,'vault.sqlite');
 const master=randomBytes(32);
 const credentials={apiKey:'A'.repeat(64),apiSecret:'B'.repeat(64)};
 const account={id:'account-a',ownerUid:'user-a',exchange:'BINANCE',environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false};
 const evidence={ownerUid:'user-a',accountId:'account-a',exchange:'BINANCE',environment:'TESTNET',ownershipVerified:true,keyPermissionsVerified:true,readAllowed:true,tradeAllowed:false,withdrawalAllowed:false};
 let enabled=true, vault;
 const lookup=(uid,venue,id)=>enabled&&venue==='BINANCE'&&((uid==='user-a'&&id==='account-a')||(uid==='user-b'&&id==='account-b'))?{...account,ownerUid:uid,id}:null;
 try{
  assert.throws(()=>new ScopedDemoCredentialVault(file,Buffer.alloc(32),lookup),/SCOPED_VAULT_KEY_REQUIRED/);
  assert.throws(()=>new ScopedDemoCredentialVault(file,master),/TRUSTED_ACCOUNT_LOOKUP_REQUIRED/);
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  for(const bad of [{ownershipVerified:false},{keyPermissionsVerified:false},{tradeAllowed:true},{withdrawalAllowed:true},{environment:'LIVE'}]){
   assert.throws(()=>vault.enrollVerifiedReadOnly('user-a','account-a',credentials,{...evidence,...bad}),/SCOPED_CREDENTIAL_EVIDENCE_REQUIRED/);
  }
  assert.throws(()=>vault.enrollVerifiedReadOnly('user-b','account-a',credentials,evidence),/SCOPED_ACCOUNT_UNAVAILABLE/);
  assert.equal(vault.enrollVerifiedReadOnly('user-a','account-a',credentials,evidence),true);
  assert.equal(vault.enrollVerifiedReadOnly('user-b','account-b',credentials,{...evidence,ownerUid:'user-b',accountId:'account-b'}),false);
  assert.deepEqual(vault.readForVerifiedAccount('user-a','account-a'),credentials);
  assert.throws(()=>vault.readForVerifiedAccount('user-b','account-a'),/SCOPED_ACCOUNT_UNAVAILABLE/);
  vault.close();vault=undefined;
  assert.equal(fs.readFileSync(file).includes(Buffer.from(credentials.apiKey)),false);
  assert.equal(fs.readFileSync(file).includes(Buffer.from(credentials.apiSecret)),false);
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  assert.deepEqual(vault.readForVerifiedAccount('user-a','account-a'),credentials);
  enabled=false;
  assert.throws(()=>vault.readForVerifiedAccount('user-a','account-a'),/SCOPED_ACCOUNT_UNAVAILABLE/);
  enabled=true;vault.close();vault=undefined;
  assert.throws(()=>new ScopedDemoCredentialVault(file,randomBytes(32),lookup),/SCOPED_VAULT_KEY_MISMATCH/);
  const db=new DatabaseSync(file);
  try{db.prepare("UPDATE scoped_demo_keys_v1 SET tag=? WHERE account_id=?").run(Buffer.alloc(16),'account-a');}finally{db.close();}
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  assert.throws(()=>vault.readForVerifiedAccount('user-a','account-a'),/SCOPED_CREDENTIAL_UNAVAILABLE/);
 }finally{vault?.close();master.fill(0);fs.rmSync(dir,{recursive:true,force:true});}
});

test('scoped credential vault is not imported by the active server',()=>{
 const source=fs.readFileSync(new URL('../../server.ts',import.meta.url),'utf8');
 assert.doesNotMatch(source,/scopedDemoCredentialVaultServer|ScopedDemoCredentialVault/);
});

test('rotation and revocation retire old key fingerprints atomically across reopen',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-vault-rotate-'));
 const file=path.join(dir,'vault.sqlite');
 const master=randomBytes(32);
 const old={apiKey:'C'.repeat(64),apiSecret:'D'.repeat(64)};
 const next={apiKey:'E'.repeat(64),apiSecret:'F'.repeat(64)};
 const other={apiKey:'G'.repeat(64),apiSecret:'H'.repeat(64)};
 const evidence={ownerUid:'user-a',accountId:'account-a',exchange:'BINANCE',environment:'TESTNET',ownershipVerified:true,keyPermissionsVerified:true,readAllowed:true,tradeAllowed:false,withdrawalAllowed:false};
 const evidenceB={...evidence,ownerUid:'user-b',accountId:'account-b'};
 let enabled=true,vault;
 const lookup=(uid,venue,id)=>enabled&&venue==='BINANCE'&&((uid==='user-a'&&id==='account-a')||(uid==='user-b'&&id==='account-b'))?{id,ownerUid:uid,exchange:venue,environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false}:null;
 try{
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  assert.equal(vault.rotateVerifiedReadOnly('user-a','account-a',next,evidence),false);
  assert.equal(vault.enrollVerifiedReadOnly('user-a','account-a',old,evidence),true);
  assert.equal(vault.enrollVerifiedReadOnly('user-b','account-b',other,evidenceB),true);
  assert.equal(vault.rotateVerifiedReadOnly('user-a','account-a',other,evidence),false);
  assert.deepEqual(vault.readForVerifiedAccount('user-a','account-a'),old);
  assert.throws(()=>vault.rotateVerifiedReadOnly('user-a','account-a',next,{...evidence,tradeAllowed:true}),/SCOPED_CREDENTIAL_EVIDENCE_REQUIRED/);
  assert.equal(vault.rotateVerifiedReadOnly('user-a','account-a',next,evidence),true);
  assert.deepEqual(vault.readForVerifiedAccount('user-a','account-a'),next);
  assert.equal(vault.rotateVerifiedReadOnly('user-b','account-b',old,evidenceB),false);
  assert.equal(vault.revokeForOwner('user-b','account-a'),false);
  vault.close();vault=undefined;
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  assert.equal(vault.rotateVerifiedReadOnly('user-a','account-a',old,evidence),false);
  enabled=false;
  assert.equal(vault.revokeForOwner('user-a','account-a'),true);
  assert.equal(vault.revokeForOwner('user-a','account-a'),false);
  enabled=true;
  assert.throws(()=>vault.readForVerifiedAccount('user-a','account-a'),/SCOPED_CREDENTIAL_UNAVAILABLE/);
  assert.equal(vault.enrollVerifiedReadOnly('user-a','account-a',next,evidence),false);
  assert.equal(vault.enrollVerifiedReadOnly('user-a','account-a',old,evidence),false);
  assert.deepEqual(vault.readForVerifiedAccount('user-b','account-b'),other);
 }finally{vault?.close();master.fill(0);fs.rmSync(dir,{recursive:true,force:true});}
});

test('wrong master key is denied even after all active credentials are revoked',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-vault-identity-'));
 const file=path.join(dir,'vault.sqlite');
 const master=randomBytes(32);
 const wrong=randomBytes(32);
 const lookup=(uid,venue,id)=>({id,ownerUid:uid,exchange:venue,environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false});
 const evidence={ownerUid:'user-a',accountId:'account-a',exchange:'BINANCE',environment:'TESTNET',ownershipVerified:true,keyPermissionsVerified:true,readAllowed:true,tradeAllowed:false,withdrawalAllowed:false};
 const credentials={apiKey:'I'.repeat(64),apiSecret:'J'.repeat(64)};
 let vault;
 try{
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  assert.equal(vault.enrollVerifiedReadOnly('user-a','account-a',credentials,evidence),true);
  assert.equal(vault.revokeForOwner('user-a','account-a'),true);
  vault.close();vault=undefined;
  assert.throws(()=>new ScopedDemoCredentialVault(file,wrong,lookup),/SCOPED_VAULT_KEY_MISMATCH/);
  vault=new ScopedDemoCredentialVault(file,master,lookup);
  assert.equal(vault.enrollVerifiedReadOnly('user-a','account-a',credentials,evidence),false);
 }finally{vault?.close();master.fill(0);wrong.fill(0);fs.rmSync(dir,{recursive:true,force:true});}
});

test('populated legacy vault without master-key identity cannot silently adopt a key',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sf-vault-legacy-'));
 const file=path.join(dir,'vault.sqlite');
 const master=randomBytes(32);
 try{
  const db=new DatabaseSync(file);
  try{
   db.exec("CREATE TABLE scoped_demo_retired_keys_v1 (key_fingerprint TEXT PRIMARY KEY); INSERT INTO scoped_demo_retired_keys_v1 VALUES ('fixture-retired');");
  }finally{db.close();}
  assert.throws(()=>new ScopedDemoCredentialVault(file,master,()=>null),/SCOPED_VAULT_MIGRATION_REQUIRED/);
  const check=new DatabaseSync(file);
  try{
   assert.equal(check.prepare("SELECT key_fingerprint FROM scoped_demo_retired_keys_v1").get().key_fingerprint,'fixture-retired');
   assert.equal(check.prepare("SELECT name FROM sqlite_master WHERE name='scoped_demo_vault_identity_v1'").get(),undefined);
  }finally{check.close();}
 }finally{master.fill(0);fs.rmSync(dir,{recursive:true,force:true});}
});
