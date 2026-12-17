import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {requestOrigin} from '../lib/request-origin.ts';
import {piArcadeResponse,isPiArcade} from '../lib/pi-arcade.ts';
import {GAMES} from '../public/arcade-data.js';
const website='https://adultsvskids.com';
const address=website+'/family/arcade';
const handler=(file,names)=>{
 const raw=readFileSync(new URL('../'+file,import.meta.url),'utf8').replace(/^import .*$/gm,'').replaceAll('export ','');
 return Function(...Object.keys(names),stripTypeScriptTypes(raw)+';return '+(file.startsWith('app/api')?'POST':'GET'))(...Object.values(names));
};
let hits=0;
const get=handler('app/family/arcade/route.ts',{GAMES,piArcadeResponse,isPiArcade,verifiedMember:async()=>{hits++;return {user:null,headers:new Headers()}},memberReply:html=>new Response(html),membership:{monthly:'$2.99',annual:'$24.95'}});
for(const req of [new Request(address+'?pi=1'),new Request(address,{headers:{referer:'https://adultsvskidsarca1780.pinet.com/'}}),new Request(address,{headers:{'user-agent':'PiBrowser/1.0'}})]){
 const html=await (await get(req)).text();
 assert.equal(hits,0);
 assert.equal(html.split('/family/arcade/privacy.html').length,3);
 assert.equal(html.split('/family/arcade/terms.html').length,3);
 for(const item of ['id="pi-sdk"','id="pi-player"','id="arcade-menu-random"','id="arcade-save-retry"','id="pi-open"','Back','data-account-id=""','data-draw-cloud="false"','id="memberDialog"','All 19 games','/family/arcade/privacy.html','/family/arcade/terms.html'])assert.ok(html.includes(item),item);
 for(const item of ['/signup','/login','/club-checkout','href="/family"','/family#','/website','/family/leaderboard','$2.99','arcade-voice-title'])assert.ok(!html.includes(item),item);
}
const normal=await (await get(new Request(address,{headers:{referer:'https://adultsvskidsarca1780.pinet.com.example.org/'}}))).text();
assert.equal(hits,1);assert.ok(normal.includes('/signup')&&normal.includes('All 21 games')&&normal.includes('/club-checkout')&&!normal.includes('pi-sdk'));
let calls=0;
const auth=(payload,code=200)=>handler('app/api/arcade/pi-session/route.ts',{requestOrigin,fetch:async(url,init)=>{
 calls++;assert.equal(url,'https://api.minepi.com/v2/me');assert.equal(init.headers.Authorization,'Bearer local-test');assert.equal(init.cache,'no-store');return Response.json(payload,{status:code});
}});
const post=(fn,origin=website,authorization='Bearer local-test')=>fn(new Request(website+'/api/arcade/pi-session',{method:'POST',headers:{origin,authorization}}));
const user={uid:'fixture',username:'Test',credentials:{scopes:['username']}};
assert.equal((await post(auth(user),'https://example.com')).status,403);
assert.equal((await post(auth(user),website,'')).status,401);
assert.equal(calls,0);
for(const data of [{}, {...user,credentials:{scopes:[]}}, {...user,credentials:{scopes:['username'],valid_until:{iso8601:'2020-01-01'}}}])assert.equal((await post(auth(data))).status,401);
assert.equal((await post(auth({},401))).status,401);
assert.equal((await post(auth({},500))).status,503);
const reply=await post(auth(user));assert.equal(reply.status,200);
const parsed=await reply.json();assert.equal(parsed.username,'Test');assert.deepEqual(Object.keys(parsed).sort(),['until','username','verified']);assert.ok(parsed.until>Date.now());assert.match(reply.headers.get('cache-control'),/no-store/);
console.log('PASS: Pi iframe and browser, website isolation, guest navigation, verification and expiry');
