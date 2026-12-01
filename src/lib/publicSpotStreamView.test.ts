import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseResearchStreamView} from './publicSpotStreamView';
const now=1800000000000;
const q={symbol:'BTCUSDT',priceUSDT:100,observedAtMs:now-100,receivedAtMs:now-50};
const a={provider:'BYBIT_WS',status:'OBSERVING',observations:[q],executionAllowed:false};
const b={provider:'OKX_WS',status:'AWAITING_TICK',observations:[],executionAllowed:false};
const raw={ok:true,enabled:true,executionAllowed:false,providers:[a,b]};
test('read-only stream view accepts fresh observations and rejects malformed or executable data',()=>{
 assert.equal(parseResearchStreamView(raw,now)?.providers[0].observations[0].priceUSDT,100);
 assert.equal(parseResearchStreamView({...raw,executionAllowed:true},now),null);
 assert.equal(parseResearchStreamView({...raw,providers:[a,a]},now),null);
 assert.equal(parseResearchStreamView({...raw,providers:[{...a,observations:[{...q,priceUSDT:NaN}]},b]},now),null);
 assert.equal(parseResearchStreamView({...raw,providers:[{...a,status:'STOPPED'},b]},now),null);
});
test('old and future observations never appear as fresh; disabled state remains empty',()=>{
 assert.equal(parseResearchStreamView(raw,now+6000)?.providers[0].status,'STALE');
 assert.equal(parseResearchStreamView(raw,now-1000)?.providers[0].observations.length,0);
 assert.deepEqual(parseResearchStreamView({ok:true,enabled:false,executionAllowed:false,providers:[]},now),{enabled:false,providers:[]});
});
