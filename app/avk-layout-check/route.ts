export function GET(){
 if(process.env.VERCEL_ENV!=='preview')return new Response(null,{status:404});
 return new Response(`<!doctype html><meta name="robots" content="noindex"><style>body{background:#334;display:flex;gap:15px;align-items:start}iframe{border:0;flex:none;height:1000px}</style><iframe width="390" src="/"></iframe><iframe width="768" src="/"></iframe><iframe width="320" src="/"></iframe>`,{headers:{'Content-Type':'text/html'}})
}