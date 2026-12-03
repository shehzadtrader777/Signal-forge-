import {TIMEFRAME_SECONDS,type Candle,type CoinMeta,type Timeframe} from './marketData';
import {buildSignalForCoin,type TradingSignal} from './signals';
import {computeEntryZoneBounds,type EntryZoneBounds} from './executionPipeline';

export interface ClosedResearchSetup {
 signal: TradingSignal;
 candles: Candle[];
 entryZone: EntryZoneBounds;
 observedClose: number;
 observedAtMs: number;
 source: 'BINANCE_SPOT_CLOSED_CANDLE';
 executionAllowed: false;
}

/** Require the latest completed interval and 60+ contiguous validated bars.
 * A current, still-forming candle is never treated as closed. */
export function latestClosedResearchBars(bars:readonly Candle[],tf:Timeframe,nowMs:number):Candle[] {
 const step=TIMEFRAME_SECONDS[tf];
 if(!step||!Number.isSafeInteger(nowMs)||nowMs<=0||bars.length>160)return [];
 const expected=Math.floor(nowMs/1000/step)*step-step;
 const closed=bars.filter(c=>c&&Number.isSafeInteger(c.time)&&c.time<=expected);
 if(closed.length<60||closed[closed.length-1].time!==expected)return [];
 if(closed.some((c,i)=>c.time<=0||c.time%step!==0||![c.open,c.high,c.low,c.close,c.volume].every(Number.isFinite)||c.low<=0||c.open<c.low||c.open>c.high||c.close<c.low||c.close>c.high||c.high<c.low||c.volume<0||(i>0&&c.time-closed[i-1].time!==step)))return [];
 return closed.map(c=>({...c}));
}

/** Existing technical/SMC model, no news feed and no execution integration.
 * Confidence is a model score, not a calibrated probability. */
export function inspectClosedResearchSetup(coin:CoinMeta,tf:Timeframe,snapshot:{source:string;candles:readonly Candle[]},nowMs:number):ClosedResearchSetup|null {
 if(snapshot.source!=='binance'||!/^([A-Z0-9]{2,20})USDT$/.test(coin.symbol))return null;
 const candles=latestClosedResearchBars(snapshot.candles,tf,nowMs);
 if(!candles.length)return null;
 const last=candles[candles.length-1];
 const observedAtMs=(last.time+TIMEFRAME_SECONDS[tf])*1000;
 const draft=buildSignalForCoin({...coin,referencePrice:last.close},candles,[]);
 if(draft.entryPriceSource!=='CANDLE_CLOSE'||draft.rrGateEvaluation?.passed!==true||draft.confidence<75||draft.confidence>99||
   ![draft.entryPrice,draft.stopLoss,...draft.takeProfits].every(v=>Number.isFinite(v)&&v>0))return null;
 const sign=draft.direction==='BUY'?1:-1;
 const levels=[draft.entryPrice,...draft.takeProfits];
 if(sign*(draft.entryPrice-draft.stopLoss)<=0||levels.slice(1).some((p,i)=>sign*(p-levels[i])<=0))return null;
 const entryZone=computeEntryZoneBounds(draft.entryPrice,.42);
 if(!Number.isFinite(entryZone.low)||!Number.isFinite(entryZone.high)||entryZone.low<=0||entryZone.high<entryZone.low)return null;
 // A qualifying setup may wait outside its zone; only a later fresh spot quote activates display.
 // Timestamp is the observed candle close, not a new live signal timestamp on each refresh.
 const signal:TradingSignal={...draft,id:'closed-research:'+coin.symbol+':'+tf+':'+observedAtMs+':'+draft.direction,
  generatedAt:new Date(observedAtMs).toISOString(),analysisTimeframe:tf,executionEligible:false,recommendedLeverage:undefined};
 return {signal,candles,entryZone,observedClose:last.close,observedAtMs,source:'BINANCE_SPOT_CLOSED_CANDLE',executionAllowed:false};
}

export function rankClosedResearchSetups(setups:readonly ClosedResearchSetup[],limit=6):ClosedResearchSetup[]{
 return [...setups].sort((a,b)=>b.signal.confidence-a.signal.confidence||b.observedAtMs-a.observedAtMs||a.signal.symbol.localeCompare(b.signal.symbol)).slice(0,Math.max(0,Math.min(6,Math.floor(limit))));
}
