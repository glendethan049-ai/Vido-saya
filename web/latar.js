// Latar siap pakai. Lantai di y = 6 (sama dengan DECK), aktor di x -1.5..1.5, z sekitar 0; kamera dari +z.
import * as THREE from './lib/three.module.js';
import * as P from './paint.js';

export const LATAR_LIGHT = (() => {
  const base = { az: 70, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.0, sun: '#fff1dc', sunI: 2.4, fill: '#9bb8ff', fillI: 0.35, glow: 0.4, fog: '#cadcf0', fogNear: 45, fogFar: 300,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 12 };
  return {
    siang: base,
    dalam: { ...base, az: 75, el: 55, hemi: 1.25, sunI: 1.7, sun: '#ffe9c8', ground: '#8a7058' },
    sore: { ...base, az: 25, el: 18, sun: '#ffb46c', sunI: 2.8, sky: '#9a90c8', hemi: 0.95, skyTop: '#6f6eb0', skyHor: '#ffc27e', fog: '#f0b88c', gain: '#fff2e2' },
    malam: { ...base, az: 110, el: 40, sun: '#a8bcff', sunI: 1.7, sky: '#8494cc', ground: '#4a4658', hemi: 1.15, skyTop: '#0b1030', skyHor: '#2c3a6e', fog: '#2c3a6e', fogNear: 18, fogFar: 120, glow: 0.15, vig: 0.34 },
  };
})();

export function buatLatar({ scene, M, add, tbox, toon, DECK }) {
  const tm = (c, rx = 1, ry = 1, color = '#ffffff') => toon({ map: P.tex(c, rx, ry), color });
  const dindingKrem = tm(P.plaster(8), 4, 2, '#f3dcb4'), dindingHijau = tm(P.plaster(18, 28), 4, 2, '#cfe6d2'), dindingBiru = tm(P.plaster(8), 4, 2, '#cfe0f2');
  const lantaiKayu = tm(P.planks(1), 6, 6), ubin = tm(P.marble(10), 7, 7), batu = tm(P.stone(4), 5, 2);
  const cache = {}; const c = (hex) => (cache[hex] ||= toon({ color: hex }));
  const mat = (m) => (typeof m === 'string' ? c(m) : m);
  let G;
  const box = (w, h, d, m, x, y, z, o = {}) => { const r = add(tbox(w, h, d, o.t || 2), mat(m), x, DECK + y, z, G, o); if (o.ry) r.rotation.y = o.ry; if (o.rz) r.rotation.z = o.rz; return r; };
  const cyl = (rt, rb, h, m, x, y, z, o = {}) => add(new THREE.CylinderGeometry(rt, rb, h, 16), mat(m), x, DECK + y, z, G, o);
  const ball = (r, m, x, y, z, s, o = {}) => { const b = add(new THREE.SphereGeometry(r, 20, 14), mat(m), x, DECK + y, z, G, o); if (s) b.scale.set(...s); return b; };
  const cone = (r, h, m, x, y, z, seg = 16) => add(new THREE.ConeGeometry(r, h, seg), mat(m), x, DECK + y, z, G);
  const tanah = (m) => box(160, 0.3, 160, m, 0, -0.15, 0, { cast: false, t: 4 });
  const acak = (s) => P.rng(s);

  const pohon = (x, z, s = 1) => { cyl(0.13 * s, 0.22 * s, 2.2 * s, M.trunk, x, 1.1 * s, z); for (const [dx, dy, r] of [[0, 2.9, 1], [-0.7, 2.35, 0.7], [0.75, 2.45, 0.72], [0.1, 3.55, 0.6]]) ball(r * s, M.pine, x + dx * s, dy * s, z); };
  const kelapa = (x, z, miring) => { const t = cyl(0.12, 0.2, 3.8, M.trunk, x, 1.9, z); t.rotation.z = miring; const tx = x - Math.sin(miring) * 1.9; for (let a = 0; a < 7; a++) { const l = ball(0.95, M.bush, tx + Math.cos(a * 0.9) * 0.8, 3.85, z + Math.sin(a * 0.9) * 0.6, [1, 0.14, 0.32]); l.rotation.y = -a * 0.9; l.rotation.z = -0.25 * Math.cos(a * 0.9); } for (const d of [-0.12, 0.14]) ball(0.14, '#7a5a2a', tx + d, 3.65, z + 0.2); };
  const rumput = (seed, n, x0, x1, z0, z1, bunga = true) => { const r = acak(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); for (let k = 0; k < 4; k++) { const b = cone(0.035, 0.18 + r() * 0.18, k % 2 ? '#5f9a3a' : '#7cb84a', x + (r() - 0.5) * 0.18, 0.1, z + (r() - 0.5) * 0.18, 4); b.rotation.z = (r() - 0.5) * 0.7; } if (bunga && i % 5 === 0) ball(0.06, ['#f6e58a', '#ffffff', '#f2a9c6'][i % 3], x, 0.24, z); } };
  const bukit = () => { for (const [x, z, r, m] of [[-24, -55, 20, M.hill], [8, -75, 30, M.hillFar], [34, -52, 17, M.hill]]) ball(r, m, x, -r * 0.45, z, [1, 0.8, 1], { cast: false }); };
  const rumahKecil = (x, z, w, h, m = M.plaster) => { box(w, h, 2.4, m, x, h / 2, z); const a = cone(w * 0.76, 1.5, M.roof, x, h + 0.75, z, 4); a.rotation.y = Math.PI / 4; a.scale.z = 2.9 / w; box(0.75, 1.5, 0.08, M.door, x - w * 0.18, 0.75, z + 1.23); ball(0.05, '#f2c744', x - w * 0.18 + 0.22, 0.75, z + 1.3); jendela(x + w * 0.22, 1.35, z + 1.22, 0.7, 0.65); };
  const jendela = (x, y, z, w = 1.4, h = 1.2, malam) => { box(w + 0.14, h + 0.14, 0.05, '#f4efe4', x, y, z); box(w, h, 0.07, malam ? '#26346a' : '#a9dcf5', x, y, z); box(0.05, h, 0.09, '#f4efe4', x, y, z); box(w, 0.05, 0.09, '#f4efe4', x, y, z); box(w + 0.3, 0.08, 0.2, M.wood, x, y - h / 2 - 0.1, z + 0.05); };
  const bingkai = (x, y, z, warna) => { box(0.75, 0.55, 0.05, M.wood, x, y, z); box(0.63, 0.43, 0.07, warna, x, y, z); cone(0.15, 0.22, '#4f8a5a', x - 0.1, y - 0.08, z + 0.05, 3); ball(0.06, '#f6d65a', x + 0.17, y + 0.09, z + 0.04); };
  const ruang = (dinding, lantai) => { tanah(lantai); box(12, 6, 0.2, dinding, 0, 3, -3.1, { cast: false }); for (const s of [-1, 1]) box(0.2, 6, 14, dinding, s * 5, 3, 3.8, { cast: false }); box(12, 0.18, 0.08, M.wood, 0, 0.09, -2.96); box(12, 0.08, 0.06, M.wood, 0, 3.6, -2.97); };
  const meja = (x, z, w = 1.2) => { box(w, 0.08, 0.6, M.wood, x, 0.72, z); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.07, 0.7, 0.07, M.door, x + a * (w / 2 - 0.08), 0.35, z + b * 0.22); };
  const kursi = (x, z) => { box(0.5, 0.07, 0.45, M.wood, x, 0.45, z); box(0.5, 0.55, 0.06, M.wood, x, 0.8, z - 0.21); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.05, 0.43, 0.05, M.door, x + a * 0.2, 0.22, z + b * 0.18); };
  const rakBuku = (x, z) => { box(1.1, 2.1, 0.4, M.door, x, 1.05, z); const r = acak(17); for (const y of [0.35, 0.85, 1.35, 1.85]) { box(1.0, 0.05, 0.06, M.wood, x, y - 0.2, z + 0.22); for (let k = 0; k < 9; k++) box(0.08, 0.25 + r() * 0.12, 0.05, ['#c0453c', '#3f6ab0', '#d9a441', '#4f8a5a', '#7a4a8a'][k % 5], x - 0.43 + k * 0.107, y, z + 0.21); } };
  const lampuJalan = (x, z, nyala) => { cyl(0.05, 0.08, 2.9, '#3b3f4a', x, 1.45, z); box(0.5, 0.07, 0.07, '#3b3f4a', x + 0.22, 2.88, z); ball(0.16, nyala ? '#fff2a0' : '#e8ecf0', x + 0.45, 2.76, z); };

  const L = {
    rumah(m) { ruang(dindingKrem, lantaiKayu); jendela(-1.7, 1.9, -2.95, 1.4, 1.2, m); for (const s of [-1, 1]) box(0.3, 1.6, 0.1, '#c4584a', -1.7 + s * 0.95, 1.9, -2.87); bingkai(0.2, 2.35, -2.95, '#bfe0ec'); bingkai(1.15, 2.05, -2.95, '#f2d8b0');
      box(2.1, 0.45, 0.75, '#4f7f8a', 0.4, 0.33, -2.45); box(2.1, 0.7, 0.22, '#4f7f8a', 0.4, 0.8, -2.78); for (const s of [-1, 1]) box(0.24, 0.72, 0.75, '#436e78', 0.4 + s * 1.15, 0.45, -2.45); for (const x of [-0.2, 0.9]) box(0.45, 0.4, 0.14, '#e6b13a', x, 0.75, -2.6, { rz: 0.15 });
      rakBuku(2.55, -2.75); box(3.2, 0.02, 2.2, '#b8524a', 0, 0.012, -0.5); box(2.8, 0.02, 1.8, '#d98a5a', 0, 0.022, -0.5); cyl(0.22, 0.16, 0.4, '#b0603a', -3, 0.2, -2.4); for (let i = 0; i < 6; i++) ball(0.25, M.bush, -3 + Math.cos(i) * 0.2, 0.55 + i * 0.12, -2.4 + Math.sin(i) * 0.15, [0.8, 1.1, 0.8]); },
    kamar(m) { ruang(dindingBiru, lantaiKayu); jendela(0.9, 1.95, -2.95, 1.2, 1.1, m); box(2.3, 0.35, 1.1, M.wood, -1.2, 0.2, -2.3); box(2.2, 0.2, 1.05, '#f4f1ea', -1.2, 0.47, -2.3); box(1.4, 0.1, 1.08, '#5a7fc4', -0.8, 0.6, -2.3); box(0.5, 0.16, 0.8, '#ffffff', -1.95, 0.64, -2.3); box(0.14, 1.1, 1.15, M.door, -2.4, 0.55, -2.3);
      box(1.1, 2.1, 0.5, M.wood, 2.4, 1.05, -2.7); box(0.03, 1.9, 0.03, M.door, 2.4, 1.05, -2.43); for (const s of [-0.1, 0.1]) ball(0.04, '#f2c744', 2.4 + s, 1.05, -2.42); box(0.5, 0.55, 0.45, M.wood, 0.3, 0.28, -2.6); cyl(0.04, 0.09, 0.3, '#3b3f4a', 0.3, 0.7, -2.6); cone(0.25, 0.3, m ? '#ffe28a' : '#f2a9c6', 0.3, 0.95, -2.6); bingkai(-1.3, 2.3, -2.95, '#d8c6f0'); box(2.2, 0.02, 1.4, '#7a5aa8', 0.3, 0.012, -0.6); },
    sekolah() { ruang(dindingHijau, ubin); box(3.7, 1.55, 0.08, M.wood, 0, 2.0, -2.96); box(3.45, 1.33, 0.1, '#2f5a46', 0, 2.0, -2.95); const r = acak(5); for (let y = 0; y < 4; y++) for (let x = 0; x < 3 + (y % 3); x++) box(0.2 + r() * 0.3, 0.03, 0.02, '#e8f0e8', -1.3 + x * 0.55, 2.4 - y * 0.24, -2.88); box(3.5, 0.06, 0.16, M.door, 0, 1.3, -2.85);
      for (const x of [-3.4, 3.4]) jendela(x, 1.9, -2.95, 1.3, 1.4); cyl(0.28, 0.28, 0.06, '#f8f8f4', 2.4, 3.05, -2.96).rotation.x = Math.PI / 2; box(0.03, 0.2, 0.02, '#222222', 2.4, 3.12, -2.9); box(0.15, 0.03, 0.02, '#222222', 2.46, 3.05, -2.9);
      for (const x of [-2.2, 2.2]) for (const z of [-2.0, -0.7]) { meja(x, z, 1.0); box(0.3, 0.05, 0.22, '#c0453c', x - 0.15, 0.79, z); kursi(x, z + 0.55); } rakBuku(-4.2, -2.75); },
    rumahsakit() { ruang(dindingBiru, ubin); box(12, 0.5, 0.05, '#7fc0b0', 0, 1.2, -2.97); jendela(1.9, 2.1, -2.95, 1.3, 1.1); box(0.7, 0.18, 0.05, '#ffffff', -0.3, 2.6, -2.95); box(0.18, 0.7, 0.05, '#ffffff', -0.3, 2.6, -2.95); box(0.56, 0.12, 0.07, '#d9363a', -0.3, 2.6, -2.94); box(0.12, 0.56, 0.07, '#d9363a', -0.3, 2.6, -2.94);
      box(2.1, 0.12, 0.9, '#aeb6bf', -1.5, 0.55, -2.35); box(2.0, 0.18, 0.85, '#ffffff', -1.5, 0.7, -2.35); box(1.2, 0.08, 0.88, '#8fd0c0', -1.15, 0.82, -2.35); box(0.45, 0.14, 0.6, '#f4f6fa', -2.2, 0.85, -2.35); for (const a of [-2.45, -0.55]) for (const b of [-2.7, -2.0]) cyl(0.035, 0.035, 0.55, '#8a929c', a, 0.27, b);
      cyl(0.025, 0.025, 1.9, '#8a929c', -2.8, 0.95, -2.3); box(0.2, 0.32, 0.08, '#bfe4f5', -2.8, 1.75, -2.3); box(0.7, 0.55, 0.4, '#e8ecf0', 0.3, 1.15, -2.6); box(0.55, 0.38, 0.05, '#163a30', 0.3, 1.18, -2.37); for (let i = 0; i < 6; i++) box(0.08, 0.03, 0.02, '#5af08a', 0.1 + i * 0.08, 1.18 + (i === 3 ? 0.1 : 0), -2.33); meja(0.3, -2.6, 0.8); box(1.0, 1.9, 0.5, '#e8ecf0', 3.3, 0.95, -2.75); for (const y of [0.5, 1.0, 1.5]) box(0.9, 0.03, 0.05, '#8a929c', 3.3, y, -2.48); },
    jalan(m) { tanah('#9a9da4'); box(160, 0.02, 4, '#4a4d57', 0, 0.012, -4.6, { cast: false }); for (let x = -18; x <= 18; x += 2) box(1, 0.03, 0.14, '#f4f0e0', x, 0.02, -4.6); box(160, 0.14, 0.25, '#c8c8c4', 0, 0.07, -2.55);
      const r = acak(11), warna = ['#f0b47a', '#a8cbe4', '#e89a8a', '#cfdc9a', '#c6b4e0']; for (let x = -15.3, i = 0; x <= 16; x += 3.4, i++) { const h = 3.4 + r() * 3.5; box(3.1, h, 2.4, tm(P.plaster(8), 2, 2, warna[i % 5]), x, h / 2, -8.4); box(3.3, 0.22, 2.6, M.roof, x, h + 0.1, -8.4); box(2.6, 0.1, 0.7, i % 2 ? '#c4453c' : '#3f7a8a', x, 1.75, -6.95); box(0.8, 1.5, 0.06, M.door, x - 0.7, 0.75, -7.17); box(1.2, 0.9, 0.06, '#a9dcf5', x + 0.6, 0.95, -7.17); for (let y = 2.5; y < h - 0.4; y += 1.15) for (const wx of [-0.75, 0.75]) jendela(x + wx, y, -7.18, 0.6, 0.65, m && r() < 0.5); }
      for (const x of [-4.5, 2.2]) lampuJalan(x, -2.3, m); for (const x of [-2.4, 4.3]) pohon(x, -2.3, 0.7); box(1.3, 0.1, 0.45, M.wood, -0.6, 0.45, -2.2); box(1.3, 0.35, 0.08, M.wood, -0.6, 0.78, -2.42); for (const s of [-0.55, 0.55]) box(0.08, 0.45, 0.4, '#3b3f4a', -0.6 + s, 0.22, -2.2); },
    desa(m) { tanah(M.grass); box(160, 0.02, 2.8, M.dirt, 0, 0.012, 0, { cast: false }); rumahKecil(-3.6, -6, 3.2, 2.3); rumahKecil(1.0, -8.5, 3.6, 2.6, M.plaster2); rumahKecil(5.4, -6.2, 3, 2.2); for (let x = -7; x <= 7; x += 0.55) box(0.09, 0.75, 0.07, M.wood, x, 0.37, -2.9); for (const y of [0.3, 0.6]) box(14, 0.07, 0.05, M.wood, 0, y, -2.93);
      for (const [x, z, s] of [[-7, -9, 1.4], [-1.5, -12, 1.6], [8, -10, 1.3], [4, -14, 1.7], [-11, -13, 1.5]]) pohon(x, z, s); rumput(21, 70, -6, 6, -2.6, -1.6); cyl(0.55, 0.6, 0.75, batu, 2.6, 0.37, -2); for (const s of [-0.5, 0.5]) box(0.09, 1.5, 0.09, M.wood, 2.6 + s, 0.75, -2); const a = cone(0.85, 0.45, M.roof, 2.6, 1.7, -2, 4); a.rotation.y = Math.PI / 4; bukit(); },
    sawah() { tanah(M.grass); box(160, 0.02, 1.8, M.dirt, 0, 0.014, 0.2, { cast: false }); const r = acak(8); for (let k = 0; k < 7; k++) { const z = -2 - k * 2.1; box(30, 0.04, 1.7, '#6fa8a0', 0, 0.02, z, { cast: false }); box(30, 0.14, 0.3, M.dirt, 0, 0.07, z - 1.05); for (let x = -9; x <= 9; x += 0.5) for (const dz of [-0.45, 0.35]) { const px = x + r() * 0.2; for (const t of [-1, 0, 1]) cone(0.025, 0.28 + r() * 0.14, k % 2 ? '#8cc84a' : '#b6c84a', px + t * 0.07, 0.17, z + dz, 4).rotation.z = -t * 0.4; } }
      cyl(0.04, 0.04, 1.6, M.wood, -2.4, 0.8, -2.3); box(1.2, 0.07, 0.07, M.wood, -2.4, 1.15, -2.3); box(0.5, 0.55, 0.15, '#b8524a', -2.4, 1.05, -2.3); ball(0.2, '#e8cf9a', -2.4, 1.55, -2.3); cone(0.42, 0.25, '#d9b56a', -2.4, 1.78, -2.3);
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.1, 1.5, 0.1, M.wood, 3.6 + a * 0.8, 0.75, -6 + b * 0.6); box(1.9, 0.12, 1.5, M.plank, 3.6, 0.7, -6); const at = cone(1.55, 0.8, M.roof, 3.6, 1.95, -6, 4); at.rotation.y = Math.PI / 4; for (const [x, z] of [[-9, -17], [-4, -18], [7, -17], [12, -19]]) kelapa(x, z, 0.1); bukit(); },
    hutan() { tanah(M.grass); box(2.6, 0.02, 60, M.dirt, 0, 0.012, -20, { cast: false }); const r = acak(5); for (let i = 0; i < 55; i++) { let x = (r() - 0.5) * 30; if (Math.abs(x) < 2.4) x += x < 0 ? -2.4 : 2.4; pohon(x, -3.5 - r() * 20, 0.9 + r() * 0.9); } rumput(9, 120, -5, 5, -4, -1.3); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (1.8 + r() * 3), z = -1.5 - r() * 3; if (i % 3) ball(0.3 + r() * 0.35, M.bush, x, 0.2, z, [1.2, 0.8, 1]); else ball(0.25 + r() * 0.2, batu, x, 0.12, z, [1.3, 0.7, 1]); }
      for (const x of [-2.2, -1.95, 2.3]) { cyl(0.05, 0.06, 0.22, '#f4ecd8', x, 0.11, -1.6); ball(0.14, '#c4453c', x, 0.24, -1.6, [1, 0.6, 1]); } const log = cyl(0.22, 0.24, 1.6, M.trunk, 2.4, 0.23, -2.4); log.rotation.z = Math.PI / 2; bukit(); },
    pantai() { tanah(tm(P.dirt(7), 30, 30, '#fff0b8')); box(160, 0.04, 60, '#3fa8cc', 0, 0.02, -36, { cast: false }); for (let k = 0; k < 6; k++) box(70, 0.05, 0.12, '#eafaff', (k % 3) - 1, 0.045, -6.2 - k * 2.4);
      kelapa(-3, -3, 0.18); kelapa(3.6, -4.2, -0.15); cyl(0.03, 0.03, 1.9, M.wood, 1.9, 0.95, -2.2); cone(0.95, 0.4, '#d9453c', 1.9, 2.05, -2.2, 10); box(1.1, 0.02, 0.6, '#f2c744', 1.8, 0.015, -1.7); const r = acak(2); for (let i = 0; i < 18; i++) ball(0.06 + r() * 0.05, i % 2 ? '#f4c8b0' : '#ffffff', (r() - 0.5) * 8, 0.03, -1 - r() * 3, [1.2, 0.5, 1]); for (const [x, s] of [[-12, 3], [10, 4]]) ball(s, M.hillFar, x, -s * 0.4, -55, [1.6, 0.8, 1]); },
    istana() { ruang(batu, ubin); box(1.8, 0.02, 12, '#8f2228', 0, 0.012, 2.6); for (const s of [-1, 1]) box(0.1, 0.025, 12, '#e6c04a', s * 0.95, 0.014, 2.6);
      for (const x of [-4, -2.2, 2.2, 4]) { cyl(0.24, 0.28, 4.6, M.marble, x, 2.3, -2.5); box(0.72, 0.18, 0.72, '#d9b04a', x, 0.09, -2.5); box(0.72, 0.18, 0.72, '#d9b04a', x, 4.3, -2.5); }
      for (const x of [-3.1, -1.25, 1.25, 3.1]) { box(0.6, 2.2, 0.06, '#a3262c', x, 2.5, -2.94); ball(0.15, '#e6c04a', x, 2.6, -2.88, [1, 1, 0.3]); cone(0.3, 0.3, '#a3262c', x, 1.25, -2.92, 4).rotation.z = Math.PI; }
      box(2.2, 0.16, 1.0, M.marble, 0, 0.08, -2.4); box(1.0, 0.45, 0.6, '#d9b04a', 0, 0.38, -2.55); box(1.0, 1.7, 0.15, '#d9b04a', 0, 1.3, -2.83); box(0.72, 1.2, 0.04, '#8f2228', 0, 1.35, -2.73); for (const s of [-0.5, 0, 0.5]) ball(0.11, '#f2c744', s, 2.27, -2.83); },
    pasar() { tanah(M.dirt); const r = acak(13), atap = ['#d9453c', '#3f7ac4', '#e6a23a', '#4f9a5a'], buah = ['#e8622a', '#d9363a', '#8cc84a', '#f2c744', '#7a4a8a'];
      for (let i = 0; i < 4; i++) { const x = -4.2 + i * 2.8, z = -2.9 - (i % 2) * 0.5; box(2.1, 0.75, 0.8, M.wood, x, 0.375, z); for (const s of [-1, 1]) box(0.08, 2.2, 0.08, M.door, x + s * 1.0, 1.1, z - 0.3); for (let k = 0; k < 6; k++) box(0.39, 0.09, 1.25, k % 2 ? '#f8f2e4' : atap[i], x - 0.97 + k * 0.39, 2.25, z); for (let k = 0; k < 22; k++) ball(0.1, buah[(i + (k >> 2)) % 5], x - 0.85 + (k % 11) * 0.17, 0.84 + (k > 10 ? 0.11 : 0), z + 0.1 + r() * 0.15); cyl(0.25, 0.2, 0.4, '#c9a56a', x + 0.7, 0.2, z + 0.75); }
      rumahKecil(-5, -8, 3.4, 2.5); rumahKecil(0, -9, 3.6, 2.8, M.plaster2); rumahKecil(5, -8, 3.2, 2.4); bukit(); },
    kuburan() { tanah(tm(P.grass(6), 40, 40, '#9aa888')); const r = acak(3); for (let i = 0; i < 28; i++) { const x = (i % 7 - 3) * 1.45 + (r() - 0.5) * 0.3, z = -2.2 - Math.floor(i / 7) * 2; box(0.5, 0.7, 0.14, M.stoneMoss, x, 0.35, z, { rz: (r() - 0.5) * 0.25, t: 1 }); if (i % 3 === 0) cyl(0.25, 0.25, 0.14, M.stoneMoss, x, 0.7, z).rotation.x = Math.PI / 2; box(0.7, 0.14, 1.0, M.dirt, x, 0.06, z + 0.65); }
      for (const [x, z, s] of [[-4.5, -5, 1.2], [4.8, -7, 1.4], [0.8, -12, 1.6]]) { cyl(0.08 * s, 0.22 * s, 3 * s, M.trunk, x, 1.5 * s, z); for (const [dy, a] of [[2.1, 0.9], [2.5, -0.8], [2.9, 0.5]]) { const b = cyl(0.03 * s, 0.07 * s, 1.2 * s, M.trunk, x - Math.sin(a) * 0.55 * s, dy * s, z); b.rotation.z = a; } } for (let x = -7; x <= 7; x += 0.4) box(0.05, 0.9, 0.05, '#2b2b33', x, 0.45, -10); rumput(31, 60, -5, 5, -3, -1.2, false); bukit(); },
  };


  // ================= PERKAYA: lapisan detail otomatis (dipanggil setelah tiap latar dibangun) =================
  // Aturan: jalur aktor (|x|<1.8, z -1..1) dibiarkan bersih; detail ditaruh di tiga lapis kedalaman supaya kamera yang bergerak
  // menghasilkan paralaks: DEPAN (z +2..+6, samping, akan blur oleh DOF), TENGAH (z -1.5..-9), JAUH (z -14..-40 + bukit + awan).
  const LUAR = ['desa', 'sawah', 'hutan', 'pantai', 'jalan', 'pasar', 'kuburan'];
  const perkaya = (nama, malam) => {
    const r = acak(nama.length * 97 + 11), U = (a, b) => a + r() * (b - a), pick = (arr) => arr[Math.floor(r() * arr.length)];
    const sisi = (min, max) => (r() < 0.5 ? -1 : 1) * U(min, max);
    if (LUAR.includes(nama)) {
      const pasir = nama === 'pantai', aspal = nama === 'jalan';
      // 1. variasi tanah: bercak warna agar lantai tidak datar
      const bercak = pasir ? ['#f1dca0', '#e4c880', '#f8ebbd'] : aspal ? ['#8f929a', '#a6a9b0', '#b5b8be'] : nama === 'kuburan' ? ['#7d9068', '#97a883', '#6e7c5c'] : ['#62a03c', '#74b043', '#86bd4e', '#a8a062', '#559636'];
      for (let i = 0; i < 46; i++) ball(1, pick(bercak), U(-16, 16), 0.02 + i * 0.0004, U(-16, -0.8), [U(0.5, 1.6), 0.025, U(0.4, 1.1)], { cast: false });
      // 2. lapis TENGAH: semak, batu, bunga, tunggul di luar jalur aktor
      for (let i = 0; i < 16; i++) { const x = sisi(2.2, 11), z = U(-9, -1.8), k = r(); if (k < 0.5) ball(U(0.3, 0.7), M.bush, x, 0.2, z, [1.2, 0.75, 1]); else if (k < 0.85) ball(U(0.2, 0.5), batu, x, 0.1, z, [1.3, 0.65, 1]); else { cyl(0.28, 0.32, 0.4, M.trunk, x, 0.2, z); cyl(0.26, 0.26, 0.02, '#d9b98a', x, 0.41, z); } }
      if (!pasir && !aspal) for (let i = 0; i < 70; i++) { const x = sisi(1.8, 9), z = U(-7, -1.4), col = pick(['#f6e58a', '#ffffff', '#f2a9c6', '#ffb347', '#c9a6f0']); cyl(0.012, 0.012, 0.28, '#4f8a3a', x, 0.14, z); ball(0.07, col, x, 0.3, z); }
      if (pasir) for (let i = 0; i < 26; i++) { const x = sisi(1.6, 8), z = U(-4.6, -0.6); if (i % 3) ball(0.07, pick(['#f4c8b0', '#ffffff', '#f2a0b0']), x, 0.04, z, [1.3, 0.5, 1]); else { cone(0.1, 0.35, '#c9b27a', x, 0.17, z, 5); } }
      // 3. lapis DEPAN: tepi bingkai yang akan blur (rumput tinggi, daun besar), tidak menutupi aktor
      for (const s of [-1, 1]) { rumput(40 + s, 26, s * 2.6, s * 6.5, 2.2, 5.5, false); if (!pasir && !aspal) ball(U(0.6, 0.9), M.bush, s * U(3.6, 5), 0.3, U(3, 5), [1.3, 0.8, 1]); }
      // 4. lapis JAUH: barisan pohon/rumah berkabut + awan
      if (nama !== 'jalan' && nama !== 'pantai' && nama !== 'kuburan') for (let i = 0; i < 14; i++) pohon(sisi(6, 30), U(-16, -38), U(1.6, 2.6));
      if (nama === 'pantai') { for (let i = 0; i < 4; i++) kelapa(sisi(5, 12), U(-6, -14), U(-0.2, 0.2)); box(2.2, 0.35, 0.55, M.wood, -3.2, 0.2, -1.8); box(2.2, 0.08, 0.6, '#e8ecf0', -3.2, 0.42, -1.8); const kp = box(0.7, 0.9, 0.5, '#f4efe4', 3.4, 0.45, -2.6); ball(0.35, '#f2c744', 3.4, 0.95, -2.6, [1, 0.5, 1]); for (const [x, z, a] of [[-6, -22, 0.4], [7, -28, -0.3]]) { box(0.9, 0.5, 2.6, '#8a5a3a', x, 0.6, z, { ry: a }); box(0.05, 3.6, 0.05, M.wood, x, 2.3, z, { ry: a }); box(0.04, 2.6, 1.7, '#f4f0e0', x, 2.6, z + 0.1, { ry: a }); } }
      if (nama === 'jalan') { for (let i = 0; i < 6; i++) { const x = U(-10, 10); box(0.5, 0.35, 0.4, '#4f7f8a', x, 0.18, -3.2); ball(0.22, M.bush, x, 0.48, -3.2); } for (const x of [-7, 6.5]) { box(0.14, 2.4, 0.1, '#3b3f4a', x, 1.2, -2.9); box(0.7, 0.4, 0.06, '#2f6fb0', x, 2.5, -2.9); } box(1.6, 0.9, 0.9, '#d9363a', 6.2, 0.45, -3.4); box(1.5, 0.6, 0.85, '#a9dcf5', 6.4, 1.1, -3.4); for (const dx of [-0.5, 0.5]) cyl(0.2, 0.2, 0.12, '#222', 6.2 + dx, 0.2, -2.95).rotation.x = Math.PI / 2; }
      if (nama === 'desa') { for (let i = 0; i < 7; i++) { const x = -5 + i * 1.4, y = 0.3; box(0.5, 0.35, 0.4, '#b8524a', x, y, -3.4 - (i % 2) * 0.3); } cyl(0.25, 0.22, 0.5, '#8a6a4a', -6.2, 0.25, -3.1); for (let i = 0; i < 3; i++) ball(0.14, '#f2c744', -6.2 + (i - 1) * 0.1, 0.55, -3.1); for (let i = 0; i < 4; i++) { const x = 6.5 + i * 0.35; box(0.3, 0.3, 0.3, '#d9a441', x, 0.15 + (i % 2) * 0.3, -3.3); } }
      if (nama === 'sawah') { cyl(0.5, 0.5, 0.05, '#8a8a82', 4.8, 0.03, -2.4); for (let i = 0; i < 4; i++) { const b = cyl(0.09, 0.09, 0.55, '#d9b56a', -5.8 + i * 0.18, 0.28, -2.3); b.rotation.z = 0.15 - i * 0.08; } box(1.4, 0.06, 0.6, M.wood, 2.2, 0.32, -4.2); for (const s of [-0.55, 0.55]) box(0.06, 0.3, 0.5, M.wood, 2.2 + s, 0.15, -4.2); }
      if (nama === 'hutan') for (let i = 0; i < 12; i++) { const x = sisi(2.4, 7), z = U(-8, -2); cyl(0.04, 0.05, 0.35, '#f4ecd8', x, 0.18, z); ball(0.16, pick(['#c4453c', '#e8a23a', '#9a5aa8']), x, 0.38, z, [1, 0.6, 1]); }
      if (nama === 'pasar') for (let i = 0; i < 8; i++) { const x = sisi(2.4, 8); box(0.5, 0.4, 0.5, '#c9a56a', x, 0.2, U(-4.6, -1.8)); for (let k = 0; k < 5; k++) ball(0.09, pick(['#e8622a', '#d9363a', '#8cc84a', '#f2c744']), x + (k % 3 - 1) * 0.12, 0.45, -2.2 - (k >> 2) * 0.1); }
      // awan
      const awan = '#ffffff'; for (let i = 0; i < 9; i++) { const cx = U(-70, 70), cy = U(24, 40), cz = U(-120, -80); for (let k = 0; k < 4; k++) ball(U(5, 9), awan, cx + k * 6 - 9, cy + U(-1.5, 1.5), cz, [1.5, 0.55, 0.8], { cast: false }); }
    } else {
      // ===== INTERIOR =====
      const hangat = nama === 'rumah' || nama === 'kamar', lantaiLap = hangat ? '#b6805a' : '#cfd6dc';
      // dinding berpanel (wainscot) + lis atas: memecah dinding datar
      box(12, 1.15, 0.06, hangat ? '#8a6a52' : '#a9b8c4', 0, 0.58, -2.93, { cast: false }); box(12, 0.07, 0.1, '#f4efe4', 0, 1.17, -2.9, { cast: false });
      for (let x = -5; x <= 5; x += 1.25) box(0.04, 1.0, 0.07, '#ffffff', x, 0.58, -2.92, { cast: false });
      for (const s of [-1, 1]) { box(0.06, 1.15, 14, hangat ? '#8a6a52' : '#a9b8c4', s * 4.9, 0.58, 3.8, { cast: false }); }
      // karpet/ubin bercorak + bayangan jendela
      if (nama !== 'istana') { box(3.4, 0.014, 2.0, pick(['#c4584a', '#4f7f8a', '#7a5aa8']), -0.2, 0.016, -0.9, { cast: false }); box(3.0, 0.016, 1.6, '#f2e6c8', -0.2, 0.02, -0.9, { cast: false }); }
      if (!malam) box(1.2, 0.012, 2.4, '#fff3c0', 0.9, 0.024, -1.2, { cast: false });
      // tanaman pot, tumpukan buku, bola mainan, keranjang (lapis tengah, di luar jalur aktor)
      const pot = (x, z) => { cyl(0.2, 0.15, 0.32, '#b0603a', x, 0.16, z); for (let i = 0; i < 7; i++) { const l = ball(0.18, M.bush, x + Math.cos(i * 0.9) * 0.14, 0.55 + (i % 3) * 0.14, z + Math.sin(i * 0.9) * 0.1, [0.5, 1.3, 0.5]); l.rotation.z = Math.cos(i * 0.9) * 0.4; } };
      pot(-3.9, -2.4); pot(3.9, -2.2);
      if (nama !== 'istana') { for (let i = 0; i < 4; i++) box(0.45 - i * 0.03, 0.08, 0.32, pick(['#c0453c', '#3f6ab0', '#d9a441', '#4f8a5a']), 3.2, 0.06 + i * 0.085, -1.6, { ry: i * 0.2 }); ball(0.16, '#e6483c', -3.2, 0.16, -1.3); ball(0.13, '#3f9ad9', -3.5, 0.13, -1.0); box(0.5, 0.3, 0.4, '#c9a56a', -3.8, 0.15, -1.6); for (let i = 0; i < 3; i++) box(0.18, 0.1, 0.3, pick(['#d9363a', '#4f7ac4', '#f2c744']), -3.8 + (i - 1) * 0.13, 0.33, -1.6, { rz: (i - 1) * 0.3 }); }
      // rak dinding dengan pernak-pernik + jam + tirai di sisi jendela
      box(1.6, 0.05, 0.3, M.wood, -3.3, 2.5, -2.82); for (let i = 0; i < 5; i++) { const h = U(0.15, 0.35); box(0.1, h, 0.1, pick(['#c0453c', '#3f6ab0', '#4f8a5a', '#d9a441', '#7a4a8a']), -3.8 + i * 0.3, 2.5 + h / 2 + 0.03, -2.82); }
      if (nama !== 'sekolah') { cyl(0.25, 0.25, 0.06, '#f8f8f4', 3.3, 2.9, -2.9).rotation.x = Math.PI / 2; box(0.03, 0.17, 0.02, '#222', 3.3, 2.97, -2.86); box(0.12, 0.03, 0.02, '#222', 3.36, 2.9, -2.86); }
      if (hangat) { for (const x of [-4.3, 4.4]) { box(0.55, 2.5, 0.1, pick(['#e8a0a0', '#a9c8e8', '#f2d88a']), x, 1.9, -2.8, { cast: false }); } for (let i = 0; i < 3; i++) cyl(0.01, 0.01, 0.6 + i * 0.2, '#3b3f4a', -4.2 + i * 0.3, 3.0, -2.5); ball(0.14, M.bush, -4.2, 2.5, -2.5, [1, 0.8, 1]); }
      // lampu langit-langit + pencahayaan hangat (bola terang) untuk malam
      cyl(0.01, 0.01, 0.9, '#3b3f4a', 0, 3.5, -1.2); cone(0.35, 0.3, malam ? '#ffe28a' : '#f4efe4', 0, 3.0, -1.2, 12);
    }
  };

  const grup = {};
  return { nama: Object.keys(L), ambil(nama, malam) {
    const key = nama + (malam ? ':malam' : '');
    if (!L[nama]) throw new Error(`latar "${nama}" tidak ada. Pilihan: jembatan, ${Object.keys(L).join(', ')}`);
    if (!grup[key]) { G = grup[key] = new THREE.Group(); scene.add(G); L[nama](malam); perkaya(nama, malam); }
    for (const k in grup) grup[k].visible = k === key;
    return grup[key];
  }, sembunyi() { for (const k in grup) grup[k].visible = false; } };
}
