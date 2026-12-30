import {wheelGuide} from './wheel-guide';
import {enrichPublicHtml} from './seo';

export function homeShowcase(dialogs:string){
return enrichPublicHtml(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#050505"><title>Adults vs. Kids | Family Games &amp; Entertainment</title><meta name="description" content="Play, compete, laugh and connect with Adults vs. Kids. Explore featured Arcade Rolodex games, the All-Access Club, family challenges and paperback activity books."><link rel="icon" href="/assets/icon.svg"><link rel="stylesheet" href="/landing.css?v=16"><link rel="stylesheet" href="/home-showcase.css?v=12"><link rel="stylesheet" href="/landing-quiz.css?v=1"><link rel="stylesheet" href="/show/wheel.css?v=7"><script defer src="/show/wheel.js?v=7"></script></head><body class="showcase"><header id="top"><a href="/"><img width="170" height="70" src="/assets/brand-logo.jpg" alt="Adults vs Kids"></a>
<nav><a href="#wheel">Challenge Wheel</a><a href="#arcade">Arcade</a><a href="#books">Books</a><a href="/all-access-club">Clubhouse</a><a href="/merch">Shop</a></nav>
<a class="login" href="/login">Log in</a><button id="sectionMenuToggle" aria-label="Open menu" aria-controls="sectionMenu" aria-expanded="false">☰</button></header>
<main id="show">
<section id="wheel">
<div class="bill"><div class="kicker">★ &nbsp; FAMILY GAME NIGHT &nbsp; ★</div>
<h1 aria-label="Spin the free family game wheel">SPIN THE<br><em>WHEEL!</em></h1>
<p>Free family game wheel. 16 challenges. No ads. Who wins, adults or kids?</p>
<button id="spin" class="go"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M21 11a9 9 0 1 0-2 7M21 3v8h-8"/></svg> <span>SPIN NOW</span></button></div>
<button id="host" type="button" aria-label="Unmute Charlie and play his welcome" aria-describedby="introText">
<span class="actor" aria-hidden="true"></span><span class="callout" aria-hidden="true">Hey, unmute me!</span><span id="hostLabel">▶ Unmute me</span></button>
<span class="sr-only" id="introText">Welcome to Adults versus Kids! I’m your host, Charlie! This wheel is free, interactive, and has no advertisements! Adults and kids, it’s time to play against each other! Spin the wheel to start your free family challenges right away!</span>
<audio id="intro" preload="metadata" src="/show/welcome.mp3?v=3"></audio>
<div class="rig">
<div class="machine">
<div class="stand"></div>
<div class="cabinet"></div>
<div id="drum" role="button" tabindex="0" aria-label="Pull down or press Enter to spin for a family challenge"><div id="reel" aria-hidden="true"></div></div>
<div class="rail"></div><div class="rail right"></div>
<div class="pin"></div><div class="pin right"></div>
</div>
<div class="hint">Pull down<br>to spin!<svg viewBox="0 0 100 110" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M68 6Q95 78 10 94M31 67L9 94L43 101"/></svg></div>
</div>
<button id="audioWheel" aria-label="Mute wheel and Charlie" aria-pressed="true"><svg width="23" height="23" viewBox="0 0 24 24" stroke="white" fill="none" stroke-width="2" stroke-linecap="round"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path id="wave" d="M16 8q4 4 0 8M19 5q7 7 0 14"/></svg></button>
</section>
<section id="family-clock"><div><h2>THE FAMILY CLOCK</h2><p>Counting every second since our mission began.</p></div><div class="digits"><span><b data-clock="hours">00</b>HOURS</span>:<span><b data-clock="minutes">00</b>MINUTES</span>:<span><b data-clock="seconds">00</b>SECONDS</span></div><button data-mission-open>Our mission →</button></section>
<section class="shelf" id="arcade"><h2>ARCADE <em>ROLODEX</em></h2><div id="deck"></div><div class="choose"><button aria-label="Previous game">‹</button><a class="go" id="play" href="/family/arcade">PLAY</a><button aria-label="Next game">›</button></div></section>
<section id="books" class="shelf"><h2>THE CHALLENGE BOOKS</h2><div>
<img loading="lazy" src="/assets/web-coloring-cover-final-170.webp" alt="The Ultimate Coloring Challenge"><img loading="lazy" src="/assets/web-family-cover-final-170.webp" alt="The Ultimate Family Showdown"><img loading="lazy" src="/assets/web-make-play-cover-final-170.webp" alt="Make It and Play It"><img loading="lazy" src="/assets/web-young-adult-official-cover-170.webp" alt="Young Adult Challenge"></div><a href="/paperback-books" class="go">SHOP THE BOOKS →</a></section>
<div class="more"><a href="/signup" data-family-dashboard>Family dashboard</a><a href="/explore#timer-music">Timer &amp; music</a><a href="/downloads">Printables</a><a href="/games-to-play-with-kids-at-home">Games to play with kids</a></div>
${wheelGuide()}
<dialog id="picked" aria-describedby="rulesText" aria-labelledby="pickTitle"><button aria-label="Close challenge" id="exitPick">×</button><div class="callHead"><span id="speaker" aria-hidden="true"><i></i></span><div><small>YOUR FAMILY CHALLENGE</small><h2 id="pickTitle"></h2></div></div><div id="board" aria-live="polite" aria-label="Family scoreboard">
 <span>ADULTS <b id="adultPoints">0</b></span><small id="gameNumber">GAME 1</small><span><b id="kidPoints">0</b> KIDS</span>
</div>
<p id="rulesText"></p><div class="callButtons"><button id="rulesVoice">▶ Hear rules</button><button id="roundMute">Unmute Charlie</button></div><span id="callStatus" role="status"></span><section id="clockArea">
 <output id="watch"></output>
 <button id="begin" class="go">START TIMER</button>
</section>
<section id="results" hidden>
 <h3 id="verdict" aria-live="polite">Who won?</h3>
 <div id="winners">
  <button data-result="a">Adults</button><button data-result="k">Kids</button>
  <button data-result="t">Tie</button><button data-result="b">Both teams</button>
 </div>
 <div id="recommend" hidden>
  <h3>Three games in a row!</h3>
  <p id="guestMessage">Grown-ups, create a free family account or log in to play in the Arcade Rolodex.</p>
  <div id="guestActions"><a href="/signup?game=rolodex">Create free account</a><a href="/login?game=rolodex">Log in</a></div>
  <a href="/family/arcade">Arcade Rolodex →</a><a href="/paperback-books">Explore books →</a>
 </div>
 <button id="undoResult">Undo result</button>
</section>
<div id="roundActions"><button id="resetRound">Reset</button><button id="again">Spin again ↻</button></div>
<button id="newMatch" hidden>Clear scores</button>
</dialog>
</main>
<footer class="home-footer"><span style="display:inline-flex;align-items:center;gap:10px">ADULTS vs. KIDS™<a href="https://crowleybuilt.com" style="display:inline-flex"><img src="/assets/crowley-built-footer.webp" alt="Website built by CROWLEY BUILT." width="84" height="28" style="border-radius:2px"></a></span><div><a href="/family-games">Family games</a><a href="/explore">Explore everything</a><button id="missionBtn">Our mission</button></div></footer>${dialogs}`, '/');
}

