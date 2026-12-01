import { FOREX_PAIRS, assessForexResearchQuotes, type ForexPair, type ForexObservation } from './forexResearchBlueprint';
import { validateForexIntradayWindow, type ForexCandle } from './forexResearchContracts';
import { evaluateForexTechnicalResearch } from './forexTechnicalResearch';
import { evaluateSessionBreakout, evaluateMacroDivergence, evaluateRelativeStrength, type ForexSessionWindow, type RateObservation } from './forexContextResearch';
type Bias='BULLISH'|'BEARISH'|'NEUTRAL';
type ResearchResult={strategy:string;bias:Bias;reason:string};
export interface ForexResearchInput {
 readonly pair:ForexPair;readonly asOfMs:number;
 readonly quotes:readonly ForexObservation[];
 readonly intraday:readonly ForexCandle[];readonly hourly:readonly ForexCandle[];
 readonly session:ForexSessionWindow;
 readonly rates:readonly RateObservation[];
 readonly cross?:{common:string;baseBars:readonly ForexCandle[];quoteBars:readonly ForexCandle[]};
}
/** Offline composition only. A shared deterministic veto applies before all
 * strategies, not just session breakout. Caller evidence is not independently
 * authenticated. Agreement is not calibrated confidence or independent alpha.
 * News release scenarios and post-release studies stay separate from this path. */
export function evaluateForexResearch(input:ForexResearchInput){
 const outcomes:ResearchResult[]=[];
 const output=(bias:Bias,reason:string)=>({market:'FOREX' as const,bias,reason,outcomes,status:'OFFLINE_UNCALIBRATED_RESEARCH' as const,publicationAllowed:false as const,executionAllowed:false as const,brokerConnectionAllowed:false as const});
 if(!input||!FOREX_PAIRS.includes(input.pair)||!Number.isSafeInteger(input.asOfMs)||input.asOfMs<=0)return output('NEUTRAL','INVALID_SCOPE');
 const {pair,asOfMs,quotes,intraday,hourly,session,rates,cross}=input;
 if(!session||session.marketOpen!==true||session.eventBlackout!==false||!Number.isSafeInteger(session.calendarObservedAtMs)||session.calendarObservedAtMs<=0||session.calendarObservedAtMs>asOfMs||asOfMs-session.calendarObservedAtMs>60000||!Number.isSafeInteger(session.activeUntilMs)||asOfMs>=session.activeUntilMs)return output('NEUTRAL','CALENDAR_OR_NEWS_VETO');
 if(!assessForexResearchQuotes(pair,quotes,asOfMs).researchEligible)return output('NEUTRAL','QUOTE_PARITY_VETO');
 if(!validateForexIntradayWindow(intraday,pair,'15m',asOfMs).ok||intraday[0].basis!=='MID')return output('NEUTRAL','CANDLE_INTEGRITY_VETO');
 for(const strategy of ['TREND_PULLBACK','MARKET_STRUCTURE','RANGE_REVERSION'] as const)outcomes.push(evaluateForexTechnicalResearch(strategy,pair,intraday,hourly,asOfMs));
 outcomes.push(evaluateSessionBreakout(pair,intraday,quotes,session,asOfMs));
 outcomes.push(evaluateMacroDivergence(pair,rates,asOfMs));
 outcomes.push(cross?evaluateRelativeStrength(pair,cross.common,cross.baseBars,cross.quoteBars,asOfMs):{strategy:'RELATIVE_STRENGTH',bias:'NEUTRAL',reason:'CROSS_EVIDENCE_UNAVAILABLE'});
 const bullish=outcomes.filter(x=>x.bias==='BULLISH'),bearish=outcomes.filter(x=>x.bias==='BEARISH');
 if(bullish.length&&bearish.length)return output('NEUTRAL','STRATEGY_CONFLICT_VETO');
 // A directional technical result plus contextual evidence is required.
 // No forced quorum, probability, price levels or authorization.
 const agreeing=bullish.length?bullish:bearish;
 const technical=agreeing.some(x=>['TREND_PULLBACK','MARKET_STRUCTURE','RANGE_REVERSION'].includes(x.strategy));
 const contextual=agreeing.some(x=>['SESSION_BREAKOUT','MACRO_DIVERGENCE','RELATIVE_STRENGTH'].includes(x.strategy));
 if(!technical||!contextual)return output('NEUTRAL','INSUFFICIENT_CROSS_FAMILY_SUPPORT');
 return output(bullish.length?'BULLISH':'BEARISH','UNVERIFIED_CROSS_FAMILY_HYPOTHESIS');
}
