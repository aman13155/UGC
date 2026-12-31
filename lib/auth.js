import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const sign=s=>createHmac('sha256',process.env.NETTRACK_SESSION_SECRET).update(s).digest('base64url');
export const configured=()=>/^[a-f0-9]{64}$/.test(process.env.NETTRACK_ACCESS_HASH||'')&&!!process.env.NETTRACK_SESSION_SECRET;
export const matches=code=>configured()&&typeof code==='string'&&code.length<=200&&equal(hash(code),process.env.NETTRACK_ACCESS_HASH);
export function session(){const expiry=String(Date.now()+30*86400000);return expiry+'.'+sign(expiry)}
export function authorized(req){if(!configured())return false;const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('nt_session='))?.slice(11)||'';const [expiry,mac,...rest]=raw.split('.');return !rest.length&&/^\d{13}$/.test(expiry||'')&&Number(expiry)>Date.now()&&equal(mac,sign(expiry))}
export function sameOrigin(req){const origin=req.headers.origin;return !origin||origin==='https://'+req.headers.host||origin==='http://'+req.headers.host}
export function send(res,status,body){res.setHeader('Cache-Control','no-store');return res.status(status).json(body)}
