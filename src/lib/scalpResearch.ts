/** Crypto spot research only. No order, publication, predictive guarantee or
 * synthetic candle fallback. Short intervals stay outside the legacy execution engine. */
export const SCALP_INTERVALS=['1m','3m','5m'] as const;
export const WATCH_INTERVALS=['1m','3m','5m','15m','1h','4h','1d'] as const;
export type ScalpInterval=typeof WATCH_INTERVALS[number];
export type ScalpVenue='BINANCE'|'BYBIT';
export type ScalpPattern='NEAR_UPPER'|'NEAR_LOWER'|'CLOSED_ABOVE'|'CLOSED_BELOW'|'NONE';
export const WATCH_INTERVAL_MS:Readonly<Record<ScalpInterval,number>>=Object.freeze({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000});
const widths=WATCH_INTERVAL_MS;
export function nextWatchClose(interval:ScalpInterval,nowMs:number){return (Math.floor(nowMs/widths[interval])+1)*widths[interval];}
export function bybitWatchInterval(interval:ScalpInterval){return ({'1m':'1','3m':'3','5m':'5','15m':'15','1h':'60','4h':'240','1d':'D'} as const)[interval];}
const numeric=(v:unknown)=>typeof v==='number'||(typeof v==='string'&&v.trim()!=='')?Number(v):NaN;
export function inspectScalpCandles(venue:ScalpVenue,interval:ScalpInterval,raw:unknown,nowMs:number){
 if(!WATCH_INTERVALS.includes(interval)||!['BINANCE','BYBIT'].includes(venue)||!Array.isArray(raw)||raw.length>100||!Number.isSafeInteger(nowMs)||nowMs<=0)return null;
 const width=widths[interval],expectedClose=Math.floor(nowMs/width)*width;
 const seen=new Set<number>();
 const bars:{start:number;close:number;high:number;low:number;volume:number}[]=[];
 for(const row of raw){
  if(!Array.isArray(row)||row.length<(venue==='BINANCE'?8:7))return null;
  const start=numeric(row[0]),end=start+width,open=numeric(row[1]),high=numeric(row[2]),low=numeric(row[3]),close=numeric(row[4]),volume=numeric(row[venue==='BINANCE'?7:6]);
  if(!Number.isSafeInteger(start)||start<=0||start%width!==0||start>nowMs||seen.has(start))return null;
  seen.add(start);
  if(venue==='BINANCE'&&numeric(row[6])!==end-1)return null;
  if(end>nowMs)continue;
  if(![open,high,low,close,volume].every(Number.isFinite)||low<=0||high<Math.max(open,close)||low>Math.min(open,close)||volume<0)return null;
  bars.push({start,close,high,low,volume});
 }
 const recent=bars.sort((a,b)=>a.start-b.start).slice(-21);
 if(recent.length!==21||recent[20].start+width!==expectedClose||recent.some((b,i)=>i>0&&b.start-recent[i-1].start!==width))return null;
 const prior=recent.slice(0,-1),last=recent[20],upper=Math.max(...prior.map(b=>b.high)),lower=Math.min(...prior.map(b=>b.low)),avg=prior.reduce((s,b)=>s+b.volume,0)/20;
 if(!(upper>lower&&avg>0&&Number.isFinite(avg)))return null;
 const ratio=last.volume/avg,band=(upper-lower)*.12;
 if(!Number.isFinite(ratio))return null;
 let pattern:ScalpPattern='NONE';
 if(ratio>=1.5&&last.close>upper)pattern='CLOSED_ABOVE';
 else if(ratio>=1.5&&last.close<lower)pattern='CLOSED_BELOW';
 else if(ratio>=1.2&&last.close<=upper&&last.close>=upper-band)pattern='NEAR_UPPER';
 else if(ratio>=1.2&&last.close>=lower&&last.close<=lower+band)pattern='NEAR_LOWER';
 return {venue,interval,closedAtMs:expectedClose,pattern,relativeVolume:ratio,upper,lower,lastClose:last.close};
}
export function combineScalpObservations(interval:ScalpInterval,a:ReturnType<typeof inspectScalpCandles>,b:ReturnType<typeof inspectScalpCandles>){
 const base={interval,publicationAllowed:false as const,executionAllowed:false as const};
 if(!a||!b||a.venue!=='BINANCE'||b.venue!=='BYBIT'||a.interval!==interval||b.interval!==interval||a.closedAtMs!==b.closedAtMs)return {...base,status:'DATA_UNAVAILABLE' as const,pattern:'NONE' as const,closedAtMs:null};
 if(a.pattern!==b.pattern)return {...base,status:'DISAGREEMENT' as const,pattern:'NONE' as const,closedAtMs:a.closedAtMs};
 return {...base,status:a.pattern==='NONE'?'NO_SETUP' as const:a.pattern.startsWith('NEAR')?'WATCH_ONLY' as const:'CLOSED_PATTERN_RESEARCH' as const,pattern:a.pattern,closedAtMs:a.closedAtMs};
}
