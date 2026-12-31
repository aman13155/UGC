import {authorized,configured,matches,session,sameOrigin,send} from '../lib/auth.js';
export default function handler(req,res){
 if(!configured())return send(res,503,{error:'Owner access is not configured.'});
 if(req.method==='GET')return send(res,authorized(req)?200:401,{signedIn:authorized(req)});
 if(req.method!=='POST'&&req.method!=='DELETE')return send(res,405,{error:'Method not allowed'});
 if(!sameOrigin(req))return send(res,403,{error:'Invalid origin'});
 if(req.method==='DELETE'){res.setHeader('Set-Cookie','nt_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');return send(res,200,{ok:true})}
 if(!matches(req.body?.code))return send(res,401,{error:'Incorrect access code'});
 res.setHeader('Set-Cookie','nt_session='+session()+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000');return send(res,200,{ok:true});
}
