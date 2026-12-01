import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {verifyScopedBinanceDemoCredentials,SCOPED_BINANCE_DEMO_ENDPOINT} from './scopedBinanceDemoVerifierServer';
const key='A'.repeat(64), secret='B'.repeat(64), now=1800000000000;
const account={accountType:'SPOT',balances:[],canTrade:false,canWithdraw:false};
test('only fixed read-only testnet endpoint receives signed credentials; result omits provider data',async()=>{
 const fetcher:typeof fetch=async(input,init)=>{
  const url=new URL(String(input));
  assert.equal(url.origin+url.pathname,SCOPED_BINANCE_DEMO_ENDPOINT);
  assert.equal(init?.method,'GET');assert.equal(init?.redirect,'error');
  assert.equal(new Headers(init?.headers).get('X-MBX-APIKEY'),key);
  assert.equal(url.searchParams.get('signature'),createHmac('sha256',secret).update('timestamp='+now+'&recvWindow=5000').digest('hex'));
  return new Response(JSON.stringify({...account,uid:123456,balances:[{asset:'BTC',free:'1'}]}));
 };
 const result=await verifyScopedBinanceDemoCredentials(key,secret,{fetcher,now:()=>now});
 assert.deepEqual(result,{ok:true,code:'AUTHENTICATED_READ_ONLY',exchange:'BINANCE',environment:'DEMO',executionAllowed:false,enrollmentApplied:false});
});
test('malformed and withdrawal-enabled accounts fail closed; transport errors are redacted',async()=>{
 const probe=(body:unknown)=>verifyScopedBinanceDemoCredentials(key,secret,{fetcher:async()=>new Response(JSON.stringify(body))});
 assert.equal((await probe({accountType:'SPOT'})).code,'RESPONSE_UNVERIFIED');
 assert.equal((await probe({...account,canWithdraw:true})).code,'WITHDRAWAL_FLAG_NOT_CLEAR');
 assert.equal((await verifyScopedBinanceDemoCredentials('bad',secret,{fetcher:async()=>{throw Error('must not fetch');}})).code,'CREDENTIALS_INVALID');
 const failure=await verifyScopedBinanceDemoCredentials(key,secret,{fetcher:async()=>{throw Error(key+secret);}});
 assert.equal(failure.code,'NETWORK_UNAVAILABLE');assert.equal(JSON.stringify(failure).includes(secret),false);
 assert.equal(failure.executionAllowed,false);
});

test('scoped identity comparison denies missing, unsafe or mismatched provider UID without exposing it',async()=>{
 const probe=(uid:unknown,expectedProviderUid='123456')=>verifyScopedBinanceDemoCredentials(key,secret,{expectedProviderUid,fetcher:async()=>new Response(JSON.stringify({...account,uid}))});
 assert.equal((await probe(123456)).ok,true);
 assert.equal((await probe('123456')).ok,true);
 assert.equal((await probe(123457)).code,'ACCOUNT_IDENTITY_MISMATCH');
 assert.equal((await probe(undefined)).code,'ACCOUNT_IDENTITY_UNVERIFIED');
 assert.equal((await probe(9007199254740992,'9007199254740992')).code,'ACCOUNT_IDENTITY_UNVERIFIED');
 assert.equal((await probe('9007199254740993','9007199254740993')).ok,true);
 assert.equal((await probe('123456','0123456')).code,'ACCOUNT_IDENTITY_UNVERIFIED');
 assert.equal(JSON.stringify(await probe(123457)).includes('123457'),false);
});
