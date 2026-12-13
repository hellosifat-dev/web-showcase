// node make-music.mjs <lofi|cinematic|house> <seconds> <out.wav> [semitones=0] [tempo=1] [start-chord=0]
// Original background music for the reels, synthesised from scratch (no samples, nothing to license).
import { writeFileSync } from 'node:fs';
const [style = 'lofi', secs = '17.6', out = 'music.wav', semi = '0', tempo = '1', turn = '0'] = process.argv.slice(2);
const spin = (a) => a.slice(+turn % a.length).concat(a.slice(0, +turn % a.length));
const SR = 44100, DUR = +secs, N = Math.ceil(SR * DUR), TAU = Math.PI * 2;
const bus = () => [new Float32Array(N), new Float32Array(N)];
const dry = bus(), wet = bus(), drums = bus();
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const hz = (m) => 440 * 2 ** ((m + +semi - 69) / 12);
function put(b, t, len, pan, fn) {
  const s0 = Math.floor(t * SR), n = Math.floor(len * SR); const l = Math.cos((pan + 1) * Math.PI / 4), r = Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < n; i++) { const k = s0 + i; if (k < 0) continue; if (k >= N) break; const v = fn(i / SR); b[0][k] += v * l; b[1][k] += v * r; }
}
// instruments
const keys = (t, m, g, len = 1.6, pan = 0, bright = 1) => { const f = hz(m);
  const fn = (x) => { const e = Math.exp(-x * 2.6 / len) * Math.min(1, x * 250) * Math.min(1, Math.max(0, (len - x) * 12)); const mod = Math.sin(TAU * f * x) * 1.1 * bright * Math.exp(-x * 5) + Math.sin(TAU * f * 14 * x) * 0.1 * bright * Math.exp(-x * 24); return g * e * (Math.sin(TAU * f * x + mod) + 0.22 * Math.sin(TAU * f * 2.002 * x) * Math.exp(-x * 4)); };
  put(dry, t, len, pan, fn); put(wet, t, len, -pan, (x) => fn(x) * 0.5); };
const pad = (t, m, g, len, cut = 900) => [-0.7, 0.7].forEach((pan, side) => { const f = hz(m); const ph = [0.1, 0.4, 0.8]; let y1 = 0, y2 = 0; const a = 1 - Math.exp(-TAU * cut / SR);
  put(wet, t, len, pan, (x) => { let s = 0; for (let k = 0; k < 3; k++) { ph[k] += f * (1 + (k - 1) * 0.0035 + (side ? 0.0011 : 0)) / SR; ph[k] -= Math.floor(ph[k]); s += ph[k] * 2 - 1; } y1 += a * (s / 3 - y1); y2 += a * (y1 - y2); return g * y2 * Math.min(1, x / (len * 0.25)) * Math.min(1, (len - x) / (len * 0.25)); }); });
const bass = (t, m, g, len) => { const f = hz(m); put(dry, t, len, 0, (x) => g * Math.min(1, x * 120) * Math.min(1, (len - x) * 40) * Math.exp(-x * 0.9) * Math.tanh(1.5 * (Math.sin(TAU * f * x) + 0.28 * Math.sin(TAU * 2 * f * x)))); };
const kicks = [];
const kick = (t, g) => { kicks.push(t); put(drums, t, 0.34, 0, (x) => g * Math.exp(-x * 13) * Math.sin(TAU * (47 * x + 5.2 * (1 - Math.exp(-x * 32))))); };
const noise = (t, g, len, decay, pan, hp) => { let p = 0, q = 0; put(drums, t, len, pan, (x) => { const w = rnd(); q = hp * (q + w - p); p = w; return g * q * Math.exp(-x * decay); }); };
const hat = (t, g, open) => noise(t, g, open ? 0.2 : 0.06, open ? 16 : 70, 0.25, 0.35);
const snare = (t, g) => { noise(t, g * 0.8, 0.22, 20, -0.08, 0.75); put(drums, t, 0.14, 0, (x) => g * 0.5 * Math.exp(-x * 26) * Math.sin(TAU * 190 * x)); };
// arrangement
let duck = 0, roomMix = 0.3;
if (style === 'lofi') { // warm, relaxed, swung: ii-V-I-vi in C
  const b = 60 / 86 / +tempo, ch = [[50, 60, 65, 69, 76], [43, 59, 65, 69, 76], [48, 59, 64, 67, 74], [45, 60, 64, 67, 71]]; duck = 0.22; roomMix = 0.28;
  const mel = [[0, 81], [1.5, 79], [2, 76], [3.5, 74], [4.5, 76], [6, 79], [7.5, 81], [8, 83], [9.5, 79], [11, 76], [12, 72], [13.5, 74], [14, 76]];
  for (let bar = 0; bar * 4 * b < DUR; bar++) { const t = bar * 4 * b, c = ch[bar % 4];
    c.slice(1).forEach((m, i) => { keys(t + i * 0.018, m, 0.10, 2 * b, (i - 1.5) * 0.3, 0.7); keys(t + 2.58 * b + i * 0.014, m, 0.075, 1.3 * b, (i - 1.5) * 0.3, 0.6); pad(t, m - 12, 0.05, 4 * b, 600); });
    bass(t, c[0] - 12, 0.3, 1.4 * b); bass(t + 2.58 * b, c[0] - 12, 0.24, 1.1 * b);
    if (bar > 0) { kick(t, 0.75); kick(t + 2.58 * b, 0.6); snare(t + b, 0.24); snare(t + 3 * b, 0.26); for (let i = 0; i < 8; i++) hat(t + (i / 2 + (i % 2 ? 0.08 : 0)) * b, i % 2 ? 0.05 : 0.085); } }
  mel.forEach(([x, m], i) => keys((x + 4) * b, m, 0.085, 1.3 * b, i % 2 ? 0.35 : -0.35, 0.9)); mel.slice(0, 5).forEach(([x, m]) => keys((x + 20) * b, m, 0.08, 1.3 * b, 0.2, 0.9));
} else if (style === 'cinematic') { // slow build: vi-IV-I-V in D with a pulsing arpeggio
  const b = 60 / 84 / +tempo, ch = [[47, 59, 62, 66], [43, 59, 62, 67], [50, 57, 62, 66], [45, 57, 61, 64]]; duck = 0.15; roomMix = 0.5;
  for (let bar = 0; bar * 4 * b < DUR; bar++) { const t = bar * 4 * b, c = ch[bar % 4], up = Math.min(1, 0.45 + bar * 0.14);
    c.slice(1).forEach((m) => { pad(t - 0.15, m, 0.10 * up, 4 * b + 0.5, 500 + bar * 220); pad(t - 0.15, m + 12, 0.035 * up, 4 * b + 0.5, 900 + bar * 260); });
    bass(t, c[0] - 12, 0.24 * up, 3.8 * b);
    for (let i = 0; i < 16; i++) keys(t + i * b / 4, c[1 + [0, 1, 2, 1][i % 4]] + 12 + (i % 8 > 5 ? 12 : 0), (i % 4 ? 0.04 : 0.06) * up, 0.9 * b, Math.sin(i * 0.8) * 0.5, 0.6);
    keys(t, c[3] + 12, 0.11, 2.6 * b, 0, 0.8); keys(t + 2 * b, c[2] + 12, 0.09, 2 * b, 0, 0.8);
    if (bar >= 2) { kick(t, 0.6); kick(t + 2 * b, 0.5); for (let i = 0; i < 8; i++) hat(t + i * b / 2, i % 2 ? 0.03 : 0.015); if (bar >= 3) snare(t + 3 * b, 0.14); } }
} else { // house: bright, bouncy, four on the floor: I-vi-IV-V in F
  const b = 60 / 120 / +tempo, ch = [[41, 57, 60, 64], [38, 57, 60, 65], [46, 58, 62, 65], [48, 58, 62, 64]]; duck = 0.45; roomMix = 0.24;
  const st = [0, 0.75, 1.5, 2.5, 3.25], bl = [0.5, 1.5, 2.5, 3, 3.5];
  for (let bar = 0; bar * 4 * b < DUR; bar++) { const t = bar * 4 * b, c = ch[Math.floor(bar / 1) % 4], full = bar >= 1;
    st.forEach((x, k) => c.slice(1).forEach((m, i) => keys(t + x * b, m + 12, k ? 0.075 : 0.095, 0.55 * b, (i - 1) * 0.45, 1.2)));
    c.slice(1).forEach((m) => pad(t, m, 0.05, 4 * b, 1400));
    bl.forEach((x, i) => bass(t + x * b, c[0] - (i === 3 ? 0 : 12) + (c[0] < 43 ? 0 : 0), 0.27, 0.42 * b));
    for (let i = 0; i < 4; i++) { if (full || i % 2 === 0) kick(t + i * b, 0.85); if (full) { hat(t + (i + 0.5) * b, 0.1, true); hat(t + i * b, 0.035); hat(t + (i + 0.25) * b, 0.03); if (i % 2) snare(t + i * b, 0.24); } }
    if (bar >= 2) [[0, 0], [0.75, 2], [1.5, 1], [2.25, 2], [3, 0], [3.5, 1]].forEach(([x, n], i) => keys(t + x * b, c[1 + n] + 24, 0.05, 0.8 * b, i % 2 ? 0.5 : -0.5, 1.1)); }
}
// small stereo reverb on the wet bus
const rev = bus();
[0, 1].forEach((c) => { const inp = wet[c], o = rev[c];
  [1557, 1617, 1491, 1422, 1277, 1356].forEach((d0) => { const d = d0 + c * 23, buf = new Float32Array(d); let p = 0, lp = 0; for (let i = 0; i < N; i++) { const y = buf[p]; lp = y * 0.65 + lp * 0.35; buf[p] = inp[i] + lp * 0.83; p = (p + 1) % d; o[i] += y / 6; } });
  [225, 556].forEach((d) => { const buf = new Float32Array(d); let p = 0; for (let i = 0; i < N; i++) { const y = buf[p], x = o[i]; buf[p] = x + y * 0.5; o[i] = y - x * 0.5; p = (p + 1) % d; } }); });
// mix: music ducks under the kick, short fade in, fade out at the end
const env = new Float32Array(N).fill(1); kicks.forEach((t) => { const s = Math.floor(t * SR); for (let i = 0; i < SR * 0.3 && s + i < N; i++) env[s + i] = Math.min(env[s + i], 1 - duck * (1 - i / (SR * 0.3)) ** 2); });
const L = new Float32Array(N), R = new Float32Array(N); let peak = 0;
for (let i = 0; i < N; i++) { const f = Math.min(1, i / (SR * 0.02)) * Math.min(1, (N - i) / (SR * 1.4));
  [L, R].forEach((o, c) => { const v = Math.tanh(1.25 * (env[i] * (dry[c][i] + wet[c][i] * 0.55 + rev[c][i] * roomMix) + drums[c][i] * 0.75)) * f; o[i] = v; peak = Math.max(peak, Math.abs(v)); }); }
const pcm = Buffer.alloc(44 + N * 4); pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { pcm.writeInt16LE(Math.round(L[i] / peak * 29000), 44 + i * 4); pcm.writeInt16LE(Math.round(R[i] / peak * 29000), 46 + i * 4); }
writeFileSync(out, pcm); console.log(style, DUR + 's', 'peak before normalise', peak.toFixed(2));
