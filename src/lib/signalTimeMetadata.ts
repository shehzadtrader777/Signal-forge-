import type {Candle,Timeframe} from './marketData';
export type SignalTimeframeFilter='ALL'|'UNKNOWN'|Timeframe;
export type SignalAgeFilter='ALL'|'15M'|'1H'|'24H'|'7D'|'30D';
const windows:Record<Exclude<SignalAgeFilter,'ALL'>,number>={'15M':900000,'1H':3600000,'24H':86400000,'7D':604800000,'30D':2592000000};
export function inferSignalTimeframe(candles:readonly Pick<Candle,'time'>[]):Timeframe|undefined{
 const recent=candles.slice(-5);
 if(recent.length<5||recent.some(c=>!Number.isSafeInteger(c.time)||c.time<=0))return undefined;
 const interval=recent[1].time-recent[0].time;
 if(!recent.slice(1).every((c,i)=>c.time-recent[i].time===interval))return undefined;
 return interval===900?'15m':interval===3600?'1h':interval===14400?'4h':interval===86400?'1d':undefined;
}
export function knownSignalTimeframe(value:unknown):Timeframe|undefined{
 return (['15m','1h','4h','1d'] as const).find(tf=>tf===value);
}
export function matchesSignalTimeframe(value:unknown,filter:SignalTimeframeFilter='ALL'):boolean{
 const tf=knownSignalTimeframe(value);return filter==='ALL'||(filter==='UNKNOWN'?!tf:tf===filter);
}
export function signalTimestampMs(value:unknown):number|null{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value))return null;
 const ms=Date.parse(value);return Number.isFinite(ms)&&ms>0?ms:null;
}
export function signalAgeLabel(value:unknown,now:number):string{
 const ms=signalTimestampMs(value);
 if(ms===null||!Number.isFinite(now)||now<ms)return 'Time unavailable';
 const sec=Math.floor((now-ms)/1000);
 if(sec<60)return 'Just now';
 if(sec<3600)return Math.floor(sec/60)+'m ago';
 if(sec<86400)return Math.floor(sec/3600)+'h ago';
 return Math.floor(sec/86400)+'d ago';
}
export function matchesSignalAge(value:unknown,filter:SignalAgeFilter='ALL',now=Date.now()):boolean{
 if(filter==='ALL')return true;
 const ms=signalTimestampMs(value);return ms!==null&&Number.isFinite(now)&&now>=ms&&now-ms<=windows[filter];
}
