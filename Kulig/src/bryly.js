// Składanie modeli z prostych brył: wszystkie części jednego modelu trafiają do jednej siatki z kolorem w wierzchołkach.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Bryla {
  constructor() { this.g = []; }
  dodaj(g, kol, p = [0, 0, 0], r = [0, 0, 0], s = 1) { g = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); M.compose(V(...p), Q.setFromEuler(E.set(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)); g.applyMatrix4(M); const n = g.attributes.position.count, c = new Float32Array(n * 3), N = g.attributes.normal, f = typeof kol === 'function' ? kol : null; if (!f) C.set(kol); for (let i = 0; i < n; i++) { if (f) C.set(f(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i), N.getY(i))); c.set([C.r, C.g, C.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.g.push(g); return this; }
  pud(w, h, d, kol, p, r) { return this.dodaj(new THREE.BoxGeometry(w, h, d), kol, p, r); }
  kula(r, kol, p, s = 1, rot = [0, 0, 0], n = 14) { return this.dodaj(new THREE.SphereGeometry(r, n, Math.ceil(n * .7)), kol, p, rot, s); }
  wal(r1, r2, h, kol, p, r, n = 14) { return this.dodaj(new THREE.CylinderGeometry(r1, r2, h, n), kol, p, r); }
  stozek(r, h, kol, p, r0, n = 9) { return this.dodaj(new THREE.ConeGeometry(r, h, n), kol, p, r0); }
  /** zaokrąglony pręt od a do b */
  pret(a, b, r, kol, n = 9, r2) { a = V(...a); b = V(...b); const l = a.distanceTo(b), g = r2 === undefined ? new THREE.CapsuleGeometry(r, l, 4, n) : new THREE.CylinderGeometry(r2, r, l, n), q = new THREE.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize()); g.applyQuaternion(q); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return this.dodaj(g, kol); }
  rura(pkt, r, kol, n = 24, k = 7) { return this.dodaj(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt.map((q) => V(...q))), n, r, k), kol); }
  plyta(pkt, gr, kol, p, r) { const s = new THREE.Shape(pkt.map((q) => new THREE.Vector2(...q))); return this.dodaj(new THREE.ExtrudeGeometry(s, { depth: gr, bevelEnabled: false }).translate(0, 0, -gr / 2), kol, p, r); }
  geo() { return mergeGeometries(this.g); }
  siatka(mat, cien = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cien; m.receiveShadow = true; return m; }
}
export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const swieci = (kol, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(kol).multiplyScalar(i), fog: true });
