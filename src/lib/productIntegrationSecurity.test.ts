import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifySignedResearchAlert } from './signedResearchAlertServer';
import { evaluateSubscriptionGate, isPremiumSubscriber, type SubscriptionPrincipal } from './subscriptionGatekeeper';
import { evaluateSignalAccess } from './signalTierPolicy';

const now=1800000000000;
const principal: SubscriptionPrincipal={authenticated:true,uid:'user',email:'user@example.invalid',emailVerified:true,tier:'PREMIUM_INSTITUTIONAL',status:'ACTIVE',expiresAtMs:now+1000,entitlementId:'fixture',planLabel:'Premium'};
test('malformed or expired entitlement never grants privileged access',()=>{
  for(const expiry of [NaN,Infinity,-Infinity,now,now-1]){
    const p={...principal,expiresAtMs:expiry};
    assert.equal(isPremiumSubscriber(p,now),false);
    assert.equal(evaluateSubscriptionGate(p,'EXECUTION',now).allowed,false);
    assert.equal(evaluateSignalAccess(p,'PRE_PUMP_RESEARCH','INDEPENDENTLY_CROSS_CHECKED',now).canView,false);
  }
  assert.equal(evaluateSubscriptionGate(principal,'EXECUTION',NaN).allowed,false);
  assert.equal(evaluateSignalAccess(principal,'PRE_PUMP_RESEARCH','INDEPENDENTLY_CROSS_CHECKED',NaN).canView,false);
  assert.equal(isPremiumSubscriber(principal,now),true);
});
test('signed research alerts reject tampering, replay, stale and unavailable store',async()=>{
  const secret=Buffer.alloc(32,7);
  const eventId='test_event_0000001';
  const timestampMs=String(now);
  const rawBody=Buffer.from(JSON.stringify({symbol:'BTCUSDT',kind:'PRICE_ALERT'}));
  const signatureHex=createHmac('sha256',secret).update(timestampMs+'.'+eventId+'.').update(rawBody).digest('hex');
  const input={eventId,timestampMs,rawBody,signatureHex};
  const seen=new Set<string>();
  const deps={secret,nowMs:now,claimOnce:async(id:string)=>{if(seen.has(id))return false;seen.add(id);return true;}};
  assert.equal((await verifySignedResearchAlert({...input,rawBody:Buffer.from('{}')},deps)).ok,false);
  assert.equal((await verifySignedResearchAlert(input,{...deps,nowMs:now+300001})).ok,false);
  assert.equal((await verifySignedResearchAlert(input,{...deps,claimOnce:async()=>{throw Error('offline');}})).ok,false);
  const accepted=await verifySignedResearchAlert(input,deps);
  assert.equal(accepted.ok,true);
  assert.equal(accepted.executionAllowed,false);
  assert.equal((await verifySignedResearchAlert(input,deps)).ok,false);
});
