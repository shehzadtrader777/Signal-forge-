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
    this.db.exec("CREATE TABLE IF NOT EXISTS demo_settlement_bindings (account_id TEXT PRIMARY KEY, exchange_id TEXT NOT NULL CHECK(exchange_id IN ('BINANCE','BYBIT')), ledger_account_ref TEXT NOT NULL, UNIQUE(exchange_id,ledger_account_ref));");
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
  /**
   * Offline trusted provisioning only, after independent verification of the
   * provider account identity and settlement reference. Never call from HTTP.
   * Mapping is immutable, including after revocation; no silent reassignment.
   */
  bindVerifiedSettlementAccount(uid:string,exchange:SupportedExchangeId,id:string,ledgerAccountRef:string):boolean {
    const safe=(value:string)=>typeof value==='string' && /^[A-Za-z0-9_.:-]{1,128}$/.test(value);
    if(!safe(uid)||!safe(id)||!safe(ledgerAccountRef)||!['BINANCE','BYBIT'].includes(exchange))return false;
    const result=this.db.prepare("INSERT OR IGNORE INTO demo_settlement_bindings(account_id,exchange_id,ledger_account_ref) SELECT id,exchange_id,? FROM demo_accounts WHERE id=? AND owner_uid=? AND exchange_id=? AND enabled=1").run(ledgerAccountRef,id,uid,exchange);
    return Number(result.changes)===1;
  }
  /** Trusted server lookup; disabled/foreign/missing accounts return no binding. */
  lookupSettlementBinding(uid:string,exchange:SupportedExchangeId,id:string):(ScopedExchangeAccount & {ledgerAccountRef:string})|null {
    if(!validId(uid)||!validId(id)||!['BINANCE','BYBIT'].includes(exchange))return null;
    const row=this.db.prepare("SELECT a.id,a.owner_uid,a.exchange_id,b.ledger_account_ref FROM demo_accounts a JOIN demo_settlement_bindings b ON b.account_id=a.id AND b.exchange_id=a.exchange_id WHERE a.id=? AND a.owner_uid=? AND a.exchange_id=? AND a.enabled=1").get(id,uid,exchange);
    if(!row)return null;
    return {id:String(row.id),ownerUid:String(row.owner_uid),exchange:row.exchange_id as SupportedExchangeId,environment:'DEMO',credentialEnvironment:'DEMO',enabled:true,sandboxVerified:true,withdrawalPermission:false,ledgerAccountRef:String(row.ledger_account_ref)};
  }
  revokeForOwner(uid:string,id:string):boolean {
    if(!validId(uid)||!validId(id))return false;
    return Number(this.db.prepare('UPDATE demo_accounts SET enabled=0 WHERE owner_uid=? AND id=? AND enabled=1').run(uid,id).changes)===1;
  }
  close():void {this.db.close();}
}
