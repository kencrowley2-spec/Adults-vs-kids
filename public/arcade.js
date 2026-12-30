import {memoryFace, memorySymbols} from './cast/memory-faces.js';
import {mountGhostline} from './ghostline.js?v=10';
import {mountFlex} from './arcade-flex.js?v=3';

import {mountGuestGate} from './arcade-guest.js?v=1';
import {mountFeaturedGames} from './arcade-featured.js?v=6';

import {createCaseReader} from './arcade-cases.js?v=6';
import {mountFaces} from './arcade-faces.js?v=10';
import {allowArcadeVoice} from './arcade-voice.js?v=1';
import {mountDraw} from './arcade-draw.js?v=5';
import {mountLava} from './arcade-lava.js?v=10';
import {mountClaw,clawPrizes,clawFireworks} from './arcade-claw.js?v=5';
import {mountMole,molePlan,createMoleAudio} from './arcade-mole.js?v=5';

import {coverMarkup,recentGames,BROWSE_SHELVES} from './arcade-library.js?v=32';
import {mountPiArcade} from './arcade-pi.js?v=2';
import {GAMES as catalog} from './arcade-data.js?v=44';
import {shuffle, roundWinner, awardRound, lineWinner} from './arcade-core.js';

import {MAZE_BOARDS, MAZE_DIRECTIONS, mazeBoard, mazeWalls} from './arcade-maze.js?v=1';

import {createResultRecorder} from './arcade-results.js?v=2';

const $ = id => document.getElementById(id);
const lobby=$('arcade-lobby'), arena=$('arcade-game'), stage=$('game-stage');
let game, wins=[0,0], round=1, attempt=0, starter=0, turn=0, results=[], champion=-1;
let series=null,recording=null;
let kidsOnly=false;
const piPlay=document.body.hasAttribute('data-pi-arcade')?mountPiArcade():null;
const GAMES=piPlay?catalog.filter(entry=>entry.id!=='hexgl'&&entry.id!=='neighborhood'):catalog;
const arcadeAccountId=$('arcade-game').getAttribute('data-account-id');
if(arcadeAccountId)import('./arcade-import-bests.js?v=1').then(m=>m.importDeviceBests(arcadeAccountId)).catch(()=>{});
const guestGate=piPlay||mountGuestGate({signedIn:!!arcadeAccountId});
const resultRecorder=options=>arcadeAccountId?createResultRecorder(options):{capture:()=>{},drain:()=>{}};
const recorder=resultRecorder({
 accountId:arcadeAccountId,
 storage:{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},
 send:result=>fetch('/api/arcade/results',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...result,accountId:arcadeAccountId})}),
 changed:({pending,storageFailed})=>{const el=$('arcade-save-status');if(el)el.textContent=pending?`A completed result is waiting to save. ${storageFailed?'Keep this page open and retry.':'It will retry when you’re connected.'}`:(kidsOnly?'Kids vs. Kids · completed games count toward family plays.':'Completed matches update your family’s lifetime score.');}
});
// Keep pending DRAW IT results independent while its database rollout is pending.
const drawRecorder=resultRecorder({
 accountId:arcadeAccountId,namespace:'draw-results',
 storage:{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},
 send:result=>fetch('/api/arcade/results',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...result,accountId:arcadeAccountId})}),
 changed:({pending,storageFailed})=>{const el=$('draw-save-status');if(el){el.hidden=!pending;el.textContent=pending?`Your DRAW IT result is waiting to save. ${storageFailed?'Keep this page open.':'You can keep playing other games.'} Retry saving later.`:'';}}
});
drawRecorder.drain();
window.addEventListener('online',()=>drawRecorder.drain());
$('arcade-save-retry').addEventListener('click',()=>drawRecorder.drain());
const timeRecorder=resultRecorder({
 accountId:arcadeAccountId,namespace:'times',
 storage:{getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)},
 send:result=>fetch('/api/arcade/leaderboard',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...result,accountId:arcadeAccountId})}),
 changed:({pending})=>{const el=$('arcade-timed-save');if(el)el.textContent=pending?'Your game record is waiting to save. Retry saving when connected.':'Featured game records enter the next daily Top 100 update.';}
});
timeRecorder.drain();
window.addEventListener('online',()=>timeRecorder.drain());
$('arcade-save-retry').addEventListener('click',()=>timeRecorder.drain());
recorder.drain();
window.addEventListener('online',()=>recorder.drain());
$('arcade-save-retry').addEventListener('click',()=>recorder.drain());
function recordFeatured(game,score){
 timeRecorder.capture({id:crypto.randomUUID(),game,score});
}
function startRecording(mode,gameIds){recording={id:crypto.randomUUID(),mode,gameIds,roundWinners:[],complete:false};}
function capturePlay(id,game){recorder.capture({id,mode:'play',gameIds:[game],roundWinners:[]});}
function captureHeadToHead(id,game,winner,mixed=true){
 if(kidsOnly||!mixed||winner!==0&&winner!==1){capturePlay(id,game);return;}
 recorder.capture({id,mode:'single',gameIds:[game],roundWinners:[winner]});
}
function seriesLegId(id,index){
 // Match the database projection of a completed three-game series.
 return id.slice(0,-1)+(parseInt(id.slice(-1),16)^(index+1)).toString(16);
}
function saveCompleted(){
 if(!recording||recording.complete)return;
 recording.complete=true;
 if(recording.mode==='single')dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:recording.gameIds[0],id:recording.id}}));
 if(kidsOnly||recording.roundWinners.length===0){if(recording.mode==='single')capturePlay(recording.id,recording.gameIds[0]);return;}
 const {id,mode,gameIds,roundWinners}=recording;
 recorder.capture({id,mode,gameIds:[...gameIds],roundWinners:[...roundWinners]});
}
let stopFrog=null,stopMole=null,stopClaw=null,moleAudio=null,moleVolume=.65,moleIntroDone=null,memoryClock=null,memoryLayoutObserver=null;
let timers=[], generation=0, timed=false, used={};
const names=['Adults','Kids'];
const selectedPlayers=[[],[]];
const lineup=$('arcade-roster-lineup');
function setLineup(adults,kids){
 kidsOnly=adults.length===0&&kids.length>=2;
 selectedPlayers[0]=kidsOnly?kids.filter((_,i)=>i%2===0):adults;
 selectedPlayers[1]=kidsOnly?kids.filter((_,i)=>i%2===1):kids;
 names[0]=kidsOnly?selectedPlayers[0].join(' & '):'Adults';
 names[1]=kidsOnly?selectedPlayers[1].join(' & '):'Kids';
}
if(lineup)setLineup(JSON.parse(lineup.getAttribute('data-adults')),JSON.parse(lineup.getAttribute('data-kids')));
function teamName(team){return names[team];}
if(kidsOnly)$('arcade-save-status').textContent='Kids vs. Kids · completed games count toward family plays.';
function teamLabel(team,uppercase=false){return escapePlayer(uppercase?teamName(team).toUpperCase():teamName(team));}
document.querySelector('button#choose-arcade-players')?.addEventListener('click',async()=>{
 const {chooseArcadePlayers}=await import('./arcade-players.js?v=1');
 chooseArcadePlayers(roster=>{
  const adults=roster.playingAdults.map(i=>roster.adults[i]),kids=roster.playingKids.map(i=>roster.kids[i]);
  setLineup(adults,kids);
  $('lineup-adults').textContent=adults.join(' · ')||'No adults selected';
  $('lineup-kids').textContent=kids.join(' · ')||'No kids selected';
  $('arcade-save-status').textContent=kidsOnly?'Kids vs. Kids · completed games count toward family plays.':'Completed matches update your family’s lifetime score.';
 });
});
const escapePlayer=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// One shared rivalry layer; scoring and result recording stay with each game.
const defendingCrowns=new Map();
let liveProgress=[null,null],competitionCue='',competitionPhase='play';
function contender(team){return selectedPlayers[team].join(' & ')||teamName(team);}
function contenderLabel(team){return escapePlayer(contender(team));}
function matchupMarkup(){
 return `<div class="competition-matchup">${[0,1].map(i=>`${i?'<b class="competition-vs">VS</b>':''}<div><span class="competitor-avatar" aria-hidden="true">${i?'⚡':'🔥'}</span><strong>${contenderLabel(i)}</strong>${defendingCrowns.get(series?'series':game.id)===i?'<small>👑 DEFENDING CHAMPION</small>':''}</div>`).join('')}</div>`;
}
function competitiveScore(team){
 if(Number.isFinite(liveProgress[team]?.score))return liveProgress[team].score;
 const pointsKey={claw:'clawPoints',mole:'molePoints',treasure:'treasurePoints',blocks:'blockPoints',basketball:'basketballPoints',code:'safePoints'}[game.id];
 return pointsKey?game[pointsKey]?.[team]??0:liveProgress[team]?.score??0;
}
function competitionUpdate(progress){
 if(progress)liveProgress[turn]={...liveProgress[turn],...progress};
 const el=$('competition-call');if(!el||!game)return;
 const opponent=1-turn,target=results[opponent],score=competitiveScore(turn),name=contender(turn),rival=contender(opponent);
 let call,detail,cue='';
 if(champion>=0){call=`👑 ${contender(champion)} TAKES THE CROWN!`;detail=`${contender(1-champion)} gets the next shot. Rematch?`;}
 else if(competitionPhase==='result'){call='ROUND SETTLED!';detail=`Match score: ${contender(0)} ${wins[0]} · ${contender(1)} ${wins[1]}`;}
 else if(game.id==='golf'&&target){call=`BEAT ${rival}'S ${target.score} STROKES!`;detail=`${score} strokes so far · Lower score wins · All 3 holes count.`;}
 else if(game.id==='maze'&&target){call=target.score?`ESCAPE FASTER THAN ${rival}: ${target.elapsed.toFixed(1)}s!`:`ESCAPE TO BEAT ${rival}!`;detail=target.score?'Reach the flag before their time. Equal times share the round.':'They did not escape. Reach the flag to take the round!';}
 else if(game.id==='frog'&&target){
  const distance=liveProgress[turn]?.distance??0;
  call=score>target.score?'AHEAD ON CROSSINGS!':score===target.score&&distance>target.distance?'AHEAD ON DISTANCE!':`${rival}'S TARGET: ${target.score} CROSSINGS`;
  detail=`You: ${score} crossings · ${Math.round(distance)}% best. Target: ${Math.round(target.distance)}% · ${target.flies} flies. Crossings, then distance, then flies decide.`;
  cue=score>target.score?'lead':score===target.score&&distance>target.distance?'distance':'';
 }
 else if(target){
  const gap=target.score-score,step=game.id==='basketball'?2:1,timeBreak=['spot','picture','number','maze'].includes(game.id),maxScore={trivia:5,picture:3,number:5,spot:3,treasure:5,claw:24}[game.id];
  call=gap<0?`${name} TAKES THE LEAD!`:gap===0?(timeBreak?'SCORE TIED — TIME DECIDES!':score===maxScore?'TIED AT THE MAXIMUM!':'TIED! ONE MORE TO LEAD!'):gap<=step?'ONE SCORE AWAY FROM A TIE!':`${gap} MORE TO TIE ${rival}!`;
  detail=`BEAT ${rival}'S ${target.score} · You have ${score}${timeBreak?` · Their time: ${target.elapsed.toFixed(1)}s`:''}`;
  if(competitionPhase==='handoff')call=target.score===maxScore&&!timeBreak?`MATCH ${rival}'S ${target.score} TO FORCE A REPLAY!`:`BEAT ${rival}'S ${target.score}!`;
  cue=gap<0?'lead':gap===0?'tie':gap<=step?'close':'';
 }
 else if(['memory','code'].includes(game.id)){
  const other=competitiveScore(opponent),gap=score-other;
  call=gap>0?`${name} LEADS ${score}–${other}!`:gap===0?`TIED ${score}–${other}!`:`CATCH ${rival}: ${other}–${score}!`;
  detail=game.id==='memory'?'Most pairs wins. A 6–6 tie goes to a three-pair playoff.':'One safe = one point. First to 3 wins the round.';
  cue=gap>0?'lead':gap===0?'tie':'';
 }
 else {
  call=`${name}, YOU'RE UP!`;
  detail=game.id==='tic'?'Connect three before your opponent.':game.id==='rps'?'Secret moves. One winner. Take the round!':`Set the score for ${rival} to beat!`;
 }
 const matchPoint=game.id==='frog'&&!series?1:2;
 if(champion<0&&wins.some(n=>n===matchPoint))detail+=wins.every(n=>n===matchPoint)?' DECIDING ROUND — NEXT WIN TAKES THE CROWN!':` MATCH POINT: ${contender(wins[0]===matchPoint?0:1)}!`;
 el.textContent=call;el.setAttribute('data-state',champion>=0?'champion':cue);
 $('competition-detail').textContent=detail;
 if(progress&&cue&&cue!==competitionCue&&competitionPhase==='play'){
  react(cue==='lead'||cue==='distance'?'match':'turn',call);
  // Keep quiz narration uninterrupted; visual callouts and chimes still react.
  if(game.id==='mole')moleAudio?.announce(call);else if(!['trivia','picture','number','code'].includes(game.id))readArcade(call,1);
 }
 if(progress)competitionCue=cue;
}
function competitionResult(){
 if(champion<0)return '';
 defendingCrowns.set(series?'series':game.id,champion);
 const singleRound=['memory','claw','mole','treasure','blocks','basketball'].includes(game.id)&&!series;
 const scores=singleRound&&game.id==='memory'?[competitiveScore(0),competitiveScore(1)]:singleRound&&results[0]&&results[1]?results.map(r=>r.score):wins;
 return `<div class="competition-victory ${effectsOn?'with-effects':''}"><p class="competition-crown">👑</p><strong>${contenderLabel(champion)} HAS THE CROWN!</strong>${matchupMarkup()}<small>${series?'SERIES GAME WINS':singleRound?'FINAL POINTS':'ROUND WINS'}</small><div class="competition-result-scores">${[0,1].map(i=>`<span>${contenderLabel(i)}<b>${scores[i]}</b></span>`).join('')}</div><p>${contenderLabel(1-champion)}, the scoreboard checked twice! Your comeback starts with a rematch!</p><small>Winner gets bragging rights. Everyone gets a high five.</small></div>`;
}

let soundOn=true, effectsOn=!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, audioContext, feedbackSequence=0;
// Prefer a friendly announcer, never the first arbitrary local voice.
// Voice availability varies by device; families can preview and save a choice.
let triviaVolume=1, triviaSpeech=null, triviaSpeechToken=0;
const canReadTrivia=()=>!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
function triviaVoiceStatus(text,speaking=false){
  const panel=$('trivia-audio');if(!panel)return;
  panel.setAttribute('data-speaking',String(speaking));
  $('trivia-voice-status').textContent=text;
  const level=soundOn?Math.round(triviaVolume*100):0;
  $('trivia-level').setAttribute('aria-valuenow',String(level));
  $('trivia-level').querySelectorAll('i').forEach((bar,i)=>bar.setAttribute('class',i<Math.ceil(level/20)?'filled':''));
}
function stopTriviaVoice(){
  triviaSpeechToken++;
  if(triviaSpeech){try{window.speechSynthesis.cancel();}catch{}triviaSpeech=null;}
  triviaVoiceStatus(soundOn?'Ready to read aloud':'Voice muted');
}
const announcerKey='avk-arcade-american-male-v2';
let announcerChoice='auto';
try{announcerChoice=localStorage.getItem(announcerKey)||'auto';}catch{}
function announcerVoices(){return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^en[-_]US$/i.test(v.lang||'')&&announcerScore(v)>=1000);}
function announcerScore(v){
 const name=v.name||'';
 // Names only: native speech does not expose a gender field.
 const warm=/\b(Guy|Christopher|Eric|Davis|Tony|Ryan|Roger|Andrew|Brian|David|Mark|James|Daniel|Alex|Aaron|Fred|Oliver|George)\b|en-us-x-(?:iom|iol|isom)/i.test(name)&&!/female/i.test(name);
 return (warm?1000:0)+(/natural|neural|enhanced|premium/i.test(name)?100:0)+(v.lang==='en-US'?10:0);
}
function announcerVoice(){
 const voices=announcerVoices();
 return voices.find(v=>(v.voiceURI||v.name)===announcerChoice)||voices.sort((a,b)=>announcerScore(b)-announcerScore(a))[0];
}
function announcerSettings(){
 const controls=document.querySelector('.arcade-controls');if(!controls)return;
 const open=document.createElement('button');open.type='button';open.textContent='🎙 Voice';controls.appendChild(open);
 const dialog=document.createElement('dialog');dialog.className='arcade-more';dialog.setAttribute('aria-label','Arcade Rolodex announcer');
 dialog.innerHTML='<div class="arcade-dialog-head"><h2>Your upbeat American announcer</h2><form method="dialog"><button aria-label="Close voice settings">×</button></form></div><div style="padding:18px;display:grid;gap:14px"><label for="arcade-announcer">Announcer voice</label><select id="arcade-announcer" style="width:100%;min-height:44px;font:inherit"></select><button type="button" id="arcade-announcer-preview" style="min-height:44px;font:inherit">🔊 Hear a sample</button><p style="margin:0;font-size:13px">American male voices available on this device. Your choice is saved here.</p><p id="arcade-announcer-status" role="status" style="margin:0"></p></div>';
 document.body.appendChild(dialog);
 const select=dialog.querySelector('select'),status=dialog.querySelector('#arcade-announcer-status');
 function refresh(){
  select.replaceChildren();
  const auto=document.createElement('option');auto.value='auto';auto.textContent='Upbeat American male · automatic';select.appendChild(auto);
  for(const voice of announcerVoices().sort((a,b)=>announcerScore(b)-announcerScore(a))){const option=document.createElement('option');option.value=voice.voiceURI||voice.name;option.textContent=voice.name;select.appendChild(option);}
  select.value=announcerChoice;if(!select.value)select.value='auto';
 }
 function preview(){
  if(!soundOn||triviaVolume<=0){status.textContent='Turn Sound on and voice volume up to hear your sample.';return;}
  status.textContent=!canReadTrivia()?'Voice is unavailable in this browser.':!announcerVoice()?'No American male voice is available on this device yet. Gameplay and sound effects still work.':'Here comes your American announcer!';
  readArcade('Welcome to the family showdown! Stretch those thumbs. Warm up those victory dances. Bragging rights are on the line!',triviaVolume,{rate:1.06});
 }
 select.addEventListener('change',()=>{announcerChoice=select.value;try{localStorage.setItem(announcerKey,announcerChoice);}catch{}preview();});
 dialog.querySelector('#arcade-announcer-preview').addEventListener('click',preview);
 open.addEventListener('click',()=>{refresh();status.textContent='';dialog.showModal();});
 dialog.addEventListener('close',stopTriviaVoice);
 window.speechSynthesis?.addEventListener?.('voiceschanged',refresh);
 refresh();
}
announcerSettings();
function readArcade(text,volume=triviaVolume,style={}){
  stopTriviaVoice();
  if(!canReadTrivia()){triviaVoiceStatus('Read-aloud unavailable on this browser. Read the question below.');return;}
  if(!soundOn){triviaVoiceStatus('Sound is off. Turn Sound on to hear questions and answers.');return;}
  if(document.hidden)return;
  const token=triviaSpeechToken;
  const voice=style.host&&announcerChoice==='auto'
   ? (window.speechSynthesis.getVoices().filter(v=>/^en\b/i.test(v.lang)&&/natural|neural|premium|enhanced/i.test(v.name)).sort((a,b)=>announcerScore(b)-announcerScore(a))[0]||announcerVoice())
   : announcerVoice();
  if(!voice&&!style.host){triviaVoiceStatus('An American male voice is unavailable on this device. You can still read and play.');return;}
  try{
    const utterance=new window.SpeechSynthesisUtterance(text);triviaSpeech=utterance;
    // Keep an American male voice at a natural pitch with an upbeat pace.
    utterance.lang='en-US';utterance.rate=style.rate??1.08;
    utterance.pitch=style.pitch??1.02;utterance.volume=volume;
    if(voice)utterance.voice=voice;
    triviaVoiceStatus('Voice ready · tap Hear question & answers if needed');
    utterance.onstart=()=>{if(token===triviaSpeechToken){triviaVoiceStatus('Reading aloud…',true);style.onStart?.();}};
    utterance.onend=()=>{if(token===triviaSpeechToken){triviaSpeech=null;triviaVoiceStatus('Ready · hear it again anytime');style.onDone?.();}};
    utterance.onerror=()=>{if(token===triviaSpeechToken){triviaSpeech=null;triviaVoiceStatus('Tap Hear question & answers to start the voice.');style.onDone?.();}};
    window.speechSynthesis.speak(utterance);return utterance;
  }catch{triviaSpeech=null;triviaVoiceStatus('Tap Hear question & answers to try the voice again.');}
}
function ticStarterVoice(parent=stage,announce=true){
  const announcement=`${teamName(starter)} are up first!`;
  const replay=button('Hear starting team 🔊',()=>readArcade(announcement,1),parent,'text-button');
  replay.setAttribute('aria-label',`Hear announcement: ${announcement}`);
  replay.disabled=!canReadTrivia();
  if(announce)readArcade(announcement,1);
}
function triviaAudioPanel(parent,text,starterReminder=false){
  const panel=document.createElement('div');panel.id='trivia-audio';panel.className='trivia-audio';
  panel.innerHTML=`<p class="trivia-volume-reminder"><span aria-hidden="true">🔊</span> ${starterReminder?'Turn your volume up for this one!':'Listen up! Questions and answer choices are read aloud.'}</p><div class="trivia-voice-controls"><span id="trivia-level" class="trivia-level" role="meter" aria-label="Narration volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i><i></i><i></i><i></i><i></i></span><label for="trivia-volume">Voice volume <span id="trivia-volume-value">${Math.round(triviaVolume*100)}%</span></label><input id="trivia-volume" type="range" min="0" max="100" step="10" value="${Math.round(triviaVolume*100)}" aria-label="Question and answer voice volume"></div><small>Use your device’s volume buttons to turn the speaker up.</small><p id="trivia-voice-status" class="trivia-voice-status" role="status" aria-live="polite"></p>`;
  parent.appendChild(panel);
  const replay=button(starterReminder?'Test voice 🔊':'Hear question & answers 🔊',()=>readArcade(text),panel,'text-button');
  if(!canReadTrivia()){replay.disabled=true;triviaVoiceStatus('Read-aloud unavailable on this browser. You can still play.');}
  else triviaVoiceStatus(soundOn?'Ready to read aloud':'Sound is off. Turn Sound on to hear questions and answers.');
  $('trivia-volume').addEventListener('input',()=>{
    triviaVolume=Number($('trivia-volume').value)/100;
    $('trivia-volume-value').textContent=`${Math.round(triviaVolume*100)}%`;
    // Replay at the new level; native speech volume is fixed when speaking begins.
    readArcade(text);
  });
}
window.addEventListener('pagehide',stopTriviaVoice);
function unlockAudio(){
  if(!soundOn)return;
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audioContext??=new Audio();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});}catch{}
}
document.addEventListener('pointerdown',unlockAudio);
document.addEventListener('keydown',unlockAudio);
const chimeNodes=new Set();
function stopChimes(){for(const node of chimeNodes){try{node.stop();node.disconnect();}catch{}}chimeNodes.clear();}
let latchBuffer;
function playLatchClick(){
  if(!latchBuffer){
    const rate=audioContext.sampleRate;
    latchBuffer=audioContext.createBuffer(1,Math.ceil(rate*.062),rate);
    const samples=latchBuffer.getChannelData(0);
    for(let i=0;i<samples.length;i++){
      const time=i/rate,latchTime=time-.014;
      const noise=Math.random()*2-1;
      const contact=(noise*.12+Math.sin(2*Math.PI*1880*time)*.08)*Math.exp(-time*310);
      // A softer, lower click follows the first tap as the tabs seat.
      const latch=latchTime>=0?(noise*.09+Math.sin(2*Math.PI*965*latchTime)*.15)*Math.exp(-latchTime*152):0;
      samples[i]=contact+latch;
    }
  }
  const source=audioContext.createBufferSource();
  source.buffer=latchBuffer;
  source.connect(audioContext.destination);
  chimeNodes.add(source);
  source.onended=()=>{chimeNodes.delete(source);source.disconnect();};
  source.start();
}
function chime(kind,delay=0){
  if(!soundOn)return;
  if(game?.id==='mole'&&moleAudio){moleAudio.cue(kind);return;}unlockAudio();if(!audioContext||audioContext.state!=='running')return;
  try{
    if(kind==='jigsaw-lock'){playLatchClick();return;}
    const notes=kind==='buzzer'?[130,100]:kind==='win'?[523,659,784]:kind==='match'?[660,880]:kind==='tap'?[440]:[330,440];
    notes.forEach((frequency,i)=>{const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),at=audioContext.currentTime+delay+i*.075;oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.045,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+.12);oscillator.connect(gain);gain.connect(audioContext.destination);chimeNodes.add(oscillator);oscillator.onended=()=>{chimeNodes.delete(oscillator);oscillator.disconnect();gain.disconnect();};oscillator.start(at);oscillator.stop(at+.14);});
  }catch{}
}
// Original, looping arcade groove: melody, bass, kick and hi-hat at 120 BPM.
let mazeMusicOn=true, mazeMusicVolume=.35, mazeMusicActive=false, mazeMusicTimer=null, mazeMusicBus=null;
const mazeMusicNodes=new Set();
function updateMazeMusicUI(){
  const panel=$('maze-soundbar');if(!panel)return;
  panel.setAttribute('data-playing',String(mazeMusicActive));
  $('maze-music-toggle').textContent=mazeMusicActive?'Pause music':'Play music';
  $('maze-music-toggle').setAttribute('aria-pressed',String(mazeMusicActive));
  $('maze-music-status').textContent=!soundOn?'Sound is muted':mazeMusicActive?'Now playing · Maze Groove':mazeMusicOn?'Tap Play music to start the beat':'Music paused · movement sounds stay on';
}
function stopMazeMusic(){
  clearTimeout(mazeMusicTimer);mazeMusicTimer=null;mazeMusicActive=false;
  for(const node of mazeMusicNodes){try{node.stop();node.disconnect();}catch{}}
  mazeMusicNodes.clear();
  if(mazeMusicBus){try{mazeMusicBus.disconnect();}catch{}mazeMusicBus=null;}
  updateMazeMusicUI();
}
function startMazeMusic(){
  stopMazeMusic();
  if(!mazeMusicOn||!soundOn||!$('maze-soundbar')||document.hidden)return;
  unlockAudio();
  if(!audioContext||audioContext.state!=='running'){updateMazeMusicUI();return;}
  mazeMusicActive=true;mazeMusicBus=audioContext.createGain();mazeMusicBus.gain.value=mazeMusicVolume;mazeMusicBus.connect(audioContext.destination);
  const melody=[72,null,76,79,81,79,76,null,74,null,77,81,79,77,74,null,72,76,79,null,84,81,79,76,74,77,79,null,76,74,72,null];
  const bass=[48,48,53,55];let step=0;
  function tone(midi,duration,volume,type='square',fall=false){
    const osc=audioContext.createOscillator(),gain=audioContext.createGain(),at=audioContext.currentTime;
    osc.type=type;osc.frequency.setValueAtTime(440*2**((midi-69)/12),at);
    if(fall)osc.frequency.exponentialRampToValueAtTime(45,at+duration);
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+duration);
    osc.connect(gain);gain.connect(mazeMusicBus);mazeMusicNodes.add(osc);
    osc.onended=()=>{mazeMusicNodes.delete(osc);osc.disconnect();gain.disconnect();};osc.start(at);osc.stop(at+duration+.02);
  }
  function beat(){
    if(!mazeMusicActive||document.hidden||!$('maze-soundbar')){stopMazeMusic();return;}
    try{
      const note=melody[step%melody.length];if(note!==null)tone(note,.16,.06,'triangle');
      if(step%4===0){tone(bass[Math.floor(step/8)%4],.3,.1,'triangle');tone(43,.13,.16,'sine',true);}
      if(step%4===2)tone(88,.045,.028,'triangle');
      tone(110,.025,step%2===0?.01:.018,'square');
    }catch{stopMazeMusic();return;}
    step++;mazeMusicTimer=setTimeout(beat,125);
  }
  updateMazeMusicUI();beat();
}
function mazeSoundbar(parent=stage){
  const panel=document.createElement('div');panel.id='maze-soundbar';panel.className='maze-soundbar';
  panel.innerHTML=`<span class="maze-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div class="maze-music-copy"><strong>MAZE GROOVE</strong><small id="maze-music-status" role="status" aria-live="polite"></small></div><button type="button" id="maze-music-toggle" aria-pressed="false">Play music</button><label for="maze-music-volume">Music <span id="maze-music-volume-value">${Math.round(mazeMusicVolume*100)}%</span></label><input id="maze-music-volume" type="range" min="0" max="100" step="5" value="${Math.round(mazeMusicVolume*100)}" aria-label="Maze background music volume">`;
  parent.appendChild(panel);
  $('maze-music-toggle').addEventListener('click',()=>{if(mazeMusicActive){mazeMusicOn=false;stopMazeMusic();}else{mazeMusicOn=true;startMazeMusic();}});
  $('maze-music-volume').addEventListener('input',()=>{mazeMusicVolume=Number($('maze-music-volume').value)/100;$('maze-music-volume-value').textContent=`${Math.round(mazeMusicVolume*100)}%`;if(mazeMusicBus)mazeMusicBus.gain.value=mazeMusicVolume;});
  startMazeMusic();
}
window.addEventListener('pagehide',stopMazeMusic);
function react(kind,label){
  chime(kind);const sequence=++feedbackSequence;
  $('feedback-caption').textContent=label;
  $('arcade-feedback').setAttribute('data-kind',effectsOn?kind:'quiet');
  later(()=>{if(sequence!==feedbackSequence)return;$('arcade-feedback').setAttribute('data-kind','');$('feedback-caption').textContent='';},650);
}
$('arcade-sound').addEventListener('click',()=>{soundOn=!soundOn;$('arcade-sound').textContent=`Sound: ${soundOn?'on':'off'}`;$('arcade-sound').setAttribute('aria-pressed',String(soundOn));stopTriviaVoice();if(!soundOn)moleIntroDone?.();if(soundOn){chime('match');if($('maze-soundbar'))startMazeMusic();}else {moleAudio?.silence();stopChimes();stopMazeMusic();}});
$('arcade-game').setAttribute('data-effects',String(effectsOn));
$('arcade-effects').setAttribute('aria-pressed',String(effectsOn));
$('arcade-effects').textContent=`Lights: ${effectsOn?'on':'off'}`;
$('arcade-effects').addEventListener('click',()=>{effectsOn=!effectsOn;$('arcade-game').setAttribute('data-effects',String(effectsOn));$('arcade-effects').textContent=`Lights: ${effectsOn?'on':'off'}`;$('arcade-effects').setAttribute('aria-pressed',String(effectsOn));$('arcade-feedback').setAttribute('data-kind','');});
function clearTimers(){ window.avkMemoryCast?.reset(); memoryLayoutObserver?.disconnect();memoryLayoutObserver=null;memoryClock?.stop();memoryClock=null;moleIntroDone=null;moleAudio?.stop();moleAudio=null;stopChimes(); stopClaw?.();stopClaw=null; stopMole?.();stopMole=null; stopFrog?.();stopFrog=null; stopMazeMusic(); stopTriviaVoice(); generation++; timers.forEach(clearTimeout); timers=[]; timed=false; }
function later(fn,delay){ const token=generation; const timer=setTimeout(()=>{if(token===generation)fn();},delay); timers.push(timer); }
function screen(html){ clearTimers();arena.setAttribute('data-game-id',game?.id||'');arena.setAttribute('data-memory-board',String(game?.id==='memory'&&html.includes('id="memory-game"')));competitionPhase=html.includes('class="handoff"')?'handoff':html.includes('class="result')?'result':'play'; $('arcade-feedback').setAttribute('data-kind','');$('feedback-caption').textContent='';stage.innerHTML=(champion>=0&&game?.id!=='mole'?competitionResult():'')+html;competitionUpdate();if(champion>=0&&game?.id!=='mole')readArcade(`${contender(champion)} takes the crown! ${contender(1-champion)}, your victory dance is still loading! Rematch?`,1); scheduleGameFit(); }
function button(label,action,parent=stage,className='primary'){
  const b=document.createElement('button'); b.type='button'; b.className=className; b.textContent=champion>=0&&/^(Rematch|New random)/.test(label)?'👑 Defend your crown · Rematch →':label; b.addEventListener('click',action); parent.appendChild(b); return b;
}

function fitGameViewport(){
  const viewport=$('game-viewport');
  if(arena.hidden||!stage.style||!viewport?.clientHeight)return;
  if(game?.id==='maze'&&$('maze-dash')){stage.style.setProperty('--game-scale','1');return;}
  if(game?.id==='memory'&&$('memory-game')){stage.style.setProperty('--game-scale','1');fitMemoryBoard();return;}
  // Measure the natural compact layout, then fit every control inside the arena.
  // A transform preserves the same hit targets and game state across resizes.
  const height=viewport.clientHeight,width=viewport.clientWidth;
  stage.style.setProperty('--play-height',height+'px');
  const scale=Math.min(1,height/Math.max(stage.scrollHeight,1),width/Math.max(stage.scrollWidth,1));
  stage.style.setProperty('--game-scale',String(Math.max(.1,scale)));
}
let fitPending=false;
function scheduleGameFit(){
  if(fitPending||typeof requestAnimationFrame!=='function')return;
  fitPending=true;requestAnimationFrame(()=>{fitPending=false;fitGameViewport();});
}
if(typeof ResizeObserver!=='undefined'){
 const observer=new ResizeObserver(scheduleGameFit);observer.observe($('game-viewport'));observer.observe(stage);
}
if(typeof MutationObserver!=='undefined')new MutationObserver(scheduleGameFit).observe(stage,{childList:true,subtree:true,characterData:true});
function updateArenaHeight(){
 if(arena.style)arena.style.setProperty('--arena-height',(window.visualViewport?.height||window.innerHeight)+'px');
 scheduleGameFit();
}
window.addEventListener('resize',updateArenaHeight);
window.visualViewport?.addEventListener('resize',updateArenaHeight);
updateArenaHeight();

function focusFirst(){ ($('maze-board')||stage.querySelector('button,input'))?.focus({preventScroll:true}); }
function status(text){$('arcade-message').textContent=text;}
function scoreboard(){
 if($('mole-volume-control'))$('mole-volume-control').hidden=game?.id!=='mole';
  $('match-format').textContent=series?'3-GAME SERIES':game?.id==='claw'?'30 SECONDS EACH · ONE ROUND':game?.id==='mole'?'20 SECONDS EACH · ONE ROUND':game?.id==='frog'?'BEST OF THREE · 3 TRIES EACH':game?.id==='treasure'?'5 GUESSES EACH · ONE ROUND':game?.id==='blocks'?'60 SECONDS EACH · ONE ROUND':game?.id==='basketball'?'30 SECONDS EACH':game?.id==='memory'?'BEST OF ONE':'BEST OF FIVE';
  $('arcade-reset').textContent=series?'Restart series ↻':'Restart match ↻';
  $('series-lineup').hidden=!series;
  if(series) $('series-lineup').innerHTML=series.games.map((g,i)=>`<div class="series-pick ${i===series.index?'active':''}"><small>GAME ${i+1}${series.winners[i]!==undefined?` · ${teamLabel(series.winners[i])} win`:''}</small><b>${g.icon} ${g.name}</b></div>`).join('');
  $('arcade-score').innerHTML=names.map((name,i)=>`<div id="arcade-team-${i}" class="team-score ${turn===i&&champion<0?'current':''}" aria-current="${turn===i&&champion<0}" aria-label="${escapePlayer(name)}${turn===i&&champion<0?', current turn':''}"><span><span class="score-avatar" aria-hidden="true">${i===0?'🔥':'⚡'}</span> ${i===0?'★':'✦'} ${kidsOnly?'':'TEAM '}${escapePlayer(name.toUpperCase())}</span>${!kidsOnly&&selectedPlayers[i].length?`<small class="arcade-player-names">${selectedPlayers[i].map(escapePlayer).join(' · ')}</small>`:''}<strong>${game?.id==='memory'&&!series?competitiveScore(i):game?.id==='claw'&&!series?(game.clawPoints?.[i]??0):game?.id==='mole'&&!series?(game.molePoints?.[i]??0):game?.id==='treasure'&&!series?(game.treasurePoints?.[i]??0):game?.id==='blocks'&&!series?(game.blockPoints?.[i]??0):game?.id==='basketball'&&!series?(game.basketballPoints?.[i]??0):game?.id==='code'&&champion<0?(game.safePoints?.[i]??0):wins[i]}</strong><div class="win-dots" ${['memory','claw','mole','treasure'].includes(game?.id)&&!series?'hidden':''} aria-label="${wins[i]} ${series?'game':'round'} wins">${Array.from({length:game?.id==='frog'&&!series?2:3},(_,n)=>n).map(n=>`<i class="${n<wins[i]?'won':''}"></i>`).join('')}</div></div>`).join('');
  const rivalry=document.createElement('div');rivalry.className='competition-hud';rivalry.innerHTML='<strong id="competition-call" role="status" aria-live="polite"></strong><small id="competition-detail"></small>';$('arcade-score').appendChild(rivalry);competitionUpdate();
  $('round-label').textContent=game?.id==='claw'&&!series?(results[0]&&results[1]?'SHOWDOWN COMPLETE':'1 TOY RETRIEVED = 1 POINT'):game?.id==='mole'&&!series?(results[0]&&results[1]?'SHOWDOWN COMPLETE':'1 HIT = 1 POINT · MOST HITS WINS'):game?.id==='treasure'&&!series?(results[0]&&results[1]?'SHOWDOWN COMPLETE':'1 TREASURE = 1 POINT · MOST POINTS WINS'):game?.id==='blocks'&&!series?(results[0]&&results[1]?'MATCH COMPLETE':'1 PIECE = 1 POINT · MOST POINTS WINS'):game?.id==='basketball'&&!series?(champion>=0?'MATCH COMPLETE':'2 POINTS PER BASKET · MOST POINTS WINS'):series?`${champion>=0?'SERIES COMPLETE':`GAME ${series.index+1} OF 3${attempt?' · TIE REPLAY':''}`} · SERIES SCORE` : champion>=0?'MATCH COMPLETE':game?.id==='memory'?'ONE BOARD · MOST PAIRS WINS':`ROUND ${round} OF ${game?.id==='frog'?3:5}${attempt?' · TIE REPLAY':''} · FIRST TO ${game?.id==='frog'?2:3} WINS`;
}
function pick(key,source,n){
  if(!used[key] || used[key].length<n) used[key]=shuffle(source);
  return used[key].splice(0,n);
}
let stopLava=null;
function openGhostline(){
 clearTimers();series=null;game=null;rememberGame('ghostline');lobby.hidden=true;arena.hidden=true;
 let matchId;
 function announce(){matchId=crypto.randomUUID();dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'ghostline',id:matchId}}));}
 announce();
 mountGhostline({players:[contender(0),contender(1)],soundEnabled:soundOn,
  beforeRematch:()=>{if(!guestGate.allow('ghostline'))return false;announce();return true;},
  onExit:()=>{lobby.hidden=false;document.querySelector('[data-game="ghostline"]')?.focus();},
  onComplete:result=>{
   const elapsedMs=Math.round(Math.min(...result.times)*100)*10;
   timeRecorder.capture({id:matchId,game:'ghostline',score:1,elapsedMs});
   captureHeadToHead(matchId,'ghostline',result.winner);
   dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:'ghostline',id:matchId,...result}}));
  }
 });
}
function openLava(){
 clearTimers();stopLava?.();
 const lineupPlayers=selectedPlayers.map(list=>list.join(' & '));
 const adultsOnly=selectedPlayers[1].length===0&&selectedPlayers[0].length>=2;
 const lavaNames=adultsOnly?[selectedPlayers[0].filter((_,i)=>i%2===0).join(' & '),selectedPlayers[0].filter((_,i)=>i%2===1).join(' & ')]:lineupPlayers.map((name,i)=>name||names[i]);
 let matchId=crypto.randomUUID();
 rememberGame('lava');arena.hidden=false;lobby.hidden=true;
 dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'lava',id:matchId}}));
 stopLava=mountLava({beforeRematch:()=>{if(!guestGate.allow('lava'))return false;dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'lava',id:matchId}}));return true;},players:lavaNames,onExit:()=>{stopLava=null;arena.hidden=true;lobby.hidden=false;game=null;document.querySelector('[data-game="lava"]')?.focus();},onComplete:result=>{
  recordFeatured('lava',Math.max(...result.scores));
  captureHeadToHead(matchId,'lava',result.winner,!adultsOnly);
  dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:'lava',winner:result.winner,scores:result.scores,id:matchId}}));
  matchId=crypto.randomUUID();
 }});
}
function openFlex(){
 clearTimers();let matchId=crypto.randomUUID();rememberGame('flex');arena.hidden=true;lobby.hidden=true;
 const announce=()=>dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'flex',id:matchId}}));announce();
 mountFlex({initialSound:soundOn,players:selectedPlayers.map((list,i)=>list.join(' & ')||names[i]),beforeRematch:()=>{if(!guestGate.allow('flex'))return false;announce();return true;},onExit:()=>{arena.hidden=true;lobby.hidden=false;game=null;document.querySelector('[data-game="flex"]')?.focus();},onComplete:result=>{captureHeadToHead(matchId,'flex',result.winner);dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:'flex',winner:result.winner,scores:result.scores,id:matchId}}));matchId=crypto.randomUUID();}});
}
function openFaces(){
 clearTimers();
 let matchId=crypto.randomUUID();
 dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'faces',id:matchId}}));
 rememberGame('faces');arena.hidden=true;lobby.hidden=true;
 const adultsOnly=selectedPlayers[1].length===0&&selectedPlayers[0].length>=2;
 const faceNames=adultsOnly?[selectedPlayers[0].filter((_,i)=>i%2===0).join(' & '),selectedPlayers[0].filter((_,i)=>i%2===1).join(' & ')]:selectedPlayers.map((list,i)=>list.join(' & ')||names[i]);
 mountFaces({allowVoice:piPlay?()=>false:allowArcadeVoice,beforeRematch:()=>{if(!guestGate.allow('faces'))return false;dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'faces',id:matchId}}));return true;},players:faceNames,onExit:()=>{arena.hidden=true;lobby.hidden=false;game=null;document.querySelector('[data-game="faces"]')?.focus();},onComplete:result=>{
  captureHeadToHead(matchId,'faces',result.winner,!adultsOnly);
  if(result.correct)recordFeatured('faces',result.questions);
  dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:'faces',winner:result.winner,id:matchId}}));
  matchId=crypto.randomUUID();
 }});
}
function openDraw(){
 clearTimers();
 let matchId=crypto.randomUUID();rememberGame('draw');arena.hidden=true;lobby.hidden=true;
 dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'draw',id:matchId}}));
 mountDraw({allowVoice:piPlay?()=>false:allowArcadeVoice,signedIn:!!arcadeAccountId,cloudVision:$('arcade-game').dataset.drawCloud==='true',beforeRematch:()=>{if(!guestGate.allow('draw'))return false;dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:'draw',id:matchId}}));return true;},players:selectedPlayers.map((list,i)=>list.join(' & ')||names[i]),onExit:()=>{arena.hidden=true;lobby.hidden=false;game=null;document.querySelector('[data-game="draw"]')?.focus();},onComplete:result=>{
  if(kidsOnly||result.winner===null)capturePlay(matchId,'draw');else drawRecorder.capture({id:matchId,mode:'single',gameIds:['draw'],roundWinners:[result.winner]});
  dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:'draw',winner:result.winner,scores:result.scores,id:matchId}}));
  matchId=crypto.randomUUID();
 }});
}
let clubIntroPending=false;
const clubEntry=new URLSearchParams(location.search).get('source')==='club';
async function clubReveal(title){
 if(!clubEntry||!window.avkChallengeIntro)return;
 const adultsOnly=selectedPlayers[1].length===0&&selectedPlayers[0].length>=2;
 const players=adultsOnly?[selectedPlayers[0].filter((_,i)=>i%2===0).join(' & '),selectedPlayers[0].filter((_,i)=>i%2===1).join(' & ')]:selectedPlayers.map((list,i)=>list.join(' & ')||names[i]);

 await window.avkChallengeIntro({players,game:title});
}

async function openGame(id){
  if(clubIntroPending)return;
  const chosen=GAMES.find(g=>g.id===id);if(!chosen||chosen.comingSoon)return;
  if(!guestGate.allow(id))return;
  if(clubEntry){clubIntroPending=true;try{await clubReveal(chosen.name)}finally{clubIntroPending=false}}

  if(id==='ghostline')return openGhostline();

  if(id==='flex')return openFlex();
  if(id==='faces')return openFaces();
  if(id==='draw')return openDraw();

  if(id==='lava')return openLava();
  if(GAMES.find(g=>g.id===id)?.comingSoon)return;

  startRecording('single',[id]);
  dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:id,id:recording.id}}));
  series=null;
  game=GAMES.find(g=>g.id===id); rememberGame(id); lobby.hidden=true; arena.hidden=false;
  $('game-title').textContent=game.id==='claw'?'THE CLAW':`${game.icon} ${game.name}`; used={}; wins=[0,0]; round=1; attempt=0; starter=0; turn=0; champion=-1; results=[];
  starter=Math.random()<.5?0:1;turn=starter;beginRound();
}
async function startSeries(){
  if(clubIntroPending)return;
  if(!arcadeAccountId&&!piPlay?.signedIn()){guestGate.prompt('series');return;}

  clearTimers();
  series={games:shuffle(GAMES.filter(g=>!g.comingSoon&&!g.premium&&g.id!=='lava'&&g.id!=='draw'&&g.id!=='faces'&&g.id!=='ghostline'&&g.id!=='hexgl'&&g.id!=='flex'&&g.id!=='jigsaw')).slice(0,3),index:0,winners:[],first:0};
  startRecording('series',series.games.map(g=>g.id));
  wins=[0,0]; round=1; attempt=0; starter=0; turn=0; champion=-1; results=[]; used={};
  game=series.games[0]; lobby.hidden=true; arena.hidden=false;
  series.first=Math.random()<.5?0:1;startSeriesGame();
}
async function startSeriesGame(){
  if(clubIntroPending)return;
  clearTimers(); game=series.games[series.index];
  if(clubEntry){clubIntroPending=true;try{await clubReveal(game.name)}finally{clubIntroPending=false}}
  dispatchArcadeAnalytics(new CustomEvent('avk:game-start',{detail:{game:game.id,id:seriesLegId(recording.id,series.index)}})); round=series.index+1; attempt=0;
  starter=(series.first+series.index)%2; turn=starter;
  $('game-title').textContent=game.id==='claw'?'THE CLAW':`${game.icon} ${game.name}`; beginRound();
}
function finishSeriesGame(winner,detail){
  if(winner!==null){const id=seriesLegId(recording.id,series.index);capturePlay(id,game.id);dispatchArcadeAnalytics(new CustomEvent('avk:game-complete',{detail:{game:game.id,id}}));}
  if(winner!==null){wins[winner]++;series.winners.push(winner);}
  const complete=series.winners.length===3;
  champion=complete?(wins[0]>wins[1]?0:1):-1; scoreboard();
  if(complete)saveCompleted();
  screen(`<div class="result"><span class="giant-icon">${winner===null?'🤝':complete?'🏆':'🎉'}</span><p class="eyebrow">${complete?'SERIES COMPLETE':winner===null?'TIE · SAME GAME':'GAME COMPLETE'}</p><h3>${complete?`${teamLabel(champion)} win the series!`:winner===null?'It’s a tie!':`${teamLabel(winner)} win game ${series.index+1}!`}</h3><p>${escapePlayer(detail)}</p><div class="final-score">${wins[0]} <span>–</span> ${wins[1]}</div><p>${complete?'Three games. One great time together. High fives all around.':winner===null?'No point awarded. Replay this game to settle it.':`Up next: ${series.games[series.index+1].icon} ${series.games[series.index+1].name}. Starting in <strong id="next-game-countdown">2</strong> seconds…`}</p></div>`);
  if(complete){button('New random challenge →',startSeries);button('Return to Arcade Rolodex',()=>{$('arcade-return').click();},stage,'text-button');}
  else if(winner===null){later(()=>{attempt++;starter=1-starter;beginRound();},2200);}
  else {
    // Both countdown and button use one guarded transition; screen changes cancel timers.
    let moved=false,remaining=2;
    const next=()=>{if(moved)return;moved=true;series.index++;startSeriesGame();};
    const tick=()=>{remaining--;if(remaining===0)return next();$('next-game-countdown').textContent=remaining;later(tick,1000);};
    later(tick,1000);
  }
  react(winner===null?'turn':'win',winner===null?'Tie — rematch!':`${teamName(winner)} win!`);
  status(complete?`${teamName(champion)} win the series ${wins[champion]}–${wins[1-champion]}.`:winner===null?'Tie! Replay this game.':`${teamName(winner)} earn one series point.`);focusFirst();
}
// The opener waits for Start. The second turn keeps the automatic handoff.
function moleHandoff(team,detail,action){
 turn=team;competitionPhase='handoff';scoreboard();
 const spokenNames=i=>selectedPlayers[i].join(', ').replace(/, ([^,]+)$/, ' and $1');
 const first=!results[1-team];
 if(first){
  const intro=`Welcome to Whack-a-Mole! Today it’s ${spokenNames(0)||teamName(0)} versus ${spokenNames(1)||teamName(1)}. ${contender(team)}, you’re up first!`;
  screen(`<div class="handoff">${matchupMarkup()}<h3>${contenderLabel(team)}, you’re up first!</h3><button type="button" id="mole-start">Start Game</button><p>20 seconds · One point per mole</p></div>`);
  status('Press Start Game when you’re ready.');
  const start=$('mole-start');
  start.addEventListener('click',()=>{if(start.disabled)return;start.disabled=true;unlockAudio();action();focusFirst();});
  start.focus({preventScroll:true});
  if(moleVolume>0)readArcade(intro,moleVolume,{host:true,rate:1.02,pitch:1.06});
  return;
 }
 const introduction=`${spokenNames(team)||teamName(team)}, take the spotlight! Your turn starts in.`;
 screen(`<div class="handoff">${matchupMarkup()}<h3>${contenderLabel(team)}</h3><p id="mole-introduction">${escapePlayer(introduction)}</p><p id="handoff-countdown" class="handoff-countdown" style="font-size:42px;font-weight:900;color:#111">…</p></div>`);
 timed=true; // A hidden page interrupts this round rather than skipping an introduction.
 const token=generation;let settled=false,started=false;
 moleAudio=createMoleAudio({enabled:()=>soundOn,getContext:()=>{unlockAudio();return audioContext;},volume:()=>moleVolume,speak:(line,volume)=>readArcade(line,volume,{host:true,rate:1.04,pitch:1.06}),later});
 moleAudio.cue('buzzer');
 status(`${contender(team)} is being introduced. The countdown starts afterward.`);
 function countdown(number){
  if(token!==generation||document.hidden)return;
  if(number===0){action();chime('match');focusFirst();return;}
  $('handoff-countdown').textContent=String(number);status(`${contender(team)} starts in ${number}.`);
  moleAudio?.announce(String(number),true);moleAudio?.cue('tick');later(()=>countdown(number-1),1000);
 }
 function ready(){
  if(settled||token!==generation)return;settled=true;moleIntroDone=null;
  // Clear stalled or blocked speech before the countdown; normal speech has ended.
  stopTriviaVoice();countdown(3);
 }
 moleIntroDone=ready;
 const utterance=soundOn&&moleVolume>0?readArcade(introduction,moleVolume,{host:true,rate:1.04,pitch:1.06,onStart:()=>{started=true;},onDone:ready}):null;
 if(!utterance)later(ready,1000);
 else {
  // Native speech can be blocked or omit completion events. Allow a generous
  // full reading window once started; blocked audio falls back to visual play.
  later(()=>{if(!started)ready();},6000);
  later(ready,Math.max(20000,introduction.split(/\s+/).length*1000));
 }
}
function handoff(team,detail,action){
  if(game.id==='mole')return moleHandoff(team,detail,action);
  turn=team;competitionPhase='handoff';scoreboard();
  screen(`<div class="handoff">${matchupMarkup()}<span class="giant-icon" aria-hidden="true">${team===0?'🙌':'✌️'}</span><p class="eyebrow">PASS THE DEVICE · STARTING AUTOMATICALLY</p><h3>${teamLabel(team)}, you’re up!</h3><p>${escapePlayer(detail)}</p><p id="handoff-countdown" class="handoff-countdown" style="font-size:42px;font-weight:900;color:#111">4</p><small>Get ready. No button needed.</small></div>`);

  if(!['tic','trivia','mole'].includes(game.id))readArcade(`${contender(team)}, you're up! ${results[1-team]?`Can you beat ${contender(1-team)}?`: `${contender(0)} versus ${contender(1)}. Who packed their victory dance?`}`,1);
  if(game.id==='tic')ticStarterVoice();
  if(game.id==='trivia'){triviaAudioPanel(stage,'Turn your volume up for this one! Trivia Showdown reads each question and all answer choices out loud.',true);readArcade('Turn your volume up for this one!');}
  status(`${teamName(team)} start in four seconds. Pass the device.`);
  let remaining=4;
  function tick(){
    if(document.hidden){later(tick,250);return;}
    remaining--;if(remaining===0){action();chime('match');focusFirst();return;}
    chime('tap');$('handoff-countdown').textContent=remaining;later(tick,1000);
  }
  later(tick,1000);
}
const mazeRotationKey='avk:maze-next-board';
let nextMazeIndex=0;
try{
  const saved=Number(localStorage.getItem(mazeRotationKey));
  if(Number.isInteger(saved)&&saved>=0&&saved<MAZE_BOARDS.length)nextMazeIndex=saved;
}catch{}
function beginRound(replayMaze=false){
  liveProgress=[null,null];competitionCue='';competitionPhase='play';
  results=[]; if(game.id==='claw'){game.clawPoints=[0,0];game.clawLayout=clawPrizes(1+Math.floor(Math.random()*2147483645));} if(game.id==='mole'){game.molePoints=[0,0];game.molePlan=molePlan(1+Math.floor(Math.random()*2147483645));} turn=starter; scoreboard(); status('');
  if(game.id==='memory') return memory();

  if(game.id==='maze'&&!replayMaze){
    game.maze=mazeBoard(nextMazeIndex);
    nextMazeIndex=(nextMazeIndex+1)%MAZE_BOARDS.length;
    try{localStorage.setItem(mazeRotationKey,String(nextMazeIndex));}catch{}
  }

  teamReady(starter);
}
function teamReady(team,previous=''){
  competitionCue='';
  let detail=`Your turn starts after the countdown. ${game.description}`;
  if(game.id==='maze')detail=`${game.maze.name} · Board ${game.maze.index+1} of ${MAZE_BOARDS.length}. You have 45 seconds to reach the flag.`;
  if(game.id==='mole')detail='20 seconds. One mole hit earns one point. Same pattern for both teams. Pass the device now!';

  handoff(team,(previous?previous+' ':'')+detail,()=>({claw:clawMachine,mole:whackAMole,maze:mazeDash}[game.id])());
}
function finishRound(winner,detail){
  if(game.id==='claw'&&!series)return finishClawMatch(winner,detail);
  if(game.id==='mole'&&!series)return finishMoleMatch(winner,detail);

  if(recording&&winner!==null&&!recording.complete)recording.roundWinners.push(winner);
  if(series)return finishSeriesGame(winner,detail);
  const awarded=game.id==='frog'?(()=>{const next=[...wins];if(winner!==null)next[winner]++;return {wins:next,champion:next.findIndex(v=>v>=2)};})():awardRound(wins,winner); wins=awarded.wins; champion=awarded.champion; scoreboard();
  if(champion>=0)saveCompleted();
  screen(`<div class="result"><span class="giant-icon">${winner===null?'🤝':champion>=0?'🏆':'🎉'}</span><p class="eyebrow">${champion>=0?'BRAGGING RIGHTS EARNED':winner===null?'EVEN STEVEN':'ROUND COMPLETE'}</p><h3>${winner===null?'It’s a tie!':`${teamLabel(winner)} ${champion>=0?'win the match!':'win this round!'}`}</h3><p>${escapePlayer(detail)}</p><div class="final-score">${wins[0]} <span>–</span> ${wins[1]}</div><p>${champion>=0?'High fives all around. The best win is playing together.':winner===null?'No round awarded. Let’s replay with a fresh challenge.':'Pass it back. The next round is waiting.'}</p></div>`);
  let moved=false;
  const nextRound=()=>{
    if(moved)return;
    if(document.hidden){later(nextRound,250);return;}
    moved=true;
    if(champion>=0) return openGame(game.id);
    if(winner!==null){round++; attempt=0;}else attempt++;
    starter=1-starter; beginRound();
  };
  if(champion>=0)button('Rematch →',nextRound);
  if(champion<0){
    const note=document.createElement('p');note.className='auto-note';note.textContent='Next round starts automatically in 2 seconds…';stage.appendChild(note);later(nextRound,2200);
  }
  react(winner===null?'turn':'win',winner===null?'Tie — rematch!':`${teamName(winner)} win!`);
  status(champion>=0?`${teamName(winner)} win ${wins[winner]}–${wins[1-winner]}.`:winner===null?'Tie! Replay this round.':`${teamName(winner)} earn one round win.`); focusFirst();
}
function finishTurn(result){
  if((game.id==='claw'||game.id==='mole')&&result.score>0)recordFeatured(game.id,result.score);
  const target={maze:1,spot:3,picture:3,number:5}[game.id];
  if(target&&result.score===target&&Number.isFinite(result.elapsed)&&result.elapsed>=.1&&result.elapsed<=({maze:45,spot:45,picture:30,number:30}[game.id])){
    timeRecorder.capture({id:crypto.randomUUID(),game:game.id,score:result.score,elapsedMs:Math.round(result.elapsed*1000)});
  }
  results[turn]=result;
  if(!results[1-turn]){
    const previous=`${teamName(turn)}: ${result.label}.`;
    teamReady(1-turn,previous);
  }else{
    const lower=['golf'].includes(game.id); const timeBreak=['spot','picture','number','maze'].includes(game.id);
    const winner=roundWinner(results[0],results[1],lower,timeBreak);
    const detail=names.map((n,i)=>`${n}: ${results[i].label}`).join(' · ');
    finishRound(winner,detail);
  }
}

function startClock(seconds,onEnd,onTick){
  const deadline=performance.now()+seconds*1000; timed=true;
  const tick=()=>{const left=Math.max(0,deadline-performance.now()); if(onTick?.(left)===false)return; const el=$('game-clock'); if(el)el.textContent=`${Math.ceil(left/1000)}s`; if(left<=0){onEnd();}else later(tick,100);}; tick(); return deadline;
}
function memoryColumns(size){return size===6?3:window.matchMedia?.('(orientation: landscape) and (max-height:650px)')?.matches?6:4;}
function fitMemoryBoard(){
 const area=$('memory-play-area'),board=$('memory-cards');if(!area?.clientWidth||!area?.clientHeight||!board?.style)return;
 const width=area.clientWidth,height=Math.max(80,area.clientHeight-30),columns=memoryColumns(board.children.length),rows=(board.children.length||24)/columns,gap=Math.max(5,Math.min(12,Math.round(width/90)));
 const cardHeight=Math.max(24,Math.floor((height-gap*(rows-1))/rows)),cardWidth=Math.max(24,Math.floor(Math.min((width-gap*(columns-1))/columns,cardHeight*1.15)));
 window.avkMemoryCast?.resize(columns);
 board.style.width=(cardWidth*columns+gap*(columns-1))+'px';board.style.height=(cardHeight*rows+gap*(rows-1))+'px';
 board.style.gridTemplateColumns=`repeat(${columns},minmax(0,1fr))`;board.style.gridTemplateRows=`repeat(${rows},minmax(0,1fr))`;board.style.gap=gap+'px';
}
function memory(playoff=false){
  const fullSet=memorySymbols;
  const SYMBOLS=shuffle(fullSet).slice(0,playoff?3:12);
  const deck=shuffle([...SYMBOLS,...SYMBOLS]);let revealed=[],matched=new Set(),points=[0,0],locked=true,preview=true,moves=0,best=null,elapsed=0,runningSince=null,clockStopped=false,complete=false;
  const bestKey=`avk:memory:best:24:${arcadeAccountId}`;
  try{const raw=localStorage.getItem(bestKey),value=Number(raw);if(raw!==null&&Number.isInteger(value)&&value>=SYMBOLS.length)best=value;}catch{}
  screen(`<section id="memory-game" class="source-memory-game" aria-label="Memory Match"><div class="memory-heading"><span>ADULTS vs. KIDS™</span><h3>${playoff?'6–6! QUICK PLAYOFF':'MEMORY MATCH'}</h3><p>${playoff?'First to two pairs wins!':'One board. Most pairs wins!'}</p></div><div class="source-memory-hud"><span class="memory-pairs-pill">★ Pairs found <b id="memory-pairs">0/${SYMBOLS.length}</b></span><span>◷ Time <b id="memory-time">0:00</b></span><span>Moves <b id="memory-moves">0</b></span></div><div class="memory-round-score"><div role="status" aria-live="polite" aria-atomic="true"><span id="memory-team-0">${contenderLabel(0)} <strong id="memory-adult-points">0</strong><em id="memory-team-0-turn"></em><small>PAIRS</small></span><span id="memory-team-1">${contenderLabel(1)} <strong id="memory-kid-points">0</strong><em id="memory-team-1-turn"></em><small>PAIRS</small></span></div></div><div class="memory-play-area" id="memory-play-area"><div class="turn-strip memory-turn-strip" id="turn-strip"></div><div id="memory-cards" class="source-memory-board" role="group" aria-label="${deck.length} cards, ${SYMBOLS.length} matching pairs."></div><div id="memory-praise" class="memory-praise" role="status" aria-live="polite"></div></div><div class="memory-footer"><div><p id="memory-rules" class="memory-quick-rules">Match = 1 point + go again. Miss = switch teams. ${playoff?'First to two pairs wins.':'Tie? Play six cards for the win.'}</p><span class="memory-best-label" ${playoff?'hidden':''}>Best: <b id="memory-best">${best===null?'--':best+' moves'}</b></span></div><button type="button" class="source-memory-restart" id="memory-restart">↻ Restart match</button></div><div id="memory-action"></div></section>`);
  function clockText(){
    const seconds=Math.floor((elapsed+(runningSince===null?0:performance.now()-runningSince))/1000);
    return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  }
  function pauseClock(){if(runningSince!==null){elapsed+=performance.now()-runningSince;runningSince=null;}}
  memoryClock={stop(){pauseClock();clockStopped=true;},setPaused(paused){if(paused)pauseClock();else if(!preview&&!complete&&!clockStopped)runningSince=performance.now();}};
  function tickClock(){if(clockStopped||complete)return;const text=clockText();if($('memory-time').textContent!==text)$('memory-time').textContent=text;later(tickClock,250);}
  function draw(){
    $('memory-game').setAttribute('data-preview',String(preview));
    $('turn-strip').textContent=preview?`${teamName(turn)} go first! Look closely — cards hide in ${playoff?'two':'five'} seconds.`:`${teamName(turn)}’ TURN · Highlighted yellow · Match a pair to go again!`;
    $('memory-pairs').textContent=`${matched.size/2}/${SYMBOLS.length}`;
    $('memory-adult-points').textContent=String(points[0]);$('memory-kid-points').textContent=String(points[1]);
    [0,1].forEach(team=>{$('memory-team-'+team).setAttribute('data-current',String(team===turn));$('memory-team-'+team).setAttribute('aria-current',String(team===turn));$('memory-team-'+team+'-turn').textContent=team===turn?'YOUR TURN':'WAITING';});
    window.avkMemoryCast?.update({
      phase:preview?'Study the cards':playoff?'Quick playoff':'Find a pair',
      players:[contender(0),contender(1)], points:[...points], turn,
      columns:memoryColumns(deck.length),
      cards:deck.map((symbol,i)=>({face:preview||matched.has(i)||revealed.includes(i)?symbol:null,matched:matched.has(i)}))
    });
    liveProgress=points.map(score=>({score}));competitionUpdate();
    const holder=$('memory-cards');
    if(!holder.children.length)deck.forEach((symbol,i)=>{
      const card=button('',()=>flip(i),holder,'source-memory-card');card.innerHTML=`<span class="source-memory-inner"><span class="source-memory-front" aria-hidden="true">${memoryFace(symbol)}<span class="memory-label">${symbol}</span></span><span class="source-memory-back" aria-hidden="true"><span>✦</span></span></span>`;
    });
    deck.forEach((symbol,i)=>{
      const visible=preview||revealed.includes(i)||matched.has(i),card=holder.children[i];
      card.className=`source-memory-card${visible?' flipped':''}${matched.has(i)?' matched':''}`;
      card.setAttribute('data-face',symbol);card.setAttribute('aria-pressed',String(visible));
      card.disabled=locked||visible;card.setAttribute('aria-label',visible?`Card ${i+1}: ${symbol}${matched.has(i)?', matched':''}`:`Hidden card ${i+1}`);
    });
  }
  function finishBoard(){
    complete=true;pauseClock();$('memory-time').textContent=clockText();
    if(!playoff){
      recordFeatured('memory',moves);
      if(best===null||moves<best){best=moves;try{localStorage.setItem(bestKey,String(best));}catch{}$('memory-best').textContent=best+' moves';}
      if(points[0]===points[1]){
        status('Tied 6–6! Six-card playoff. First to two pairs wins.');
        later(()=>{turn=1-starter;liveProgress=[null,null];scoreboard();memory(true);},800);
        return;
      }
    }
    const winner=points[0]>points[1]?0:1;
    const detail=playoff?`Tied 6–6. ${contender(winner)} took the playoff ${points[winner]}–${points[1-winner]}!`:`Cleared in ${moves} moves (${clockText()}).`;
    later(()=>{
      const finalBoard=window.avkMemoryCast?.snapshot();
      if(series){finishRound(winner,detail);if(finalBoard)window.avkMemoryCast.update({...finalBoard,phase:contender(winner)+' wins!'});return;}
      champion=winner;wins[winner]=1;recording.roundWinners.push(winner);saveCompleted();scoreboard();
      screen(`<div class="result"><p>${escapePlayer(detail)}</p><h3>Play a rematch?</h3></div>`);
      if(finalBoard)window.avkMemoryCast.update({...finalBoard,phase:contender(winner)+' wins!'});
      button('Play a rematch',()=>openGame('memory'));
      button('Back to Arcade Rolodex',()=>$('arcade-return').click(),stage,'text-button');
      react('win','✦ MEMORY MATCH CHAMPION ✦');status(`${contender(winner)} wins Memory Match!`);focusFirst();
    },800);
  }
  function flip(i){
    if(locked||document.hidden||complete||revealed.includes(i)||matched.has(i))return;
    revealed.push(i);chime('tap');
    if(revealed.length<2){draw();return;}
    locked=true;moves++;$('memory-moves').textContent=String(moves);draw();
    // Preserve the supplied game's 650ms reveal and extra 450ms miss delay.
    later(function resolvePair(){
      if(document.hidden){later(resolvePair,250);return;}
      const match=deck[revealed[0]]===deck[revealed[1]];
      if(match){revealed.forEach(id=>matched.add(id));points[turn]++;competitionUpdate({score:points[turn]});$('memory-praise').innerHTML=`<span class="memory-match-burst">✦ PAIR FOUND! ✦<small>${contenderLabel(turn)} +1 · Go again!</small></span>`;const found=matched.size;later(()=>{if(matched.size===found)$('memory-praise').replaceChildren();},900);}
      draw();if(matched.size===deck.length||(playoff&&points[turn]===2)){finishBoard();return;}
      status(match?`${teamName(turn)} earn 1 point and go again!`:'No match. Remember those cards — next team coming up…');
      react(match?'match':'turn',match?`${teamName(turn)} +1 POINT!`:'Next team…');
      const next=()=>{if(document.hidden){later(next,250);return;}revealed=[];if(!match)turn=1-turn;locked=false;scoreboard();draw();status(`${teamName(turn)}: find a pair.`);};
      if(match)next();else later(next,450);
    },650);
  }
  $('memory-restart').addEventListener('click',beginRound);
  draw();if(typeof ResizeObserver!=='undefined'){memoryLayoutObserver=new ResizeObserver(fitMemoryBoard);memoryLayoutObserver.observe($('memory-play-area'));}scheduleGameFit();status(playoff?'6–6! Study these six cards. First to two pairs wins.':'Five-second preview — both teams can look! Match = 1 point + go again. Miss = switch teams.');
  readArcade(playoff?'Quick playoff! Six cards. First to two pairs wins.':'Match a pair: one point, go again. Miss: switch teams. Yellow team plays.',1);
  function hidePreview(){if(!preview)return;if(document.hidden){later(hidePreview,250);return;}preview=false;locked=false;runningSince=performance.now();draw();$('memory-action').replaceChildren();status(`${teamName(turn)}: find a pair.`);tickClock();}
  later(hidePreview,playoff?2000:5000);
}

function mazeDash(){
  const board=game.maze, {size,cells}=board, finishCell=cells.length-1;
  const clockSeconds=45;
  let position=0, steps=0, facing=0, settled=false, urgent=false;
  const visited=new Set([0]);
  const rival=results[1-turn];
  const objective=rival?.score?`Beat ${rival.elapsed.toFixed(1)}s`:'Reach the checkered flag';
  const walls=mazeWalls(board);
  screen(`<section id="maze-dash" aria-label="Maze Dash" style="--maze-edge:${board.edge};--maze-wall:${board.wall};--maze-floor:${board.floor};--maze-tile:${board.tile};--maze-size:${size}">
    <div class="maze-hud"><div><span class="maze-board-number">BOARD ${board.index+1} / ${MAZE_BOARDS.length}</span><h3>${board.name}</h3></div><strong id="game-clock" role="timer" aria-label="Time left">45s</strong></div>
    <div id="maze-board" tabindex="0" role="img" aria-label="Maze" aria-describedby="maze-help">
      <div class="maze-tiles" aria-hidden="true">${cells.map((_,i)=>`<span id="maze-tile-${i}" data-maze-cell="${i}" data-shade="${(i%size+Math.floor(i/size))%2}"></span>`).join('')}</div>
      <span class="maze-start-pad" aria-hidden="true"></span><span class="maze-finish-flag" aria-hidden="true"></span>
      <svg class="maze-walls" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false">
        <defs><filter id="maze-wall-texture" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence baseFrequency="2.3 5.7" numOctaves="2" seed="5" result="grain"></feTurbulence>
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .13 0 0 0 0" result="flecks"></feColorMatrix>
          <feComposite in="flecks" in2="SourceAlpha" operator="in" result="surface"></feComposite>
          <feMerge><feMergeNode in="SourceGraphic"></feMergeNode><feMergeNode in="surface"></feMergeNode></feMerge>
        </filter></defs>
        <path class="maze-wall-shadow" d="${walls}"></path><path class="maze-wall-face" d="${walls}"></path><path class="maze-wall-top" d="${walls}"></path><path class="maze-wall-edge" d="${walls}"></path>
      </svg>
      <span id="maze-runner" aria-hidden="true"></span><span id="maze-outcome" role="status" hidden></span>
    </div>
    <div id="maze-console" class="maze-console">
      <div class="maze-run-info"><span>${objective}</span><strong id="maze-progress"></strong></div>
      <div id="maze-controls" role="group" aria-label="Movement controls"></div>
      <p id="maze-help">Tap an open tile or use the arrows.</p>
    </div>
  </section>`);
  const dash=$('maze-dash'), playfield=$('maze-board'), runner=$('maze-runner');
  const tiles=cells.map((_,i)=>$('maze-tile-'+i));
  const clock=$('game-clock'), outcome=$('maze-outcome');
  const controls=MAZE_DIRECTIONS.map(([arrow,label],d)=>{
    const control=button(label,()=>move(d),$('maze-controls'),'answer');
    control.innerHTML=`<span class="maze-direction-arrow" aria-hidden="true">${arrow}</span> <span class="maze-direction-label">${label}</span>`;
    control.setAttribute('aria-label',label);
    return control;
  });
  function draw(){
    runner.setAttribute('style',`--maze-x:${position%size};--maze-y:${Math.floor(position/size)};--maze-facing:${facing}deg`);
    $('maze-progress').textContent=`${steps} ${steps===1?'move':'moves'}`;
    const neighbors=cells[position].map((wall,d)=>wall?-1:position+offset(d));
    const open=[];
    controls.forEach((control,d)=>{
      control.disabled=settled||neighbors[d]===-1;
      if(!control.disabled)open.push(MAZE_DIRECTIONS[d][1]);
    });
    tiles.forEach((tile,i)=>{
      tile.setAttribute('data-open',String(!settled&&neighbors.includes(i)));
      tile.setAttribute('data-visited',String(visited.has(i)));
    });
    playfield.setAttribute('aria-label',`Row ${Math.floor(position/size)+1}, column ${position%size+1}. Goal row ${size}, column ${size}. ${open.length?'Open directions: '+open.join(', ')+'.':''}`);
  }
  function offset(d){
    const [,,x,y]=MAZE_DIRECTIONS[d];
    return x+y*size;
  }
  function finish(escaped){
    settled=true;timed=false;stopMazeMusic();
    const elapsed=escaped?(performance.now()-started)/1000:clockSeconds;
    const label=escaped?`Escaped in ${elapsed.toFixed(1)}s · ${steps} moves`:'No escape in 45 seconds';
    const announcement=escaped?`WAY TO GO, ${teamName(turn).toUpperCase()}!`:'TIME’S UP!';
    outcome.hidden=false;
    outcome.textContent=announcement;
    dash.setAttribute('data-result',escaped?'escaped':'timeout');
    draw();
    react(escaped?'win':'buzzer',escaped?'MAZE COMPLETE!':'TIME’S UP!');
    status(`${announcement} ${label}`);
    later(()=>finishTurn({score:escaped?1:0,elapsed,label}),escaped?2000:0);
  }
  function move(d){
    if(settled||cells[position][d])return;
    if(performance.now()-started>=clockSeconds*1000){finish(false);return;}
    chime('tap');
    position+=offset(d);facing=(d-1)*90;steps++;visited.add(position);
    if(position===finishCell){finish(true);return;}
    const hadButtonFocus=document.activeElement===controls[d];
    draw();
    if(hadButtonFocus&&controls[d].disabled)playfield.focus({preventScroll:true});
  }
  playfield.addEventListener('click',event=>{
    const tile=event.target.closest?.('[data-maze-cell]');
    if(!tile||tile.getAttribute('data-open')!=='true')return;
    const next=Number(tile.getAttribute('data-maze-cell'));
    const direction=MAZE_DIRECTIONS.findIndex((_,d)=>position+offset(d)===next&&!cells[position][d]);
    if(direction>=0)move(direction);
  });
  dash.addEventListener('keydown',event=>{
    const direction=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(event.key);
    if(direction<0||event.altKey||event.ctrlKey||event.metaKey||event.target?.tagName==='INPUT')return;
    event.preventDefault();
    move(direction);
  });
  mazeSoundbar($('maze-console'));
  draw();
  const started=performance.now();
  startClock(clockSeconds,()=>{if(!settled)finish(false);},ms=>{
    if(settled)return false;
    if(urgent||ms>10000||ms<=0)return;
    urgent=true;
    clock.setAttribute('data-urgent','true');
    chime('tap');
    status('Ten seconds left!');
  });
  status(`${teamName(turn)}, go! Reach the flag before time runs out.`);
}

const recentKey=`avk-arcade-recent:${arcadeAccountId}`;
const caseReader=createCaseReader({onPlay:openGame,players:()=>[contender(0),contender(1)],getAudioContext:()=>{unlockAudio();return audioContext;},soundEnabled:()=>soundOn});
function gameTile(g,parent){
 const slot=document.createElement('div');slot.className='shelf-slot';parent.appendChild(slot);
 const tile=button('',()=>{const selected=GAMES.find(entry=>entry.id===tile.getAttribute('data-game'));if(selected)caseReader.open(selected);},slot,'game-tile cover-tile'+(g.id==='lava'?' cover-lava':''));
 tile.setAttribute('data-game',g.id);tile.disabled=!!g.comingSoon;tile.setAttribute('data-coming-soon',String(!!g.comingSoon));tile.setAttribute('aria-label',g.comingSoon?`${g.name} — Coming Soon`:`Play ${g.name}`);tile.innerHTML=coverMarkup(g);if(g.id==='neighborhood')tile.setAttribute('aria-label',`${g.name} — Under Construction`);return tile;
}
function rememberGame(id){
 try{const ids=recentGames(localStorage,recentKey,GAMES);localStorage.setItem(recentKey,JSON.stringify([id,...ids.filter(x=>x!==id)].slice(0,8)));}catch{}

}
import('./arcade-rolodex.js?v=13').then(({mountRolodex}) => {
  mountRolodex({lobby, games:GAMES, coverMarkup, openMatchup:entry => caseReader.open(entry)});
}).catch(error => {
  console.error('Unable to open the Arcade Rolodex', error);
  $('avk-rolodex')?.remove();
  mountFeaturedGames({games:GAMES,gameTile});
});
$('arcade-random').addEventListener('click',startSeries);
$('arcade-return').addEventListener('click',()=>{clearTimers();series=null;arena.hidden=true;lobby.hidden=false;game=null;(lobby.querySelector('.rd-front') || $('arcade-favorites').querySelector('button'))?.focus();});
$('arcade-reset').addEventListener('click',()=>{
  if(!game)return;const saved=game.id;const wasSeries=!!series;screen('<div class="result"><h3>Start over?</h3><p>The current game and all points in this match or series will reset.</p></div>');
  button(wasSeries?'Restart series':'Restart match',()=>wasSeries?startSeries():openGame(saved));button('Return to Arcade Rolodex',()=>{$('arcade-return').click();},stage,'text-button');status('Match paused. Choose restart or return to the Arcade Rolodex.');
});
document.addEventListener('visibilitychange',()=>{
  memoryClock?.setPaused(document.hidden);
  if(document.hidden){stopTriviaVoice();moleAudio?.stop();}
  if(document.hidden&&timed&&game){clearTimers();screen('<div class="result"><h3>Let’s give both teams a fair turn.</h3><p>The timed game was interrupted. Replay this round with no round win awarded.</p></div>');button('Replay this round →',()=>beginRound(game.id==='maze'));status('Round interrupted. Match score is unchanged.');}
});

function whackAMole(){
 screen('<section class="source-mole-game" aria-label="Whack-a-Mole"><h3>Whack-a-Mole</h3><div class="source-mole-hud"><span>Score: <b id="mole-score">0</b></span><span>Time: <b id="mole-time">20</b></span><span>Best: <b id="mole-best">0</b></span></div><div class="source-mole-grid" id="mole-board" role="group" aria-label="Nine mole holes. Tap a mole or use keys 1 through 9."></div><p class="source-mole-hint">Whack the moles before they hide. 20 seconds!<br>One hit = one point · Keyboard: 1–9</p></section>');
 timed=true;status(`${teamName(turn)}: 20 seconds. GO! One hit = one point.`);
 moleAudio=createMoleAudio({enabled:()=>soundOn,getContext:()=>{unlockAudio();return audioContext;},volume:()=>moleVolume,speak:(line,volume)=>readArcade(line,volume,{host:true,rate:1.09,pitch:1.06}),later});moleAudio.music();moleAudio.announce('Let’s whack those moles!',true);
 stopMole=mountMole({root:$('mole-board'),accountId:arcadeAccountId,team:teamName(turn),plan:game.molePlan,later,sound:kind=>moleAudio?.cue(kind),onCue:line=>moleAudio?.announce(line),onStatus:status,
  onScore:points=>{game.molePoints[turn]=points;scoreboard();competitionUpdate({score:points});},
  onEnd:result=>{timed=false;chime('buzzer');finishTurn(result);}});
}
function finishMoleMatch(winner,detail){
 if(winner!==null)defendingCrowns.set('mole',winner);
 if(winner!==null){wins[winner]=1;champion=winner;if(recording)recording.roundWinners.push(winner);}saveCompleted();
 scoreboard();
 screen(`<div class="result mole-victory"><span class="mole-fireworks" aria-hidden="true"></span><div class="mole-confetti" aria-hidden="true">✦ · ★ · ✧ · ★ · ✦</div><span class="giant-icon mole-trophy">${winner===null?'🤝':'🏆'}</span><p class="eyebrow">WHACK-A-MOLE · SHOWDOWN COMPLETE</p><h3>${winner===null?'It’s a tie!':`${teamLabel(winner)} win!`}</h3><p>${winner===null?'HIGH FIVES ALL ROUND':`${contenderLabel(winner)} HAS THE CROWN!`}</p><p>${escapePlayer(detail)}</p><div class="final-score">${results[0].score} <span>–</span> ${results[1].score}</div><p>One hit = one point · 20 seconds each.</p><p>${winner===null?'Two teams. Two legends. The mole kingdom belongs to everyone!':kidsOnly?`${contenderLabel(winner)} rules the mole kingdom! ${contenderLabel(1-winner)}, your comeback awaits!`:winner===1?'BREAKING NEWS! The Kids have taken over the mole kingdom! Adults, your comeback awaits!':'UNBELIEVABLE! Adults rule the mole kingdom! Kids, demand a rematch!'}</p><span class="mole-dancer" aria-hidden="true">${winner===null?'🐹 🐹':'🐹'}</span></div>`);
 button('REMATCH!',()=>openGame('mole'));if(winner===null)button('Optional tiebreaker · 20 seconds each',()=>openGame('mole'),stage,'text-button');button('Return to Arcade Rolodex',()=>$('arcade-return').click(),stage,'text-button');
 react(winner===null?'turn':'win',winner===null?'Even score!':`${teamName(winner)} win!`);
 moleAudio=createMoleAudio({enabled:()=>soundOn,getContext:()=>{unlockAudio();return audioContext;},volume:()=>moleVolume,speak:(line,volume)=>readArcade(line,volume,{host:true,rate:1.09,pitch:1.06}),later});moleAudio.cue('buzzer');later(()=>moleAudio?.cue('victory'),380);moleAudio.announce(winner===null?'Two teams! Two champions!':`${contender(winner)}! The new Whack-a-Mole champions! Ready for a rematch?`,true);
 status(winner===null?'Tie game! Share a high five.':`${teamName(winner)} win Whack-a-Mole!`);focusFirst();
}

function clawMachine(){
 screen('<div class="claw-cabinet"><div class="claw-window"><canvas id="claw-board" tabindex="0" role="application" aria-label="THE CLAW. Drag to aim, or use left and right arrows. Press Grab or Space. 30 seconds per player. Each toy delivered earns one point."></canvas><div class="claw-hud"><span id="claw-count">0 TOYS</span><strong id="claw-timer" class="claw-time">30s</strong></div><span id="claw-phase" class="claw-phase">AIM • GRAB • COLLECT</span></div><div class="claw-controls"><button id="claw-left" type="button" aria-label="Move claw left">◀</button><button id="claw-grab" type="button">GRAB</button><button id="claw-right" type="button" aria-label="Move claw right">▶</button></div><p class="mole-help">Drag or use arrows to aim · GRAB when the gold ring appears</p></div>');
 timed=true;
 stopClaw=mountClaw({canvas:$('claw-board'),timer:$('claw-timer'),counter:$('claw-count'),phaseLabel:$('claw-phase'),left:$('claw-left'),right:$('claw-right'),grab:$('claw-grab'),team:teamName(turn),prizes:game.clawLayout,later,sound:chime,onStatus:status,effects:effectsOn,
  onScore:points=>{game.clawPoints[turn]=points;scoreboard();competitionUpdate({score:points});},onEnd:result=>{timed=false;chime('buzzer');finishTurn(result);}});
}
function finishClawMatch(winner,detail){
 if(winner!==null){wins[winner]=1;champion=winner;if(recording)recording.roundWinners.push(winner);}saveCompleted();
 scoreboard();
 screen(`<div class="result claw-result"><canvas id="claw-fireworks" aria-hidden="true"></canvas><span class="giant-icon">${winner===null?'🤝':'🏆'}</span><p class="eyebrow">CLAW MACHINE · SHOWDOWN COMPLETE</p><h3>${winner===null?'A tie! Congratulations to both players!':`Congratulations, ${teamLabel(winner)}!`}</h3><p>${winner===null?'Matching prize hauls!':'You win the Showdown!'}</p><p>${escapePlayer(detail)}</p><div class="final-score">${results[0].score} <span>–</span> ${results[1].score}</div><p>30 seconds each. Every toy retrieved earns 1 point.</p></div>`);
 clawFireworks($('claw-fireworks'),later,effectsOn);
 button('Rematch →',()=>openGame('claw'));button('Return to Arcade Rolodex',()=>$('arcade-return').click(),stage,'text-button');
 react(winner===null?'turn':'win',winner===null?'Congratulations to both players!':`Congratulations, ${teamName(winner)}!`);
 status(winner===null?'Tie game! Congratulations to both players!':`Congratulations, ${teamName(winner)}! You win THE CLAW!`);focusFirst();
}

const requestedGame=new URLSearchParams(location.search).get('game');
if(GAMES.some(g=>g.id===requestedGame&&!g.comingSoon))openGame(requestedGame);

$('mole-volume')?.addEventListener('input',()=>{moleVolume=Number($('mole-volume').value)/100;moleAudio?.silence();if(moleVolume===0){stopTriviaVoice();moleIntroDone?.();}else if(!moleIntroDone)stopTriviaVoice();});
window.addEventListener('pagehide',()=>{if(game?.id==='mole')clearTimers();});

// Public game links enter the selected catalog game after account verification.

// Upright display shows every game at once; no rotating cover hides a game.

function dispatchArcadeAnalytics(event){if(piPlay)return;if(!window.avkAnalyticsListening)(window.avkPendingGameEvents||=[]).push(event);window.dispatchEvent(event);}
