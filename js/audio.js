// Festival music and effects, all synthesised with Web Audio.
let ctx, out, noise, master, muted = false;
export function initAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    out.connect(master).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  ctx.resume();
}
export const now = () => ctx.currentTime;
export const latency = () => ctx.outputLatency || ctx.baseLatency || 0;

function tone(freq, t, len, vol, type = 'triangle', slide) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + len);
}
function hiss(t, len, vol, freq) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(out);
  s.start(t); s.stop(t + len);
}
export function play(type, t = ctx.currentTime) {
  if (type === 'drum') { tone(160, t, 0.3, 0.9, 'sine', 45); hiss(t, 0.08, 0.3, 900); }
  else if (type === 'bell') [1047, 1568, 2637].forEach((f, i) => tone(f, t, 0.6, 0.25 / (i + 1), 'sine'));
  else if (type === 'bad') tone(150, t, 0.35, 0.25, 'sawtooth', 70);
  else if (type === 'roar') { tone(90, t, 0.9, 0.4, 'sawtooth', 40); hiss(t, 0.9, 0.5, 250); }
  else if (type === 'cheer') hiss(t, 1.1, 0.25, 1600);
}
// One half-beat of an original folk dance tune; more layers join with the streak.
const TUNE = [0, 4, 7, 4, 9, 7, 4, 2, 5, 9, 12, 9, 7, 4, 2, 4];
const BASS = [131, 131, 175, 196];
export function music(step, t, level) {
  const bass = BASS[Math.floor(step / 8) % 4];
  if (step % 2 === 0) tone(step % 4 ? bass * 1.5 : bass, t, 0.25, 0.22);
  else hiss(t, 0.05, 0.12, 6000);
  const f = 523 * 2 ** (TUNE[step % 16] / 12);
  tone(f, t, 0.22, 0.07, 'square');
  if (level > 0) tone(f * 1.006, t, 0.28, 0.05, 'sawtooth');
  if (level > 1 && step % 2 === 0) tone(f / 2, t, 0.3, 0.1);
}
// The monster's laugh.
const evil = new Audio('assets/laugh.mp3');
export function laugh() {
  evil.currentTime = 0;
  evil.play().catch(() => {});
}
export function pauseAudio(hidden) {
  if (hidden) { evil.pause(); ctx?.suspend(); } else ctx?.resume();
}
export function toggleMute() {
  muted = !muted;
  evil.muted = muted;
  if (master) master.gain.value = muted ? 0 : 1;
  return muted;
}
