// Viola, zabumba e triângulo sintetizados na hora: nenhum arquivo de áudio.
let ctx, mestre, ligado = false, passo = 0, proximo = 0, relogio;
const cordas = new Map();

// Karplus-Strong: uma corda dedilhada
function corda(f) {
  if (cordas.has(f)) return cordas.get(f);
  const sr = ctx.sampleRate, n = Math.floor(sr * 1.8), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const T = Math.round(sr / f), anel = new Float32Array(T);
  for (let i = 0; i < T; i++) anel[i] = Math.random() * 2 - 1;
  for (let i = 0, k = 0; i < n; i++, k = (k + 1) % T) {
    d[i] = anel[k] * Math.min(1, (n - i) / 4000);
    anel[k] = (anel[k] * 0.52 + anel[(k + 1) % T] * 0.48) * 0.9965;
  }
  cordas.set(f, buf); return buf;
}
const nota = (semi) => 146.83 * Math.pow(2, semi / 12); // ré

function tocar(buf, quando, vol, pan = 0) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = buf; g.gain.value = vol; p.pan.value = pan;
  s.connect(g).connect(p).connect(mestre); s.start(quando);
}
function zabumba(q, f, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(f * 1.9, q); o.frequency.exponentialRampToValueAtTime(f, q + 0.07);
  g.gain.setValueAtTime(vol, q); g.gain.exponentialRampToValueAtTime(0.001, q + 0.32);
  o.connect(g).connect(mestre); o.start(q); o.stop(q + 0.35);
}
let chiado;
function ruido(q, freq, dur, vol, sobe = 1) {
  if (!chiado) { chiado = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = chiado.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = chiado; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.9;
  f.frequency.setValueAtTime(freq, q); f.frequency.exponentialRampToValueAtTime(freq * sobe, q + dur);
  g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(vol, q + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, q + dur);
  s.connect(f).connect(g).connect(mestre); s.start(q, Math.random() * 0.5); s.stop(q + dur);
}

// baião em modo nordestino (ré mi fá# sol# lá si dó)
const BAIXO = [0, 0, 0, 10, 0, 0, 5, 10];
const MELODIA = [
  [12, null, 16, 19, null, 18, 16, null, 14, null, 16, 12, null, null, 10, null],
  [12, null, 16, 19, null, 22, 21, null, 19, null, 18, 16, null, null, 14, null],
  [24, null, 22, 21, null, 19, 21, null, 22, null, 19, 18, null, 16, 18, null],
  [19, null, 16, 14, null, 16, 12, null, 10, null, 14, 12, null, null, null, null],
];
const SEMI = 60 / 98 / 4;
function agendar() {
  while (proximo < ctx.currentTime + 0.15) {
    const s = passo % 16, comp = Math.floor(passo / 16), q = proximo + (s % 2 ? SEMI * 0.08 : 0);
    if (s === 0 || s === 3 || s === 8 || s === 11) zabumba(q, s % 8 === 0 ? 58 : 66, 0.42);
    if (s === 6 || s === 14) ruido(q, 1900, 0.05, 0.10);
    ruido(q, 8200, s % 4 === 2 ? 0.16 : 0.035, s % 4 === 2 ? 0.05 : 0.022);
    if (s % 4 === 0) tocar(corda(nota(BAIXO[(comp % 2) * 4 + s / 4] - 12)), q, 0.42, -0.15);
    if (s % 2 === 1) tocar(corda(nota([0, 4, 7][(s >> 1) % 3] + 12)), q, 0.1, 0.4);
    const m = MELODIA[comp % 4][s];
    if (m !== null && (comp >> 2) % 3 !== 2) { tocar(corda(nota(m)), q, 0.36, 0.1); tocar(corda(nota(m) * 1.003), q + 0.008, 0.2, 0.25); }
    proximo += SEMI; passo++;
  }
}

export function alternar() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createGain(); mestre.gain.value = 0;
    const c = ctx.createDynamicsCompressor(); mestre.connect(c).connect(ctx.destination);
  }
  ligado = !ligado; ctx.resume();
  mestre.gain.cancelScheduledValues(ctx.currentTime);
  mestre.gain.setTargetAtTime(ligado ? 0.5 : 0, ctx.currentTime, 0.12);
  clearInterval(relogio);
  if (ligado) { proximo = ctx.currentTime + 0.1; passo = 0; relogio = setInterval(agendar, 40); }
  return ligado;
}
export function papel() { if (ligado) { ruido(ctx.currentTime, 900, 0.55, 0.35, 3.2); ruido(ctx.currentTime + 0.42, 2600, 0.12, 0.2, 0.5); } }
export function sopro() { if (ligado) ruido(ctx.currentTime, 380, 1.3, 0.45, 2.6); }
document.addEventListener('visibilitychange', () => { if (ctx && ligado) document.hidden ? ctx.suspend() : ctx.resume(); });
