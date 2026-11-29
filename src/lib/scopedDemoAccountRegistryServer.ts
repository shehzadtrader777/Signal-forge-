import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { ScopedExchangeAccount } from './scopedExchangeAccount';
import type { SupportedExchangeId } from './platformArchitecture';

const exchanges = ['BINANCE','BYBIT','OKX','KRAKEN'];
const validId = (s:unknown):s is string => typeof s==='string' && s.length>0 && s.length<=128 && s.trim()===s && !/[\\\u0000-\u001f]/.test(s);
/** Local staging metadata only. No credentials and no live account records.
 * Enrollment is deliberately not exposed via HTTP; a future trusted sandbox verifier
 * must provision verified metadata. This inventory is never order authorization.
 */
export class ScopedDemoAccountRegistry {
  private readonly db: DatabaseSync;
  constructor(file:string) {
    if(file!==':memory:') fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});
    this.db=new DatabaseSync(file);
    this.db.exec("PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS demo_accounts(id TEXT PRIMARY KEY, owner_uid TEXT NOT NULL, exchange_id TEXT NOT NULL CHECK(exchange_id IN ('BINANCE','BYBIT','OKX','KRAKEN')), enabled INTEGER NOT NULL CHECK(enabled IN (0,1)));");
    if(file!==':memory:') fs.chmodSync(file,0o600);
  }
  /** Trusted internal provisioning only; does not contact or validate exchange keys. */
  registerVerifiedDemoMetadata(record:ScopedExchangeAccount):boolean {
    if(!record || !validId(record.id) || !validId(record.ownerUid) || !exchanges.includes(record.exchange) ||
       record.environment!=='DEMO' || record.credentialEnvironment!=='DEMO' || record.enabled!==true || record.sandboxVerified!==true || record.withdrawalPermission!==false) return false;
    const result=this.db.prepare('INSERT OR IGNORE INTO demo_accounts(id,owner_uid,exchange_id,enabled) VALUES(?,?,?,1)').run(record.id,record.ownerUid,record.exchange);
    return Number(result.changes)===1;
  }
  listForOwner(uid:string):ScopedExchangeAccount[] {
    if(!validId(uid))return [];
    const rows=this.db.prepare('SELECT id,owner_uid,exchange_id FROM demo_accounts WHERE owner_uid=? AND enabled=1 ORDER BY id LIMIT 100').all(uid);
    return rows.map(row=>({id:String(row.id),ownerUid:String(row.owner_uid),exchange:row.exchange_id as SupportedExchangeId,environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false}));
  }
  revokeForOwner(uid:string,id:string):boolean {
    if(!validId(uid)||!validId(id))return false;
    return Number(this.db.prepare('UPDATE demo_accounts SET enabled=0 WHERE owner_uid=? AND id=? AND enabled=1').run(uid,id).changes)===1;
  }
  close():void {this.db.close();}
}
