import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Global settings are owner controls, not permissions inherited from a paid trading tier.
test('global provider vault, risk and execution mode routes require owner authorization',()=>{
 const server=readFileSync(new URL('../../server.ts',import.meta.url),'utf8');
 for(const [method,path] of [
  ['get','/api/settings/ai-providers'],
  ['post','/api/settings/ai-providers/apply'],
  ['post','/api/settings/ai-providers/gemini/replace'],
  ['post','/api/settings/ai-providers/gemini/revoke'],
  ['post','/api/settings/ai-providers/gemini/test'],
  ['post','/api/exchanges/risk-config'],
  ['post','/api/execution/mode']
 ]){
  const route=server.split('\n').find(line=>line.includes(`app.${method}('${path}',`));
  assert.ok(route?.includes('requireOperatorAuth'),path+' requires operator authentication');
  assert.ok(route?.includes('requireMasterControlOwner'),path+' requires owner authorization');
 }
 assert.match(server,/senderAddress: maskSenderAddress\(otpReadiness.senderAddress\)/);
});
