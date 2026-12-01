/** Offline contextual reward learner with fixed train/holdout split.
 * No exchange, account, runtime parameters, network, or execution capability.
 * Input provenance must be independently attested by the caller before real research use.
 */
export type ResearchRegime = 'TRENDING' | 'NORMAL' | 'HIGH_VOL';
export interface MatchedResearchWindow {
  readonly startMs: number;
  readonly endMs: number;
  readonly regime: ResearchRegime;
  readonly outcomes: Readonly<Record<string,number>>; // net return percentage after friction
}
interface RegimeResearchBase {
  readonly candidateIds: readonly string[];
  readonly baselineId: string;
  readonly trainEndMs: number;
  readonly frictionIncluded: true;
  readonly windows: readonly MatchedResearchWindow[];
}
export type RegimeResearchInput = RegimeResearchBase & (
  | { readonly source: 'HISTORICAL_REPLAY'; readonly synthetic: false }
  | { readonly source: 'SYNTHETIC_FIXTURE'; readonly synthetic: true }
);
const REGIMES = ['TRENDING','NORMAL','HIGH_VOL'] as const;
const MIN_REGIME_TRAIN = 20;
const MIN_HOLDOUT = 20;
const MAX_WINDOWS = 10000;
const MAX_ABS_RETURN = 100;
type Selection = Readonly<{candidateId: string | null; samples: number; score: number}>;
function score(values: readonly number[]): number {
  const n = values.length;
  const mean = values.reduce((a,b)=>a+b,0)/n;
  const variance = values.reduce((a,b)=>a+(b-mean)**2,0)/Math.max(1,n-1);
  const downside = Math.sqrt(values.reduce((a,b)=>a+Math.min(0,b)**2,0)/n);
  // Shrink toward zero; penalize noisy and downside-heavy candidate returns.
  return mean*n/(n+20)-Math.sqrt(variance/n)-0.5*downside;
}
function aggregate(values: readonly number[]) {
  let equity=100,peak=100,drawdown=0;
  for(const r of values){
    equity*=1+r/100;peak=Math.max(peak,equity);
    drawdown=Math.max(drawdown,100*(peak-equity)/peak);
    if(!Number.isFinite(equity))throw new Error('Nonfinite compounded result');
  }
  return Object.freeze({windows:values.length,netReturnPct:equity-100,maxDrawdownPct:drawdown});
}
export function evaluateRegimeAdaptiveResearch(input: RegimeResearchInput) {
  const ids=[...input.candidateIds];
  const historical=input.source==='HISTORICAL_REPLAY'&&input.synthetic===false;
  const fixture=input.source==='SYNTHETIC_FIXTURE'&&input.synthetic===true;
  if((!historical&&!fixture)||input.frictionIncluded!==true)throw new Error('Consistent research source and friction required');
  if(ids.length<2||ids.length>16||new Set(ids).size!==ids.length||ids.some(id=>!(/^[a-zA-Z0-9_-]{1,64}$/).test(id))||!ids.includes(input.baselineId))throw new Error('Invalid candidate registry');
  if(!Number.isSafeInteger(input.trainEndMs)||input.trainEndMs<0||input.windows.length>MAX_WINDOWS)throw new Error('Invalid research bounds');
  let lastEnd=-1;
  const training:MatchedResearchWindow[]=[];
  const holdout:MatchedResearchWindow[]=[];
  for(const w of input.windows){
    if(!Number.isSafeInteger(w.startMs)||!Number.isSafeInteger(w.endMs)||w.startMs<0||w.startMs>=w.endMs||w.startMs<lastEnd||!REGIMES.includes(w.regime))throw new Error('Invalid or overlapping chronological window');
    if(w.startMs<input.trainEndMs&&w.endMs>input.trainEndMs)throw new Error('Window crosses train/holdout boundary');
    if(Object.keys(w.outcomes).length!==ids.length||ids.some(id=>!Object.hasOwn(w.outcomes,id)||!Number.isFinite(w.outcomes[id])||Math.abs(w.outcomes[id])>MAX_ABS_RETURN))throw new Error('Matched finite candidate outcomes required');
    lastEnd=w.endMs;
    (w.endMs<=input.trainEndMs?training:holdout).push(w);
  }
  const selections={} as Record<ResearchRegime,Selection>;
  for(const regime of REGIMES){
    const rows=training.filter(w=>w.regime===regime);
    let chosen:string|null=null,best=0;
    if(rows.length>=MIN_REGIME_TRAIN){
      // Stable tie-break independent of caller order. No holdout outcomes used here.
      for(const id of [...ids].sort()){
        const s=score(rows.map(w=>w.outcomes[id]));
        if(s>best){best=s;chosen=id;}
      }
    }
    selections[regime]=Object.freeze({candidateId:chosen,samples:rows.length,score:best});
  }
  const policy=Object.freeze(selections);
  const baseline=aggregate(holdout.map(w=>w.outcomes[input.baselineId]));
  let selectedWindows=0;
  const adaptive=aggregate(holdout.map(w=>{
    const id=policy[w.regime].candidateId;
    if(id===null)return 0;
    selectedWindows++;return w.outcomes[id];
  }));
  const screenPassed=holdout.length>=MIN_HOLDOUT&&selectedWindows>=MIN_HOLDOUT&&adaptive.netReturnPct>0&&adaptive.netReturnPct>baseline.netReturnPct&&adaptive.maxDrawdownPct<=baseline.maxDrawdownPct;
  return Object.freeze({mode:'SHADOW_RESEARCH_ONLY' as const,policy,trainingWindows:training.length,selectedWindows,baseline,adaptive,screenPassed,researchCriterionMet:historical&&screenPassed,source:input.source,provenanceVerified:false as const,executionAuthorized:false as const,liveTradingApproved:false as const});
}
