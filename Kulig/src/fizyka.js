// Fizyka kuligu: zaprzęg jedzie po trasie, sanki wiszą na linie, która umie tylko ciągnąć. Bez przeglądarki.
import { punkt, obok, zakret, gdzie, wysokosc, DL, META } from './trasa.js';
export const ZAPRZEGI = {
  maluch: { n: 'Maluch', v: 9.2, przysp: 2.6, ham: 4.6, hak: 1.75, lina: 6.2, start: 60, zasieg: 4.6, dzieci: 0, szarp: 1, ham_co: 150 },
  ciagnik: { n: 'Ciągnik', v: 7.1, przysp: 1.3, ham: 2.6, hak: 1.9, lina: 3.6, start: 400, zasieg: 4.2, dzieci: 2, szarp: .25, ham_co: 190 },
  konie: { n: 'Konie', v: 8.1, przysp: 1.8, ham: 2.8, hak: 1.5, lina: 5.0, start: 300, zasieg: 4.0, dzieci: 0, szarp: .5, ham_co: 170 },
};
const G = 9.81, kat = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, zb = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
/** Poziom trudności: prędkość, chwiejność, odstęp między hamowaniami, odstęp między zgubami (s) */
export const POZIOMY = { latwy: { v: 1, zle: 1, wraca: 1, ham: 1, zguby: 17, sciag: 1 }, trudny: { v: 1.2, zle: 1.2, wraca: .95, ham: .7, zguby: 9, sciag: 1.08 } };
class Sanki { constructor(x, z, k) { Object.assign(this, { x, z, k, vx: 0, vz: 0, y: 0, vy: 0, lot: 0, skret: 0, przechyl: 0, chwieje: 0, naciag: 0, bok: 0, hak: .55 }); } get v() { return Math.hypot(this.vx, this.vz); } }
export class Kulig {
  constructor(id, rzeczy, poziom = 'latwy') {
    this.P = POZIOMY[poziom]; this.luzne = []; this.kule = []; this.zguba = 7; this.seria = 0; this.seriaT = 0; this.pocztowki = 0; this.trzask = 0; this.kulBy = 0;
    const C = this.C = ZAPRZEGI[id]; this.id = id; this.rzeczy = rzeczy.map((o) => ({ ...o, jest: true })); this.s = C.start; this.vz = 0; this.t = 0; this.stan = 'jedzie'; this.hamuje = 0; this.nast = C.start + 95; this.upadki = 0; this.punkty = 0; this.mandarynki = 0; this.skoki = 0; this.balwany = 0; this.wezyk = 0; this.zd = []; this.placki = []; this.nastPlacek = 6; this.od = C.start;
    this.lancuch = []; this.ustaw();
  }
  zaczep() { const [x, z, k] = punkt(this.s); return [x - Math.sin(k) * this.C.hak, z - Math.cos(k) * this.C.hak]; }
  dlugosc(i) { return i === 0 ? this.C.lina : 2.5; }
  ustaw() { this.lancuch = []; let s = this.s - this.C.hak; for (let i = 0; i <= this.C.dzieci; i++) { s -= this.dlugosc(i) * .97 + (i ? 1.1 : .55); const [x, z, k] = punkt(s), q = new Sanki(x, z, k); q.y = wysokosc(x, z, { s, d: 0 }); q.s = s; q.d = 0; this.lancuch.push(q); } }
  get ja() { return this.lancuch[this.lancuch.length - 1]; }
  zdarz(t, o) { this.zd.push({ t, ...o }); }
  /** skret: -1 (lewo) .. 1 (prawo), nogi: 0..1 */
  krok(dt, skret, nogi) {
    this.t += dt; const C = this.C;
    if (this.stan === 'lezy') { this.vz = Math.max(0, this.vz - C.ham * dt); this.s += this.vz * dt; const j = this.ja, f = Math.exp(-1.6 * dt); j.vx *= f; j.vz *= f; j.x += j.vx * dt; j.z += j.vz * dt; this.pion(j, dt); this.lezy -= dt; for (let i = 0; i < this.lancuch.length - 1; i++) this.sanki(i, dt, 0, .4); if (this.lezy <= 0) { if (this.upadki >= 3) { this.stan = 'koniec'; this.zdarz('koniec'); } else { this.vz = 0; this.ustaw(); this.stan = 'jedzie'; this.nietykalny = 2.5; this.hamuje = 0; this.nast = this.s + 70; this.zdarz('wraca'); } } return; }
    if (this.stan === 'koniec') return;
    // zaprzęg
    const post = (this.s - this.od) / (META - this.od), V = C.v * this.P.v * (.92 + .36 * post); let cel = V * (1 - Math.min(.38, Math.abs(zakret(this.s + 8)) * 9)) * (1 + .06 * Math.sin(this.t * .7)); const doMety = META - this.s;
    if (this.stan === 'meta' || doMety < 26) cel = Math.max(0, Math.min(cel, doMety * .42));
    if (this.s > this.nast && doMety > 80 && Math.abs(zakret(this.s + 10)) < .02) { this.hamuje = 2.3; this.nast = this.s + C.ham_co * this.P.ham * (.75 + .5 * Math.abs(Math.sin(this.s))); this.zdarz('hamuje'); }
    if (this.hamuje > 0) { this.hamuje -= dt; cel = V * .3; if (this.hamuje <= 0) this.zdarz('gaz'); }
    const a = Math.max(-C.ham * this.P.v, Math.min(C.przysp * this.P.v, (cel - this.vz) * 3)) * (1 + (cel > this.vz + .5 ? C.szarp * .5 * Math.max(0, Math.sin(this.t * 5)) : 0)); this.vz = Math.max(0, this.vz + a * dt); this.s = Math.min(META, this.s + this.vz * dt);
    if (this.nietykalny > 0) this.nietykalny -= dt;
    for (let i = 0; i < this.lancuch.length; i++) { const moje = i === this.lancuch.length - 1; this.sanki(i, dt, moje ? skret : .12 * Math.sin(this.t * .9 + i * 2), moje ? nogi : (this.vz < this.lancuch[i].v - .6 ? .8 : 0)); }
    const j = this.ja; if (this.vz > 1) { const w = Math.max(0, Math.abs(j.d) - 1.5); if (j.lot <= 0) this.wezyk += w * j.v * dt * .35; }
    if (this.id === 'konie' && this.vz > 3 && (this.nastPlacek -= dt) < 0) { this.nastPlacek = 6 + 5 * Math.abs(Math.sin(this.s * 7)); const o = 1.1 * Math.sin(this.s * 3), [x, z, k] = punkt(this.s + 3); this.placki.push({ t: 'placek', x: x - Math.cos(k) * o, z: z + Math.sin(k) * o, s: this.s + 3, d: o, r: .42, jest: true }); this.zdarz('placek'); }
    // kto cały czas ryje nogami, ten zrywa linę
    if (nogi > .5 && this.hamuje <= 0 && this.vz > 3 && this.ja.naciag > 1.2) { const b = this.trzask; this.trzask += dt / 3.2; if (b < .5 && this.trzask >= .5) this.zdarz('trzeszczy'); if (this.trzask >= 1) { this.trzask = 0; this.wywrotka('lina'); } } else this.trzask = Math.max(0, this.trzask - dt * .6);
    if (this.seriaT > 0 && (this.seriaT -= dt) <= 0) this.seria = 0;
    this.atrakcje(dt); this.zderzenia(dt);
    if (this.stan === 'jedzie' && this.s >= META - .6 && this.vz < .35) { this.stan = 'koniec'; this.naMecie = true; this.zdarz('meta'); }
  }
  pion(j, dt) { const g = gdzie(j.x, j.z, j.s); j.s = g.s; j.d = g.d; const h = wysokosc(j.x, j.z, g); if (j.lot > 0 || j.vy > 0) { j.vy -= G * dt; j.y += j.vy * dt; j.lot += dt; if (j.y <= h && j.vy <= 0) { j.y = h; const t = j.lot; j.lot = 0; j.vy = 0; return t; } } else j.y = h; return 0; }
  sanki(i, dt, skret, nogi) {
    const j = this.lancuch[i], [hx, hz] = i ? [this.lancuch[i - 1].x - Math.sin(this.lancuch[i - 1].k) * .55, this.lancuch[i - 1].z - Math.cos(this.lancuch[i - 1].k) * .55] : this.zaczep(), L = this.dlugosc(i), px = j.x + Math.sin(j.k) * j.hak, pz = j.z + Math.cos(j.k) * j.hak;
    let dx = hx - px, dz = hz - pz; const d = Math.hypot(dx, dz) || 1e-6; dx /= d; dz /= d; const zak = i ? this.lancuch[i - 1] : null, tk = punkt(this.s)[2], wx = zak ? zak.vx : Math.sin(tk) * this.vz, wz = zak ? zak.vz : Math.cos(tk) * this.vz;
    let F = 0; if (d > L) F = Math.max(0, Math.min(34, (d - L) * 70 + ((wx - j.vx) * dx + (wz - j.vz) * dz) * 9)); j.naciag = zb(j.naciag, F, 14, dt); j.luz = Math.max(0, L - d); j.lina = d;
    j.skret = zb(j.skret, skret, 7, dt); j.vx += dx * F * dt; j.vz += dz * F * dt;
    const zero = j.lot <= 0, kl = Math.atan2(dx, dz), v = j.v;
    if (zero) {
      // sanki ustawiają się za liną, a wychylenie ciała odchyla je w bok
      const kier = v > .8 ? Math.atan2(j.vx, j.vz) : j.k, cel = (F > .4 ? kl : kier) - j.skret * .62, w = Math.min(1, v / 3); j.k = kat(j.k + kat(cel - j.k) * (1 - Math.exp(-(2.2 + 2.6 * w) * dt)));
      const fx = Math.sin(j.k), fz = Math.cos(j.k), pr = j.vx * fx + j.vz * fz, bo = j.vx * -fz + j.vz * fx; let np = pr - Math.sign(pr) * Math.min(Math.abs(pr), (.5 + nogi * 4.4 + (Math.abs(j.d) > 5.6 ? .9 : 0)) * dt); np *= 1 - .012 * dt * Math.abs(np); const nb = bo * Math.exp(-(j.slisko > 0 ? .55 : 3.1 + nogi * 2) * dt); j.vx = fx * np - fz * nb; j.vz = fz * np + fx * nb; j.bok = nb;
      // równowaga: lina ciągnie w bok, ciało musi ciągnąć w drugą stronę
      const qb = F * (dx * -fz + dz * fx), prz = Math.max(-1.6, Math.min(1.6, qb * .125 * this.P.sciag + j.skret * .62 + nb * .09)); j.przechyl = zb(j.przechyl, prz, 6, dt);
    } else j.przechyl = zb(j.przechyl, j.skret * .8, 3, dt);
    const zle = Math.abs(j.przechyl) - .7; j.chwieje = Math.max(0, Math.min(1.2, j.chwieje + (zle > 0 ? zle * 3.4 * this.P.zle : -.75 * this.P.wraca - nogi * .5) * dt));
    j.x += j.vx * dt; j.z += j.vz * dt; const lot = this.pion(j, dt);
    if (i === this.lancuch.length - 1) { if (lot > .18) { const p = Math.round(lot * 100); this.skoki++; this.punkty += p; j.chwieje += Math.abs(j.przechyl) * .45; this.zdarz('ladowanie', { p, lot }); } if (this.stan === 'jedzie' && j.chwieje >= 1) this.wywrotka(Math.abs(j.d) > 5 ? 'szeroko' : 'przechyl'); if (this.stan === 'jedzie' && this.t > 2 && zero && !i && d + j.hak < 1.35 && v > this.vz + 1.1) { const sz = v - this.vz; j.vx = wx * .9; j.vz = wz * .9; if (sz > 3.6) this.wywrotka('zderzak'); else if (!(this.puk > this.t)) { this.puk = this.t + 1; j.chwieje += .3; this.zdarz('stuk'); } } }
    else j.chwieje = Math.min(.6, j.chwieje);
  }
  /** rzeczy, które się ruszają: zguby spadające z zaprzęgu, śnieżki i dziki */
  atrakcje(dt) {
    const j = this.ja, kl = (a, m) => Math.max(-m, Math.min(m, a));
    if (this.vz > 4 && META - this.s > 60 && (this.zguba -= dt) < 0) { const x = Math.abs(Math.sin(this.s * 12.9898) * 43758.5453) % 1; this.zguba = this.P.zguby * (.7 + x * .6); const o = { t: x < .36 ? 'paczka' : 'graty', s: this.s - this.C.hak - .5, d: kl(j.d * .75 + (x - .5) * 1.2, 2), v: this.vz * .72, r: .42, jest: true, wys: 1.1, obr: 0 }; this.luzne.push(o); this.zdarz('zguba', { o }); }
    for (const o of this.luzne) { o.v = Math.max(0, o.v - 2.4 * dt); o.s += o.v * dt; o.obr += o.v * dt; o.wys = Math.max(0, o.wys - 2.6 * dt); [o.x, o.z] = obok(o.s, o.d); }
    if (this.luzne.length > 6) this.luzne.shift();
    for (const o of this.rzeczy) {
      if (o.t === 'dzieciak' && o.kul > 0 && o.s - j.s < 17 && o.s - j.s > 5 && !(o.raz > this.t)) { o.kul--; o.raz = this.t + .75; o.rzut = this.t; const T = .95, y = wysokosc(o.x, o.z) + 1.3, cx = j.x + j.vx * T, cz = j.z + j.vz * T, cy = wysokosc(cx, cz) + .65; this.kule.push({ x: o.x, y, z: o.z, vx: (cx - o.x) / T, vz: (cz - o.z) / T, vy: (cy - y) / T + G * T / 2, t: 0 }); this.zdarz('rzut'); }
      if (o.t === 'dzik') { if (!o.biegnie && !o.byl && this.s > o.s + 1.2 && this.s < o.s + 8) { o.biegnie = -Math.sign(o.d); this.zdarz('dzik'); } if (o.biegnie) { o.d += o.biegnie * 5.6 * dt; [o.x, o.z] = obok(o.s, o.d); if (Math.abs(o.d) > 14) { o.biegnie = 0; o.byl = true; o.jest = false; } } }
    }
    this.kule = this.kule.filter((k) => { k.t += dt; k.vy -= G * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; if (this.stan === 'jedzie' && Math.hypot(k.x - j.x, k.z - j.z) < .55 && Math.abs(k.y - j.y - .6) < .75) { j.chwieje += .42; j.skret += Math.sign(k.vx * -Math.cos(j.k) + k.vz * Math.sin(j.k)) * .5; this.kulBy++; this.seria = 0; this.zdarz('trafiony', { k }); return false; } if (k.y < wysokosc(k.x, k.z)) { this.zdarz('pudlo', { k }); return false; } return true; });
  }
  wywrotka(p) { if (this.nietykalny > 0) { this.ja.chwieje = .6; return; } this.upadki++; this.seria = 0; this.trzask = 0; this.stan = 'lezy'; this.lezy = 3.1; this.ja.chwieje = 0; this.zdarz('wywrotka', { p }); }
  zderzenia() {
    const j = this.ja, lez = j.y - wysokosc(j.x, j.z, j); if (j.slisko > 0) j.slisko -= 1 / 60; for (const o of [...this.rzeczy, ...this.placki, ...this.luzne]) {
      if (!o.jest || Math.abs(o.s - j.s) > 6) continue; const q = Math.hypot(o.x - j.x, o.z - j.z);
      if (o.t === 'mandarynka') { if (q < .95 && Math.abs((o.wys || .25) - lez - .35) < .85) { o.jest = false; this.mandarynki++; this.seria = Math.min(5, this.seriaT > 0 ? this.seria + (this.mandarynki % 3 === 0 ? 1 : 0) : 1); this.seriaT = 4.5; this.punkty += 50 * Math.max(1, this.seria); this.zdarz('mandarynka', { o }); } continue; }
      if (o.t === 'pocztowka') { if (q < 1.05 && lez < 1.2) { o.jest = false; this.pocztowki++; this.punkty += 150; this.zdarz('pocztowka', { o }); } continue; }
      if (o.t === 'dzieciak') continue;
      if (q > o.r + .38 || lez > .8) continue;
      if (o.t === 'zaspa') { if (j.lot <= 0 && !(o.raz > this.t) && j.v > 2.5) { o.raz = this.t + 2; j.vy = 1.5 + j.v * .24; j.lot = .001; this.zdarz('zaspa', { o }); } }
      else if (o.t === 'lod') { if (j.lot <= 0) { if (!(j.slisko > 0)) this.zdarz('lod'); j.slisko = .25; } }
      else if (o.t === 'paczka') { o.jest = false; this.punkty += 200; this.zdarz('paczka', { o }); }
      else if (o.t === 'graty') { o.jest = false; j.vx *= .6; j.vz *= .6; j.chwieje += this.P.zle > 1 ? .7 : .4; this.seria = 0; this.zdarz('graty', { o }); }
      else if (o.t === 'dzik') { if (this.stan === 'jedzie' && o.biegnie) this.wywrotka('dzik'); }
      else if (o.t === 'balwan') { o.jest = false; this.balwany++; this.punkty += 75; j.vx *= .7; j.vz *= .7; j.chwieje += .28; this.zdarz('balwan', { o }); }
      else if (o.t === 'placek') { o.jest = false; j.vx *= .75; j.vz *= .75; j.chwieje += .2; this.punkty = Math.max(0, this.punkty - 30); this.zdarz('fuj', { o }); }
      else if (o.t === 'belka' && this.stan === 'jedzie') { o.jest = false; j.vx *= .3; j.vz *= .3; this.zdarz('belka', { o }); this.wywrotka('belka'); }
    }
    if (this.stan === 'jedzie' && Math.abs(j.d) > 7.6) this.wywrotka('drzewo');
  }
  get metry() { return Math.max(0, Math.round(this.s - this.od)); }
  get wynik() { return Math.round(this.metry + this.punkty + this.wezyk); }
}
