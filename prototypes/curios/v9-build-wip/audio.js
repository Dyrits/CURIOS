// ---------------------------------------------------------------- audio
let AC = null, master, noiseBuf;
function ensureAudio() {
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = AC.createGain(); master.gain.value = 0.6; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rand() * 2 - 1;
  }
  if (AC.state === 'suspended') AC.resume();
  master.gain.value = settings.sound ? 0.6 : 0;
}
function tone(f, dur, type = 'sine', vol = 0.15, when = 0, f2 = 0) {
  if (!AC || !settings.sound) return;
  const t = (when || AC.currentTime) + 0.001, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, type, freq, q = 1, when = 0) {
  if (!AC || !settings.sound) return;
  const t = (when || AC.currentTime) + 0.001, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; s.playbackRate.value = 0.8 + rand() * 0.4;
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t, rand() * 0.5); s.stop(t + dur + 0.02);
}
const semi = n => Math.pow(2, n / 12);
const sfx = {
  clack(v = 1) { noise(0.045, 0.26 * v, 'bandpass', 1500 + rand() * 1600, 2.5); tone(160 + rand() * 60, 0.05, 'triangle', 0.1 * v); },
  select() { tone(988, 0.05, 'triangle', 0.07); },
  unselect() { tone(740, 0.05, 'triangle', 0.06); },
  chip(n) { tone(587 * semi(n), 0.12, 'triangle', 0.12); tone(1174 * semi(n), 0.07, 'sine', 0.04); },
  mult(n) { tone(392 * semi(n), 0.16, 'sine', 0.1); tone(784 * semi(n), 0.1, 'triangle', 0.05); },
  xmult(n) { if (!AC) return; [0, 4, 7, 12].forEach((k, i) => tone(523 * semi(n + k), 0.3, 'triangle', 0.05, AC.currentTime + i * 0.035)); },
  coin() { if (!AC) return; tone(1568, 0.08, 'sine', 0.07); tone(2093, 0.18, 'sine', 0.06, AC.currentTime + 0.06); },
  bell() { if (!AC) return; [0, 7, 12].forEach((k, i) => tone(880 * semi(k), 0.5, 'sine', 0.06, AC.currentTime + i * 0.06)); },
  nope() { tone(200, 0.18, 'square', 0.04, 0, 130); },
  score() { tone(262, 0.4, 'triangle', 0.06, 0, 1046); },
  applause(n = 1) { if (!AC || !settings.sound) return; const k = Math.round(14 + 20 * n); for (let i = 0; i < k; i++) noise(0.03, 0.05 + rand() * 0.05, 'bandpass', 1200 + rand() * 1800, 1.4, AC.currentTime + rand() * (0.5 + n * 0.6)); },
  win() { if (!AC) return; [0, 4, 7, 12, 16, 19].forEach((k, i) => tone(523 * semi(k), 0.4, 'triangle', 0.09, AC.currentTime + i * 0.08)); },
  lose() { if (!AC) return; [0, -3, -7, -12].forEach((k, i) => tone(330 * semi(k), 0.55, 'sawtooth', 0.04, AC.currentTime + i * 0.2)); },
  shatter() { noise(0.35, 0.22, 'highpass', 4000, 0.7); },
  whoosh() { noise(0.4, 0.1, 'bandpass', 900, 0.8); },
};
addEventListener('pointerdown', ensureAudio, { once: true });
