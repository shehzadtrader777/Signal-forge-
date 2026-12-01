import test from 'node:test';
import assert from 'node:assert/strict';
import { clearCachedOperatorSession, ensureOperatorSessionToken, isFirstPartyApiPath, runIdentityBoundApiRequest } from './apiClient';

test('authenticated browser API refuses external and traversal targets', () => {
  assert.equal(isFirstPartyApiPath('/api/vault/state'),true);
  assert.equal(isFirstPartyApiPath('/api/research?symbol=BTCUSDT'),true);
  for (const p of ['https://example.invalid/api/x','//example.invalid/api/x','/api/../outside','/api/%2e%2e/outside','/api/\\example.invalid','/api/\nfoo']) assert.equal(isFirstPartyApiPath(p),false);
});

test('stale session responses cannot repopulate cache after identity switch', async () => {
  const original = globalThis.fetch;
  clearCachedOperatorSession();
  let resolveOld!: (r: Response) => void;
  try {
    globalThis.fetch = async (_input, init) => {
      const identity = new Headers(init?.headers).get('X-Firebase-Id-Token');
      if (identity === 'fixture-old') return new Promise<Response>(r => { resolveOld = r; });
      return new Response(JSON.stringify({token:'fixture-session-new',expiresAtMs:Date.now()+60000}),{status:200});
    };
    const old = ensureOperatorSessionToken(false,'fixture-old');
    assert.equal(await ensureOperatorSessionToken(false,'fixture-new'),'fixture-session-new');
    resolveOld(new Response(JSON.stringify({token:'fixture-session-old',expiresAtMs:Date.now()+60000}),{status:200}));
    assert.equal(await old,null);
    assert.equal(await ensureOperatorSessionToken(false,'fixture-new'),'fixture-session-new');
    assert.equal(await ensureOperatorSessionToken(false,null),null);
  } finally { globalThis.fetch = original; clearCachedOperatorSession(); }
});

test('401 read retry stays bound to original user; a new identity cannot inherit the request', async () => {
  const first = {}, second = {};
  let identity: object | null = first;
  let sends = 0;
  let refreshes = 0;
  const request = runIdentityBoundApiRequest({
    getIdentity: () => identity,
    getToken: async (force) => { if (force) { refreshes++; identity = second; } return force ? 'new-user-token' : 'old-user-token'; },
    getSession: async () => null,
    clearSession: () => {},
    send: async () => { sends++; return new Response(null,{status:401}); },
    isMutating: false,
  });
  await assert.rejects(request,/AUTH_IDENTITY_CHANGED/);
  assert.equal(sends,1);
  assert.equal(refreshes,1);
});
test('responses arriving after logout or account switch are rejected, including writes', async () => {
  let identity: object | null = {};
  const request = runIdentityBoundApiRequest({
    getIdentity: () => identity,
    getToken: async () => 'fixture-token',
    getSession: async () => null,
    clearSession: () => {},
    send: async () => { identity=null; return new Response('old private response'); },
    isMutating:true,
  });
  await assert.rejects(request,/AUTH_IDENTITY_CHANGED/);
});
test('same-user token refresh may retry a read once, but never a write', async () => {
  const identity={};
  for(const isMutating of [false,true]){
    const sent:string[]=[];
    const response=await runIdentityBoundApiRequest({
      getIdentity:()=>identity,
      getToken:async force=>force?'refreshed':'original',
      getSession:async()=>null,
      clearSession:()=>{},
      send:async(_session,token)=>{sent.push(token??'');return new Response(null,{status:token==='original'?401:200});},
      isMutating,
    });
    assert.deepEqual(sent,isMutating?['original']:['original','refreshed']);
    assert.equal(response.status,isMutating?401:200);
  }
});
test('signed-in requests with unavailable credentials never downgrade to anonymous sends',async()=>{
 const identity={};
 let sent=false;
 await assert.rejects(runIdentityBoundApiRequest({
  getIdentity:()=>identity,getToken:async()=>null,getSession:async()=>null,
  clearSession:()=>{},send:async()=>{sent=true;return new Response(null);},isMutating:false,
 }),/AUTH_TOKEN_UNAVAILABLE/);
 assert.equal(sent,false);
});
