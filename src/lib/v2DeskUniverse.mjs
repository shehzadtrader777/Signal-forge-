/** V2 research-only universe selector. Inputs must be independently validated server-side; source labels are not proof. No network, execution, credentials or legacy UI changes. Quote volume and depth must be comparable within a single venue/market/quote and common depth definition. */
export function selectDeskUniverse(rows,policy){
  const finite=n=>typeof n==="number"&&Number.isFinite(n);
  if(!Array.isArray(rows)||rows.length>5000||!policy||!Number.isSafeInteger(policy.asOfMs)||policy.asOfMs<=0||
     typeof policy.venue!=="string"||!(/^[A-Z0-9_-]{1,24}$/).test(policy.venue)||
     policy.market!=="SPOT"||policy.quote!=="USDT"||
     !Number.isSafeInteger(policy.maxAgeMs)||policy.maxAgeMs<=0||policy.maxAgeMs>300000||
     !finite(policy.minQuoteVolume)||policy.minQuoteVolume<=0||!finite(policy.minDepthQuote)||policy.minDepthQuote<=0||
     !finite(policy.maxSpreadBps)||policy.maxSpreadBps<=0||policy.maxSpreadBps>1000)throw new Error("Invalid universe policy");
  const counts=new Map();
  const validScope=row=>row&&row.venue===policy.venue&&row.market===policy.market&&row.quote===policy.quote&&
     typeof row.symbol==="string"&&/^[A-Z0-9]{1,20}USDT$/.test(row.symbol);
  for(const row of rows)if(validScope(row))counts.set(row.symbol,(counts.get(row.symbol)??0)+1);
  const eligible=[];const rejected=[];
  for(const row of rows){
    if(!validScope(row)){rejected.push({symbol:null,reason:"SCOPE_MISMATCH"});continue;}
    const symbol=row.symbol;
    let reason=null;
    if(counts.get(symbol)!==1)reason="DUPLICATE";
    else if(row.active!==true||row.isStablecoinBase!==false||row.isLeveragedToken!==false||row.isRestricted!==false)reason="INELIGIBLE_INSTRUMENT";
    else if(row.sourceKind!=="OBSERVED"||row.coverageConfirmed!==true||!Number.isSafeInteger(row.observedAtMs)||row.observedAtMs>policy.asOfMs||policy.asOfMs-row.observedAtMs>policy.maxAgeMs)reason="INVALID_OR_STALE_DATA";
    else if(!finite(row.quoteVolume24h)||row.quoteVolume24h<policy.minQuoteVolume||!finite(row.depthQuote)||row.depthQuote<policy.minDepthQuote)reason="LOW_LIQUIDITY";
    else if(!finite(row.bid)||!finite(row.ask)||row.bid<=0||row.ask<row.bid)reason="INVALID_QUOTE";
    if(reason){rejected.push({symbol,reason});continue;}
    const spreadBps=20000*((row.ask-row.bid)/(row.ask+row.bid));
    if(!finite(spreadBps)||!finite(row.ask+row.bid)||spreadBps>policy.maxSpreadBps){rejected.push({symbol,reason:"WIDE_OR_INVALID_SPREAD"});continue;}
    eligible.push({symbol,quoteVolume24h:row.quoteVolume24h,depthQuote:row.depthQuote,spreadBps,observedAtMs:row.observedAtMs});
  }
  eligible.sort((a,b)=>b.quoteVolume24h-a.quoteVolume24h||b.depthQuote-a.depthQuote||(a.symbol<b.symbol?-1:a.symbol>b.symbol?1:0));
  return {asOfMs:policy.asOfMs,venue:policy.venue,market:policy.market,quote:policy.quote,eligibleCount:eligible.length,selected:eligible.slice(0,20),rejected,sourceProvenanceIndependentlyVerified:false,executionAllowed:false,publicationAllowed:false};
}
