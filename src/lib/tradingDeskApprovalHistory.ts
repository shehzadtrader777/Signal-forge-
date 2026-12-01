import {WATCH_INTERVALS,type ScalpInterval} from './scalpResearch';
const isRecord=(x:unknown):x is Record<string,unknown>=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const utc=(x:unknown)=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(x)?Date.parse(x):NaN;
const text=(x:unknown,max:number)=>typeof x==='string'&&x.length>0&&x.length<=max&&!/[\u0000-\u001f\u007f]/.test(x);
export interface DeskApprovalRecord{signalId:string;symbol:string;interval:ScalpInterval;side:'BUY'|'SELL';createdAtIso:string;approvedAtIso:string;strategyName:string}
/** Read-only projection of existing publication approvals, not a current entry
 * recommendation. Legacy records lack an independently verified expiry/price
 * contract. Never promote a research observation, price, or confidence score. */
export function projectDeskApprovalHistory(payload:unknown,symbols:readonly string[],interval:ScalpInterval,nowMs:number){
 const empty=(status:'WITHHELD'|'INVALID_FEED')=>({status,records:[] as DeskApprovalRecord[],activeSignalAllowed:false as const,executionAllowed:false as const});
 if(!isRecord(payload)||payload.ok!==true||!isRecord(payload.feed)||!WATCH_INTERVALS.includes(interval)||!Number.isSafeInteger(nowMs)||nowMs<=0)return empty('INVALID_FEED');
 const feed=payload.feed;
 if(feed.publicSignalIsDisplayOnly!==true||feed.canTriggerLiveOrders!==false)return empty('INVALID_FEED');
 if(feed.publicPublicationEnabled!==true||feed.autoSuspended!==false||feed.eligibleForPublicDisplay!==true)return empty('WITHHELD');
 if(!Array.isArray(feed.signals)||feed.signals.length>10000)return empty('INVALID_FEED');
 const records:DeskApprovalRecord[]=[],seen=new Set<string>();
 for(const row of feed.signals){
  if(!isRecord(row)||row.approvalStatus!=='APPROVED_PUBLIC'||row.revokedAtIso!==null||row.suspensionReason!==null||row.canTriggerLiveOrders!==false||row.timeframe!==interval||typeof row.symbol!=='string')continue;
  const symbol=row.symbol.replace('/','');
  if(!symbols.includes(symbol)||!['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT'].includes(symbol)||!text(row.signalId,128)||!text(row.strategyName,80)||(row.side!=='BUY'&&row.side!=='SELL'))continue;
  const created=utc(row.createdAtIso),approved=utc(row.approvedAtIso);
  if(!Number.isFinite(created)||!Number.isFinite(approved)||created<=0||approved<created||approved>nowMs)continue;
  const id=row.signalId as string;
  if(seen.has(id))return empty('INVALID_FEED');
  seen.add(id);records.push({signalId:id,symbol,interval,side:row.side,createdAtIso:row.createdAtIso as string,approvedAtIso:row.approvedAtIso as string,strategyName:row.strategyName as string});
 }
 records.sort((a,b)=>Date.parse(b.approvedAtIso)-Date.parse(a.approvedAtIso));
 return {status:'APPROVAL_HISTORY_ONLY' as const,records:records.slice(0,20),activeSignalAllowed:false as const,executionAllowed:false as const};
}
