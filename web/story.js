export const FPS = 30, DECK = 6, TOTAL = 1726;
const CUT = [0, 3.3, 6.55, 10.3, 14.4, 17.65, 21.5, 26, 30.5, 33.55, 37.55, 42.3, 47, 53.5].map((s) => Math.round(s * 30));
// [latar, light, keys: [u, pos, look, fov], roll, blur]
const SH = [
  ['desa', 'sore', [[0, [-3, 10, 13], [0, 7.2, -3], 46], [1, [1, 8.6, 10], [0, 7, -2], 42]], 0, 1],
  ['desa', 'sore', [[0, [1.6, 6.35, 5.6], [-.1, 7.15, 0], 42], [1, [-.9, 6.3, 4.8], [0, 7.2, 0], 40]], 0, 4],
  ['desa', 'sore', [[0, [.9, 7, 6.6], [0, 6.65, 0], 34], [1, [0, 6.75, 3.7], [0, 6.72, 0], 30]], 0, 9],
  ['pasar', 'siang', [[0, [-2.4, 7.8, 8.8], [-.2, 6.8, -.5], 40], [1, [1.4, 7.4, 7.4], [0, 6.8, 0], 38]], 0, 3],
  ['desa', 'siang', [[0, [2.6, 7.5, 9], [.3, 6.7, 0], 40], [1, [-1.2, 7.2, 7.4], [0, 6.7, 0], 38]], 0, 3],
  ['sawah', 'siang', [[0, [-1.8, 7.3, 6.8], [0, 6.6, 0], 38], [1, [.8, 7, 5.6], [.1, 6.6, 0], 36]], 0, 5],
  ['desa', 'sore', [[0, [1.7, 6.9, 5.6], [-.2, 7.05, 0], 40], [1, [.6, 6.9, 4.4], [-.35, 7.1, 0], 37]], 0, 6],
  ['desa', 'sore', [[0, [-1, 6.25, 5], [0, 6.8, 0], 36], [1, [.3, 6.2, 3.3], [0, 6.85, 0], 33]], -6, 8],
  ['desa', 'malam', [[0, [0, 7.6, 8], [0, 6.7, 0], 40], [1, [0, 9.2, 11], [0, 6.6, -2], 44]], 0, 2],
  ['hutan', 'malam', [[0, [-2, 6.7, 7], [0, 7, -1], 42], [.5, [0, 6.9, 8], [0, 7.4, -1], 44], [1, [1.5, 6.4, 9], [0, 8.9, -3], 46]], 3, 1],
  ['rumah', 'malam', [[0, [-1.6, 7.4, 6.4], [-.1, 6.85, 0], 38], [1, [1, 7.1, 5], [0, 6.85, 0], 36]], 0, 4],
  ['sawah', 'sore', [[0, [.3, 6.6, 5], [0, 6.9, 0], 36], [1, [-1.6, 8.6, 11], [0, 6.9, -2], 44]], 0, 2],
  ['jalan', 'sore', [[0, [-1.5, 7.6, 8.5], [-.3, 6.8, 0], 40], [1, [1.5, 9, 10.5], [.6, 6.6, -.5], 42]], 0, 2],
  ['sawah', 'sore', [[0, [-1.2, 7, 6.5], [-.6, 6.6, 0], 38], [.45, [0, 7.4, 8], [.3, 6.8, -1], 40], [1, [.5, 9.4, 11], [1.4, 8.2, -12], 46]], 0, 1],
];
export const SHOTS = SH.map((s, i) => ({ id: 's' + i, i, a: CUT[i], b: (CUT[i + 1] ?? TOTAL) - 1, latar: s[0], light: s[1] }));
export const shotAt = (f) => SHOTS.findLast((s) => f >= s.a);
export const LIGHTS = {}; export const lightFor = () => ({});
const clamp = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const mix = (a, b, k) => a + (b - a) * k, prog = (f) => { const S = shotAt(f); return [S, (f - S.a) / (S.b - S.a)]; };
export const camAt = (f) => { const [S, u] = prog(f), K = SH[S.i][2]; let j = 0; while (j < K.length - 2 && u > K[j + 1][0]) j++;
  const [a, p, l, v] = K[j], [b, q, m, w] = K[j + 1], k = sm((u - a) / (b - a));
  return { pos: p.map((x, i) => mix(x, q[i], k)), look: l.map((x, i) => mix(x, m[i], k) + (i === 1 && SH[S.i][0] !== 'rumah' ? .3 : 0)), fov: mix(v, w, k), roll: SH[S.i][3], shadowAt: [0, 6, -1] }; };
export const dofAt = (f) => { const C = camAt(f); return { focus: Math.hypot(...C.pos.map((x, i) => x - C.look[i])), cinf: SH[shotAt(f).i][4] }; };
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: 0, old: false, braceFall: 0, helmet: null });

// ---------- gambar (kanvas 600x1000, kaki di y=975) ----------
const INK = '#2a1c22';
const path = (g, fill, fn, lw = 9) => { g.beginPath(); fn(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
const el = (g, c, x, y, rx, ry, lw, r = 0) => path(g, c, () => g.ellipse(x, y, rx, ry, r, 0, 7), lw);
const rr = (g, c, x, y, w, h, r = 20, lw) => path(g, c, () => g.roundRect(x, y, w, h, r), lw);
const poly = (g, c, pts, lw) => path(g, c, () => { g.moveTo(...pts[0]); pts.slice(1).forEach((q) => g.lineTo(...q)); g.closePath(); }, lw);
const line = (g, pts, w, c) => { g.lineCap = g.lineJoin = 'round'; for (const [s, k] of [[w + 16, INK], [w, c]]) { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((q) => g.lineTo(...q)); g.lineWidth = s; g.strokeStyle = k; g.stroke(); } };
const eyes = (g, x, y, d, r, blink, look = 0) => { for (const s of [-1, 1]) { if (blink) line(g, [[x + s * d - r, y], [x + s * d + r, y]], 2, INK); else { el(g, '#fff', x + s * d, y, r, r * 1.15, 6); el(g, INK, x + s * d + look, y + 4, r * .5, r * .6, 0); el(g, '#fff', x + s * d + look - 4, y - 3, r * .18, r * .18, 0); } } };

// sapi: step = fase jalan, side: badan tampak samping-depan
function cow(g, { step = 0, blink = 0, look = 0, moo = 0, spot = 0 }) {
  const leg = (x, ph) => { const l = Math.max(0, Math.sin(step + ph)) * 30; line(g, [[x, 790], [x + Math.sin(step + ph) * 18, 945 - l]], 42, '#f4efe6'); el(g, '#4a3436', x + Math.sin(step + ph) * 18, 955 - l, 30, 20); };
  line(g, [[505, 700], [560, 760 + Math.sin(step) * 25], [545, 860]], 12, '#f4efe6'); el(g, '#3a2a30', 545, 872, 20, 30);
  leg(250, 0); leg(470, 2);
  el(g, '#f6f1e8', 340, 725, 205, 130);
  g.save(); g.beginPath(); g.ellipse(340, 725, 200, 125, 0, 0, 7); g.clip();
  for (const [x, y, rx, ry] of [[420, 660, 90, 60], [300 + spot * 40, 790, 70, 55], [515, 755, 55, 80]]) el(g, '#4a3436', x, y, rx, ry, 0); g.restore();
  el(g, '#f2a9b0', 395, 850, 55, 30);
  leg(320, 3.1); leg(410, 5);
  const hx = 200, hy = 610 + Math.sin(step) * 8;
  for (const s of [-1, 1]) { line(g, [[hx + s * 80, hy - 90], [hx + s * 112, hy - 130], [hx + s * 100, hy - 165]], 20, '#e8d9ae'); el(g, '#f6f1e8', hx + s * 145, hy - 45, 55, 28, 9, s * .35); el(g, '#f2a9b0', hx + s * 148, hy - 45, 30, 13, 0, s * .35); }
  el(g, '#f6f1e8', hx, hy, 122, 130); el(g, '#4a3436', hx + 55, hy - 55, 52, 58, 0);
  eyes(g, hx, hy - 30, 50, 27, blink, look);
  el(g, '#f2b3ad', hx, hy + 75, 108, 68);
  for (const s of [-1, 1]) el(g, '#8a4a50', hx + s * 38, hy + 62, 11, 17, 0);
  if (moo) el(g, '#5a2630', hx, hy + 108, 32, 8 + moo * 20, 6); else line(g, [[hx - 28, hy + 108], [hx + 28, hy + 108]], 2, INK);
  el(g, '#e6b83a', hx, hy + 160, 24, 26);
}
// orang: kepala kacang; soldier = seragam hijau + helm
function man(g, { shirt = '#4f7fb8', pants = '#3d4456', skin = '#eebc94', hair = '#2b211c', soldier, dress, step = 0, R = 'down', L = 'down', mood = 'ok', blink = 0, look = 0, prop }) {
  if (soldier) { shirt = '#68754a'; pants = '#4f5a3a'; }
  for (const s of [-1, 1]) { const up = Math.max(0, Math.sin(step + (s > 0 ? 3.14 : 0))) * 35; line(g, [[300 + s * 45, 760], [300 + s * 55, 945 - up]], 42, pants); el(g, soldier ? '#2e2a26' : '#5a3b2a', 300 + s * 70, 955 - up, 48, 24); }
  poly(g, shirt, dress ? [[225, 500], [375, 500], [435, 860], [165, 860]] : [[215, 500], [385, 500], [405, 790], [195, 790]]);
  if (soldier) { rr(g, '#3f472e', 195, 700, 210, 36, 8); rr(g, '#56623c', 232, 560, 58, 70, 8); rr(g, '#56623c', 312, 560, 58, 70, 8); }
  const hands = {};
  for (const [s, pose, n] of [[-1, L, 'L'], [1, R, 'R']]) { const sx = 300 + s * 88, P = { down: [[s * 140 + 300, 620], [s * 135 + 300, 730]], point: [[300 + s * 180, 560], [300 + s * 260, 520]], hold: [[300 + s * 160, 660], [300 + s * 60, 660]], up: [[300 + s * 185, 450], [300 + s * 180, 330]] }[pose]; line(g, [[sx, 535], ...P], 34, shirt); el(g, skin, ...P[1], 27, 27); hands[n] = P[1]; }
  el(g, skin, 300, 350, 140, 160);
  if (soldier) { path(g, '#56623c', () => { g.ellipse(300, 290, 170, 130, 0, Math.PI, 0); g.closePath(); }); rr(g, '#48532f', 120, 275, 360, 34, 17); }
  else path(g, hair, () => { g.ellipse(300, 300, 148, 118, 0, Math.PI, 0); g.quadraticCurveTo(300, 225, 152, 300); });
  eyes(g, 300, 365, 55, 25, blink, look);
  const b = mood === 'angry' ? 22 : mood === 'sad' ? -20 : -4;
  for (const s of [-1, 1]) line(g, [[300 + s * 85, 325 - b / 2], [300 + s * 28, 325 + b / 2]], 5, INK);
  if (mood === 'happy') path(g, '#7a2e34', () => { g.ellipse(300, 430, 45, 34, 0, 0, Math.PI); g.closePath(); }, 7); else path(g, null, () => g.arc(300, mood === 'ok' ? 420 : 465, 34, mood === 'ok' ? .4 : 3.7, mood === 'ok' ? 2.7 : 5.7), 9);
  if (prop === 'paper') { const [x, y] = hands.R; rr(g, '#fbf6e6', x - 60, y - 120, 150, 180, 8); g.fillStyle = '#b3262c'; g.textAlign = 'center'; g.font = 'bold 62px sans-serif'; g.fillText('24', x + 15, y - 40); g.fillText('JAM', x + 15, y + 25); }
  if (prop === 'milk') { const [x, y] = hands.R; rr(g, '#fdfdf8', x - 70, y - 90, 80, 125, 22); rr(g, '#4f7fb8', x - 55, y - 118, 50, 32, 8); }
  if (prop === 'torch') { const [x, y] = hands.R; rr(g, '#333a44', x - 15, y - 20, 90, 40, 12); }
}
const heli = (g, k) => { for (const [a, w] of [[k, 270], [k + 1.6, 270]]) line(g, [[300 - Math.cos(a) * w, 500], [300 + Math.cos(a) * w, 500]], 10, '#22262c'); line(g, [[300, 505], [300, 560]], 16, '#333a33');
  line(g, [[350, 640], [560, 600]], 30, '#4c5a3c'); el(g, '#22262c', 565, 595, 14, 65 * Math.abs(Math.cos(k * 2)) + 8, 0); el(g, '#5b6b46', 270, 655, 150, 105); el(g, '#a9d6ee', 195, 640, 68, 62);
  for (const x of [220, 340]) line(g, [[x, 750], [x, 800]], 10, '#22262c'); line(g, [[160, 805], [420, 805]], 12, '#22262c'); el(g, '#ff5a4a', 405, 660, 16, 16, 0); };
const beam = (g) => { const gr = g.createLinearGradient(20, 0, 580, 0); gr.addColorStop(0, 'rgba(255,240,170,.75)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(20, 500); g.lineTo(580, 330); g.lineTo(580, 670); g.fill(); };

const card = (key, fn, x, z, o = {}) => ({ key, draw: (p) => { p.g.save(); fn(p.g); p.g.restore(); }, x, y: DECK, z, ...o });
export const actorsAt = (f) => {
  const [S, u] = prog(f), t = f / 30, i = S.i, out = [];
  const night = S.light === 'malam', tint = night ? '#aebcf0' : S.light === 'sore' ? '#ffe0c0' : '#ffffff';
  const blink = (n) => ((f + n * 37) % 97 < 4 ? 1 : 0), w = (v) => Math.round(v * 5) / 5;
  const C = (x, z, s = 1, o = {}, n = 0, e = {}) => { const p = { blink: blink(n), ...o }; out.push(card('c' + JSON.stringify(p), (g) => cow(g, p), x, z, { s, tint, ...e })); };
  const M = (x, z, o = {}, n = 0, e = {}) => { const p = { blink: blink(n), ...o }; out.push(card('m' + JSON.stringify(p), (g) => man(g, p), x, z, { s: .95, tint, ...e })); };
  const walk = w(t * 8), talk = (Math.floor(t * 4) % 2) * .7;
  const HELI = (x, y, z, s) => out.push(card('h' + (f % 4), (g) => heli(g, f * .9), x, z, { y, s, blob: false, tint, roll: Math.sin(t * 2) * .08 }));
  if (i === 0) { M(mix(-3, -.9, u), -1, { step: walk }, 1); M(mix(2.5, 1, u), -2, { shirt: '#c25a7a', dress: true, step: walk }, 2); HELI(mix(-7, 6, u), 9.2, -8, 1.3); }
  if (i === 1) { for (const [x, z, n] of [[-.75, 0, 1], [.7, -.5, 2], [0, -1.6, 3]]) M(x, z + u * .8, { soldier: true, step: walk + n * 2, R: n === 1 ? 'point' : 'down', mood: 'angry' }, n); }
  if (i === 2) { const k = sm(u * 2.4); C(mix(1.5, .25, k), 0, 1.25, { look: u < .6 ? 0 : w(Math.sin(t * 3)) * 8, moo: u > .82 ? .8 : 0, step: k < 1 ? walk : 0 }); }
  if (i === 3) { M(-.75, 0, { R: 'up', mood: 'angry' }, 1); M(.7, -.2, { shirt: '#c25a7a', dress: true, L: 'up', mood: 'angry', hair: '#3a241c' }, 2); M(0, -1.3, { shirt: '#d9a441', mood: u > .5 ? 'angry' : 'ok' }, 3); out.push(card('x', (g) => { rr(g, '#fdfdf8', 215, 690, 170, 270, 45); rr(g, '#4f7fb8', 255, 630, 90, 70, 12); line(g, [[140, 660], [460, 960]], 45, '#d9363a'); line(g, [[460, 660], [140, 960]], 45, '#d9363a'); }, 0, 1, { s: .7 * sm((u - .5) * 5) + .001, tint })); }
  if (i === 4) { const k = sm(u * 1.5); M(-1.1, .1, { R: u > .6 ? 'up' : 'point', mood: 'happy' }, 1); C(mix(3, .35, k), 0, .9, { step: k < 1 ? walk : 0, moo: u > .75 ? talk : 0 }); C(mix(4.5, 1, k), -1.4, .9, { step: k < 1 ? walk + 2 : 0, spot: 1 }, 4); M(-.2, -1.6, { shirt: '#5d8a3a', R: 'up', L: 'up', mood: 'happy' }, 2); }
  if (i === 5) { C(.3, -.2, 1.15, { look: -10, moo: u > .7 ? talk : 0 }); M(-.75, .35, { R: 'hold', L: 'hold', mood: u > .5 ? 'sad' : 'ok', look: 8, shirt: '#8a5d3b' }, 2, { y: DECK - .5 + Math.abs(Math.sin(t * 6)) * .03 }); out.push(card('b', (g) => { poly(g, '#aeb6bf', [[220, 830], [380, 830], [355, 975], [245, 975]]); el(g, '#fdfdf8', 300, 830, 80, 18); }, -.25, .75, { s: .7, tint })); }
  if (i === 6) { M(-.65, .4, { soldier: true, R: 'hold', prop: 'paper', mood: 'angry' }, 1); C(.75, -1, 1, { look: -12 }, 2); M(.9, -2, { shirt: '#d9a441', mood: 'sad' }, 3); }
  if (i === 7) { C(0, 0, 1.25, { look: w(Math.sin(t * 1.5)) * 6, moo: u > .7 ? .5 : 0 }); M(-1.35, -1.2, { soldier: true, R: 'point', mood: 'angry' }, 2); M(1.35, -1.2, { soldier: true, L: 'point', mood: 'angry' }, 3, { flip: false }); }
  if (i === 8) { const al = 1 - sm((u - .55) * 3); if (al > .02) for (const [x, z, n] of [[-.5, .2, 0], [.8, -.8, 1], [-1.4, -1.8, 2]]) C(x - u * 2.6, z - u * 2.5, .85, { step: walk + n * 2 }, n, { alpha: al }); M(1.3, .3, { R: 'point', shirt: '#3f6a6f', look: -10 }, 4); }
  if (i === 9) { for (const [x, z, n, d] of [[-1.3, 0, 1, 1], [1, -.8, 2, -1], [-.2, -2.6, 3, 1]]) { const xx = x + d * u * 1.2; M(xx, z, { soldier: true, R: 'hold', prop: 'torch', step: walk + n, mood: 'angry', look: d * 10 }, n); out.push(card('beam', beam, xx + d * .75, z + .05, { s: 1.1, y: DECK - .15 + Math.sin(t * 3 + n) * .1, flip: d < 0, blob: false, shadow: false })); } HELI(mix(3.5, -1.5, u), 8.3, -3.5, 1.15); }
  if (i === 10) { const k = sm(u * 2.2); M(mix(-2.6, -.6, k), 0, { R: 'hold', prop: 'milk', step: k < 1 ? walk : 0, mood: 'happy', look: 10 }, 1); M(.7, -.1, { shirt: '#c25a7a', dress: true, L: u > .45 ? 'point' : 'down', mood: u > .45 ? 'happy' : 'ok', look: -10, hair: '#3a241c' }, 2); M(1.3, -1.4, { shirt: '#f4f4f0', mood: 'happy' }, 3, { s: .65 }); }
  if (i === 11) { C(0, -.3, 1.05, { moo: u > .8 ? talk : 0 }); M(-1, .2, { shirt: '#8a5d3b', mood: 'happy' }, 1); M(1.05, .1, { shirt: '#c25a7a', dress: true, mood: 'happy' }, 2); M(-.5, -1.5, { shirt: '#d9a441', R: 'up', mood: 'happy' }, 3); M(.6, -1.7, { mood: 'happy' }, 4); M(1.7, -1.2, { shirt: '#f4f4f0', mood: 'happy' }, 5, { s: .65 }); }
  if (i === 12) { M(-1.1, .2, { mood: 'sad', shirt: '#8a5d3b', look: 10 }, 1); const k = sm((u - .25) * 1.4); for (const [x, z, n] of [[0, 0, 0], [1.1, -.9, 1]]) C(x + k * 2.6, z, .85, { step: k > 0 && k < 1 ? walk * .5 + n * 2 : 0 }, n, { flip: true }); }
  if (i === 13) { const k = sm((u - .12) * 1.15), r = k > 0 && k < 1; C(mix(-.6, 2.6, k), mix(.3, -8, k), .8, { step: r ? w(t * 16) : 0, look: k ? 0 : 8, moo: u > .9 ? .7 : 0 }, 1, { y: DECK + (r ? Math.abs(Math.sin(t * 9)) * .28 : 0), flip: k > 0 }); }
  return out;
};
export const fxAt = () => [];
