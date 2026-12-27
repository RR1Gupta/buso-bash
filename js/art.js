// Vector art. Detailed characters are painted once into sprites, then reused.
const TAU = Math.PI * 2;
export function oval(g, c, x, y, rx, ry = rx, a = 0) {
  g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(rx, 0), Math.max(ry, 0), a, 0, TAU); g.fill();
}
export function path(g, c, d) { g.fillStyle = c; g.fill(new Path2D(d)); }
function sprite(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d'); g.scale(2, 2); paint(g);
  return c;
}
const rnd = i => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
function fur(g, cx, cy, rx, ry, count, colours) {
  g.lineCap = 'round'; g.lineWidth = 2.6;
  for (let i = 0; i < count; i++) {
    const a = rnd(i) * TAU, r = Math.sqrt(rnd(i + 999));
    const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r;
    g.strokeStyle = colours[i % colours.length];
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + (x - cx) * 0.18, y + 8, x + (x - cx) * 0.22 + rnd(i + 5) * 6 - 3, y + 17);
    g.stroke();
  }
}
// One costume per level.
const STYLES = [
  { wool: ['#fff8e6', '#eadcba', '#d3bd92', '#fffdf5'], mask: ['#d2432c', '#6e130e'], belt: '#c8283c' },
  { wool: ['#b98a5a', '#8a5f38', '#d2a878', '#6d4728'], mask: ['#7a4a26', '#2e1a0c'], belt: '#1f8a4c' },
  { wool: ['#eaf6ff', '#b7d3ee', '#8fb2d8', '#ffffff'], mask: ['#2f7fd6', '#12336e'], belt: '#5b3fc4' },
  { wool: ['#4a4252', '#2d2735', '#6a5f75', '#1d1924'], mask: ['#f0b429', '#8a4b08'], belt: '#d6246e' }
];
const bodies = STYLES.map(({ wool, mask, belt }) => sprite(160, 190, g => {
  oval(g, wool[2], 80, 120, 44, 48); fur(g, 80, 115, 52, 48, 520, wool);
  path(g, '#6d431f', 'M52 58C20 55 6 30 14 6C24 30 40 38 62 40Z M108 58C140 55 154 30 146 6C136 30 120 38 98 40Z');
  oval(g, wool[1], 80, 60, 38, 36); fur(g, 80, 52, 42, 32, 260, wool);
  const wood = g.createLinearGradient(55, 40, 105, 110);
  wood.addColorStop(0, mask[0]); wood.addColorStop(1, mask[1]);
  path(g, wood, 'M55 52Q80 38 105 52Q108 80 95 96Q80 112 65 96Q52 80 55 52Z');
  path(g, '#fff', 'M61 62Q70 55 77 66Q68 70 61 62Z M99 62Q90 55 83 66Q92 70 99 62Z');
  oval(g, '#111', 70, 64, 3); oval(g, '#111', 90, 64, 3);
  path(g, '#8f1f16', 'M76 62L80 58L84 62L87 80L73 80Z');
  path(g, '#fff', 'M67 86Q80 92 93 86L90 93Q80 97 70 93Z');
  path(g, '#1d100a', 'M80 82Q62 80 56 104Q68 88 80 88Q92 88 104 104Q98 80 80 82Z');
  path(g, '#c0302a', 'M73 95Q80 100 87 95Q90 114 80 118Q70 114 73 95Z');
  g.strokeStyle = '#ffd23f'; g.lineWidth = 2.5; // gold mask trim and painted cheeks
  g.stroke(new Path2D('M55 52Q80 38 105 52Q108 80 95 96Q80 112 65 96Q52 80 55 52Z'));
  [62, 98].forEach(x => { oval(g, '#ffd23f', x, 78, 4); oval(g, '#fff', x, 78, 1.5); });
  [[20, 22], [140, 22], [25, 34], [135, 34]].forEach(([x, y], i) => oval(g, i < 2 ? '#ffd23f' : '#2f9e5b', x, y, 6, 3, x < 80 ? -0.5 : 0.5));
  ['#ff5c8a', '#ffd23f', '#5bc8ff', '#ff8a3d', '#b88cff', '#ffd23f', '#ff5c8a'].forEach((c, i) => { // flower crown
    const x = 50 + i * 10, y = 40 - Math.sin(i / 6 * Math.PI) * 10;
    for (let p = 0; p < 5; p++) oval(g, c, x + Math.cos(p * 1.26) * 4, y + Math.sin(p * 1.26) * 4, 3.5);
    oval(g, '#fff', x, y, 2.5);
  });
  path(g, belt, 'M40 126Q80 144 120 126L120 141Q80 160 40 141Z'); // embroidered belt and bells
  for (let i = 0; i < 9; i++) oval(g, i % 2 ? '#fff' : '#ffd23f', 45 + i * 8.75, 135 + Math.sin(i / 8 * Math.PI) * 9, 2.5);
  [52, 66, 80, 94, 108].forEach(x => {
    const y = 144 + Math.sin((x - 40) / 80 * Math.PI) * 9;
    path(g, '#e8a81c', `M${x - 6} ${y + 11}Q${x - 5} ${y} ${x} ${y}Q${x + 5} ${y} ${x + 6} ${y + 11}Z`); oval(g, '#6b4a12', x, y + 12, 2);
  });
}));
let busoBody = bodies[0];
export function setLook(i) { busoBody = bodies[i]; }
function limb(g, c, w, pts) {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.stroke();
}
// Running cycle: hips, knees and feet move, and the body leans forward.
export function buso(g, x, y, s, t, running) {
  const c = running ? t / 110 : 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  oval(g, '#0004', 0, 2, 52, 9);
  const bob = running ? -Math.abs(Math.cos(c)) * 10 : 0;
  [Math.PI, 0].forEach(o => {
    const a = running ? Math.sin(c + o) * 0.8 : 0.1, bend = running ? Math.max(0, Math.cos(c + o)) * 1.3 : 0;
    const k = [Math.sin(a) * 28, -52 + Math.cos(a) * 28 + bob];
    const f = [k[0] + Math.sin(a - bend) * 28, k[1] + Math.cos(a - bend) * 28];
    limb(g, o ? '#cbbd97' : '#f3ead2', 15, [[0, -52 + bob], k, f]);
    oval(g, '#4a2a16', f[0] + 6, f[1], 14, 8);
  });
  g.translate(0, bob - 20); g.rotate(running ? 0.16 : 0);
  g.drawImage(busoBody, -80, -185, 160, 190);
  const arm = running ? Math.sin(c) * 30 : 0;
  limb(g, '#eadcba', 15, [[15, -75], [38, -52], [52 + arm, -68]]);
  g.fillStyle = '#8a5a2b'; g.fillRect(49 + arm, -108, 7, 45); g.fillRect(38 + arm, -116, 30, 15);
  g.restore();
}
const beast = sprite(400, 420, g => {
  const ice = g.createLinearGradient(0, 40, 0, 420);
  ice.addColorStop(0, '#c9f3ff'); ice.addColorStop(0.45, '#4f8fd0'); ice.addColorStop(1, '#2a2466');
  path(g, '#e8fbff', 'M120 120C60 100 35 60 48 15C70 60 100 75 155 80Z M280 120C340 100 365 60 352 15C330 60 300 75 245 80Z');
  path(g, ice, 'M200 55C290 55 320 140 315 200C385 210 400 300 385 370L355 320L345 385L322 330C320 380 300 405 280 420L255 390L225 420L200 395L170 420L145 390L120 420C100 400 82 375 78 330L55 385L45 320L15 370C0 300 15 210 85 200C80 140 110 55 200 55Z');
  fur(g, 200, 260, 120, 140, 420, ['#bfeaff88', '#6fb4e8', '#ffffff66']);
  path(g, '#1a1747', 'M115 135L188 160Q170 195 130 180Z M285 135L212 160Q230 195 270 180Z');
  g.shadowColor = '#fff36b'; g.shadowBlur = 25;
  oval(g, '#fff36b', 152, 165, 19, 11, 0.35); oval(g, '#fff36b', 248, 165, 19, 11, -0.35);
  g.shadowBlur = 0;
  oval(g, '#111', 156, 166, 4, 10); oval(g, '#111', 244, 166, 4, 10);
  path(g, '#190d36', 'M120 215Q200 250 280 215Q270 320 200 325Q130 320 120 215Z');
  path(g, '#fff', 'M128 220L145 262L160 229L175 258L190 236L200 252L212 236L226 258L240 229L255 262L272 220Q200 248 128 220Z M160 315L172 285L186 320L200 292L214 320L228 285L240 315Q200 335 160 315Z');
});
export function monster(g, x, y, s, t) {
  if (s <= 0.03) return;
  g.save(); g.translate(x, y + Math.sin(t / 300) * 8); g.scale(s, s * (1 + Math.sin(t / 220) * 0.02));
  g.shadowColor = '#9fe4ff'; g.shadowBlur = 40;
  g.drawImage(beast, -200, -420, 400, 420);
  g.restore();
}
const COATS = ['#e4536a', '#2f7fd6', '#8e5bc7', '#e98a2b', '#1f9e83'];
const SKIN = ['#ffd9b3', '#d89a6a', '#f2bd8f'], HAIR = ['#4a2c1d', '#1f1a2e', '#b5562b', '#d9a441'];
// Original cartoon villagers. act: 0 walk, 1 sweep, 2 wave, 3 carry bread.
export function person(g, x, y, i, warm, t, act = i % 4) {
  const dance = act === 4, m = warm ? Math.sin(t / 170 + i) : 0;
  const coat = COATS[i % 5], skin = SKIN[i % 3], hair = HAIR[i % 4], girl = i % 2;
  g.save(); g.translate(x + (warm ? 0 : Math.sin(t / 30 + i) * 1.5), y - (dance ? Math.abs(m) * 16 : 0));
  oval(g, '#0003', 0, 2, 24, 5);
  const step = act === 0 || dance ? m * 11 : 0;
  [-1, 1].forEach(k => { limb(g, '#37415e', 10, [[k * 7, -38], [k * 8 + step * k, -5]]); oval(g, '#3a241a', k * 8 + step * k + 3, -3, 9, 5); });
  path(g, coat, girl ? 'M-12 -80Q0 -86 12 -80L22 -30H-22Z' : 'M-15 -80Q0 -87 15 -80L17 -34H-17Z');
  let hands = [[-22, -48], [22, -48]];
  if (!warm) hands = [[12, -62], [-12, -58]];
  else if (dance) hands = [[-30, -100 + m * 12], [30, -100 - m * 12]];
  else if (act === 1) hands = [[10 + m * 8, -55], [18 + m * 8, -48]];
  else if (act === 2) hands = [[-22, -48], [28 + m * 7, -100]];
  else if (act === 3) hands = [[10, -55], [24, -55]];
  hands.forEach((h, k) => { limb(g, coat, 8, [[k ? 12 : -12, -74], [(k ? 18 : -18), -60], h]); oval(g, skin, ...h, 5); });
  if (warm && act === 1) { limb(g, '#8a5a2b', 4, [[8, -62], [32 + m * 14, -8]]); path(g, '#d9a441', `M${24 + m * 14} -12h18l5 13h-28z`); }
  if (warm && act === 3) oval(g, '#d99a3d', 18, -57, 17, 8);
  limb(g, warm ? '#f4f1e8' : '#e4536a', 7, [[-9, -82], [9, -82]]);
  if (girl) oval(g, hair, 0, -101, 20, 22);
  oval(g, skin, 0, -100, 16, 18);
  path(g, hair, 'M-18 -101Q-20 -123 2 -121Q21 -120 18 -101Q10 -115 -2 -108Q-10 -104 -18 -101Z');
  [-6, 6].forEach(e => { oval(g, '#fff', e, -101, 4, 4.5); oval(g, '#2b1a12', e + 1, -100, 2.4); limb(g, hair, 2, [[e - 4, -108], [e + 4, warm ? -108 : -111]]); });
  oval(g, '#c9835f', 1, -95, 2.5);
  if (warm) path(g, '#8a2b36', 'M-7 -91Q0 -80 7 -91Z'); else oval(g, '#8a2b36', 0, -88, 3, 4);
  g.restore();
}
export function tree(g, x, i, warm) {
  limb(g, '#5d3a2e', 20, [[x, 455], [x - 6, 350], [x + 4, 270]]);
  [-1, 1].forEach(k => limb(g, '#5d3a2e', 8, [[x - 4, 340], [x + k * 45, 285], [x + k * 70, 245]]));
  if (warm) g.drawImage(blossom, x - 150, 110, 300, 230);
  else [-70, -20, 30, 70].forEach(d => oval(g, '#fff', x + d, 248 + Math.abs(d) / 6, 17, 6));
}
const blossom = sprite(300, 230, g => {
  const pink = ['#ffc4e1', '#f7a8d3', '#e9b6f2', '#ffe0ef', '#dd8fc8'];
  for (let i = 0; i < 520; i++) {
    const a = rnd(i) * TAU, r = Math.sqrt(rnd(i + 77));
    oval(g, pink[i % 5], 150 + Math.cos(a) * r * 134, 115 + Math.sin(a) * r * 96, 7 + rnd(i + 3) * 10);
  }
});
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
function win(g, x, y, warm) {
  box(g, '#6a4a38', x - 3, y - 3, 34, 38); box(g, warm ? '#ffe39a' : '#34446b', x, y, 28, 32);
  box(g, '#6a4a38', x + 13, y, 2, 32); box(g, '#6a4a38', x, y + 15, 28, 2); box(g, '#fff8', x - 5, y + 35, 38, 4);
}
// Tall homes and shops. Shops are recognised by their goods, not by signs.
export function house(g, x, i, warm) {
  const kind = i % 6, w = 200 + (i * 41) % 45, h = 160 + (i * 29) % 55, base = 455, top = base - h;
  const wall = warm ? ['#e9d2ac', '#c9785c', '#d8c49a', '#9fb7a5', '#e0a878', '#b7a3c4'][kind] : ['#97a1bd', '#7f86a6', '#a3adc6', '#8694b0', '#8d94b3', '#8b90ae'][kind];
  box(g, wall, x, top, w, h); box(g, '#0002', x + w - 26, top, 26, h);
  box(g, warm ? '#7c4f3d' : '#5f6a88', x + w - 55, top - 55, 20, 50);
  path(g, warm ? ['#8f4231', '#5d4a42', '#a4573a'][i % 3] : '#dde8f6', `M${x - 12} ${top + 4}L${x + 30} ${top - 46}H${x + w - 30}L${x + w + 12} ${top + 4}Z`);
  for (let r = 1; r < 4; r++) box(g, '#0000001c', x + 30 - r * 10, top - 46 + r * 12, w - 60 + r * 20, 2);
  box(g, '#fff6', x - 6, top + 4, w + 12, 6);
  [0.1, 0.43, 0.76].forEach(f => win(g, x + w * f, top + 26, warm));
  const door = (dx) => { path(g, warm ? '#6d452f' : '#47527a', `M${x + dx} ${base}v-52q20 -20 40 0v52z`); oval(g, '#e7c35a', x + dx + 31, base - 26, 3); };
  if (kind === 0 || kind === 3) { // family home with balcony
    door(w * 0.42); [0.1, 0.76].forEach(f => win(g, x + w * f, base - 62, warm));
    box(g, '#4a3426', x + 12, top + 72, w - 24, 5);
    for (let k = 20; k < w - 20; k += 16) box(g, '#4a3426', x + k, top + 60, 3, 14);
  } else {
    box(g, warm ? '#fbe7b5' : '#3d4a70', x + 16, base - 70, w - 82, 62); door(w - 58);
    for (let k = 0; k < 9; k++) box(g, k % 2 ? '#f6f1e4' : warm ? ['#c8453a', '#2f7d6d', '#d98a2b', '#5b64a8'][kind % 4] : '#6d7a9c', x + 8 + k * (w - 66) / 9, base - 92, (w - 66) / 9 + 1, 24);
    box(g, '#6a4a38', x + 12, base - 22, w - 74, 8);
    for (let k = 0; k < 7; k++) {
      const gx = x + 30 + k * (w - 110) / 6, gy = base - 30;
      if (kind === 1) oval(g, '#d99a3d', gx, gy, 11, 8); // bakery
      else if (kind === 2) { box(g, '#8b6a4a', gx - 6, gy, 12, 12); oval(g, ['#ff6f91', '#ffd23f', '#b983ff'][k % 3], gx, gy - 5, 9); } // flowers
      else if (kind === 4) { oval(g, ['#e0483d', '#f59b23', '#8cc63f'][k % 3], gx, gy, 8); oval(g, ['#e0483d', '#f59b23', '#8cc63f'][k % 3], gx + 6, gy - 9, 7); } // fruit
      else { box(g, ['#2f9bff', '#ff5a6e', '#17b890'][k % 3], gx - 7, gy - 8 - (k % 2) * 8, 14, 16 + (k % 2) * 8); oval(g, '#ffd23f', gx, gy - 14 - (k % 2) * 8, 6); } // toys
    }
  }
}
export function activity(g, x, i, warm, t) {
  const k = i % 5, m = warm ? Math.sin(t / 220 + i) : 0, y = [498, 482, 502, 486, 492][k];
  const kid = (dx, id, act) => { g.save(); g.translate(dx, 0); g.scale(0.68, 0.68); person(g, 0, 0, id, warm, t + id * 300, act); g.restore(); };
  g.save(); g.translate(x, y); g.scale(0.95, 0.95);
  if (k === 0) { // children kicking a ball
    kid(-60, i, 0); kid(70, i + 1, 0);
    const p = warm ? (t / 700) % 2 : 0, f = p < 1 ? p : 2 - p, bx = -40 + f * 90, by = -8 - Math.sin(f * Math.PI) * 55;
    oval(g, '#fff', bx, by, 10); oval(g, '#d9412b', bx, by, 4);
  } else if (k === 1) { // skipping rope
    kid(-55, i, 9); kid(55, i + 2, 9); kid(0, i + 1, 4);
    if (warm) limb(g, '#8a5a2b', 2, [[-44, -34], [-20, -34 + Math.sin(t / 160) * 40], [0, -34 + Math.sin(t / 160) * 48], [20, -34 + Math.sin(t / 160) * 40], [44, -34]]);
  } else if (k === 2) { // buying fruit from a cart
    box(g, '#8a5a2b', -10, -42, 74, 24); [0, 26, 54].forEach(d => oval(g, '#4a2c1d', d, -10, 11));
    for (let n = 0; n < 9; n++) oval(g, ['#e0483d', '#f59b23', '#8cc63f'][n % 3], n * 7, -46 - (n % 2) * 6, 6);
    person(g, 88, 0, i, warm, t, 2); person(g, -38, 0, i + 1, warm, t, 3);
  } else if (k === 3) { // tea at a table
    box(g, '#7a4a2a', -26, -36, 52, 6); box(g, '#7a4a2a', -3, -32, 6, 32);
    person(g, -48, 0, i, warm, t, 9); person(g, 48, 0, i + 1, warm, t + 900, 2);
    [-10, 12].forEach(d => { box(g, '#fff', d - 5, -46, 10, 10); if (warm) oval(g, '#fff9', d + m * 3, -56, 3, 7); });
  } else { // sweeping and strolling
    person(g, -30, 0, i, warm, t, 1); person(g, 55 + (warm ? Math.sin(t / 1500 + i) * 40 : 0), 0, i + 1, warm, t, 0);
  }
  g.restore();
}
