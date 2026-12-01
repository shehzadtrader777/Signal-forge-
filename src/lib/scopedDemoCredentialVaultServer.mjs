import { DatabaseSync } from 'node:sqlite';
import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const validId = value => typeof value === 'string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(value);
const validCredential = value => typeof value === 'string' && /^[A-Za-z0-9]{32,128}$/.test(value);
const aad = (uid,accountId) => Buffer.from(JSON.stringify(['scoped-binance-testnet-v1',uid,accountId]),'utf8');

/** Offline server-only encrypted credential storage. No HTTP, default key,
 * environment fallback, exchange requests, or execution permission.
 * A trusted provisioning process must independently establish the key's
 * account identity, TESTNET environment and permissions before enrollment.
 */
export class ScopedDemoCredentialVault {
  #db;
  #key;
  #lookup;
  constructor(file,masterKey,lookupVerifiedAccount) {
    if (!Buffer.isBuffer(masterKey) || masterKey.length !== 32 || masterKey.every(byte=>byte===0)) throw new Error('SCOPED_VAULT_KEY_REQUIRED');
    if (typeof lookupVerifiedAccount !== 'function') throw new Error('TRUSTED_ACCOUNT_LOOKUP_REQUIRED');
    this.#key=Buffer.from(masterKey);
    this.#lookup=lookupVerifiedAccount;
    if(file!==':memory:')fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
    this.#db=new DatabaseSync(file);
    try {
      if(file!==':memory:')fs.chmodSync(file,0o600);
      this.#db.exec("PRAGMA busy_timeout=3000; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON;");
      this.#transaction(()=>{
        this.#db.exec("CREATE TABLE IF NOT EXISTS scoped_demo_keys_v1 (account_id TEXT PRIMARY KEY, owner_uid TEXT NOT NULL, key_fingerprint TEXT UNIQUE NOT NULL, iv BLOB NOT NULL, tag BLOB NOT NULL, ciphertext BLOB NOT NULL); CREATE TABLE IF NOT EXISTS scoped_demo_retired_keys_v1 (key_fingerprint TEXT PRIMARY KEY); CREATE TABLE IF NOT EXISTS scoped_demo_vault_identity_v1 (id INTEGER PRIMARY KEY CHECK(id=1), salt BLOB NOT NULL, key_check BLOB NOT NULL);");
        const identity=this.#db.prepare('SELECT salt,key_check FROM scoped_demo_vault_identity_v1 WHERE id=1').get();
        const derive=salt=>createHmac('sha256',this.#key).update('scoped-demo-vault-identity-v1:').update(salt).digest();
        if(identity){
          if(!(identity.salt instanceof Uint8Array)||identity.salt.length!==32||
             !(identity.key_check instanceof Uint8Array)||identity.key_check.length!==32||
             !timingSafeEqual(derive(identity.salt),identity.key_check))throw new Error('SCOPED_VAULT_KEY_MISMATCH');
        }else{
          // Historical retired fingerprints cannot be revalidated under a new key.
          // Never bootstrap key identity over an existing populated vault.
          const active=this.#db.prepare('SELECT 1 AS present FROM scoped_demo_keys_v1 LIMIT 1').get();
          const retired=this.#db.prepare('SELECT 1 AS present FROM scoped_demo_retired_keys_v1 LIMIT 1').get();
          if(active||retired)throw new Error('SCOPED_VAULT_MIGRATION_REQUIRED');
          const salt=randomBytes(32);
          this.#db.prepare('INSERT INTO scoped_demo_vault_identity_v1(id,salt,key_check) VALUES(1,?,?)').run(salt,derive(salt));
        }
      });
    }catch(error){this.#db.close();this.#key.fill(0);throw error;}
  }
  #requireAccount(uid,accountId) {
    if(!validId(uid)||!validId(accountId))throw new Error('SCOPED_ACCOUNT_UNAVAILABLE');
    const a=this.#lookup(uid,'BINANCE',accountId);
    if(!a||a.ownerUid!==uid||a.id!==accountId||a.exchange!=='BINANCE'||a.environment!=='DEMO'||
      a.credentialEnvironment!=='DEMO'||a.enabled!==true||a.sandboxVerified!==true||a.withdrawalPermission!==false)throw new Error('SCOPED_ACCOUNT_UNAVAILABLE');
  }
  /** Trusted offline provisioning only. Evidence flags are not a provider
   * verifier; never construct them from browser input or the legacy global key.
   * Only read-only keys are accepted by this initial vault.
   */
  #encryptVerifiedReadOnly(uid,accountId,credentials,evidence) {
    this.#requireAccount(uid,accountId);
    if(!evidence||evidence.ownerUid!==uid||evidence.accountId!==accountId||evidence.exchange!=='BINANCE'||
      evidence.environment!=='TESTNET'||evidence.ownershipVerified!==true||evidence.keyPermissionsVerified!==true||
      evidence.readAllowed!==true||evidence.tradeAllowed!==false||evidence.withdrawalAllowed!==false)throw new Error('SCOPED_CREDENTIAL_EVIDENCE_REQUIRED');
    if(!credentials||!validCredential(credentials.apiKey)||!validCredential(credentials.apiSecret))throw new Error('INVALID_SCOPED_CREDENTIALS');
    const fingerprint=createHmac('sha256',this.#key).update('scoped-binance-key-v1:').update(credentials.apiKey).digest('hex');
    const iv=randomBytes(12);
    const cipher=createCipheriv('aes-256-gcm',this.#key,iv);
    cipher.setAAD(aad(uid,accountId));
    const plaintext=Buffer.from(JSON.stringify({apiKey:credentials.apiKey,apiSecret:credentials.apiSecret}),'utf8');
    try{const ciphertext=Buffer.concat([cipher.update(plaintext),cipher.final()]);return {fingerprint,iv,tag:cipher.getAuthTag(),ciphertext};}
    finally{plaintext.fill(0);}
  }
  #transaction(fn) {
    this.#db.exec('BEGIN IMMEDIATE');
    try{const result=fn();this.#db.exec('COMMIT');return result;}
    catch(error){this.#db.exec('ROLLBACK');throw error;}
  }
  #fingerprintUnavailable(fingerprint) {
    return Boolean(this.#db.prepare('SELECT key_fingerprint FROM scoped_demo_keys_v1 WHERE key_fingerprint=? UNION ALL SELECT key_fingerprint FROM scoped_demo_retired_keys_v1 WHERE key_fingerprint=?').get(fingerprint,fingerprint));
  }
  enrollVerifiedReadOnly(uid,accountId,credentials,evidence) {
    const next=this.#encryptVerifiedReadOnly(uid,accountId,credentials,evidence);
    return this.#transaction(()=>{
      this.#requireAccount(uid,accountId);
      if(this.#fingerprintUnavailable(next.fingerprint))return false;
      return Number(this.#db.prepare('INSERT OR IGNORE INTO scoped_demo_keys_v1(account_id,owner_uid,key_fingerprint,iv,tag,ciphertext) VALUES(?,?,?,?,?,?)').run(accountId,uid,next.fingerprint,next.iv,next.tag,next.ciphertext).changes)===1;
    });
  }
  /** Rotation requires new verified read-only credentials. Retired fingerprints
   * are never eligible for enrollment again under this master key. */
  rotateVerifiedReadOnly(uid,accountId,credentials,evidence) {
    const next=this.#encryptVerifiedReadOnly(uid,accountId,credentials,evidence);
    return this.#transaction(()=>{
      this.#requireAccount(uid,accountId);
      const old=this.#db.prepare('SELECT key_fingerprint FROM scoped_demo_keys_v1 WHERE account_id=? AND owner_uid=?').get(accountId,uid);
      if(!old||this.#fingerprintUnavailable(next.fingerprint))return false;
      // Reject an incorrect master key or corrupted existing ciphertext.
      this.readForVerifiedAccount(uid,accountId);
      this.#db.prepare('INSERT INTO scoped_demo_retired_keys_v1(key_fingerprint) VALUES(?)').run(old.key_fingerprint);
      const changed=this.#db.prepare('UPDATE scoped_demo_keys_v1 SET key_fingerprint=?,iv=?,tag=?,ciphertext=? WHERE account_id=? AND owner_uid=?').run(next.fingerprint,next.iv,next.tag,next.ciphertext,accountId,uid);
      if(Number(changed.changes)!==1)throw new Error('SCOPED_CREDENTIAL_UNAVAILABLE');
      return true;
    });
  }
  /** Local revocation is intentionally possible after registry disablement.
   * Only a trusted offline operator may supply the authenticated owner scope.
   * This does not revoke the key at the provider. */
  revokeForOwner(uid,accountId) {
    if(!validId(uid)||!validId(accountId))return false;
    return this.#transaction(()=>{
      const old=this.#db.prepare('SELECT key_fingerprint FROM scoped_demo_keys_v1 WHERE account_id=? AND owner_uid=?').get(accountId,uid);
      if(!old)return false;
      this.#db.prepare('INSERT OR IGNORE INTO scoped_demo_retired_keys_v1(key_fingerprint) VALUES(?)').run(old.key_fingerprint);
      return Number(this.#db.prepare('DELETE FROM scoped_demo_keys_v1 WHERE account_id=? AND owner_uid=?').run(accountId,uid).changes)===1;
    });
  }
  /** Internal credential access only. Never expose to API/UI or logs. */
  readForVerifiedAccount(uid,accountId) {
    this.#requireAccount(uid,accountId);
    const row=this.#db.prepare('SELECT iv,tag,ciphertext FROM scoped_demo_keys_v1 WHERE account_id=? AND owner_uid=?').get(accountId,uid);
    if(!row)throw new Error('SCOPED_CREDENTIAL_UNAVAILABLE');
    let plaintext;
    try{
      const decipher=createDecipheriv('aes-256-gcm',this.#key,row.iv);
      decipher.setAAD(aad(uid,accountId));
      decipher.setAuthTag(row.tag);
      plaintext=Buffer.concat([decipher.update(row.ciphertext),decipher.final()]);
      const credentials=JSON.parse(plaintext.toString('utf8'));
      if(!validCredential(credentials.apiKey)||!validCredential(credentials.apiSecret))throw new Error('invalid');
      return {apiKey:credentials.apiKey,apiSecret:credentials.apiSecret};
    }catch{throw new Error('SCOPED_CREDENTIAL_UNAVAILABLE');}
    finally{plaintext?.fill(0);}
  }
  close(){this.#db.close();this.#key.fill(0);}
}
