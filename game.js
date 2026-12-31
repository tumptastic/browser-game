'use strict';

const byId = id => document.getElementById(id);
const keys = [...document.querySelectorAll('[data-lane]')];
const names = keys.map(key => key.textContent);
const chargeTime = .62;
const moveSpeed = 245;
const maxTime = 10;
const timeBonuses = [2.5, 2, 1.5, 1, .5, .25];
const timer = byId('timer');
const timeBar = byId('timeBar');
function hitBonus(age) {
  return timeBonuses[Math.min(Math.floor(age / 15), timeBonuses.length - 1)];
}
const field = byId('sauna');
const pause = byId('pause');
const sound = byId('sound');
const overlay = byId('overlay');
const bubble = byId('speech');
const leaderboard = byId('leaderboard');
const entry = byId('entry');
const nickname = byId('nickname');
const publish = byId('publish');
const periods = byId('periods');
const caption = byId('scoreCaption');
const nicknameKey = 'saunaklonkku.nickname';
const scoresKey = 'saunaklonkku.scores';
const lessonKey = 'saunaklonkku.chargeLesson';
let scores = [];
let newEntry = null;
let playerName = '';
let learned = false;
try {
  const saved = localStorage.getItem(scoresKey);
  if (saved) scores = JSON.parse(saved);
  else {
    const previous = Number(localStorage.getItem('saunaklonkku.best'));
    if (previous > 0) scores.push({name:'Klonkku', points:previous});
  }
  learned = localStorage.getItem(lessonKey) === 'done';
  playerName = localStorage.getItem(nicknameKey) || '';
} catch { /* Private storage may be blocked. */ }
function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Session only. */ }
}
byId('best').textContent = scores[0]?.points ?? 0;
function recordScore(points) {
  if (!points) return null;
  const place = scores.findIndex(score => score.points < points);
  if (place < 0 && scores.length === 10) return null;
  const row = {name:playerName || 'Klonkku', points};
  scores.splice(place < 0 ? scores.length : place, 0, row);
  if (scores.length > 10) scores.pop();
  save(scoresKey, JSON.stringify(scores));
  byId('best').textContent = scores[0].points;
  return row;
}
let scoreRequest = 0;
async function loadScores(period) {
  const request = ++scoreRequest;
  const list = byId('results');
  list.replaceChildren();
  byId('empty').hidden = true;
  for (const button of periods.children) button.setAttribute('aria-pressed',String(button.dataset.period === period));
  let rows = scores;
  if (period === 'local') caption.textContent = 'Tämän selaimen parhaat';
  else {
    caption.textContent = 'Haetaan tuloksia…';
    try {
      rows = await sharedScores.list(period === 'week');
    } catch (error) {
      if (request === scoreRequest) caption.textContent = 'Haku epäonnistui. Yritä uudelleen tai valitse Laite.';
      console.error('Tulosten haku epäonnistui',error);
      return;
    }
    if (request !== scoreRequest) return;
    caption.textContent = period === 'week' ? 'Tämä viikko · ma–su' : 'Kaikkien aikojen parhaat';
  }
  for (const [index,score] of rows.entries()) {
    const row = document.createElement('li');
    row.value = score.place ?? index+1;
    const name = document.createElement('span');
    const points = document.createElement('strong');
    name.textContent = score.name;
    points.textContent = score.points;
    if (score === newEntry) row.className = 'latest';
    if (score.mine) row.className = 'latest mine';
    row.append(name,points);
    list.append(row);
  }
  byId('empty').hidden = rows.length !== 0;
}
function showScores() {
  release();
  loadScores(sharedScores ? 'all' : 'local');
  if (!leaderboard.open) leaderboard.showModal();
}
if (sharedScores) {
  periods.hidden = false;
  publish.textContent = 'Julkaise';
  for (const button of periods.children) button.addEventListener('click', () => loadScores(button.dataset.period));
}
byId('scores').addEventListener('click',showScores);
nickname.addEventListener('input', () => {
  playerName = nickname.value.trim();
  save(nicknameKey,playerName);
  if (newEntry) {
    newEntry.name = playerName || 'Klonkku';
    save(scoresKey, JSON.stringify(scores));
  }
});
entry.addEventListener('submit', async e => {
  e.preventDefault();
  if (sharedScores) {
    const round = game;
    publish.disabled = nickname.disabled = true;
    publish.textContent = 'Hetki…';
    byId('entryError').textContent = '';
    try {
      await sharedScores.submit(playerName || 'Klonkku',round.score);
    } catch (error) {
      if (game === round) byId('entryError').textContent = 'Julkaisu epäonnistui. Yritä uudelleen.';
      console.error('Julkaisu epäonnistui',error);
      return;
    } finally {
      if (game === round) {
        publish.disabled = nickname.disabled = false;
        publish.textContent = 'Julkaise';
      }
    }
    if (game !== round) return;
    entry.hidden = true;
  }
  showScores();
});

let audio;
function enableAudio() {
  if (sound.ariaPressed === 'false') return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  if (audio.state === 'suspended') audio.resume();
}
function effect(from, to, duration, type = 'sine') {
  if (!audio || sound.ariaPressed === 'false') return;
  const start = audio.currentTime;
  const source = audio.createOscillator();
  const gain = audio.createGain();
  source.type = type;
  source.frequency.setValueAtTime(from, start);
  source.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(.1, start);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  source.connect(gain).connect(audio.destination);
  source.start(); source.stop(start + duration);
}
sound.addEventListener('click', () => {
  sound.ariaPressed = String(sound.ariaPressed === 'false');
  enableAudio(); effect(440, 710, .13);
});

const chatter = [
  ['Kuka vei makkarat?', 'Kyllä täällä vielä yhet kestää.', 'Tuo laude narisee taas.', 'Kake, avaa ikkuna!', 'Mites se sun Volvo?', 'Ei tunnu missään.'],
  ['Heitänkö lisää löylyä?', 'Ennen oli kuumempi.', 'Missäs se kauha on?', 'Onko joku lauteiden alla?', 'Sata astetta. Sopiva.', 'Järvi on vielä jäässä.'],
  ['Pena, älä istu kiulussa.', 'Kuulitteko tekin tuon?', 'Täällä tuoksuu nakki.', 'Nyt liikkui joku!', 'No vielä yhdet löylyt.', 'Kuka viheltää tuolla?']
];
const reactions = ['Kuka siellä?!', 'Nyt se laude elää!', 'JAAHA. Taas sinä.', 'Mikä siellä liikkuu?', 'Oliko tuo saunatonttu?', 'Ai että! Mikä tuo oli?'];
const distractions = ['drink', 'talk', 'pour'];
const events = {
  steam: ['Hirmulöylyt', 'Höyry suojaa. Saat tuplapisteet!', 4],
  beer: ['Kaljakierros', 'Kaikki juovat. Nyt ehdit tökätä!', 4],
  dark: ['Sähkökatko', 'Katso silmiä. Kuka vilkuilee alas?', 5],
  check: ['Laudetarkastus', 'Irti! Kaikki kurkistavat.', 3],
  gold: ['Kultainen saunoja', 'Tökkää kruunupäätä. Pisteet ×5!', 3.5]
};
const pick = list => list[Math.floor(Math.random()*list.length)];
function rank(score) {
  if (score >= 25000) return 'Suomen mestariklonkku';
  if (score >= 10000) return 'Löylylegenda';
  if (score >= 5000) return 'Paikallisklonkku';
  if (score >= 1000) return 'Saunatonttu';
  return 'Lauteiden noviisi';
}
function pose(man, action, seconds) {
  man.action = action;
  man.safe = distractions.includes(action);
  man.time = seconds;
}
function freshRound() {
  const men = names.map(() => ({bounce: 0, reward: 0}));
  pose(men[0], 'drink', 2.8);
  pose(men[1], learned ? 'look' : 'rest', 1.6);
  pose(men[2], 'rest', 1.2);
  return {
    mode: 'ready', men, lives: 3, score: 0, age: 0, time: maxTime,
    target: -1, input: null, charge: 0, x: art.centers[1], poke: 0, caught: 0, idle: 0,
    heat: 0, multiplier: 1, combo: 0,
    special: '', remaining: 0, nextEvent: 10, bag: [], goldLane: -1,
    speaker: -1, speechTime: 0, nextChat: .6, lastSpeaker: 2,
    message: '', messageTime: 0
  };
}
let game = freshRound();
let elapsed = 0;
let lastFrame = performance.now();
function speak(lane, line, startled = false) {
  game.lastSpeaker = game.speaker = lane;
  game.speechTime = startled ? 1.5 : 2.3;
  game.nextChat = game.speechTime + .8 + Math.random()*.7;
  bubble.className = `speaker-${lane}${startled ? ' startled' : ''}`;
  bubble.textContent = line;
}
function chat(dt) {
  game.speechTime -= dt;
  if (game.speechTime <= 0) game.speaker = -1;
  if (game.special === 'dark' || game.special === 'gold') return;
  game.nextChat -= dt;
  if (game.nextChat > 0) return;
  let lane = game.men.findIndex(m => m.action === 'talk');
  if (lane < 0 || lane === game.lastSpeaker) lane = (game.lastSpeaker + 1 + Math.floor(Math.random()*2)) % 3;
  speak(lane, pick(chatter[lane]));
}
function say(line, duration) {
  game.message = line;
  game.messageTime = duration;
}
function roundOver() {
  return game.lives === 0 || game.time === 0;
}
function stopRound() {
  release();
  const over = roundOver();
  newEntry = over ? recordScore(game.score) : null;
  const record = newEntry && newEntry === scores[0];
  entry.hidden = !over || !game.score || (!newEntry && !sharedScores);
  if (!entry.hidden) {
    nickname.value = playerName;
    nickname.disabled = publish.disabled = false;
    byId('entryError').textContent = '';
    publish.textContent = sharedScores ? 'Julkaise' : 'Tallenna';
    byId('placement').textContent = sharedScores ? 'Nimimerkki yhteiselle listalle' : `Sija ${scores.indexOf(newEntry)+1} · Nimimerkki`;
  }
  byId('headline').textContent = !game.lives ? 'Kiinni jäit!' : !game.time ? 'Klonkku kypsyi!' : 'Tauko';
  byId('result').textContent = `${record ? 'Uusi ennätys! ' : ''}${game.score} pistettä`;
  byId('detail').textContent = over ? rank(game.score) : 'Napauta siirtyäksesi. Pidä pohjassa ja tökkää saadaksesi aikaa. Kiinni jääminen vie sydämen ja 2 s.';
  byId('resume').textContent = over ? 'Uusi peli' : 'Jatka';
  overlay.hidden = false;
  paintTimer();
  keys.forEach(key => key.disabled = true);
  pause.disabled = true;
}
function resume() {
  if (roundOver()) {
    game = freshRound();
    newEntry = null;
  }
  overlay.hidden = true;
  keys.forEach(key => key.disabled = false);
  pause.disabled = false;
  lastFrame = performance.now();
  paint();
}
pause.addEventListener('click', stopRound);
byId('resume').addEventListener('click', resume);
function autoPause() {
  if (!leaderboard.open && overlay.hidden && game.mode === 'playing') stopRound();
  else release();
}
window.addEventListener('blur', autoPause);
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });

function difficulty() {
  return Math.min(1, game.age/95 + game.heat/260);
}
function cycle(man) {
  const level = difficulty();
  if (man.safe) pose(man, 'rest', 1.25 - .65*level);
  else if (man.action === 'rest') pose(man, 'warn', .95 - .4*level);
  else if (man.action === 'warn') pose(man, 'look', 1.25 + 1.5*level);
  else distract(man);
}
function startEvent(type) {
  game.goldLane = -1;
  game.special = type;
  game.remaining = events[type][2];
  game.messageTime = 0;
  game.speaker = -1;
  if (type === 'gold') {
    game.goldLane = Math.floor(Math.random()*3);
    pose(game.men[game.goldLane], 'talk', game.remaining);
  } else if (type !== 'dark') {
    const action = type === 'check' ? 'look' : type === 'beer' ? 'drink' : 'pour';
    for (const man of game.men) pose(man, action, game.remaining);
  }
  if (type === 'check') {
    game.combo = 0;
    game.multiplier = 1;
  }
  effect(type === 'check' ? 350 : 240, type === 'check' ? 90 : 960, .4, 'triangle');
}
function endEvent() {
  if (game.special === 'check') game.heat = 0;
  if (game.special === 'gold') pose(game.men[game.goldLane], 'rest', 1);
  if (game.special !== 'dark' && game.special !== 'gold') {
    const first = Math.floor(Math.random()*3);
    for (let i=0;i<3;i++) {
      const man = game.men[(first+i)%3];
      if (i===0) distract(man);
      else pose(man, i===1 ? 'rest' : 'look', .6+i*.5);
    }
  }
  game.special = '';
  game.goldLane = -1;
}
function distract(man) {
  pose(man, pick(distractions), 2.7 - 1.8*difficulty() + Math.random()*.4);
}
function advanceSauna(dt) {
  // Only the part of a frame after an inspection counts as playing time.
  const active = game.special === 'check' ? Math.max(0, dt-game.remaining) : dt;
  game.age += active;
  game.time = Math.max(0,game.time-active);
  if (!game.time) return;
  game.idle += dt;
  game.combo = Math.max(0, game.combo - dt/2.6);
  if (!game.combo) game.multiplier = 1;
  if (game.idle > .85 || game.special === 'check') game.heat = Math.max(0, game.heat - dt*23);
  if (game.special) {
    game.remaining -= dt;
    if (game.remaining <= 0) endEvent();
    else if (game.special !== 'dark' && game.special !== 'gold') return;
  } else {
    game.nextEvent -= dt;
    if (game.nextEvent <= 0) {
      if (!game.bag.length) game.bag = Object.keys(events);
      const index = Math.floor(Math.random()*game.bag.length);
      game.nextEvent = 9 + Math.random()*3;
      startEvent(game.bag.splice(index,1)[0]);
      return;
    }
  }
  game.men.forEach((man,i) => {
    if (i === game.goldLane) return;
    man.time -= dt;
    if (man.time <= 0) cycle(man);
  });
}
function miss(lane) {
  game.lives--;
  game.time = Math.max(0,game.time-2);
  game.caught = .7;
  game.combo = 0;
  game.multiplier = 1;
  game.heat = 0;
  say(`${names[lane]} huomasi sinut! −2 s`, 1.5);
  speak(lane, 'JAAHA. Taas sinä!', true);
  effect(220, 48, .42, 'sawtooth');
  if (roundOver()) stopRound();
}
function strike(lane) {
  const man = game.men[lane];
  game.poke = 1;
  man.bounce = .55;
  effect(215, 850, .24, 'triangle');
  if (!learned) {
    learned = true;
    save(lessonKey,'done');
    say('Hyvä! Varo kurkistajia.',1.8);
  }
  const golden = lane === game.goldLane;
  const bonus = golden ? 5 : game.special === 'steam' ? 2 : 1;
  man.reward = 100 * game.multiplier * bonus;
  game.score += man.reward;
  game.time = Math.min(maxTime,game.time+hitBonus(game.age));
  game.multiplier = Math.min(16, game.multiplier*2);
  game.combo = 1;
  game.idle = 0;
  if (game.special !== 'dark') speak(lane, pick(reactions), true);
  if (game.special === 'steam' || game.special === 'beer') return;
  if (golden) {
    endEvent();
    say(`Kultainen osuma! +${man.reward}`, 1.5);
  } else {
    game.heat = Math.min(100, game.heat + (man.safe ? 13 : man.action === 'warn' ? 56 : 38));
  }
  pose(man, 'look', 1.65 + 1.5*difficulty());
  if (game.heat >= 100) startEvent('check');
}

// Releasing cancels the charge, not the trip to the chosen lane.
function release() {
  if (game.input === null) return;
  keys[game.target].classList.remove('held');
  game.input = null;
  game.charge = 0;
  if (game.x === art.centers[game.target]) game.target = -1;
}
function press(lane, input) {
  if (leaderboard.open || !overlay.hidden || game.input !== null) return;
  enableAudio();
  game.messageTime = 0;
  if (game.mode === 'ready') {
    game.mode = 'playing';
    lastFrame = performance.now();
  }
  game.target = lane;
  game.input = input;
  keys[lane].classList.add('held');
  effect(145, 85, .09);
}
for (const el of [...keys,field]) {
  el.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const lane = el === field ? Math.min(2, Math.floor(3*e.offsetX/field.clientWidth)) : Number(el.dataset.lane);
    press(lane,e.pointerId);
  });
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('lostpointercapture', e => { if (game.input === e.pointerId) release(); });
}
for (const event of ['pointerup','pointercancel']) {
  window.addEventListener(event, e => { if (game.input === e.pointerId) release(); });
}
window.addEventListener('keydown', e => {
  if (leaderboard.open || e.target === nickname || e.altKey || e.ctrlKey || e.metaKey) return;
  const lane = e.code === 'Space' || e.code === 'Enter' ? keys.indexOf(e.target) : ['KeyA','KeyS','KeyD'].indexOf(e.code);
  if (lane !== -1) e.preventDefault();
  if (e.repeat) return;
  if (lane !== -1) press(lane,e.code);
  if (e.code === 'Escape') {
    if (overlay.hidden) stopRound();
    else if (!roundOver()) resume();
  }
});
window.addEventListener('keyup', e => { if (game.input === e.code) release(); });
function tick(dt) {
  game.messageTime -= dt;
  game.poke = Math.max(0,game.poke-dt/.44);
  game.caught = Math.max(0,game.caught-dt);
  for (const man of game.men) man.bounce = Math.max(0,man.bounce-dt);
  chat(dt);
  if (game.mode === 'playing') {
    advanceSauna(dt);
    if (!game.time) {
      stopRound();
      return;
    }
  }
  const lane = game.target;
  // Keep the next destination while the finger is still between the planks.
  if (lane === -1 || game.poke > .25) return;
  const distance = art.centers[lane]-game.x;
  const step = dt*moveSpeed;
  if (Math.abs(distance)>step) {
    game.x += Math.sign(distance)*step;
    return;
  }
  game.x = art.centers[lane];
  if (game.input === null) {
    game.target = -1;
    return;
  }
  if (game.poke || game.caught) return;
  // The sauna keeps moving: judge the shot when the bar fills, not on press.
  game.charge += (dt-Math.abs(distance)/moveSpeed)/chargeTime;
  if (game.charge >= 1) {
    release();
    if (game.men[lane].action === 'look') miss(lane);
    else strike(lane);
  }
}
function text(el, value) {
  if (el.textContent !== value) el.textContent = value;
}
function guide() {
  if (roundOver()) {
    text(byId('tip'),game.lives ? 'Et kestänyt löylyjä.' : 'Kaikki sydämet menivät.');
    text(byId('hint'),`Peliaika: ${Math.floor(game.age)} s · Laudetarkastuksia ei lasketa`);
    return;
  }
  let tip = 'Pidä nimeä pohjassa ja tökkää!';
  let hint = 'Osuma antaa aikaa. Kiinni jääminen vie 2 s.';
  if (game.special) {
    const event = events[game.special];
    tip = `${event[0]} · ${Math.ceil(game.remaining)} s`;
    hint = event[1];
  } else if (game.men.every(m => m.action === 'look')) {
    tip = 'Kaikki vahtivat. Odota!';
    hint = 'Jos tökkäät kurkistajaa, menetät sydämen.';
  } else if (!learned) {
    tip = game.mode === 'ready' ? 'Napauta nimeä ja siirrä klonkkua!' : 'Tökkää pitämällä nimeä pohjassa!';
    hint = 'Pidä pohjassa ja tökkää saadaksesi aikaa.';
  } else if (game.heat >= 65) {
    tip = 'Epäilys kasvaa. Huilaa hetki!';
    hint = 'Täysi mittari käynnistää laudetarkastuksen.';
  } else if (game.combo) {
    tip = `Seuraava osuma: ${game.multiplier*100} pistettä`;
    hint = 'Nopea sarja kasvattaa kerrointa. Varo katseita!';
  } else if (!game.men.some(m => m.safe)) {
    tip = 'Odota tai ota riski!';
    hint = 'Kysymysmerkki ennakoi kurkistusta.';
  }
  text(byId('tip'),game.messageTime > 0 ? game.message : tip);
  text(byId('hint'),hint);
}
function paintTimer() {
  const over = roundOver();
  const frozen = !over && (game.special === 'check' || !overlay.hidden);
  timer.classList.toggle('low',game.time <= 3);
  timer.classList.toggle('finished',over);
  timer.classList.toggle('frozen',frozen);
  text(byId('seconds'),(Math.ceil(game.time*10)/10).toFixed(1).replace('.',',')+' s');
  text(byId('bonus'),over ? 'Peli ohi' : frozen ? 'Kello seis' : `Osuma +${String(hitBonus(game.age)).replace('.',',')} s`);
  timeBar.style.transform = `scaleX(${game.time/maxTime})`;
}
function paint() {
  const silent = game.speaker === -1;
  if (bubble.hidden !== silent) bubble.hidden = silent;
  art.draw(game,elapsed);
  text(byId('points'),String(game.score));
  text(byId('combo'),'×'+game.multiplier);
  paintTimer();
  const heat = Math.ceil(game.heat);
  const meter = byId('suspicion');
  if (meter.value !== heat) {
    meter.value = heat;
    text(byId('percent'),heat+' %');
  }
  guide();
}
function frame(now) {
  let dt = (now-lastFrame)/1000;
  if (dt >= 1/(game.mode === 'playing' || game.target !== -1 || game.poke ? 60 : 24)-.001) {
    lastFrame = now;
    if (overlay.hidden && !leaderboard.open) {
      if (game.mode === 'ready') dt = Math.min(dt,.1);
      elapsed += dt;
      // Keep charges and events in order even if the browser skipped frames.
      while (dt > 0 && overlay.hidden) {
        const step = Math.min(dt,.1);
        tick(step);
        dt -= step;
      }
      paint();
    }
  }
  requestAnimationFrame(frame);
}
paint();
requestAnimationFrame(frame);
