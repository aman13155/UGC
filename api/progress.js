import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {authorized,configured,sameOrigin,send} from '../lib/auth.js';
const PATH='nettrack/private-progress-v1.json';
const validKey=k=>typeof k==='string'&&/^(days\/2027-\d{2}-\d{2}|mocks\/\d{1,2}|quizzes\/[a-z0-9_-]+|revisions\/[a-z0-9_-]+|settings\/(exam|reminder)|catchup\/2027-\d{2}-\d{2})$/.test(k);
async function load(){const b=await get(PATH,{access:'private',useCache:false});if(!b)return {records:{},etag:null};if(b.statusCode!==200)throw Error('Unexpected blob status');return {records:await new Response(b.stream).json(),etag:b.blob.etag}}
export default async function handler(req,res){
 if(!configured())return send(res,503,{error:'Owner access is not configured'});
 if(!authorized(req))return send(res,401,{error:'Sign in with your owner access code'});
 if(!process.env.BLOB_STORE_ID&&!process.env.BLOB_READ_WRITE_TOKEN)return send(res,503,{error:'Cloud storage is not configured'});
 try{
  if(req.method==='GET'){const {records}=await load();return send(res,200,{records})}
  if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
  if(!sameOrigin(req))return send(res,403,{error:'Invalid origin'});
  const records=req.body?.records;
  if(!Array.isArray(records)||records.length>100||records.some(x=>!x||!validKey(x.key)||!Object.hasOwn(x,'value')||JSON.stringify(x.value).length>20000))return send(res,400,{error:'Invalid progress record'});
  for(let n=0;n<4;n++){
   const current=await load(),next={...current.records};for(const r of records)next[r.key]={value:r.value,updated:Date.now()};
   let serialized=JSON.stringify(next);if(serialized.length>1500000)return send(res,413,{error:'Progress limit reached; export backup'});
   try{await put(PATH,serialized,{access:'private',contentType:'application/json',cacheControlMaxAge:60,...(current.etag?{ifMatch:current.etag}:{allowOverwrite:false})});return send(res,200,{ok:true})}
   catch(e){if(e instanceof BlobPreconditionFailedError||(!current.etag&&/already exists|overwrite/i.test(String(e))))continue;throw e}
  }
  return send(res,409,{error:'Concurrent update, retry shortly'});
 }catch(e){console.error('Progress storage request failed',e.name);return send(res,503,{error:'Temporary cloud error; local progress is safe'})}
}
