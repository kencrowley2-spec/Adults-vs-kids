(()=>{
const $=id=>document.getElementById(id),drum=$('drum'),reel=$('reel'),dialog=$('picked'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const tasks=[
['🏀','Paper Hoops',60,'Put a basket three big steps away. Each player gets one minute to sink as many crumpled paper shots as possible. Switch shooters and reset the timer. Most baskets wins!'],
['💃','Dance Battle',30,'One player starts with a dance move. Copy it and add one of your own. Keep swapping. The first player to forget a move loses. Finish the clock together for a team win!'],
['🧦','Sock Toss',45,'Set out two bowls, one near and one far. Toss rolled socks. The near bowl is worth one point and the far bowl is worth three. Each player gets a timed turn. Highest score wins.'],
['😂','Don’t Laugh',30,'Face off. One player makes silly faces and sounds while the other tries to stay serious. No touching! Pause the clock at the first laugh. Reset and swap roles. Whoever holds out longer wins.'],
['🥤','Cup Tower',45,'Give each team six plastic cups. Stack a 3–2–1 pyramid, then nest them again. Count each full build and collapse. Most cycles wins.'],
['🧊','Freeze Frame',30,'One player calls out scenes like “surfing penguin” or “alien at the dentist.” Everyone freezes in character. Change scenes every five seconds. Move between calls and you’re out. Last statue standing wins.'],
['🤖','Robot Replay',45,'One player makes a robot sound and a movement. The next repeats both and adds a new pair. Keep building the sequence. Can you get to six before time runs out?'],
['✈️','Air Show',60,'Each person folds a paper airplane before time runs out. Then launch from the same line into an empty space. Farthest flight wins.'],
['🎨','Blind Sketch',30,'Draw a cat wearing a crown with your eyes closed. Open up at the buzzer. Score one point each for two ears, whiskers, a tail and a crown touching the head. Highest score wins!'],
['🐒','Silent Zoo',45,'Take turns acting out animals without making a sound. Each correct guess earns the family a point. Can you get five?'],
['🎯','Bullseye',30,'Lay a towel on the floor and put a paper plate in the middle. Toss rolled socks from three steps away. Score three on the plate and one on the towel. Reset for each player. Highest score wins!'],
['🍕','Pizza Panic',30,'Take turns naming a new pizza topping, real or ridiculous. No repeats! If everyone keeps going to the buzzer, build your wildest pretend pizza together.'],
['🦁','Roar Off',30,'Take turns roaring like a sleepy lion, a tiny lion and a lion who just stepped in pudding. Anyone who laughs gives the other team a point. High score wins.'],
['👑','Crown Walk',45,'Balance a folded washcloth on your head. Walk between two marks three steps apart. Count one point per trip without a drop. Reset for each player. Most points wins!'],
['💨','Puff Race',30,'Give each player a paper ball and a lane on a table. Hands behind backs! Blow your ball across the finish line. First across or closest at the buzzer wins.'],
['🎳','Sock Bowling',60,'Stand six empty plastic bottles in a triangle. Roll a sock ball to knock them down. Reset after each roll. Count fallen pins during each player’s minute. Most pins wins.']
];
const faces=tasks.map(([icon,name],i)=>{
 const p=document.createElement('div');p.className='panel';p.innerHTML='<i style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%"></i>'+name;
 p.style.transform='rotateX('+i*22.5+'deg) translateZ(51.51cqw)';reel.append(p);return p
});
let pos=0,drag=null,busy=false,previous=-1,context,sound=true,last=0;
function unlock(){if(sound&&window.AudioContext){context??=new AudioContext();context.resume()}}
function tick(hz=550,d=.04){if(!sound||!context)return;const o=context.createOscillator(),v=context.createGain(),t=context.currentTime;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.55,t+d);v.gain.setValueAtTime(.11,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(context.destination);o.start();o.stop(t+d)}
$('audioWheel').onclick=e=>{sound=!sound;if(!sound){silenceRound();stopIntro();setMic(false)}else setMic(true);unlock();tick();e.currentTarget.setAttribute('aria-pressed',sound);e.currentTarget.ariaLabel=sound?'Mute wheel and Charlie':'Enable wheel and Charlie';$('wave').setAttribute('d',sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')};
function render(n){
 pos=n;reel.style.transform='translateZ(-51.51cqw) rotateX('+(-n*22.5)+'deg)';
 if(Math.round(n)!==last){last=Math.round(n);tick()}
 faces.forEach((face,i)=>{const dist=Math.abs((i-n%16+24)%16-8);face.style.filter='brightness('+Math.max(.16,1.04-dist*dist*.077)+')'})
}
render(0);
const measure=name=>window.dispatchEvent(new CustomEvent('avk:wheel',{detail:name}));
function openRound(target){
 busy=false;host.disabled=false;$('spin').disabled=false;$('pickTitle').textContent=tasks[target][1];$('rulesText').textContent=tasks[target][3];hasHeard=false;prepareRound();reset();dialog.showModal();dialog.scrollTop=0;callControls();if(mic&&sound)explain()
}
document.querySelectorAll('#wheel-guide button[data-challenge]').forEach(button=>{
 const i=Number(button.dataset.challenge);
 if(!tasks[i]||button.textContent!=='Play '+tasks[i][1])return;
 button.hidden=false;
 button.onclick=()=>{
  if(busy||drag||dialog.open)return;
  stopIntro();unlock();previous=i;
  if(mic&&sound){prepareCall(i);warmUp()}
  openRound(i);measure('wheel_choice');
 };
});
function spin(speed=0){
 if(busy||drag)return;stopIntro();host.disabled=true;unlock();busy=true;greet(true);$('spin').disabled=true;
 let target;do{target=Math.floor(Math.random()*16)}while(target===previous);previous=target;if(mic&&sound){prepareCall(target);warmUp()}
 const from=pos,to=Math.ceil((from-target)/16)*16+target+16*(speed>1?3:2),start=performance.now(),ms=reduce.matches?0:3150+Math.min(speed,2)*330;
 function frame(now){
 const f=ms?Math.max(0,Math.min(1,(now-start)/ms)):1;
 render(from+(to-from)*(1-(1-f)**3));if(f<1)return requestAnimationFrame(frame);
 render(target);tick(1150,.32);
 setTimeout(()=>{openRound(target);measure('wheel_spin')},reduce.matches?0:550)
 }
 requestAnimationFrame(frame)
}
$('spin').onclick=()=>spin();
drum.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();spin()}};
drum.onpointerdown=e=>{if(busy||drag||e.button!==0)return;stopIntro();unlock();drum.setPointerCapture(e.pointerId);drag={id:e.pointerId,y:e.clientY,p:pos,t:performance.now(),step:drum.clientHeight/5}};
drum.onpointermove=e=>{if(drag?.id===e.pointerId)render(drag.p+(e.clientY-drag.y)/drag.step)};
drum.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const d=drag;drag=null;spin(Math.abs(e.clientY-d.y)/Math.max(1,performance.now()-d.t))};
drum.onlostpointercapture=drum.onpointercancel=e=>{if(drag?.id===e.pointerId){render(drag.p);drag=null}};
// One match per tab. Only recorded results count toward the third-game invitation.
const matchKey='avk-wheel-match-v1';
let record=[];
try{
 const saved=JSON.parse(sessionStorage.getItem(matchKey)||'[]');
 if(Array.isArray(saved)&&saved.every(r=>['a','k','t','b'].includes(r)))record=saved
}catch{}
const stageVoice={five:[.03,.7],four:[1.52,2.17],three:[2.97,3.59],two:[4.45,5.06],one:[5.94,6.53],go:[7.38,8.29],finish:[9.4,12.98],a:[13.98,16.35],k:[17.46,19.9],t:[20.92,23.1],guest:[23.94,33.7],member:[34.98,41.84],b:[42.93,45.62]};
const words=['','one','two','three','four','five'];
let track=null,pendingTrack=null,cueNode=null,cueFrame=0;
function warmUp(){
 if(!mic||!sound||!context||track)return Promise.resolve(track);
 if(!pendingTrack)pendingTrack=fetch('/show/score.mp3').then(r=>{
  if(!r.ok)throw Error('Audio unavailable');
  return r.arrayBuffer()
 }).then(bytes=>context.decodeAudioData(bytes)).then(buffer=>track=buffer).catch(()=>null).finally(()=>pendingTrack=null);
 return pendingTrack
}
function hush(){
 cancelAnimationFrame(cueFrame);
 if(cueNode){cueNode.onended=null;cueNode.stop();cueNode.disconnect();cueNode=null}
 if(!reading){speaker.style.backgroundPosition='66.667% 0';dialog.classList.remove('narrating')}
}
function say(key,after){
 hush();
 if(!mic||!sound||!track||!dialog.open||document.hidden||context.state!=='running')return;
 const [from,to]=stageVoice[key],node=context.createBufferSource(),startTime=context.currentTime;
 cueNode=node;node.buffer=track;node.connect(context.destination);
 dialog.classList.add('narrating');
 const samples=track.getChannelData(0);
 function lip(){
  if(node!==cueNode)return;
  const at=Math.floor((context.currentTime-startTime+from)*track.sampleRate);
  let power=0;
  for(let i=at;i<Math.min(samples.length,at+1100);i++)power+=samples[i]*samples[i];
  speaker.style.backgroundPosition=(power<.3?0:power>18?66.667:33.333)+'% 0';
  cueFrame=requestAnimationFrame(lip)
 }
 node.onended=()=>{if(cueNode!==node)return;hush();if(after)say(after)};
 node.start(0,from,to-from);if(!reduce.matches)lip()
}
let roundBuffer,loadingRound,bed,level,finishVoice;
const horns=new Set();
function prepareRound(){
 if(!sound||!context||roundBuffer||loadingRound)return;
 loadingRound=fetch('/show/round-v1.mp3').then(r=>{
  if(!r.ok)throw Error('Round music unavailable');
  return r.arrayBuffer()
 }).then(data=>context.decodeAudioData(data)).then(buffer=>{
  roundBuffer=buffer;playRound()
 }).catch(()=>{}).finally(()=>loadingRound=null)
}
function playRound(){
 if(!sound||!roundBuffer||bed||phase!=='running'||!end||document.hidden||!dialog.open)return;
 const left=(end-performance.now())/1000;
 if(left<=0)return;
 const elapsed=Math.max(0,tasks[previous][2]-left);
 bed=context.createBufferSource();level=context.createGain();
 bed.buffer=roundBuffer;bed.loop=true;
 bed.connect(level).connect(context.destination);
 level.gain.value=0;
 level.gain.setTargetAtTime(left<=5 ? .14:.31,context.currentTime,.08);
 bed.start(0,elapsed%roundBuffer.duration)
}
function silenceRound(){
 clearTimeout(finishVoice);
 if(bed){bed.stop();bed.disconnect();bed=null}
 for(const horn of horns){horn.stop();horn.disconnect()}
 horns.clear()
}
function buzzer(){
 if(!sound||!context||document.hidden)return;
 const t=context.currentTime;
 for(const hz of [158,207]){
  const horn=context.createOscillator(),gain=context.createGain();
  horn.type='sawtooth';horn.frequency.value=hz;
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.095,t+.012);
  gain.gain.setValueAtTime(.095,t+.5);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.64);
  horn.connect(gain).connect(context.destination);
  horns.add(horn);horn.onended=()=>horns.delete(horn);
  horn.start(t);horn.stop(t+.65)
 }
}
let remaining=0,end=0,interval,phase='ready',stamp=0,lastSecond=0;
const begin=$('begin'),watch=$('watch'),resetButton=$('resetRound');
function paintBoard(){
 $('adultPoints').textContent=record.filter(r=>r==='a'||r==='b').length;
 $('kidPoints').textContent=record.filter(r=>r==='k'||r==='b').length;
 $('gameNumber').textContent='GAME '+(record.length+(phase==='scored'?0:1));
 $('newMatch').hidden=!record.length||['running','lead','arming','finished'].includes(phase);
 $('newMatch').textContent='Clear scores';
 try{sessionStorage.setItem(matchKey,JSON.stringify(record))}catch{}
}
function display(){
 const s=Math.ceil(remaining/1000);
 watch.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
function stop(){
 silenceRound();stamp++;clearInterval(interval);end=0;hush()
}
function screen(next){
 phase=next;
 const result=phase==='finished'||phase==='scored',counting=['arming','lead','running'].includes(phase);
 dialog.dataset.phase=phase;
 $('rulesText').hidden=result||counting;
 $('clockArea').hidden=result;
 $('results').hidden=!result;
 $('winners').hidden=phase!=='finished';
 $('undoResult').hidden=phase!=='scored';
 $('recommend').hidden=true;
 rulesVoice.hidden=counting||result;
 resetButton.textContent=result?'Another turn':phase==='lead'||phase==='arming'?'Cancel':'Reset';
 begin.disabled=phase==='arming'||phase==='lead';
 begin.textContent=phase==='ready'?'START TIMER':phase==='paused'?'RESUME':phase==='running'?'PAUSE':'GET READY';
 callControls();paintBoard()
}
function reset(){
 stop();stopCall();remaining=tasks[previous][2]*1000;lastSecond=0;
 screen('ready');display()
}
function finish(expired=false){
 stop();screen('finished');$('verdict').textContent='Who won? Adults or Kids?';
 if(expired)buzzer();
 finishVoice=setTimeout(()=>{if(phase==='finished')say('finish')},expired?680:0);
 dialog.scrollTop=0
}
function update(){
 const now=performance.now();
 if(phase==='lead'){
  const n=Math.ceil((end-now)/1000);
  if(n>0){
   if(n!==lastSecond){lastSecond=n;watch.textContent=n;say(words[n]);if(!mic||!track)tick(540,.12)}
   return
  }
  end=now+remaining;screen('running');playRound();lastSecond=0;
  watch.textContent='GO!';say('go');if(!mic||!track)tick(1050,.36)
 }
 if(phase!=='running')return;
 remaining=Math.max(0,end-now);
 if(!remaining)return finish(true);
 const s=Math.ceil(remaining/1000);
 if(s!==lastSecond){
  lastSecond=s;
  if(s<=5){
   if(bed)level.gain.setTargetAtTime(.14,context.currentTime,.035);
   say(words[s])
  }
  tick(s<=5?1550:1060,s<=5 ? .115:.067)
 }
 if(watch.textContent!=='GO!'||remaining<=tasks[previous][2]*1000-780)display()
}
function pause(){
 update();if(phase!=='running')return;
 stop();screen('paused');display()
}
begin.onclick=async()=>{
 unlock();prepareRound();stopCall();
 if(phase==='running')return pause();
 if(phase!=='paused'&&phase!=='ready')return;
 const resume=phase==='paused',id=++stamp;
 screen('arming');watch.textContent='Ready?';
 await Promise.race([warmUp(),new Promise(resolve=>setTimeout(resolve,2500))]);
 if(stamp!==id||!dialog.open||document.hidden)return;
 lastSecond=resume?Math.ceil(remaining/1000):0;
 end=performance.now()+(resume?remaining:3000);
 if(!resume)measure('wheel_timer_start');screen(resume?'running':'lead');dialog.scrollTop=0;
 if(resume)playRound();
 interval=setInterval(update,32);update()
};
const results={a:'Adults win! +1',k:'Kids win! +1',t:'A tie! No points this round.',b:'Team win! +1 each'};
function isMember(){return document.querySelector('[data-family-dashboard]')?.getAttribute('href')==='/family'||!!document.querySelector('header .login[href="/family"]')}
$('winners').onclick=event=>{
 const winner=event.target.closest('[data-result]')?.dataset.result;
 if(phase!=='finished'||!Object.hasOwn(results,winner))return;
 unlock();record.push(winner);measure('wheel_score');screen('scored');
 $('verdict').textContent=results[winner];
 const third=record.length===3,member=isMember();
 $('guestActions').hidden=$('guestMessage').hidden=member;
 $('recommend').hidden=!third;
 say(winner,third?(member?'member':'guest'):null);
 dialog.scrollTop=0
};
$('undoResult').onclick=()=>{
 if(phase!=='scored')return;
 record.pop();finish()
};
$('newMatch').onclick=()=>{
 if($('newMatch').textContent!=='Confirm clear'){
  $('newMatch').textContent='Confirm clear';return
 }
 record=[];reset()
};
resetButton.onclick=reset;
$('exitPick').onclick=()=>dialog.close();
dialog.onclose=()=>{stopCall();stop()};
$('again').onclick=()=>{stopCall();stop();dialog.close();spin()};
function suspend(){
 silenceRound();
 if(!dialog.open)return;
 if(phase==='running')pause();
 else if(['lead','arming'].includes(phase))reset();
 hush()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
window.addEventListener('pagehide',suspend);

const games=[['ghostline','Ghostline GT'],['claw','The Claw'],['lava','Floor Is Lava'],['faces','Mystery Face Showdown'],['mole','Whack-a-Mole 2.0'],['memory','Memory Match'],['draw','Draw It!'],['maze','Maze Dash'],['flex','Flex Off!']];
let index=0,x,swipe=false;
const cards=games.map(([key,name],i)=>{const a=document.createElement('a');a.href='/family/arcade?game='+key;const img=new Image();img.alt=name;img.loading='lazy';img.draggable=false;img.src='/assets/'+(['ghostline','flex'].includes(key)?'display/'+key+'-cover':'featured/'+key)+'.webp';a.append(img);$('deck').append(a);a.onclick=e=>{if(swipe||index!==i){e.preventDefault();if(!swipe)select(i)}};return a});
function select(n){index=(n+9)%9;cards.forEach((a,i)=>{const d=(i-index+13)%9-4,s=Math.abs(d);a.style.transform='translateX(-50%) translateX('+d*67+'%) translateZ('+(-s*135)+'px) rotateY('+(-d*22)+'deg)';a.style.zIndex=5-s;a.style.opacity=s>2?0:1-s*.19;a.style.pointerEvents=s>2?'none':'auto';a.tabIndex=d?-1:0;a.setAttribute('aria-hidden',String(s>2));if(s)a.removeAttribute('aria-current');else a.setAttribute('aria-current','true')});$('play').href=cards[index].href;$('play').textContent='PLAY '+games[index][1].toUpperCase()+' →'}
document.querySelectorAll('.choose button').forEach((b,i)=>b.onclick=()=>select(index+(i?1:-1)));
$('deck').onpointerdown=e=>{x=e.clientX;swipe=false};$('deck').onpointerup=e=>{if(x!=null&&Math.abs(e.clientX-x)>35){swipe=true;select(index+(e.clientX<x?1:-1))}x=null};$('deck').onpointercancel=()=>x=null;select(0)
const host=$('host'),intro=$('intro'),label=$('hostLabel'),actor=host.querySelector('.actor'),caption=document.querySelector('#wheel .bill p'),original=caption.textContent;
// Mouth poses sampled from the final voice track every 62.5 ms.
const poses='001121112222131111122222301122111101122211100000121112222211112213131000001111113111001113110111222100100122111322222110111100000001112101311221110000111122320222312101111111100011110122331012333313100001102211110012221310022211111111131112222222211100000000000000';
const cues=[[0,'Welcome to Adults versus Kids!'],[2.94,'I’m your host, Charlie!'],[4.45,'This wheel is free, interactive, and has no advertisements!'],[8.14,'Adults and kids, it’s time to play against each other!'],[11,'Spin the wheel to start your free family challenges right away!']];
let raf=0,active=false,played=false,version=0;
function pose(mouth,present){
 actor.style.backgroundPosition=(mouth*100/3)+'% '+(present?100:0)+'%';
}
// Full-body poses use the same shoe baseline as the speaking frames.
// Place the leading foot first, then bring the trailing foot across.
const welcomeArt=new Image();
let gestureFrame=0,ready=false,lastWave=-Infinity;
const sequence=[
 [0,0,-8],[150,1,-5],[300,2,1],[480,3,11],
 [650,4,13],[820,5,10],[990,4,13],[1160,5,10],
 [1330,4,13],[1510,3,11],[1680,2,1],[1840,6,0],[2020,7,0]
];
// The invitation is silent. The only way to start the recording is a user gesture.
const pointingArt=new Image();
let canPoint=false,invited=false,dismissed=false;
const mime=[
 [0,2],[170,0],[370,2],[500,3],
 [600,4],[735,7],[835,5],[995,6],[1110,7],[1230,2],
 [1500,3],[1680,6],[1990,7],[2220,2]
];
function invite(){
 if(!canPoint||dismissed||played||active||busy||drag||gestureFrame||document.hidden||dialog.open)return;
 invited=true;
 host.classList.add('inviting');
 actor.classList.add('pointing');
 if(reduce.matches){actor.style.translate="8.4% 0";pose(3,true);return}
 const start=performance.now();
 let frame=-1;
 function step(now){
  const elapsed=now-start;
  if(elapsed>=2600||active||busy||document.hidden||dialog.open||reduce.matches)return settleHost();
  let next=frame;
  while(next+1<mime.length&&elapsed>=mime[next+1][0])next++;
  if(next!==frame){
   frame=next;
   const sprite=mime[frame][1];
   actor.style.translate=sprite%4===0?"0 0":"8.4% 0";
   pose(sprite%4,sprite>3);
   host.classList.toggle('jab',sprite>3);
  }
  gestureFrame=requestAnimationFrame(step)
 }
 gestureFrame=requestAnimationFrame(step)
}
pointingArt.onload=()=>{
 canPoint=true;
 if(!location.hash&&(reduce.matches||(!gestureFrame&&ready&&!invited)))invite()
};
pointingArt.src='/show/point.webp';

function settleHost(){
 host.classList.remove("inviting","jab");actor.classList.remove("pointing");
 cancelAnimationFrame(gestureFrame);gestureFrame=0;
 actor.classList.remove('waving');actor.style.removeProperty('translate');
 if(!active)pose(0,true);
}
function greet(celebrate=false){
 if(!ready||host.classList.contains("inviting")||active||gestureFrame||reduce.matches||document.hidden||dialog.open||(!celebrate&&(busy||drag||performance.now()-lastWave<5500)))return;
 const start=performance.now();lastWave=start;
 let frame=-1;
 function move(now){
  const elapsed=now-start;
  if(elapsed>=2280){settleHost();if(!celebrate&&!invited)invite();return}
  if(active||reduce.matches||document.hidden||dialog.open)return settleHost();
  let next=frame;
  while(next+1<sequence.length&&elapsed>=sequence[next+1][0])next++;
  if(next>=0&&next!==frame){
   frame=next;
   const [,sprite,x]=sequence[frame];
   actor.classList.add('waving');
   actor.style.backgroundPosition=(sprite%4*100/3)+'% '+(sprite>3?100:0)+'%';
   actor.style.translate=(x*(innerWidth <= 760 ? 0.68 : 1))+'% 0';
  }
  gestureFrame=requestAnimationFrame(move)
 }
 gestureFrame=requestAnimationFrame(move)
}
welcomeArt.onload=()=>{ready=true;if(!played&&!dismissed&&!location.hash)greet()};
welcomeArt.onerror=()=>{ready=true;if(!location.hash)invite()};
welcomeArt.src='/show/wave.webp';
host.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')greet()});
host.addEventListener('focus',()=>{if(host.matches(':focus-visible'))greet()});

function animateHost(){
 if(!active)return;
 const t=intro.currentTime;
 const line=cues.filter(c=>t>=c[0]).pop()[1];
 if(caption.textContent!==line)caption.textContent=line;
 if(!reduce.matches)pose(Number(poses[Math.floor(t*16)]||0),t<2.85||t>=4.48&&t<8.14||t>=11);
 raf=requestAnimationFrame(animateHost)
}
function stopIntro(){
 dismissed=true;settleHost();version++;active=false;cancelAnimationFrame(raf);intro.pause();
 host.classList.remove('speaking');caption.textContent=original;
 label.textContent=mic?'↻ Replay Charlie':'▶ Unmute me';
 host.setAttribute('aria-label',mic?'Replay Charlie’s welcome':'Unmute Charlie and play his welcome');
 pose(0,true)
}
// Charlie speaks only after a family opts in. The wheel's clicks can play independently.
const rulesVoice=$('rulesVoice'),speaker=$('speaker').querySelector('i'),status=$('callStatus');
let mic=false,callId=0,source=null,mouthFrame=0,reading=false,loaded=null,hasHeard=false;
function prepareCall(index){
 if(!context)return;
 if(loaded?.index===index)return loaded.promise;
 const promise=fetch('/show/calls/'+index+'.mp3').then(response=>{
  if(!response.ok)throw Error('Challenge audio unavailable');
  return response.arrayBuffer()
 }).then(bytes=>context.decodeAudioData(bytes)).catch(()=>{
  if(loaded?.index===index)loaded=null;
  return null
 });
 loaded={index,promise};
 return promise
}
function callControls(){
 rulesVoice.textContent=reading?'■ Stop rules':hasHeard?'↻ Replay rules':'▶ Hear rules';
 $('roundMute').textContent=mic&&sound?'Mute Charlie':'Unmute Charlie';
 $('roundMute').setAttribute('aria-pressed',String(mic&&sound));
 dialog.classList.toggle('narrating',reading);
 rulesVoice.disabled=!!end;
}
function stopCall(){
 callId++;reading=false;
 cancelAnimationFrame(mouthFrame);
 if(source){source.onended=null;source.stop();source.disconnect();source=null}
 status.textContent='';
 speaker.style.backgroundPosition='66.6667% 0';
 callControls()
}
function allowCharlie(){
 if(!sound)$('audioWheel').click();
 mic=true;unlock();warmUp();
}
function setMic(value){
 mic=value;
 if(!mic){stopCall();hush()}else warmUp();
 label.textContent=mic?'↻ Replay Charlie':'▶ Unmute me';
 host.setAttribute('aria-label',mic?'Replay Charlie’s welcome':'Unmute Charlie and play his welcome');
 callControls()
}
async function explain(){
 if(!dialog.open||document.hidden||!mic||!sound||end)return;
 stopCall();reading=true;callControls();
 const id=callId,index=previous;
 status.textContent='Getting ready…';
 const buffer=await prepareCall(index);
 if(id!==callId||!dialog.open||document.hidden||index!==previous||!mic||!sound||end)return;
 if(!buffer||context.state!=='running'){
  stopCall();status.textContent='Tap Hear rules to retry';return
 }
 source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);
 const data=buffer.getChannelData(0),start=context.currentTime;
 function talk(){
  if(id!==callId)return;
  const t=context.currentTime-start,at=Math.floor(t*buffer.sampleRate);
  let power=0,changes=0;
  for(let k=at;k<Math.min(at+1400,data.length);k++){
   power+=data[k]*data[k];
   if(data[k]*data[k-1]<0)changes++
  }
  const mouth=power<.48?0:changes<23&&power>8?3:power>16?2:1;
  speaker.style.backgroundPosition=mouth*100/3+'% 0';
  mouthFrame=requestAnimationFrame(talk)
 }
 source.onended=()=>{if(id===callId)stopCall()};
 source.start();hasHeard=true;status.textContent='Charlie is hosting';
 if(!reduce.matches)talk()
}
rulesVoice.onclick=()=>{
 if(reading){stopCall();return}
 allowCharlie();setMic(true);explain()
};
$('roundMute').onclick=()=>{
 if(mic&&sound){setMic(false);return}
 allowCharlie();setMic(true);if(phase==='ready'||phase==='paused')explain();else if(phase==='finished')warmUp().then(()=>{if(phase==='finished')say('finish')})
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCall()});
window.addEventListener('pagehide',stopCall);

function welcome(){
 if(busy||drag||active||document.hidden)return;
 dismissed=true;
 allowCharlie();
 const token=++version;
 settleHost();active=true;intro.currentTime=0;
 intro.play().then(()=>{
  if(token!==version)return;
  played=true;host.classList.add('speaking');
  label.textContent='■ Stop intro';host.setAttribute('aria-label','Stop Charlie’s welcome');
  animateHost()
 }).catch(()=>{if(version!==token)return;stopIntro();caption.textContent='Welcome to Adults vs. Kids! Spin for a free, ad-free family challenge.'})
}
host.onclick=()=>active?stopIntro():welcome();
intro.onended=()=>{stopIntro();greet(true)};
intro.onerror=()=>{if(active)stopIntro()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stopIntro()});
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&active)stopIntro()}).observe(host);
window.addEventListener('pagehide',stopIntro);

})();
