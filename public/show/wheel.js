(()=>{
const $=id=>document.getElementById(id),drum=$('drum'),reel=$('reel'),dialog=$('picked'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const tasks=[
['🏀','Paper Hoops',60,'Put a basket three big steps away. Each player gets one minute to sink as many crumpled paper shots as possible. Switch shooters and reset the timer. Most baskets wins!'],
['💃','Dance Battle',30,'One player starts with a dance move. Copy it and add one of your own. Keep swapping. The first player to forget a move loses. Finish the clock together for a team win!'],
['🧦','Sock Toss',45,'Set out two bowls, one near and one far. Toss rolled socks for one or three points. Each player gets a timed turn. Highest score wins.'],
['😂','Don’t Laugh',30,'Face off. One player makes silly faces and sounds while the other tries to stay serious. No touching! Swap roles. Whoever holds out longer wins.'],
['🥤','Cup Tower',45,'Give each team six plastic cups. Stack a 3–2–1 pyramid, then nest them again. Count each full build and collapse. Most cycles wins.'],
['🧊','Freeze Frame',30,'One player calls out scenes like “surfing penguin” or “alien at the dentist.” Everyone freezes in character. Change scenes every five seconds. Last statue standing wins.'],
['🤖','Robot Replay',45,'One player makes a robot sound and a movement. The next repeats both and adds a new pair. Keep building the sequence. Can you get to six before time runs out?'],
['✈️','Air Show',60,'Each person folds a paper airplane before time runs out. Then launch from the same line into an empty space. Farthest flight wins.'],
['🎨','Blind Sketch',30,'Draw a cat wearing a crown with your eyes closed. Open up at the buzzer. Score one point each for two ears, whiskers, a tail and a crown touching the head.'],
['🐒','Silent Zoo',45,'Take turns acting out animals without making a sound. Each correct guess earns the family a point. Can you get five?'],
['🎯','Bullseye',30,'Lay a towel on the floor and put a paper plate in the middle. Toss rolled socks from three steps away. Score three on the plate and one on the towel. Reset for each player.'],
['🍕','Pizza Panic',30,'Take turns naming a new pizza topping, real or ridiculous. No repeats! If everyone keeps going to the buzzer, build your wildest pretend pizza together.'],
['🦁','Roar Off',30,'Take turns roaring like a sleepy lion, a tiny lion and a lion who just stepped in pudding. Anyone who laughs gives the other team a point. High score wins.'],
['👑','Crown Walk',45,'Balance a folded washcloth on your head. Walk between two marks three steps apart. Count one point per trip without a drop. Reset for each player.'],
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
$('audioWheel').onclick=e=>{sound=!sound;unlock();tick();e.currentTarget.setAttribute('aria-pressed',sound);e.currentTarget.ariaLabel=sound?'Mute wheel sounds':'Enable wheel sounds';$('wave').setAttribute('d',sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')};
function render(n){
 pos=n;reel.style.transform='translateZ(-51.51cqw) rotateX('+(-n*22.5)+'deg)';
 if(Math.round(n)!==last){last=Math.round(n);tick()}
 faces.forEach((face,i)=>{const dist=Math.abs((i-n%16+24)%16-8);face.style.filter='brightness('+Math.max(.16,1.04-dist*dist*.077)+')'})
}
render(0);
function spin(speed=0){
 if(busy||drag)return;unlock();busy=true;$('spin').disabled=true;
 let target;do{target=Math.floor(Math.random()*16)}while(target===previous);previous=target;
 const from=pos,to=Math.ceil((from-target)/16)*16+target+16*(speed>1?3:2),start=performance.now(),ms=reduce.matches?0:3150+Math.min(speed,2)*330;
 function frame(now){
 const f=ms?Math.max(0,Math.min(1,(now-start)/ms)):1;
 render(from+(to-from)*(1-(1-f)**3));if(f<1)return requestAnimationFrame(frame);
 render(target);tick(1150,.32);
 setTimeout(()=>{busy=false;$('spin').disabled=false;$('pickTitle').textContent=tasks[target][1];$('rulesText').textContent=tasks[target][3];reset();dialog.showModal()},reduce.matches?0:550)
 }
 requestAnimationFrame(frame)
}
$('spin').onclick=()=>spin();
drum.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();spin()}};
drum.onpointerdown=e=>{if(busy||drag||e.button!==0)return;unlock();drum.setPointerCapture(e.pointerId);drag={id:e.pointerId,y:e.clientY,p:pos,t:performance.now(),step:drum.clientHeight/5}};
drum.onpointermove=e=>{if(drag?.id===e.pointerId)render(drag.p+(e.clientY-drag.y)/drag.step)};
drum.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const d=drag;drag=null;spin(Math.abs(e.clientY-d.y)/Math.max(1,performance.now()-d.t))};
drum.onlostpointercapture=drum.onpointercancel=e=>{if(drag?.id===e.pointerId){render(drag.p);drag=null}};
let remaining,end,interval;
function display(){const s=Math.ceil(remaining/1000);$('watch').textContent=s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'Time’s up!'}
function stop(){clearInterval(interval);end=0}
function reset(){stop();remaining=tasks[previous][2]*1000;$('begin').textContent='START TIMER';display()}
function update(){const old=Math.ceil(remaining/1000);remaining=Math.max(0,end-Date.now());display();if(!remaining){stop();tick(970,.7);$('begin').textContent='PLAY AGAIN'}else if(old!==Math.ceil(remaining/1000)&&remaining<=5000)tick()}
$('begin').onclick=()=>{unlock();if(end){update();if(end){stop();$('begin').textContent='RESUME'}return}if(!remaining)reset();end=Date.now()+remaining;interval=setInterval(update,100);$('begin').textContent='PAUSE'};
$('resetRound').onclick=reset;$('exitPick').onclick=()=>dialog.close();dialog.onclose=stop;$('again').onclick=()=>{dialog.close();spin()};
const games=[['ghostline','Ghostline GT'],['claw','The Claw'],['lava','Floor Is Lava'],['faces','Mystery Face Showdown'],['mole','Whack-a-Mole 2.0'],['memory','Memory Match'],['draw','Draw It!'],['maze','Maze Dash'],['flex','Flex Off!']];
let index=0,x,swipe=false;
const cards=games.map(([key,name],i)=>{const a=document.createElement('a');a.href='/family/arcade?game='+key;const img=new Image();img.alt=name;img.loading='lazy';img.draggable=false;img.src='/assets/'+(['ghostline','flex'].includes(key)?'display/'+key+'-cover':'featured/'+key)+'.webp';a.append(img);$('deck').append(a);a.onclick=e=>{if(swipe||index!==i){e.preventDefault();if(!swipe)select(i)}};return a});
function select(n){index=(n+9)%9;cards.forEach((a,i)=>{const d=(i-index+13)%9-4,s=Math.abs(d);a.style.transform='translateX(-50%) translateX('+d*67+'%) translateZ('+(-s*135)+'px) rotateY('+(-d*22)+'deg)';a.style.zIndex=5-s;a.style.opacity=s>2?0:1-s*.19;a.style.pointerEvents=s>2?'none':'auto';a.tabIndex=d?-1:0;a.setAttribute('aria-hidden',String(s>2));if(s)a.removeAttribute('aria-current');else a.setAttribute('aria-current','true')});$('play').href=cards[index].href;$('play').textContent='PLAY '+games[index][1].toUpperCase()+' →'}
document.querySelectorAll('.choose button').forEach((b,i)=>b.onclick=()=>select(index+(i?1:-1)));
$('deck').onpointerdown=e=>{x=e.clientX;swipe=false};$('deck').onpointerup=e=>{if(x!=null&&Math.abs(e.clientX-x)>35){swipe=true;select(index+(e.clientX<x?1:-1))}x=null};$('deck').onpointercancel=()=>x=null;select(0)
})();
