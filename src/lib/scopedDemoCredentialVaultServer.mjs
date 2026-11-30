import { DatabaseSync } from 'node:sqlite';
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';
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
      this.#db.exec("PRAGMA busy_timeout=3000; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS scoped_demo_keys_v1 (account_id TEXT PRIMARY KEY, owner_uid TEXT NOT NULL, key_fingerprint TEXT UNIQUE NOT NULL, iv BLOB NOT NULL, tag BLOB NOT NULL, ciphertext BLOB NOT NULL);");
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
  enrollVerifiedReadOnly(uid,accountId,credentials,evidence) {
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
    try{
      const ciphertext=Buffer.concat([cipher.update(plaintext),cipher.final()]);
      return Number(this.#db.prepare('INSERT OR IGNORE INTO scoped_demo_keys_v1(account_id,owner_uid,key_fingerprint,iv,tag,ciphertext) VALUES(?,?,?,?,?,?)').run(accountId,uid,fingerprint,iv,cipher.getAuthTag(),ciphertext).changes)===1;
    }finally{plaintext.fill(0);}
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
