import {verifyScopedBinanceDemoCredentials} from '../src/lib/scopedBinanceDemoVerifierServer';
async function main(){
 if(process.env.SF_ALLOW_SCOPED_DEMO_CHECK!=='YES'||process.env.SF_STAGING_CONTEXT!=='ISOLATED'){
  console.error('Refused: isolated staging and explicit read-only opt-in required.');
  process.exitCode=2;return;
 }
 // Dedicated transient secret injection, never reuse the global owner exchange configuration.
 const key=process.env.SF_SCOPED_TESTNET_KEY;
 const secret=process.env.SF_SCOPED_TESTNET_SECRET;
 delete process.env.SF_SCOPED_TESTNET_KEY;delete process.env.SF_SCOPED_TESTNET_SECRET;
 const expectedProviderUid=process.env.SF_SCOPED_EXPECTED_PROVIDER_UID;
 delete process.env.SF_SCOPED_EXPECTED_PROVIDER_UID;
 if(!expectedProviderUid||!(/^[1-9][0-9]{0,19}$/).test(expectedProviderUid)){
  console.error('Refused: independently verified provider account identity required.');
  process.exitCode=2;return;
 }
 const result=await verifyScopedBinanceDemoCredentials(key,secret,{expectedProviderUid});
 console.log(JSON.stringify(result));
 if(!result.ok)process.exitCode=1;
}
void main().catch(()=>{console.error('Scoped demo check unavailable.');process.exitCode=1;});
