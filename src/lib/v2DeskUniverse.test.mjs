import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectDeskUniverse} from './v2DeskUniverse.mjs';
function runCases(assert,select){
 const p={asOfMs:1000000,venue:"EXAMPLE",market:"SPOT",quote:"USDT",maxAgeMs:60000,minQuoteVolume:1000,minDepthQuote:100,maxSpreadBps:20};
 const make=(symbol,volume=10000,override={})=>({symbol,venue:p.venue,market:p.market,quote:p.quote,active:true,isStablecoinBase:false,isLeveragedToken:false,isRestricted:false,sourceKind:"OBSERVED",coverageConfirmed:true,observedAtMs:p.asOfMs-1000,quoteVolume24h:volume,depthQuote:1000,bid:100,ask:100.1,...override});
 const cases=[
 ["top 20 ranked by comparable quote volume",()=>{const rows=Array.from({length:25},(_,i)=>make("A"+i+"USDT",10000+i));const x=select(rows,p);assert(x.selected.length===20&&x.eligibleCount===25&&x.selected[0].symbol==="A24USDT"&&x.selected[19].symbol==="A5USDT");}],
 ["reject stale, future and synthetic observations",()=>{const x=select([make("AUSDT",10000,{observedAtMs:p.asOfMs-60001}),make("BUSDT",10000,{observedAtMs:p.asOfMs+1}),make("CUSDT",10000,{sourceKind:"SYNTHETIC"}),make("DUSDT")],p);assert(x.selected.length===1&&x.selected[0].symbol==="DUSDT");}],
 ["exclude inappropriate assets and low liquidity",()=>{const x=select([make("AUSDT",10000,{isStablecoinBase:true}),make("BUSDT",10000,{isLeveragedToken:true}),make("CUSDT",10000,{active:false}),make("DUSDT",999),make("EUSDT",10000,{depthQuote:99}),make("FUSDT",10000,{isRestricted:true})],p);assert(x.selected.length===0&&x.rejected.length===6);}],
 ["reject cross-venue scope, duplicates and wide or inverted spread",()=>{const x=select([make("AUSDT",10000,{venue:"OTHER"}),make("BUSDT"),make("BUSDT"),make("CUSDT",10000,{ask:101}),make("DUSDT",10000,{bid:101})],p);assert(x.selected.length===0&&x.rejected.length===5);}],
 ["tie breaks deterministic and no input mutation",()=>{const rows=[make("BUSDT"),make("AUSDT")];const before=JSON.stringify(rows);const a=select(rows,p);const b=select([...rows].reverse(),p);assert(JSON.stringify(a.selected)===JSON.stringify(b.selected)&&a.selected[0].symbol==="AUSDT"&&JSON.stringify(rows)===before);}],
 ["empty or insufficient universe never padded",()=>{const a=select([],p);const b=select([make("AUSDT")],p);assert(a.selected.length===0&&b.selected.length===1&&!b.executionAllowed&&!b.publicationAllowed&&!b.sourceProvenanceIndependentlyVerified);}],
 ["malformed policy fails closed",()=>{let failed=false;try{select([], {...p,maxAgeMs:0});}catch{failed=true;}assert(failed);}]
 ];return cases;
}
for(const [name,fn] of runCases(assert.ok,selectDeskUniverse))test(name,fn);
