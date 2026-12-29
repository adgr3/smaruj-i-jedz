// Warsztat w piwnicy: pogoda, smar wcierany palcem w płozy i miejsce na sankach. Wybór trafia do tuning.js, a stamtąd do fizyki.
import { TU, POGODY, SMARY, MIEJSCA, ustaw, pogodaDnia } from './tuning.js';
import { lb } from './jezyk.js';
const $ = (q) => document.querySelector(q), okno = $('#warsztat'), plotno = $('#t-plozy'), W = 900, H = 170, KOM = 90;
const PLOZY = [34, 104], GR = 34;                                  // góra każdej płozy i jej grubość na rysunku
let zapis, zapisz, poZmianie = () => {}, ktoreDzis = 'mroz', trze = null; const komorki = [new Uint8Array(KOM), new Uint8Array(KOM)];
const c = plotno.getContext('2d'), rdza = document.createElement('canvas'), warstwa = document.createElement('canvas'); for (const k of [rdza, warstwa, plotno]) { k.width = W; k.height = H; }
const wc = warstwa.getContext('2d');
let ziarno = 7; const los = () => (ziarno = (ziarno * 16807) % 2147483647) / 2147483647;

// płoza z boku: długa szyna z zadartym dziobem po prawej
const ksztalt = (k, y) => { k.beginPath(); k.moveTo(26, y + 4); k.lineTo(760, y + 4); k.bezierCurveTo(820, y + 4, 850, y - 6, 872, y - 26); k.lineTo(886, y - 12); k.bezierCurveTo(866, y + 18, 826, y + GR, 764, y + GR); k.lineTo(26, y + GR); k.quadraticCurveTo(12, y + GR / 2 + 2, 26, y + 4); k.closePath(); };
function malujRdze() {
  const k = rdza.getContext('2d'); for (const y of PLOZY) { k.save(); ksztalt(k, y); k.clip(); const g = k.createLinearGradient(0, y, 0, y + GR); g.addColorStop(0, '#8d9399'); g.addColorStop(.35, '#646a70'); g.addColorStop(1, '#3d4146'); k.fillStyle = g; k.fillRect(0, 0, W, H);
    for (let i = 0; i < 520; i++) { const x = los() * W, q = y - 26 + los() * (GR + 30), r = 1 + los() ** 3 * 13; k.fillStyle = `rgba(${150 + los() * 40 | 0},${66 + los() * 36 | 0},${26 + los() * 20 | 0},${.10 + los() * .34})`; k.beginPath(); k.ellipse(x, q, r * 2.2, r, 0, 0, 7); k.fill(); }
    k.strokeStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 40; i++) { const x = los() * W, q = y + los() * GR; k.beginPath(); k.moveTo(x, q); k.lineTo(x + 20 + los() * 90, q + los() * 2 - 1); k.stroke(); } k.restore(); }
}
function rysuj() { c.clearRect(0, 0, W, H); c.drawImage(rdza, 0, 0); c.save(); c.beginPath(); for (const y of PLOZY) { const p = new Path2D(); const k = { beginPath() {}, moveTo: (...a) => p.moveTo(...a), lineTo: (...a) => p.lineTo(...a), bezierCurveTo: (...a) => p.bezierCurveTo(...a), quadraticCurveTo: (...a) => p.quadraticCurveTo(...a), closePath: () => p.closePath() }; ksztalt(k, y); c.save(); c.clip(p); c.drawImage(warstwa, 0, 0); c.restore(); } c.restore(); }
const pokrycie = () => { let n = 0; for (const k of komorki) for (const v of k) n += v > 0; return n / (2 * KOM); };
function maz(x, y) {
  const s = SMARY[TU.smar]; if (!s.kol) return; const i = Math.abs(y - PLOZY[0] - GR / 2) < Math.abs(y - PLOZY[1] - GR / 2) ? 0 : 1, sr = PLOZY[i] + GR / 2; if (Math.abs(y - sr) > 38) return;
  wc.fillStyle = s.kol; for (let n = 0; n < 9; n++) { wc.globalAlpha = .10 + los() * .22; wc.beginPath(); wc.ellipse(x + (los() - .5) * 34, sr - (x > 800 ? (x - 800) * .28 : 0) + (los() - .5) * GR * 1.1, 6 + los() * 13, 2 + los() * 5, 0, 0, 7); wc.fill(); } wc.globalAlpha = 1;
  const k = x / W * KOM | 0; for (let q = k - 1; q <= k + 1; q++) if (q >= 0 && q < KOM) komorki[i][q] = 1;
}
const wyczysc = () => { wc.clearRect(0, 0, W, H); for (const k of komorki) k.fill(0); };
function calosc() { for (const y of PLOZY) for (let x = 8; x < W; x += 9) maz(x, y + GR / 2); }

function opis() {
  const p = POGODY[TU.pogoda], s = SMARY[TU.smar], m = MIEJSCA[TU.miejsce]; $('#t-pogoda').textContent = p.o; $('#t-smar').textContent = s.o; $('#t-miejsce').textContent = m.o;
  for (const b of okno.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', String(TU[b.dataset.t] === b.value)); for (const b of okno.querySelectorAll('[data-t=pogoda]')) b.querySelector('i').textContent = b.value === ktoreDzis ? 'dziś' : '';
  const q = Math.round(TU.pokrycie * 100); $('#t-ile').textContent = TU.smar === 'nic' ? 'Wybierz smar, a potem wetrzyj go w płozy.' : q < 3 ? 'Przeciągnij po obu płozach.' : q < 97 ? `Posmarowane ${q}%` : 'Obie płozy gotowe'; $('#t-szybko').hidden = TU.smar === 'nic' || q >= 97; plotno.classList.toggle('mozna', TU.smar !== 'nic');
}
function zmien(o) { ustaw(o); zapis.tuning = { smar: TU.smar, miejsce: TU.miejsce, pokrycie: TU.pokrycie }; opis(); poZmianie(); zapisz(); }
const przelicz = () => zmien({ pokrycie: pokrycie() });
/** Krótko, co było założone: „Świeczka 100%, na środku” */
export const zestaw = () => `${SMARY[TU.smar].n}${TU.smar === 'nic' ? '' : ' ' + Math.round(TU.pokrycie * 100) + '%'}, ${MIEJSCA[TU.miejsce].n.toLowerCase()}`;
export const pogoda = () => `${POGODY[TU.pogoda].n} ${POGODY[TU.pogoda].st}`;
/** Podpowiedź po zjeździe: mówi, co było nie tak, ale nie zdradza, co zadziała. */
export function uwaga() {
  const s = 1 + (SMARY[TU.smar][TU.pogoda] - 1) * TU.pokrycie, m = MIEJSCA[TU.miejsce][TU.pogoda];
  const a = TU.smar === 'nic' ? 'Sucha blacha szoruje po śniegu.' : TU.pokrycie < .6 ? 'Połowa płozy została sucha.' : s < .8 ? 'Płozy niosły jak po szkle.' : s < 1 ? 'Smar trochę pomógł, ale to nie ten.' : 'Ten smar dziś tylko przeszkadza.';
  return a + ' ' + (m < .98 ? 'Siedzisz w dobrym miejscu.' : m > 1.02 ? 'Spróbuj usiąść inaczej.' : 'Miejsce może być, ale da się lepiej.');
}
/** Tekst do wysłania znajomym. Nie zdradza smaru ani miejsca, bo to ma być zagadka. */
let ostatni = null; export const wynik = (w) => { ostatni = { m: w.m, p: w.p, pogoda: pogoda().toLowerCase(), d: new Date() }; const b = $('#b-pochwal'); b.textContent = NAPIS; b.disabled = !(w.m > 0); };
export const tekstWyniku = () => `Smaruj i jedź, ${ostatni.d.toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}, ${ostatni.pogoda}: ${ostatni.m.toFixed(1).replace('.', ',')} m i ${ostatni.p} pkt. Czym smarujesz?`;
const NAPIS = 'Pochwal się wynikiem';
async function pochwal() {
  const b = $('#b-pochwal'), adres = /\.github\.io$/.test(location.hostname) ? location.href.split(/[?#]/)[0] : '', t = tekstWyniku() + (adres ? '\n' + adres : ''); let ok = false;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; }   // zamknięte okno udostępniania to nie błąd
  try { await navigator.clipboard.writeText(t); ok = true; } catch { const p = document.createElement('textarea'); p.value = t; p.style.cssText = 'position:fixed;opacity:0'; $('#wynik').append(p); p.select(); try { ok = document.execCommand('copy'); } catch {} p.remove(); b.focus(); }
  b.textContent = ok ? 'Skopiowane, wklej znajomym' : 'Nie udało się skopiować'; setTimeout(() => { b.textContent = NAPIS; }, 2500);
}
export function otworz() { if (okno.open) return; opis(); rysuj(); document.exitPointerLock?.(); okno.showModal(); }
export function przygotuj(z, f, poZ, poZamknieciu) {
  zapis = z; zapisz = f; poZmianie = poZ; ktoreDzis = pogodaDnia(); const t = zapis.tuning || {}; ustaw({ ...t, pogoda: ktoreDzis }); malujRdze();
  // po powrocie do gry smar leży tam, gdzie był; dokładnych pociągnięć nie pamiętamy, tylko ich ilość
  if (TU.pokrycie > 0) { const ile = TU.pokrycie; for (const y of PLOZY) for (let x = 8; x < W * ile; x += 9) maz(x, y + GR / 2); ustaw({ pokrycie: pokrycie() }); }
  for (const b of okno.querySelectorAll('[data-t]')) b.addEventListener('click', () => { const k = b.dataset.t; if (TU[k] === b.value) return; if (k === 'smar') { wyczysc(); zmien({ smar: b.value, pokrycie: 0 }); rysuj(); } else zmien({ [k]: b.value }); });
  const gdzie = (e) => { let x = e.offsetX, y = e.offsetY; return [x / plotno.clientWidth * W, y / plotno.clientHeight * H]; };
  const ruch = (e) => { const [x, y] = gdzie(e), [a, b] = trze || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 12)); for (let i = 1; i <= n; i++) maz(a + (x - a) * i / n, b + (y - b) * i / n); trze = [x, y]; rysuj(); przelicz(); };
  plotno.addEventListener('pointerdown', (e) => { if (TU.smar === 'nic') return; e.preventDefault(); plotno.setPointerCapture(e.pointerId); trze = null; ruch(e); }); plotno.addEventListener('pointermove', (e) => { if (trze) ruch(e); }); for (const n of ['pointerup', 'pointercancel']) plotno.addEventListener(n, () => { trze = null; });
  $('#b-pochwal').addEventListener('click', pochwal); $('#t-szybko').addEventListener('click', () => { calosc(); rysuj(); przelicz(); }); okno.addEventListener('close', () => { trze = null; poZamknieciu(); }); opis(); poZ();
}
