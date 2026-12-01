import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseScopedAccountInventory,isMatchingPreflight} from './scopedAccountPreview';
const a={id:'demo-one',exchange:'BINANCE',environment:'DEMO',sandboxVerified:true};
test('only verified demo metadata and explicit non-execution responses are accepted',()=>{
 const inventory={ok:true,executionAllowed:false,accounts:[a]};
 assert.deepEqual(parseScopedAccountInventory(inventory),[{id:a.id,exchange:'BINANCE'}]);
 assert.equal(parseScopedAccountInventory({...inventory,executionAllowed:true}),null);
 assert.equal(parseScopedAccountInventory({...inventory,accounts:[a,a]}),null);
 assert.equal(parseScopedAccountInventory({...inventory,accounts:[{...a,environment:'LIVE'}]}),null);
 assert.equal(parseScopedAccountInventory({...inventory,accounts:[{...a,sandboxVerified:false}]}),null);
});
test('preflight accepts exact selection only and never applied or executable results',()=>{
 const selected={mode:'DEMO' as const,exchange:'BINANCE' as const,accountId:'demo-one'};
 const result={...selected,ok:true,executionAllowed:false,selectionApplied:false};
 assert.equal(isMatchingPreflight(result,selected),true);
 for(const r of [{...result,executionAllowed:true},{...result,selectionApplied:true},{...result,accountId:'other'},{...result,exchange:'OKX'},{...result,mode:'LIVE'}])assert.equal(isMatchingPreflight(r,selected),false);
 assert.equal(isMatchingPreflight({ok:true,mode:'PAPER',accountId:null,executionAllowed:false,selectionApplied:false},{mode:'PAPER',accountId:null,exchange:null}),true);
});
