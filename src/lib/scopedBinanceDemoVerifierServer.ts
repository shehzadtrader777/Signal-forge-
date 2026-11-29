import {createHmac} from 'node:crypto';
import {validateDemoAccountResponse} from './step3ReadinessAudit';
export const SCOPED_BINANCE_DEMO_ENDPOINT='https://testnet.binance.vision/api/v3/account';
type ResultCode='AUTHENTICATED_READ_ONLY'|'CREDENTIALS_INVALID'|'AUTH_REJECTED'|'RESPONSE_UNVERIFIED'|'WITHDRAWAL_FLAG_NOT_CLEAR'|'NETWORK_UNAVAILABLE';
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
 options:{fetcher?:typeof fetch;now?:()=>number}={}
):Promise<ScopedDemoVerification>{
 if(!validKey(apiKey)||!validKey(apiSecret))return result('CREDENTIALS_INVALID');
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
  return result('AUTHENTICATED_READ_ONLY');
 }catch{return result('NETWORK_UNAVAILABLE');}
}
