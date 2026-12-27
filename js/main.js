import { initAudio, pauseAudio, laugh, toggleMute, play, music, now, latency } from './audio.js';
import { makeLevel, setTempo, BEAT, TOTAL } from './level.js';
import { oval, path, buso, monster, person, house, tree, activity, setLook } from './art.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), g = canvas.getContext('2d');
const NAME = 'Busó Bash', INTRO = 3.2, MODES = { easy: [0.65, 270, 0.42], normal: [0.52, 320, 0.38], hard: [0.43, 380, 0.28] };
let SPEED = 320, WINDOW = 0.38, mode = 'normal', tint = '255,255,255', rings = [], missRow = 0, angry = 0, boom = false, monsterX = 0;
const PLACES = ['Mohács Village', 'Market Town', 'River City', 'Castle City'], PRIZES = ['🎖️', '🏅', '🏆', '👑'], SKY = [0, 45, -30, 80], FINAL = 8;
let stage = 0, carry = 0, badges = [], banner = '', bannerAt = -9999;
let cleared = 0; // levels finished, remembered on this device
try { cleared = Math.min(4, Number(localStorage.getItem('busoCleared')) || 0); } catch { /* storage may be blocked */ }
badges = PRIZES.slice(0, cleared);
function showLevels() {
  document.querySelectorAll('#stages button').forEach((b, i) => {
    b.disabled = i > cleared;
    b.textContent = i > cleared ? `🔒 Level ${i + 1}` : `Level ${i + 1}${i < cleared ? ' ✓' : ''}`;
    b.setAttribute('aria-pressed', i === stage);
  });
}
let step_ = 'home'; // which menu screen is showing
function menu(screen) {
  step_ = screen; $('menu').hidden = false;
  $('go').hidden = !['home', 'end'].includes(screen);
  $('how').hidden = screen !== 'home';
  $('levels').hidden = screen !== 'mode';
  $('stages').hidden = screen !== 'level';
  $('back').hidden = $('next').hidden = !['mode', 'level'].includes(screen);
  $('home').hidden = screen === 'home';
  if (screen !== 'end') $('save').hidden = true;
  showLevels();
}
function goHome(screen = 'home') {
  pauseAudio(true); setPause(false);
  state = 'title'; sparks = []; saved = []; rescue = null; rush = carry = shake = pulse = 0;
  notes = makeLevel(stage); $('go').textContent = '▶ Start the game';
  $('drum').hidden = $('bell').hidden = $('pause').hidden = true;
  menu(screen);
}
function announce(value) { banner = value; bannerAt = performance.now(); }
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let W = 1000, H = 600, lift = 0, scale = 1, state = 'splash', notes = makeLevel();
let begin0 = 0, begin = 0, endAt = 0, step = 0, score, combo, best, hearts, near = 2, shown = 2, dancers = 0;
let rush = 0, safe = 0, introAt = 0, rescue = null, saved = [], sinceIce = 0, scroll = 0, last = 0;
let flash = '', flashAt = -9, firstAt = 0, paused = false, pulse = 0, flinch = 0, shake = 0, sparks = [];

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  scale = Math.min(innerHeight / 670, innerWidth / 700);
  W = innerWidth / scale; H = innerHeight / scale;
  lift = Math.max(0, 74 / scale - 40); // keep the beat lane above the buttons
  if (innerHeight > innerWidth) lift = Math.max(lift, (H - 670) * 0.5); // tall phones: centre the scene
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
}
addEventListener('resize', resize); resize();

function burst(x, y, colour, count = 24) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * 7, v = 60 + Math.random() * 220;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: 1, colour });
  }
}
function say(text) { flash = text; flashAt = performance.now(); }

// Put the next mark back on the music's beat, at least `lead` seconds away.
function resync(lead) {
  const next = notes.find(n => !n.result);
  if (next) begin = begin0 + Math.ceil((now() + lead - next.time - begin0) / BEAT) * BEAT;
}
function setPause(on) {
  paused = on;
  $('pause').textContent = on ? '▶' : '⏸';
  pauseAudio(on || document.hidden);
}
function intro() {
  initAudio(); laugh();
  notes = makeLevel(stage); setLook(stage); state = 'intro'; introAt = now(); flash = ''; sparks = []; saved = [];
  $('save').hidden = true;
  $('menu').hidden = true;
}
function start() {
  notes = makeLevel(stage);
  combo = best = dancers = step = 0; score = carry;
  hearts = 6; near = 2; sparks = [];
  begin = begin0 = now() + 0.2;
  rescue = null; saved = []; sinceIce = 0; scroll = 0; last = now();
  missRow = angry = pulse = 0; rings = []; boom = false;
  announce(`Level ${stage + 1}: ${PLACES[stage]}`);
  [9, 19].forEach(i => { notes[i].gold = true; });
  state = 'run'; safe = 0; rush = 0; $('drum').hidden = $('bell').hidden = $('pause').hidden = false;
  $('menu').hidden = true; $('home').hidden = false;
  play('roar', begin);
  say('Drum him away!');
}
function miss(note) {
  if (note) note.result = 'miss';
  combo = 0;
  if (safe > 0) return; // after a rescue the monster stays away
  hearts--; tint = '230,40,40'; pulse = 0.24;
  if (++missRow >= 2) { angry = 1; shake = 30; }
  near = Math.min(4, Math.max(near, 0) + 1.5); shake = 14;
  play('bad'); play('roar');
  say('He is coming back!');
}
function tap(type) {
  if (state !== 'run' || paused || rescue) return;
  play(type);
  rings.push({ at: performance.now(), colour: type === 'drum' ? '#ff6b4a' : '#ffe14d' });
  $(type).classList.add('hit'); setTimeout(() => $(type).classList.remove('hit'), 100);
  if (rush > 0) { // Spring Rush: every tap counts
    score += 50;
    burst(Math.random() * W, 300 + Math.random() * 200, `hsl(${Math.random() * 360} 100% 70%)`, 22);
    return;
  }
  const t = now() - latency() - begin;
  const note = notes.filter(n => !n.result && Math.abs(n.time - t) <= WINDOW).sort((a, b) => Math.abs(a.time - t) - Math.abs(b.time - t))[0];
  if (!note) { combo = 0; return; }
  if (note.type !== type) return miss(note);
  const perfect = Math.abs(note.time - t) <= 0.13;
  note.result = 'hit';
  if (note.gold) { score += 1000; hearts = Math.min(6, hearts + 1); play('cheer'); announce('⭐ Golden mark! +1000'); }
  combo++; best = Math.max(best, combo);
  score += (perfect ? 100 : 60) * (1 + Math.floor(combo / 10));
  near = Math.max(Math.min(near, 0), near - 1);
  burst(W * 0.45, 598, type === 'drum' ? '#ff6b4a' : '#ffe14d', combo >= 8 ? 60 : 24);
  flinch = 1;
  tint = perfect ? '255,200,40' : '50,220,110'; pulse = 0.25; missRow = angry = 0;
  if (perfect) shake = 6;
  burst(monsterX, 360, '#bdefff', 14);
  say(perfect ? 'Perfect!' : 'Good!');
  if (combo % 8 === 0) {
    dancers = Math.min(3, dancers + 1); hearts = Math.min(6, hearts + 1); score += 500;
    play('cheer'); say('A busó joins you! +500');
  }
}
function end(won) {
  rescue = null;
  if (won) {
    carry = score; cleared = Math.max(cleared, stage + 1); badges = PRIZES.slice(0, cleared);
    try { localStorage.setItem('busoCleared', cleared); } catch { /* storage may be blocked */ }
  }
  showLevels();
  state = won ? 'won' : 'lost'; endAt = now(); rush = 0;
  if (!won) sparks = [];
  $('drum').hidden = $('bell').hidden = $('pause').hidden = true;
  near = won ? 0 : 4;
  play(won ? 'cheer' : 'roar');
  const pct = Math.round(notes.filter(n => n.result === 'hit').length / TOTAL * 100);
  let record = score;
  try {
    record = Math.max(score, Number(localStorage.getItem('busoBest-' + mode)) || 0);
    localStorage.setItem('busoBest-' + mode, record);
  } catch { /* storage may be blocked */ }
  say(!won ? `Winter caught you. Score ${score}`
    : stage < 3 ? `You won the ${PRIZES[stage]} badge! Score ${score}`
    : `👑 You won the crown! Score ${score}. Best ${record}`);
  menu('end'); $('go').textContent = !won ? '↻ Try again' : stage < 3 ? 'Next level →' : '↻ Play again'; $('save').hidden = !won;
}
function text(value, y, size, colour = '#fff') {
  g.font = `bold ${size}px Georgia`; g.textAlign = 'center';
  g.lineJoin = 'round'; g.lineWidth = size / 5; g.strokeStyle = '#1b1642';
  g.strokeText(value, W / 2, y); g.fillStyle = colour; g.fillText(value, W / 2, y);
}
function scenery(warm, scroll, ms) {
  const sky = g.createLinearGradient(0, 0, 0, 440);
  sky.addColorStop(0, `hsl(${245 + SKY[stage] - 40 * warm} 60% ${18 + 40 * warm}%)`);
  sky.addColorStop(1, `hsl(${(215 + SKY[stage] + 170 * warm) % 360} 85% ${50 + 25 * warm}%)`);
  g.fillStyle = sky; g.fillRect(0, -H, W, H + 600);
  g.shadowColor = warm > 0.5 ? '#ffd23f' : '#cfe8ff'; g.shadowBlur = 50;
  oval(g, warm > 0.5 ? '#ffe27a' : '#eef7ff', W * 0.82, 110, 38 + 16 * warm);
  g.shadowBlur = 0;
  [[0.12, 330, 190, 35], [0.3, 390, 130, 45]].forEach(([speed, base, height, light], layer) => {
    for (let i = -1; i < W / 260 + 1; i++) {
      const x = i * 260 - (scroll * speed) % 260;
      path(g, `hsl(${235 - 110 * warm} 40% ${light}%)`, `M${x - 70} ${base + 60}Q${x + 130} ${base - height - layer * 10} ${x + 330} ${base + 60}Z`);
    }
  });
}
function frame(ms) {
  requestAnimationFrame(frame);
  const dpr = canvas.width / innerWidth, running = state === 'run';
  const dt = running ? Math.min(0.05, now() - last) : 1 / 60;
  last = running ? now() : 0;
  let t = running ? now() - begin : 0;
  const hits = notes.filter(n => n.result === 'hit').length;
  const warm = state === 'won' ? 1 : state !== 'run' ? 0 : Math.min(1, hits / TOTAL * 1.3 + saved.length * 0.1);
  firstAt ||= ms; // count from the first drawn frame, even on a slow link
  if (state === 'splash' && ms - firstAt > 2000) { state = 'title'; menu('home'); }
  if (state === 'intro' && now() - introAt > INTRO) start();
  if (running && rush > 0 && !rescue) {
    rush -= dt;
    if (rush <= 0) { // hand control back with time to prepare
      resync(1.8); t = now() - begin;
      safe = 2; say('Your turn!');
    }
  }
  safe -= running ? dt : 0;
  const lively = state === 'won' || (running && (combo > 1 || rescue?.free || rush > 0));
  const chill = running || state === 'lost' ? (6 - Math.max(0, hearts)) / 6 : 0;
  const hero = W * 0.45;
  if (running) scroll += dt * (rescue ? 60 : SPEED);
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  g.translate((Math.random() - 0.5) * shake, (H - 670 - lift) + (Math.random() - 0.5) * shake);
  shake = calm.matches ? 0 : shake * 0.88;
  scenery(warm, scroll, ms);
  if (stage === 1) for (let i = 0, x = -(scroll * 0.4 % 220); x < W + 220; x += 220, i++) { // market tents
    path(g, i % 2 ? '#d9536a' : '#e9a23b', `M${x} 300L${x + 80} 190L${x + 160} 300Z`);
    g.fillStyle = '#fff'; g.fillRect(x + 77, 165, 5, 30); g.fillRect(x + 20, 300, 120, 140);
  }
  if (stage === 2) for (let x = -(scroll * 0.4 % 150); x < W + 150; x += 150) { // tall city blocks
    g.fillStyle = '#27315f'; g.fillRect(x, 160, 90, 280); g.fillRect(x + 95, 230, 45, 210);
    g.fillStyle = '#ffd86b';
    for (let k = 0; k < 12; k++) g.fillRect(x + 14 + (k % 3) * 26, 180 + Math.floor(k / 3) * 34, 12, 16);
  }
  if (stage === 3) for (let x = -(scroll * 0.3 % 420); x < W + 420; x += 420) { // castle
    g.fillStyle = '#6b5a86'; g.fillRect(x + 40, 260, 260, 180);
    [40, 140, 260].forEach((o, k) => {
      const top = k === 1 ? 160 : 210;
      g.fillStyle = '#7d6a9c'; g.fillRect(x + o, top, 50, 440 - top);
      path(g, '#b8435a', `M${x + o - 8} ${top}L${x + o + 25} ${top - 60}L${x + o + 58} ${top}Z`);
    });
  }
  const spring = x => state === 'won' || rush > 0 || (warm > 0.05 && (lively || saved.length) && x < hero + 220);
  for (let i = Math.floor(scroll * 0.6 / 280) - 1; i * 280 - scroll * 0.6 < W + 150; i++) {
    const x = i * 280 - scroll * 0.6 + 190; tree(g, x, i, spring(x));
  }
  for (let i = Math.floor(scroll * 0.8 / 270) - 1; i * 270 - scroll * 0.8 < W + 30; i++) {
    const x = i * 270 - scroll * 0.8; house(g, x, Math.abs(i), spring(x + 80));
  }
  g.fillStyle = warm > 0.4 ? '#7cc755' : '#e4f1ff'; g.fillRect(0, 440, W, 260 + lift);
  g.fillStyle = warm > 0.4 ? '#e8d3a8' : '#cfdcef'; g.fillRect(0, 505, W, 20);
  g.fillStyle = warm > 0.4 ? '#c99a5b' : '#a9bcdc'; g.fillRect(0, 525, W, 80);
  g.fillStyle = '#00000018';
  for (let x = -(scroll % 60); x < W; x += 60) g.fillRect(x, 560, 22, 5);
  g.fillStyle = warm > 0.4 ? '#6b4a32' : '#8796b5';
  for (let i = Math.floor(scroll / 330) - 1; i * 330 - scroll < W; i++) {
    const x = i * 330 - scroll + 90, k = Math.abs(i), cosy = spring(x);
    activity(g, x, k, cosy, ms);
    for (let f = 0; f < 6; f++) { // low wooden fence here and there
      g.fillStyle = warm > 0.4 ? '#8a6240' : '#7d8aa8';
      if (k % 2) g.fillRect(x + 130 + f * 17, 500, 6, 24);
    }
    if (cosy) for (let f = 0; f < 4; f++) oval(g, f % 2 ? '#ff9ab8' : '#ffd23f', x + 60 + f * 14, 521 - (f % 2) * 4, 4);
  }
  for (let i = 0; i < warm * 60 && state !== 'title'; i++) { // flowers grow as spring returns
    const x = ((i * 173 - scroll) % W + W) % W;
    oval(g, ['#ff7eb6', '#ffd23f', '#b88cff'][i % 3], x, 470 + (i * 29) % 34, 6);
    oval(g, '#fff', x, 470 + (i * 29) % 34, 2);
  }
  if (stage === 1 && state !== 'splash') for (let x = -(scroll % 50), i = 0; x < W; x += 50, i++) { // market bunting
    path(g, ['#ff5c8a', '#ffd23f', '#5bc8ff'][(i + Math.floor(scroll / 50)) % 3], `M${x} 250h36l-18 34Z`);
    g.fillStyle = '#fff'; g.fillRect(x, 248, 50, 3);
  }
  if (running && stage === 2) { // night on the frozen river
    g.fillStyle = 'rgba(8,8,50,0.4)'; g.fillRect(0, -H, W, H + 440);
    g.fillStyle = '#5fa8d8'; g.fillRect(0, 440, W, 65);
    g.fillStyle = '#ffffff88';
    for (let x = -(scroll % 110); x < W; x += 110) { g.fillRect(x, 455, 40, 3); g.fillRect(x + 55, 485, 30, 3); }
  }
  saved.forEach(p => person(g, hero + 190 - (scroll - p.at), 520, p.id, state !== 'lost', ms, 4));
  if (chill) { g.fillStyle = `rgba(40,90,190,${chill * 0.35})`; g.fillRect(0, -H, W, H * 3); }
  shown += (near - shown) * 0.07;
  if (state === 'splash') {
    // name only
  } else if (state === 'title' || state === 'intro') {
    const intro = state === 'intro', rise = intro ? Math.min(1, (now() - introAt) / 1.2) : 0;
    const ha = intro ? Math.abs(Math.sin(ms / 90)) : 0;
    if (intro) {
      g.fillStyle = `rgba(20,30,90,${rise * 0.55})`; g.fillRect(0, -H, W, H * 3);
      monster(g, W * 0.5, 900 - rise * 280 - ha * 14, 1.3 + ha * 0.06, ms);
    }
    for (let k = 0; k < 6; k++) person(g, W * 0.06 + k * W * 0.065, 560 + (k % 2) * 30, k, false, ms * (intro ? 3 : 1));
    buso(g, W * 0.75, 575, 1.05, ms * 0.3);
    if (ha) { g.font = 'bold 52px Georgia'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('HA HA HA!', W * 0.8, 260 + ha * 14); }
  } else {
    const mx = -260 + shown * (hero + 80) / 4 + Math.min(0, shown) * 200;
    flinch *= 0.9;
    const boss = running && stage === 3 && notes.slice(0, TOTAL - FINAL).every(n => n.result);
    angry = Math.max(0, angry - dt);
    const lunge = Math.sin(angry * Math.PI) * 160;
    if (state !== 'won') {
      monsterX = (boss ? Math.max(mx, W * 0.14) : mx) - flinch * 60 + lunge; // always behind
      const size = (boss ? 0.75 : 0.5 + shown * 0.08 + chill * 0.35) - flinch * 0.12 + lunge / 500;
      monster(g, monsterX, 550, size, ms);
      g.textAlign = 'center'; g.font = 'bold 40px Georgia'; g.fillStyle = '#fff';
      if (running && angry > 0) g.fillText('ROAR!', monsterX, 540 - size * 420);
      else if (running && flinch > 0.3) g.fillText('Ow!', monsterX, 540 - size * 420);
    } else { // defeat: he shakes, spins, shrinks and bursts into snow
      const d = now() - endAt, x = W * 0.18, y = 550 - d * 60;
      if (d < 2.4) {
        g.save(); g.translate(x, y - 180); g.rotate(Math.sin(d * 20) * 0.2 * d); g.translate(-x, 180 - y);
        monster(g, x, y, 1.1 - d * 0.3, ms); g.restore();
        if (Math.random() < 0.3) burst(x, y - 180, '#bdefff', 8);
      } else if (!boom) {
        boom = true; play('cheer');
        ['#fff', '#bdefff', '#ffd23f', '#ff9ac8'].forEach(c => burst(x, y - 120, c, 60));
      }
    }
    for (let i = dancers; i > 0; i--) buso(g, hero - i * 85, 542, 0.72, ms + i * 130, running && !rescue);
    buso(g, hero, 556, 1, ms, running && !rescue);
    if (running && !paused && !rescue && ms % 3 < 1.5) sparks.push({ x: hero - 30, y: 552, vx: -90 - Math.random() * 60, vy: -40, life: 0.6, colour: warm > 0.4 ? '#ffd9a0' : '#fff' });
  }
  if (running) {
    while (step * BEAT / 2 < now() - begin0 + 0.2) { music(step, begin0 + step * BEAT / 2, Math.min(2, Math.floor(combo / 5))); step++; }
    if (!rescue) {
      if (rush <= 0) sinceIce += dt;
      if (sinceIce > 13) { rescue = { free: false, age: 0, id: saved.length + 1 }; say('Click the frozen villager!'); }
    } else {
      rescue.age += dt;
      if (!rescue.free) {
        person(g, hero + 190, 540, rescue.id, false, ms);
        g.fillStyle = '#aee6ff99'; g.strokeStyle = '#fff'; g.lineWidth = 4;
        g.beginPath(); g.rect(hero + 145, 405, 90, 142); g.fill(); g.stroke();
        g.fillStyle = '#ffe27a'; g.font = 'bold 22px Georgia'; g.textAlign = 'center';
        g.fillText('CLICK or SPACE', hero + 190, 390 + Math.sin(ms / 150) * 5);
      }
      if (rescue.age > (rescue.free ? 0.7 : 2)) { // a short break, then straight back to running
        const next = notes.find(n => !n.result);
        resync(2.2); t = now() - begin;
        if (rescue.free) { rush = 5; play('cheer'); }
        rescue = null; sinceIce = 0;
      }
    }
    if (!rescue && rush <= 0) {
      const wide = WINDOW * SPEED;
      g.fillStyle = '#ffffff55'; g.strokeStyle = '#fff'; g.lineWidth = 4;
      g.beginPath(); g.roundRect(hero - wide, 566, wide * 2, 64, 32); g.fill(); g.stroke();
      for (const n of notes) {
        const x = hero + (n.time - t) * SPEED;
        if (!n.result && x < W + 40) {
          oval(g, '#fff', x, 598, 30);
          if (n.gold) { g.strokeStyle = '#ffd23f'; g.lineWidth = 7; g.beginPath(); g.arc(x, 598, 35, 0, 7); g.stroke(); g.font = '26px sans-serif'; g.textAlign = 'center'; g.fillText('⭐', x, 560); }
          oval(g, n.type === 'drum' ? '#d9412b' : '#ffc61a', x, 598, 26);
          g.font = '28px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#000';
          g.fillText(n.type === 'drum' ? '🥁' : '🔔', x, 608);
        }
        if (!n.result && t - n.time > WINDOW) miss(n);
      }
    }
  }
  const finale = notes.slice(TOTAL - FINAL);
  if (running && stage === 3 && !rescue && rush <= 0 && notes.slice(0, TOTAL - FINAL).every(n => n.result)) {
    for (const n of finale) { // each snowball lands exactly on its beat
      const p = 1 - (n.time - t) / 1.2;
      if (n.result || p < 0 || p > 1.1) continue;
      const x = monsterX + (hero - monsterX) * p, y = 330 + 180 * p - Math.sin(Math.PI * Math.min(1, p)) * 90;
      g.shadowColor = '#9fe4ff'; g.shadowBlur = 20; oval(g, '#fff', x, y, 14 + p * 10); g.shadowBlur = 0;
    }
    const bar = H > W ? 170 : 196 + lift;
    const power = 1 - finale.filter(n => n.result === 'hit').length / FINAL;
    g.fillStyle = '#1b1642'; g.fillRect(W / 2 - 154, bar, 308, 22);
    g.fillStyle = '#7fd8ff'; g.fillRect(W / 2 - 150, bar + 4, 300 * power, 14);
    text('Showdown! Monster power', bar + 49, 22);
  }
  if (state === 'won') {
    const bx = W * 0.62;
    g.fillStyle = '#4a2c1a'; g.fillRect(bx - 50, 525, 100, 30);
    g.shadowColor = '#ff8a1f'; g.shadowBlur = 45;
    for (let i = 0; i < 11; i++) {
      const x = bx - 60 + i * 12, h = 75 + Math.sin(ms / 90 + i * 2) * 28 - Math.abs(i - 5) * 8;
      path(g, i % 2 ? '#ff6a1f' : '#ffd23f', `M${x - 14} 532Q${x - 8} ${520 - h / 2} ${x} ${532 - h}Q${x + 8} ${520 - h / 2} ${x + 14} 532Z`);
    }
    g.shadowBlur = 0;
    if (Math.random() < 0.05) burst(Math.random() * W, 80 + Math.random() * 160, `hsl(${Math.random() * 360} 100% 65%)`, 40);
  }
  if (state === 'won') { // the whole village runs in to celebrate
    const come = Math.min(1, (now() - endAt) / 3);
    for (let k = 0; k < 18; k++) {
      const to = W * (0.03 + (k % 9) * 0.117) + (k > 8 ? 40 : 0), from = to < W / 2 ? -80 : W + 80;
      g.save(); g.translate(from + (to - from) * come, k > 8 ? 600 : 560); g.scale(k % 4 ? 1 : 0.72, k % 4 ? 1 : 0.72);
      person(g, 0, 0, k, true, ms + k * 240, come < 1 ? 0 : 4); g.restore();
    }
    if (Math.random() < 0.2) burst(Math.random() * W, 560, `hsl(${Math.random() * 360} 100% 65%)`, 6);
  }
  sparks = sparks.filter(p => (p.life -= dt) > 0);
  for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 150 * dt; oval(g, p.colour, p.x, p.y, 5 * p.life); }
  for (let i = 0; i < 70 * warm; i++) oval(g, '#ffc4e1', (i * 149 + ms * 0.04) % W, (i * 67 + ms * 0.05 + Math.sin(ms / 500 + i) * 20) % 600, 5, 3, ms / 400 + i);
  for (let i = 0; i < (state === 'lost' || state === 'intro' ? 420 : 130) * (1 - warm); i++) {
    oval(g, '#ffffffcc', (i * 137 + Math.sin(ms / 900 + i) * 25 + W) % W, (i * 71 + ms * (0.03 + i % 3 * 0.015)) % 600, 1.5 + i % 3);
  }
  g.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  if (state === 'splash') { g.fillStyle = '#14204a'; g.fillRect(0, 0, W, H); text(NAME, H / 2, 84, '#ffe27a'); }
  const top = innerWidth < 700 ? 64 / scale : 0; // room for Home, Pause and Sound
  g.translate(0, top);
  if (state === 'title') { text(NAME, 90, 62, '#ffe27a'); text(step_ === 'mode' ? 'Choose your difficulty' : step_ === 'level' ? 'Choose a level' : 'Make some noise. Bring back spring!', 140, 28); }
  if (state === 'intro') text(`Level ${stage + 1} begins: ${PLACES[stage]}`, 90, Math.min(44, W / 18), '#cfe8ff');
  if (running) {
    text(`Score ${score}   Streak ${combo}`, 40, 26);
    text('❤️'.repeat(Math.max(0, hearts)), 76, 20);
    if (rush > 0 && !rescue) { text('🌸 SPRING RUSH! 🌸', 120, 44, '#ff9ac8'); text('Tap drum and bell as fast as you can!', 210, 30); }
    if (badges.length) { g.font = '30px sans-serif'; g.textAlign = 'left'; g.fillText(badges.join(' '), 14, 44); }
    if (rush <= 0 && performance.now() - bannerAt < 2500) text(banner, 295, Math.min(30, W / 24), '#fff');
    if (performance.now() - flashAt < 800) text(flash, 165, 40, '#ffe27a');
    if (hearts <= 0) end(false);
    else if (rush <= 0 && !rescue && t > notes[TOTAL - 1].time + 1.2) end(true);
    if (paused) text('Paused', 260, 60);
    for (const r of rings = rings.filter(r => performance.now() - r.at < 300)) {
      const p = (performance.now() - r.at) / 300;
      g.strokeStyle = r.colour; g.lineWidth = 8 * (1 - p); g.beginPath(); g.arc(hero, H - 72 - lift - top, 30 + p * 50, 0, 7); g.stroke();
    }
    if (pulse > 0.01 && !calm.matches) { g.fillStyle = `rgba(${tint},${pulse})`; g.fillRect(0, -top, W, H); pulse *= 0.85; }
  }
  if (state === 'won' || state === 'lost') {
    text(state !== 'won' ? 'The town froze again' : stage < 3 ? `Level ${stage + 1} crossed successfully!` : 'Spring is here!', 110, Math.min(46, W / 17), '#ffe27a');
    text(flash, 160, 24);
    if (badges.length) text('Your rewards: ' + badges.join(' '), 200, 26);
    if (state === 'won' && stage < 3) text(`Next: Level ${stage + 2}, ${PLACES[stage + 1]}`, 248, 30);
  }
}
$('go').addEventListener('click', e => {
  e.target.blur();
  if (state === 'title') return menu('mode');
  if (state === 'won') {
    if (stage === 3) { stage = 0; return goHome('level'); }
    stage++;
  }
  intro();
});
$('home').addEventListener('click', e => { e.target.blur(); goHome(); });
$('back').addEventListener('click', () => menu(step_ === 'level' ? 'mode' : 'home'));
$('pause').addEventListener('click', e => { e.target.blur(); setPause(!paused); });
$('mute').addEventListener('click', e => { e.target.blur(); e.target.textContent = toggleMute() ? '🔇' : '🔊'; });
document.querySelectorAll('#levels button').forEach(b => b.addEventListener('click', () => {
  mode = b.dataset.mode;
  const [beat, speed, window] = MODES[mode];
  setTempo(beat, mode === 'hard'); SPEED = speed; WINDOW = window; notes = makeLevel(stage);
  document.querySelectorAll('#levels button').forEach(x => x.setAttribute('aria-pressed', x === b));
}));
$('next').addEventListener('click', e => {
  e.target.blur();
  if (step_ === 'mode') return menu('level');
  carry = 0; intro();
});
document.querySelectorAll('#stages button').forEach((b, i) => b.addEventListener('click', () => {
  b.blur(); stage = i; showLevels();
}));
showLevels();
$('how').addEventListener('click', () => $('help').showModal());
$('save').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = 'my-spring-festival.png'; a.href = canvas.toDataURL(); a.click();
});
['drum', 'bell'].forEach(type => $(type).addEventListener('pointerdown', () => tap(type)));
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (state === 'run' && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();
  if (rescue && !rescue.free && !paused && (e.code === 'Space' || e.code === 'Enter')) return free();
  if (e.code === 'Space' || e.code === 'ArrowLeft') tap('drum');
  if (e.code === 'Enter' || e.code === 'ArrowRight') tap('bell');
});
requestAnimationFrame(frame);
function free() {
  const at = W * 0.45 + 190;
  rescue.free = true; rescue.age = 0;
  saved.push({ id: rescue.id, at: scroll });
  near = -1.5; score += 300;
  burst(at, 470, '#bdefff', 45); play('cheer'); play('bell');
  say('Rescued! Winter runs away +300');
}
canvas.addEventListener('pointerdown', e => { // one click frees a villager
  if (state !== 'run' || paused || !rescue || rescue.free) return;
  const x = e.clientX / scale, y = e.clientY / scale - (H - 670 - lift);
  if (Math.abs(x - W * 0.45 - 190) < 80 && y > 370 && y < 570) free();
});
$('drum').hidden = $('bell').hidden = true;
// Freeze the song clock while the tab is hidden, so no beats are missed.
document.addEventListener('visibilitychange', () => pauseAudio(document.hidden || paused));
$('menu').hidden = true;
