// Only changes the presentation of public games. Pi requests never consume
// Supabase cookies, infer family identity, or load membership checkout.
export function isPiArcade(request:Request){
  if(new URL(request.url).searchParams.get('pi')==='1')return true;
  if(/PiBrowser|Pi Browser/i.test(request.headers.get('user-agent')||''))return true;
  try{return new URL(request.headers.get('referer')||'').origin==='https://adultsvskidsarca1780.pinet.com'}
  catch{return false}
}

const head=`<script async id="pi-sdk" src="https://sdk.minepi.com/pi-sdk.js"></script>
<style>
.arcade-tabs .arcade-tabs-inner{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.arcade-saving,[data-action="mic"],[data-action="listen"]{display:none!important}
#pi-player{max-width:min(92vw,380px);max-height:85dvh;margin:auto;background:#0d1422;color:white;border:1px solid #fbd247;border-radius:22px;padding:24px;line-height:1.4}
#pi-player::backdrop{background:#020413cf}
#pi-player h2{margin:0 0 10px;color:#ffda34}
#pi-player p{font:normal 16px/1.45 system-ui;color:white}
#pi-player button{background:#ffd52e;color:#101224;width:100%;font:bold 16px system-ui;border:0;border-radius:12px;min-height:46px;margin-top:8px}
#pi-player button[hidden]{display:none}
#pi-player form button{background:#22314d;color:white}
#pi-player a{color:#ffda34}
#pi-player small{color:#c3cede}
</style>`;
const player=`<dialog id="pi-player" aria-labelledby="pi-title">
<h2 id="pi-title">Family game night</h2>
<p id="pi-state"></p>
<small>Adults only for sign-in. Pi verifies your account and shares your username. Play is free. No wallet permission is requested.</small>
<button type="button" id="pi-signin">Sign in with Pi</button>
<button type="button" hidden id="pi-series">Shuffle three games</button>
<p role="status" id="pi-status"></p>
<a href="/family/arcade/privacy.html">Privacy policy</a> · <a href="/family/arcade/terms.html">Terms</a>
<form method="dialog"><button>Back to games</button></form></dialog>`;

// Start with the public guest template so all match controls and game IDs
// remain identical. Keep the status elements used by shared game listeners.
export function piArcadeResponse(template:string){
  const html=template
    .replace('class="rd-options" role="group" aria-label="Game options">','class="rd-options" role="group" aria-label="Game options"><button type="button" id="pi-open">Pi sign-in</button>')
    .replace(/<section class="arcade-roster-lineup"[\s\S]*?<\/section>/,'')
    .replace('<nav aria-label="More Arcade Rolodex destinations">','<nav aria-label="More Arcade Rolodex destinations"><button type="button" id="pi-menu">Pi player <span>→</span></button>')
    .replace(/<a [^>]*href="\/(?:family(?:[#/][^"]*)?|website[^"]*|signup|family-games)"[^>]*>[\s\S]*?<\/a>/g,'')
    .replace('href="/" aria-label="Adults vs. Kids homepage"','href="#arcade-lobby" aria-label="Return to Arcade"')
    .replaceAll('href="/arcade-privacy.html"','href="/family/arcade/privacy.html"')
    .replaceAll('href="/arcade-terms.html"','href="/family/arcade/terms.html"')
    .replace(/<dialog id="arcade-voice"[\s\S]*?<\/dialog>/,'')
    .replace('</head><body>',head+'</head><body data-pi-arcade>'+player)
    .replace('Enable JavaScript to spin the game covers, or .','Enable JavaScript to spin the game covers.');
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'strict-origin-when-cross-origin'}});
}
