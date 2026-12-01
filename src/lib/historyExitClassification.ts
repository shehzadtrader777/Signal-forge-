/** Recorded exit mechanism, independent of PnL sign and feature tags. */
export type HistoryExitReason='ACTIVE'|'TP'|'SL'|'TRAIL_SL'|'BREAK_EVEN'|'MANUAL'|'REVERSAL'|'EMERGENCY'|'OTHER';
export type RecordedCloseReason=Exclude<HistoryExitReason,'ACTIVE'|'OTHER'>;
export const HISTORY_EXIT_LABELS:Record<HistoryExitReason,string>={ACTIVE:'Active',TP:'Take Profit',SL:'Stop Loss',TRAIL_SL:'Trailing SL',BREAK_EVEN:'Break-even stop',MANUAL:'Manual close',REVERSAL:'Reversal',EMERGENCY:'Emergency',OTHER:'Other / unclassified'};
/** A moved stop is not a TP merely because it closed in profit. */
export function classifyStopLevel(direction:'BUY'|'SELL',entry:number,initial:number,stop:number):RecordedCloseReason|null{
 if(![entry,initial,stop].every(n=>Number.isFinite(n)&&n>0))return null;
 const tolerance=entry*1e-9;
 if(Math.abs(stop-entry)<=tolerance)return 'BREAK_EVEN';
 if(direction==='BUY'&&stop>initial+tolerance||direction==='SELL'&&stop<initial-tolerance)return 'TRAIL_SL';
 if(Math.abs(stop-initial)<=tolerance)return 'SL';
 return null;
}
export function classifyPositionHistory(pos:{status:string;recordedCloseReason?:RecordedCloseReason;entrySourceReason?:string;hedgeEntry?:boolean}):{exitReason:HistoryExitReason;hedge:boolean;exitDetail?:string}{
 const hedge=pos.hedgeEntry===true||typeof pos.entrySourceReason==='string'&&pos.entrySourceReason.startsWith('Sentinel PREEMPTIVE_HEDGE_SHORT:');
 if(pos.status==='OPEN')return {exitReason:'ACTIVE',hedge};
 const allowed:Record<string,RecordedCloseReason[]>={CLOSED_TP:['TP','TRAIL_SL','BREAK_EVEN','SL'],CLOSED_TRAIL_SL:['SL','TRAIL_SL','BREAK_EVEN'],CLOSED_MANUAL:['MANUAL'],CLOSED_REVERSAL:['REVERSAL'],CLOSED_EMERGENCY_LIQUIDATION:['EMERGENCY']};
 if(pos.recordedCloseReason&&allowed[pos.status]?.includes(pos.recordedCloseReason))return {exitReason:pos.recordedCloseReason,hedge};
 if(pos.status==='CLOSED_MANUAL')return {exitReason:'MANUAL',hedge};
 if(pos.status==='CLOSED_REVERSAL')return {exitReason:'REVERSAL',hedge};
 if(pos.status==='CLOSED_EMERGENCY_LIQUIDATION')return {exitReason:'EMERGENCY',hedge};
 if(pos.status==='CLOSED_TP')return {exitReason:'OTHER',hedge,exitDetail:'Legacy TP / trailing profit-lock reason not distinguished'};
 if(pos.status==='CLOSED_TRAIL_SL')return {exitReason:'OTHER',hedge,exitDetail:'Legacy initial / trailing stop reason not distinguished'};
 return {exitReason:'OTHER',hedge,exitDetail:'Exit reason not recorded'};
}
export function classifyPinnedHistory(pin:{status:string;signal:{direction:'BUY'|'SELL';entryPrice:number;stopLoss:number};trailingStopLoss:number}):HistoryExitReason{
 if(['ACTIVE','TP1_HIT','TP2_HIT'].includes(pin.status))return 'ACTIVE';
 if(pin.status==='TP3_WIN')return 'TP';
 if(pin.status==='SL_STOPPED')return classifyStopLevel(pin.signal.direction,pin.signal.entryPrice,pin.signal.stopLoss,pin.trailingStopLoss)??'OTHER';
 return 'OTHER';
}
export function classifyBacktestHistory(reason:unknown):HistoryExitReason{
 if(reason==='TAKE_PROFIT'||reason==='TRAILING_TP_5X_ATR')return 'TP';
 if(reason==='STOP_LOSS_CAP_5PCT')return 'SL';
 if(reason==='STRUCTURAL_REVERSAL')return 'REVERSAL';
 return 'OTHER';
}
