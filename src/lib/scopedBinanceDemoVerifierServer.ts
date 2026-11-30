import {createHmac} from 'node:crypto';
import {validateDemoAccountResponse} from './step3ReadinessAudit';
export const SCOPED_BINANCE_DEMO_ENDPOINT='https://testnet.binance.vision/api/v3/account';
type ResultCode='AUTHENTICATED_READ_ONLY'|'CREDENTIALS_INVALID'|'AUTH_REJECTED'|'RESPONSE_UNVERIFIED'|'WITHDRAWAL_FLAG_NOT_CLEAR'|'ACCOUNT_IDENTITY_UNVERIFIED'|'ACCOUNT_IDENTITY_MISMATCH'|'NETWORK_UNAVAILABLE';
export interface ScopedDemoVerification {
 readonly ok:boolean;
 readonly code:ResultCode;
 readonly exchange:'BINANCE';
 readonly environment:'DEMO';
 readonly executionAllowed:false;
 readonly enrollmentApplied:false;
}
const result=(code:ResultCode):ScopedDemoVerification=>({ok:code==='AUTHENTICATED_READ_ONLY',code,exchange:'BINANCE',environment:'DEMO',executionAllowed:false,enrollmentApplied:false});
const validKey=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9]{32,128}$/.test(v);
/** Explicit HMAC Testnet key pair only. No production URL, storage, raw provider output,
 * enrollment, or trade authorization. The account's canWithdraw flag is not proof
 * of API-key-specific permissions; independent permission and ownership checks remain necessary. */
export async function verifyScopedBinanceDemoCredentials(
 apiKey:unknown, apiSecret:unknown,
 options:{fetcher?:typeof fetch;now?:()=>number;expectedProviderUid?:string}={}
):Promise<ScopedDemoVerification>{
 if(!validKey(apiKey)||!validKey(apiSecret))return result('CREDENTIALS_INVALID');
 // The expected provider UID must be obtained independently in trusted staging,
 // not learned from this response or supplied by a browser.
 const expected=options.expectedProviderUid;
 if(expected!==undefined && (typeof expected!=='string'||!(/^[1-9][0-9]{0,19}$/).test(expected)))return result('ACCOUNT_IDENTITY_UNVERIFIED');
 const now=(options.now??Date.now)();
 if(!Number.isSafeInteger(now)||now<=0)return result('CREDENTIALS_INVALID');
 const query='timestamp='+now+'&recvWindow=5000';
 const signature=createHmac('sha256',apiSecret).update(query).digest('hex');
 try{
  const response=await (options.fetcher??fetch)(SCOPED_BINANCE_DEMO_ENDPOINT+'?'+query+'&signature='+signature,{
   method:'GET',redirect:'error',cache:'no-store',headers:{'X-MBX-APIKEY':apiKey,Accept:'application/json'},
   signal:AbortSignal.timeout(8000)
  });
  if(!response.ok)return result(response.status===400||response.status===401||response.status===403?'AUTH_REJECTED':'NETWORK_UNAVAILABLE');
  const body:unknown=await response.json();
  if(!validateDemoAccountResponse('BINANCE_TESTNET',body))return result('RESPONSE_UNVERIFIED');
  if((body as Record<string,unknown>).canWithdraw!==false)return result('WITHDRAWAL_FLAG_NOT_CLEAR');
  if(expected!==undefined){
   const raw=(body as Record<string,unknown>).uid;
   // JSON numbers above MAX_SAFE_INTEGER cannot be compared without precision loss.
   const actual=typeof raw==='number'&&Number.isSafeInteger(raw)&&raw>0?String(raw):typeof raw==='string'&&/^[1-9][0-9]{0,19}$/.test(raw)?raw:null;
   if(actual===null)return result('ACCOUNT_IDENTITY_UNVERIFIED');
   if(actual!==expected)return result('ACCOUNT_IDENTITY_MISMATCH');
  }
  return result('AUTHENTICATED_READ_ONLY');
 }catch{return result('NETWORK_UNAVAILABLE');}
}
