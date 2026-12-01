import type {SupportedExchangeId} from './platformArchitecture';
export interface DemoAccountOption {id:string;exchange:SupportedExchangeId}
const known=['BINANCE','BYBIT','OKX','KRAKEN'];
const isRecord=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function parseScopedAccountInventory(value:unknown):DemoAccountOption[]|null {
 if(!isRecord(value)||value.ok!==true||value.executionAllowed!==false||!Array.isArray(value.accounts)||value.accounts.length>100)return null;
 const result:DemoAccountOption[]=[];const seen=new Set<string>();
 for(const row of value.accounts){
  if(!isRecord(row)||typeof row.id!=='string'||!row.id.trim()||row.id.length>128||seen.has(row.id)||typeof row.exchange!=='string'||!known.includes(row.exchange)||row.environment!=='DEMO'||row.sandboxVerified!==true)return null;
  seen.add(row.id);result.push({id:row.id,exchange:row.exchange as SupportedExchangeId});
 }
 return result;
}
export function isMatchingPreflight(value:unknown,expected:{mode:'PAPER'|'DEMO';exchange:SupportedExchangeId|null;accountId:string|null}):boolean {
 if(!isRecord(value)||value.ok!==true||value.executionAllowed!==false||value.selectionApplied!==false||value.mode!==expected.mode||value.accountId!==expected.accountId)return false;
 return expected.mode==='PAPER'?expected.accountId===null&&expected.exchange===null:value.exchange===expected.exchange&&typeof expected.accountId==='string'&&expected.accountId.length>0;
}
