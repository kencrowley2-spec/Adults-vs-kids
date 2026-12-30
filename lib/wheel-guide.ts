import {escapeHtml} from './seo';

const challenges = [
  {
    "name": "Paper Hoops",
    "seconds": 60,
    "rules": "Put a basket three big steps away. Each player gets one minute to sink as many crumpled paper shots as possible. Switch shooters and reset the timer. Most baskets wins!"
  },
  {
    "name": "Dance Battle",
    "seconds": 30,
    "rules": "One player starts with a dance move. Copy it and add one of your own. Keep swapping. The first player to forget a move loses. Finish the clock together for a team win!"
  },
  {
    "name": "Sock Toss",
    "seconds": 45,
    "rules": "Set out two bowls, one near and one far. Toss rolled socks. The near bowl is worth one point and the far bowl is worth three. Each player gets a timed turn. Highest score wins."
  },
  {
    "name": "Don’t Laugh",
    "seconds": 30,
    "rules": "Face off. One player makes silly faces and sounds while the other tries to stay serious. No touching! Pause the clock at the first laugh. Reset and swap roles. Whoever holds out longer wins."
  },
  {
    "name": "Cup Tower",
    "seconds": 45,
    "rules": "Give each team six plastic cups. Stack a 3–2–1 pyramid, then nest them again. Count each full build and collapse. Most cycles wins."
  },
  {
    "name": "Freeze Frame",
    "seconds": 30,
    "rules": "One player calls out scenes like “surfing penguin” or “alien at the dentist.” Everyone freezes in character. Change scenes every five seconds. Move between calls and you’re out. Last statue standing wins."
  },
  {
    "name": "Robot Replay",
    "seconds": 45,
    "rules": "One player makes a robot sound and a movement. The next repeats both and adds a new pair. Keep building the sequence. Can you get to six before time runs out?"
  },
  {
    "name": "Air Show",
    "seconds": 60,
    "rules": "Each person folds a paper airplane before time runs out. Then launch from the same line into an empty space. Farthest flight wins."
  },
  {
    "name": "Blind Sketch",
    "seconds": 30,
    "rules": "Draw a cat wearing a crown with your eyes closed. Open up at the buzzer. Score one point each for two ears, whiskers, a tail and a crown touching the head. Highest score wins!"
  },
  {
    "name": "Silent Zoo",
    "seconds": 45,
    "rules": "Take turns acting out animals without making a sound. Each correct guess earns the family a point. Can you get five?"
  },
  {
    "name": "Bullseye",
    "seconds": 30,
    "rules": "Lay a towel on the floor and put a paper plate in the middle. Toss rolled socks from three steps away. Score three on the plate and one on the towel. Reset for each player. Highest score wins!"
  },
  {
    "name": "Pizza Panic",
    "seconds": 30,
    "rules": "Take turns naming a new pizza topping, real or ridiculous. No repeats! If everyone keeps going to the buzzer, build your wildest pretend pizza together."
  },
  {
    "name": "Roar Off",
    "seconds": 30,
    "rules": "Take turns roaring like a sleepy lion, a tiny lion and a lion who just stepped in pudding. Anyone who laughs gives the other team a point. High score wins."
  },
  {
    "name": "Crown Walk",
    "seconds": 45,
    "rules": "Balance a folded washcloth on your head. Walk between two marks three steps apart. Count one point per trip without a drop. Reset for each player. Most points wins!"
  },
  {
    "name": "Puff Race",
    "seconds": 30,
    "rules": "Give each player a paper ball and a lane on a table. Hands behind backs! Blow your ball across the finish line. First across or closest at the buzzer wins."
  },
  {
    "name": "Sock Bowling",
    "seconds": 60,
    "rules": "Stand six empty plastic bottles in a triangle. Roll a sock ball to knock them down. Reset after each roll. Count fallen pins during each player’s minute. Most pins wins."
  }
];

export function wheelGuide(){
 const cards=challenges.map(({name,seconds,rules},i)=>`<details>
 <summary>${escapeHtml(name)} · ${seconds}s</summary>
 <p>${escapeHtml(rules)}</p>
 <button type="button" hidden data-challenge="${i}">Play ${escapeHtml(name)}</button>
 </details>`).join('');
 return `<section id="wheel-guide" aria-labelledby="guide-title">
 <h2 id="guide-title">What can we play tonight?</h2>
 <p>ADULTS vs. KIDS™ is a free family game wheel for parents and kids playing together in the same room. One phone is enough. No account, downloads or advertisements on the wheel.</p>
 <p>Tap <a href="#wheel">Spin Now</a> for a surprise or pick a challenge below. Read the rules or unmute Charlie, your game-show host. Get everyone ready, start the timer and mark who won. Play three rounds and compare scores.</p>
 <h3>Three rounds without supplies</h3>
 <p>Start with Pizza Panic. Let the youngest player invent the first topping. Switch to Silent Zoo so a quiet player can take the lead. Finish with Don’t Laugh and let the kids try to crack the grown-ups first.</p>
 <p>Playing seated? Try Robot Replay with just faces and hands. For a quieter game, swap the sounds for a second gesture. Count how long a sequence you can remember together.</p>
 <h3>All 16 family challenges</h3>
 <p>Open any game for its rules. Times are per turn or round. You can also read the rules and keep time yourself.</p>
 <div class="rounds">${cards}</div>
 <p><a href="/family-championship-scorecard">Print a free scorecard</a> · <a href="/indoor-family-activities">Indoor activities</a> · <a href="/family-game-night-ideas">Plan game night</a> · <a href="/quality-time-with-children">Quality time with kids</a></p>
 <p><strong>Spin. Play. Compete. Connect.</strong></p></section>`;
}
