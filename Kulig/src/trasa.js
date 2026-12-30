// Trasa kuligu, teren i rozstawienie rzeczy. Czyste liczby, bez przeglądarki: korzysta z tego gra i test.
export const los = (z) => { let a = z >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const PKT = [[0, 60], [0, 0], [4, -110], [46, -205], [130, -250], [222, -236], [286, -300], [272, -392], [176, -440], [66, -428], [-50, -468], [-160, -436], [-212, -330], [-160, -236], [-96, -160], [-128, -66], [-226, -34], [-300, 40], [-310, 120]];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function krzywa() {   // Catmull-Rom, potem falowanie w lesie, potem równe odstępy co metr
  const g = []; for (let i = 0; i < PKT.length - 1; i++) { const [a, b, c, d] = [PKT[Math.max(0, i - 1)], PKT[i], PKT[i + 1], PKT[Math.min(PKT.length - 1, i + 2)]]; for (let k = 0; k < 60; k++) { const t = k / 60, f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); g.push([f(0), f(1)]); } }
  const rowno = (p, k) => { const w = [p[0]]; let r = 0; for (let i = 1; i < p.length; i++) { let [x, z] = p[i - 1]; const dx = p[i][0] - x, dz = p[i][1] - z, l = Math.hypot(dx, dz); let q = k - r; while (q <= l) { w.push([x + dx * q / l, z + dz * q / l]); q += k; } r = l - (q - k); } return w; };
  const a = rowno(g, 1), n = a.length, b = a.map(([x, z], i) => { const p = a[Math.max(0, i - 2)], q = a[Math.min(n - 1, i + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), A = 5.5 * (smooth(230, 290, i) * (1 - smooth(560, 620, i)) + smooth(1130, 1190, i) * (1 - smooth(1380, 1440, i))), o = A * Math.sin(i / 13.5); return [x - (q[1] - p[1]) / l * o, z + (q[0] - p[0]) / l * o]; });
  return rowno(b, 1);
}
export const T = krzywa(), DL = T.length - 1, META = 1290;
/** położenie na trasie: [x, z, kierunek]; kierunek to kąt, dla którego przód = (sin, cos) */
export const punkt = (s) => { const i = Math.max(0, Math.min(DL - 1, Math.floor(s))), t = Math.max(0, Math.min(1, s - i)), a = T[i], b = T[i + 1], p = T[Math.max(0, i - 2)], q = T[Math.min(DL, i + 3)]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(q[0] - p[0], q[1] - p[1])]; };
/** bok: d > 0 to prawa strona, patrząc w kierunku jazdy */
export const obok = (s, d) => { const [x, z, k] = punkt(s); return [x - Math.cos(k) * d, z + Math.sin(k) * d]; };
export const zakret = (s) => { const a = punkt(s - 6)[2], b = punkt(s + 6)[2]; let r = b - a; while (r > Math.PI) r -= 2 * Math.PI; while (r < -Math.PI) r += 2 * Math.PI; return r / 12; };
const KR = 24, siatka = new Map(); T.forEach(([x, z], i) => { if (i % 2) return; const k = Math.floor(x / KR) + ',' + Math.floor(z / KR); (siatka.get(k) || siatka.set(k, []).get(k)).push(i); });
/** najbliższe miejsce trasy: { s, d }; dalej niż ok. 60 m od drogi d = 99 */
export function gdzie(x, z, wsk) {
  let m = 1e9, j = -1; const spr = (i) => { const q = (T[i][0] - x) ** 2 + (T[i][1] - z) ** 2; if (q < m) { m = q; j = i; } };
  if (wsk !== undefined) for (let i = Math.max(0, wsk - 25 | 0); i <= Math.min(DL, wsk + 25); i++) spr(i); else { const a = Math.floor(x / KR), b = Math.floor(z / KR); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) for (const i of siatka.get((a + p) + ',' + (b + q)) || []) spr(i); }
  if (j < 0) return { s: 0, d: 99 }; const [px, pz, k] = punkt(j), dx = x - px, dz = z - pz; return { s: Math.max(0, Math.min(DL, j + dx * Math.sin(k) + dz * Math.cos(k))), d: -dx * Math.cos(k) + dz * Math.sin(k) };
}
const hDrogi = (s) => 2.6 * Math.sin(s / 74) + 1.1 * Math.sin(s / 33 + 1), hPola = (x, z) => 4.5 * Math.sin(x / 92) * Math.cos(z / 108) + 2.2 * Math.sin(x / 39 + z / 55) + 1;
export function wysokosc(x, z, g = gdzie(x, z)) { const d = Math.abs(g.d); if (d >= 60) return hPola(x, z); const t = smooth(9, 48, d); return hDrogi(g.s) * (1 - t) + hPola(x, z) * t; }
export const strefa = (s) => s < 235 ? 'pole' : s < 590 ? 'las' : s < 850 ? 'wies' : s < 1120 ? 'pole' : 'las';
/** Mandarynki, zaspy, bałwany i przeszkody. zas: jak daleko na boki da się wychylić za danym zaprzęgiem. */
export function rozstaw(ziarno, od, zas, trudno = false) {
  const L = los(ziarno), R = []; let s = od + 45, str = L() < .5 ? 1 : -1;
  while (s < META - 45) {
    const r = L(), str2 = -str;
    if (r < (trudno ? .4 : .52)) { const n = 4 + (L() * 3 | 0), A = zas * (.55 + L() * .4); for (let i = 0; i < n; i++) R.push({ t: 'mandarynka', s: s + i * 4.2, d: str * A * Math.sin((i + .6) / n * Math.PI) }); if (L() < .55) R.push({ t: 'zaspa', s: s + n * 2.1, d: str2 * zas * (.45 + L() * .3), r: 1.5 + L() * .5 }); s += n * 4.2 + (trudno ? 7 : 13); }
    else if (r < (trudno ? .58 : .76)) { const d = str * zas * (.3 + L() * .45); R.push({ t: 'zaspa', s: s + 4, d, r: 1.7 + L() * .5 }, { t: 'mandarynka', s: s + 11, d, wys: 1.1 }, { t: 'mandarynka', s: s + 14.5, d, wys: .75 }); s += trudno ? 22 : 30; }
    else if (r < (trudno ? .7 : .9)) { R.push({ t: 'balwan', s: s + 5, d: str * zas * (.45 + L() * .4), r: .55 }); s += trudno ? 15 : 24; }
    else { for (let i = 0; i < 3; i++) R.push({ t: 'belka', s: s + i * 15, d: (i % 2 ? str2 : str) * zas * .72, r: .75 }, { t: 'mandarynka', s: s + i * 15, d: (i % 2 ? str : str2) * zas * .55 }); s += 54; }
    if (L() < .7) str = -str;
  }
  // lód, pocztówki z ciekawostkami i dzieci ze śnieżkami
  for (let q = od + 110; q < META - 60; q += (trudno ? 85 : 170) + L() * 60) R.push({ t: 'lod', s: q, d: (L() - .5) * 2, r: 3 });
  for (let i = 0; i < 4; i++) R.push({ t: 'pocztowka', s: od + (META - od) * (.14 + i * .22 + L() * .07), d: (i % 2 ? 1 : -1) * zas * (.55 + L() * .25) });
  for (let q = od + 80; q < META - 70; q += (strefa(q) === 'wies' ? 30 : strefa(q) === 'pole' ? 75 : 200) * (trudno ? 1 : 1.7) + L() * 14) if (strefa(q) !== 'las') R.push({ t: 'dzieciak', s: q, d: (L() < .5 ? -1 : 1) * 7, r: 0, kul: trudno ? 2 : 1 });
  for (let q = od + 95; q < META - 60; q += (trudno ? 105 : 200) + L() * 50) if (strefa(q) === 'las') R.push({ t: 'dzik', s: q, d: (L() < .5 ? -1 : 1) * 9.5, r: .5 });
  const PO = R.filter((o) => o.t === 'pocztowka'), wolne = (o) => !['belka', 'balwan'].includes(o.t) || !PO.some((q) => Math.abs(q.s - o.s) < 9 && Math.abs(q.d - o.d) < 2.6);
  return R.filter(wolne).map((o) => { const [x, z] = obok(o.s, o.d); return { ...o, x, z }; });
}
