import {trackedHtml} from '../../lib/analytics';
import {enrichPublicHtml} from '../../lib/seo';
export const dynamic='force-dynamic';
export function GET(){
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
body{margin:auto;max-width:720px;padding:24px;background:#101526;color:white;font:18px/1.55 system-ui}a,h2{color:#ffdc59}h1{font-size:clamp(36px,7vw,60px);line-height:1.05}article{background:white;color:#111827;border-radius:16px;padding:20px}button{background:#ffdc59;border:0;border-radius:10px;font:bold 16px system-ui;padding:14px;margin:4px;cursor:pointer}li{margin-bottom:12px} @media print{body{color:black;padding:0;font-size:12pt}h2{color:black}button,nav,footer,.avk-google-choice,.avk-google-settings{display:none!important}article{border:2px dashed;padding:12px}}
</style></head><body><nav><a href="/">ADULTS vs. KIDS™</a> / <a href="/games-to-play-with-kids-at-home">25 home games</a></nav>
<main><h1>Secret Sketch</h1><p>Can you get your partner to draw a picture they have never seen? Play with two people, two sheets of paper and a pencil. Allow ten minutes. Suggested ages 6 and up.</p>
<article><strong>Clue giver only · Hide this card from the artist</strong>
<p id="card" aria-live="polite">A square house with a round door, three stars above the roof and a snail on the right.</p>
<button id="next">Deal another card</button><button id="print">Print this round</button></article>
<h2>Play a round</h2><ol><li>Fold a sheet into a screen or sit back to back. The clue giver reads the card silently. On paper, cover the card until you are ready.</li>
<li>Give directions for 60 seconds without saying the main object. For the house, try “Draw a square. Put a triangle on top.” The artist may ask two yes-or-no questions.</li>
<li>Reveal the picture. Score one point for the main object and one for each of the three details. For the house, check the round door, the three stars above and the snail on the right. Artistic skill never counts.</li>
<li>Swap roles with a fresh card. Add the two scores and try to beat your team total next time. With four players, pair an adult with a child and give both teams the same card in separate rooms.</li></ol>
<p>Round one ____ / 4 &nbsp; Round two ____ / 4 &nbsp; Total ____ / 8</p>
<h2>Adjust the challenge</h2><p>For early readers, have the adult give clues and let the artist point to shapes before drawing. For older players, ban the words “left” and “right.” If a round ends in a disagreement, let the artist explain the drawing before scoring.</p>
<h2>Two extra cards for paper play</h2><p>A robot with a triangular head, two wheels and a flower in one hand.</p><p>A boat with a striped sail, a fish beneath it and a flag at the top.</p></main>
<footer><a href="/printable-family-games">More free printables</a> · <a href="/downloads">Activity books from $2.99</a></footer>
<script>const card=document.getElementById('card'),cards=[card.textContent,'A pizza with five olives, one missing slice and a fork above it.','A cat with a crown, a curled tail and a mouse beside it.','A tree with a swing, two apples and a bird on top.','A rocket with two windows, a zigzag trail and a moon below.','A snowman with square buttons, a scarf and a tiny hat.'];let i=0;document.getElementById('next').onclick=()=>{i=(i+1)%cards.length;card.textContent=cards[i]};document.getElementById('print').onclick=()=>window.print()</script></body></html>`;
 return new Response(trackedHtml(enrichPublicHtml(html,'/secret-sketch')),{headers:{'Content-Type':'text/html; charset=utf-8'}});
}