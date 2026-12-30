// Dźwięk: nagrania z gry głównej, a pyrkanie ciągnika, kopyta i dzwonki powstają na żywo.
import { b64 } from './modele.js';
let A, G, szum; const B = {}, P = {}; export let glos = true; export const ustawGlos = (v) => { glos = v; if (G) G.gain.value = v ? .9 : 0; };
export async function wlacz(n) {
  if (A) { A.resume?.(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return; A = new K(); G = A.createGain(); G.gain.value = glos ? .9 : 0; G.connect(A.destination); szum = A.createBuffer(1, A.sampleRate * .4, A.sampleRate); const d = szum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  await Promise.all(n.map(async (q) => { try { B[q] = await A.decodeAudioData(b64('s-' + q).buffer); } catch {} }));
}
export const cisza = (v) => { if (A) v ? A.suspend() : A.resume(); };
export function graj(n, v = 1, r = 1) { if (!A || !B[n] || A.state !== 'running') return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = B[n]; s.playbackRate.value = r * (.96 + Math.random() * .08); g.gain.value = v; s.connect(g).connect(G); s.start(); }
export function petla(n, v, r = 1) { if (!A || !B[n]) return; let p = P[n]; if (!p) { if (v < .01) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = B[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(G); s.start(); p = P[n] = { s, g }; } p.g.gain.setTargetAtTime(v, A.currentTime, .12); p.s.playbackRate.setTargetAtTime(r, A.currentTime, .15); }
const puk = (f, dl, v, q = 1) => { if (!A || A.state !== 'running') return; const s = A.createBufferSource(), l = A.createBiquadFilter(), g = A.createGain(), t = A.currentTime; s.buffer = szum; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dl); s.connect(l).connect(g).connect(G); s.start(t, Math.random() * .2); s.stop(t + dl); };
export const pyrk = (v) => puk(95, .11, 1.5 * v, 1.4), kopyto = (v) => puk(330, .07, .8 * v, 2.5);
export function dzwonki(v) { if (!A || A.state !== 'running') return; const t = A.currentTime; for (let i = 0; i < 3; i++) { const o = A.createOscillator(), g = A.createGain(), w = t + i * .035 + Math.random() * .03; o.frequency.value = [2350, 2960, 3520, 3140][Math.random() * 4 | 0]; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(.035 * v, w + .004); g.gain.exponentialRampToValueAtTime(.0004, w + .28); o.connect(g).connect(G); o.start(w); o.stop(w + .3); } }
