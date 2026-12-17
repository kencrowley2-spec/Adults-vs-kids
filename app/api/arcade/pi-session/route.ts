import {requestOrigin} from '../../../../lib/request-origin';

export const dynamic='force-dynamic';

// The bearer credential stays in the request. This endpoint never establishes
// a family session, reads family records or accepts a client-supplied identity.
export async function POST(request:Request){
  const reply=(status:number,data:object={verified:false})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
  if(request.headers.get('origin')!==requestOrigin(request))return reply(403);
  const authorization=request.headers.get('authorization')||'';
  if(!/^Bearer [^\s,]{1,8192}$/.test(authorization))return reply(401);
  try{
    const result=await fetch('https://api.minepi.com/v2/me',{
      method:'GET',headers:{Authorization:authorization,Accept:'application/json'},
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8500)
    });
    if(!result.ok)return reply(result.status>=500?503:401);
    const user=await result.json();
    const expiry=user?.credentials?.valid_until?.iso8601;
    if(typeof user?.uid!=='string'||!user.uid.trim()||typeof user?.username!=='string'||!user.username.trim()
      ||!Array.isArray(user?.credentials?.scopes)||!user.credentials.scopes.includes('username')
      ||(expiry!==undefined&&!(Date.parse(expiry)>Date.now())))return reply(401);
    const until=Math.min(Date.now()+3600000,expiry?Date.parse(expiry):Infinity);
    return reply(200,{verified:true,username:user.username,until});
  }catch{return reply(503)}
}
