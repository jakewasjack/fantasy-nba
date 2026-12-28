// Ilustraciones de Plantilla: bustos de las tarjetas y hero de jornada. Todo se dibuja en canvas en el dispositivo, sin imágenes ni red.
// Se carga solo si la ilustración está activa (ilOn en index.html). Al cambiar este archivo, subir IL_V en index.html.
// Para añadir una cara: una línea en FACE con el id del jugador. Dibujo propio: sin logos ni marcas.
window.ILU = (() => {
// Motor de ilustración: un esqueleto, varias poses y los datos de cada jugador (colores, dorsal, rasgos genéricos)
const INK = '#17120f', TAU = Math.PI * 2;
const SKIN = [['#8a5136','#653523'], ['#6b3d2a','#4a281c'], ['#b87a50','#8f5636'], ['#e2ab84','#bd7f5b'], ['#cf9468','#a46a45']];
const lerp = (a, b, t) => a + (b - a) * t;
const mixP = (A, B, t) => { const o = {}; for (const k in A) { const a = A[k], b = B[k] === undefined ? a : B[k]; o[k] = Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : typeof a === 'number' ? lerp(a, b, t) : (t < .5 ? a : b); } return o; };
const ease = t => t < .5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
const shade6 = (h, k) => '#' + shade(h, k).match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
let SLIM = 1;
function cap(p, x1, y1, r1, x2, y2, r2) { r1 *= SLIM; r2 *= SLIM; const d = Math.hypot(x2 - x1, y2 - y1); if (d <= Math.abs(r1 - r2) + .01) { const b = r1 > r2; p.moveTo((b ? x1 : x2) + Math.max(r1, r2), b ? y1 : y2); p.arc(b ? x1 : x2, b ? y1 : y2, Math.max(r1, r2), 0, TAU); return; }
  const a = Math.atan2(y2 - y1, x2 - x1), t = Math.acos((r1 - r2) / d); p.moveTo(x1 + r1 * Math.cos(a + t), y1 + r1 * Math.sin(a + t)); p.arc(x1, y1, r1, a + t, a - t + TAU); p.arc(x2, y2, r2, a - t, a + t); p.closePath(); }
const pathOf = f => { const p = new Path2D(); f(p); return p; };
const poly = pts => pathOf(p => { pts.forEach((q, i) => q.length === 2 ? (i ? p.lineTo(...q) : p.moveTo(...q)) : p.quadraticCurveTo(...q)); p.closePath(); });
// Pieza: contorno de tinta, color plano y una sola sombra dura
function piece(c, p, base, dark, o = {}) {
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = o.ink || INK; c.lineWidth = o.w || 3; c.stroke(p);
  c.save(); c.clip(p); c.fillStyle = dark; c.fillRect(-400, -500, 800, 900); c.translate(o.dx ?? -3, o.dy ?? -2); c.fillStyle = base; c.fill(p); c.restore();
}
const line = (c, pts, w = 1.4, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); pts.forEach((q, i) => q.length === 2 ? (i ? c.lineTo(...q) : c.moveTo(...q)) : c.quadraticCurveTo(...q)); c.stroke(); };
const P0 = { n: [0,-168], p: [0,-106], h: [0,-188], sl: [-20,-160], sr: [20,-160], el: [-30,-128], er: [30,-128], wl: [-28,-98], wr: [28,-98], kl: [-13,-58], kr: [13,-58], al: [-15,-10], ar: [15,-10], fl: [-.5,.9], fr: [.5,.9], look: 0, tilt: 0, hl: 0, hr: 0, ball: [0,-400], bon: 0, dy: 0, spin: 0, mouth: 0 };
const pose = o => ({ ...P0, ...o });
const TEAM = pose({ el:[-46,-152], er:[46,-152], wl:[-74,-160], wr:[74,-160], kl:[-15,-58], kr:[15,-58], al:[-18,-10], ar:[18,-10] });
let kit = function (j, mode) { let [a, b] = j.col; const l = lum(a); let s1 = SKIN[j.skin || 0], K = { ink: INK, skin: s1[0], skinD: s1[1], hair: j.hc || '#1d1614', a, aD: shade(a, l < .15 ? -.45 : -.32), b, white: '#f3ede0', whiteD: '#c3b9a8', num: lum(b) - l > .18 || l < .5 ? (lum(b) > .45 ? b : '#f7f2e6') : '#f7f2e6' };
  if (l < .13) { K.a = shade(a, .1); K.aD = a; }
  if (mode === 'tinta') { const m = l < .2 ? shade6(a, .22) : a; K.skin = shade(m, .42); K.skinD = shade(m, .12); K.hair = shade(m, -.72); } K.face = 1; return K; }
function arm(c, s, e, w, K, o) { const [sx, sy] = s, [ex, ey] = e, [wx, wy] = w;
  const mx = lerp(sx, ex, .4), my = lerp(sy, ey, .4);
  const p = pathOf(p => { cap(p, sx, sy, 8.6, mx, my, 7.6); cap(p, mx, my, 7.6, ex, ey, 5.4); cap(p, ex, ey, 5.6, lerp(ex, wx, .35), lerp(ey, wy, .35), 6.1); cap(p, lerp(ex, wx, .35), lerp(ey, wy, .35), 6.1, wx, wy, 3.9); });
  piece(c, p, K.skin, K.skinD);
  line(c, [[lerp(sx, ex, .3) + 2, lerp(sy, ey, .3) + 5], [lerp(sx, ex, .5) + 3, lerp(sy, ey, .5) + 4]], 1, K.skinD);
  if (o.sleeve) { const q = pathOf(p => { cap(p, lerp(sx, ex, .62), lerp(sy, ey, .62), 7, ex, ey, 6.1); cap(p, ex, ey, 6.1, lerp(ex, wx, .35), lerp(ey, wy, .35), 6.7); cap(p, lerp(ex, wx, .35), lerp(ey, wy, .35), 6.7, lerp(ex, wx, .92), lerp(ey, wy, .92), 4.6); }); piece(c, q, o.sc || K.white, o.sd || K.whiteD, { w: 2.4 }); }
  else if (o.band) { const q = pathOf(p => cap(p, lerp(ex, wx, .76), lerp(ey, wy, .76), 5.3, lerp(ex, wx, .92), lerp(ey, wy, .92), 5)); piece(c, q, o.sc || K.white, o.sd || K.whiteD, { w: 2.2 }); } }
function hand(c, e, w, K, bend = 0, open = 1, side = 1) { const a = Math.atan2(w[1] - e[1], w[0] - e[0]) + bend * side; const P = (d, off) => [w[0] + Math.cos(a) * d - Math.sin(a) * off, w[1] + Math.sin(a) * d + Math.cos(a) * off];
  const f = open ? [[-4.2, 13.5, -5.6], [-1.4, 15.6, -1.9], [1.6, 15, 1.9], [4.2, 12.6, 5.2]] : [[-3, 9, -3], [0, 10, 0], [3, 9, 3]];
  const p = pathOf(p => { const m = P(5, 0); cap(p, w[0], w[1], 4, m[0], m[1], 5.6); f.forEach(([o1, d, o2]) => { const q = P(5, o1), r = P(d, o2); cap(p, q[0], q[1], 2.2, r[0], r[1], 1.8); }); const t1 = P(3, -4 * side), t2 = P(9, -9.5 * side); if (open) cap(p, t1[0], t1[1], 2.4, t2[0], t2[1], 1.9); });
  piece(c, p, K.skin, K.skinD, { w: 2.6, dx: -1.5, dy: -1.5 }); }
function shoe(c, k, a, f, K, j) { const d = Math.hypot(f[0], f[1]) || 1; let ux = f[0] / d, uy = f[1] / d; const lx = a[0] - k[0], ly = a[1] - k[1], L = Math.hypot(lx, ly); let vx = lx / L, vy = ly / L;
  const fore = Math.abs(ux * vy - uy * vx); c.save(); c.translate(a[0], a[1]); const len = .42 + .58 * fore; const s = (ux * vy - uy * vx) >= 0 ? 1 : -1; c.transform(vy * s * 1, -vx * s, vx, vy, 0, 0); c.scale(len < .6 ? .72 : len, 1); const wd = len < .6;
  const up = poly([[-7.5,-9],[6,-9],[9,-3,12,-1],[22,0,24,6],[24,9],[-9,9],[-10.5,3,-7.5,-9]]); piece(c, up, j.shoe || K.white, j.shoeD || K.whiteD, { w: 2.8 });
  const so = poly([[-10,6],[24,6],[26,9,23,11.5],[-9,11.5],[-11,9,-10,6]]); piece(c, so, wd ? K.b : '#fbf7ee', '#cfc6b6', { w: 2.2 });
  line(c, [[4,-5],[9,-1]], 1.2); line(c, [[7,-7.5],[12,-2.5]], 1.2); line(c, [[-6,3],[2,-1,12,4]], 1.4, K.b); c.restore(); }
function leg(c, h, k, a, f, K, j, side) { const cx = lerp(k[0], a[0], .32), cy = lerp(k[1], a[1], .32);
  piece(c, pathOf(p => { cap(p, h[0], h[1], 13, k[0], k[1], 8); cap(p, k[0], k[1], 8, cx, cy, 8.4); cap(p, cx, cy, 8.4, a[0], a[1], 4.8); }), K.skin, K.skinD);
  if (j.knee === side || j.knee === 2) piece(c, pathOf(p => { cap(p, lerp(h[0], k[0], .72), lerp(h[1], k[1], .72), 10.6, k[0], k[1], 9); cap(p, k[0], k[1], 9, lerp(k[0], a[0], .3), lerp(k[1], a[1], .3), 9.2); }), K.white, K.whiteD, { w: 2.4 });
  else line(c, [[k[0] - 3, k[1] + 4], [k[0], k[1] + 7, k[0] + 4, k[1] + 4]], 1.2, K.skinD);
  piece(c, pathOf(p => cap(p, lerp(k[0], a[0], .56), lerp(k[1], a[1], .56), 7.8, a[0], a[1], 5.8)), K.white, K.whiteD, { w: 2.4 });
  const q = [.64,.7].map(t => [lerp(k[0], a[0], t), lerp(k[1], a[1], t)]); q.forEach(m => line(c, [[m[0] - 5.4, m[1]], [m[0] + 5.4, m[1]]], 1.3, K.a));
  shoe(c, k, a, f, K, j); }
function shorts(c, P, K) { const [px, py] = P.p, ux = P.n[0] - px, uy = P.n[1] - py, L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L; // nx: hacia la derecha de la figura
  const W = (o, u) => [px + nx * o + ux / L * u, py + ny * o + uy / L * u];
  const legq = (h, k, sg) => { const dx = k[0] - h[0], dy = k[1] - h[1], l = Math.hypot(dx, dy), ax = dx / l, ay = dy / l, e = [h[0] + dx * .86, h[1] + dy * .86], qx = -ay, qy = ax, o = sg * (qx * nx + qy * ny >= 0 ? 1 : -1);
    return { e, qx: qx * o, qy: qy * o, ax, ay, path: poly([[h[0] + qx * o * 13.5, h[1] + qy * o * 13.5 - 4], [e[0] + qx * o * 16.5, e[1] + qy * o * 16.5], [e[0] + ax * 3, e[1] + ay * 3, e[0] - qx * o * 13.5, e[1] - qy * o * 13.5], [h[0] - qx * o * 11, h[1] - qy * o * 11]]) }; };
  const hl = W(-9.5, -5), hr = W(9.5, -5), A = legq(hl, P.kl, -1), B = legq(hr, P.kr, 1);
  for (const g of [A, B]) { piece(c, g.path, K.a, K.aD); c.save(); c.clip(g.path); const { e, qx, qy, ax, ay } = g; line(c, [[e[0] + qx * 20 - ax * 4, e[1] + qy * 20 - ay * 4], [e[0] - qx * 20 - ax * 4, e[1] - qy * 20 - ay * 4]], 3, K.b); line(c, [[e[0] + qx * 14, e[1] + qy * 14], [e[0] + qx * 13 - ax * 40, e[1] + qy * 13 - ay * 40]], 3.4, K.b); line(c, [[e[0] - qx * 2, e[1] - qy * 2], [e[0] - qx * 1 - ax * 14, e[1] - qy * 1 - ay * 14]], 1.2, K.aD); c.restore(); }
  const top = poly([W(-17, 5), W(17, 5), W(18, -8), [...W(6, -17), ...W(0, -16)], [...W(-6, -17), ...W(-18, -8)]]); c.save(); c.clip(top); c.fillStyle = K.a; c.fill(top); c.restore(); line(c, [W(0, -15), W(1, -7)], 1.4); }
function torso(c, P, K, j) { const [nx0, ny0] = P.n, [px, py] = P.p, ux = nx0 - px, uy = ny0 - py, L = Math.hypot(ux, uy), rx = -uy / L, ry = ux / L; const W = (o, u) => [px + rx * o + ux / L * u, py + ry * o + uy / L * u]; const { sl, sr } = P;
  piece(c, pathOf(p => { cap(p, sl[0], sl[1], 8.8, nx0, ny0 + 3, 9); cap(p, nx0, ny0 + 3, 9, sr[0], sr[1], 8.8); cap(p, sl[0] + 3, sl[1] + 4, 8, ...W(-8, L * .5), 9); cap(p, sr[0] - 3, sr[1] + 4, 8, ...W(8, L * .5), 9); }), K.skin, K.skinD);
  const T = (x, y) => [nx0 + rx * x - ux / L * y, ny0 + ry * x - uy / L * y];
  const jp = poly([T(-14.5,-3.5), T(-9,-5.5), [...T(-6,12), ...T(0,12)], [...T(6,12), ...T(9,-5.5)], T(14.5,-3.5), [...T(12.5,14), ...T(21.5,21)], [...T(19,42), ...W(17.5,1)], [...W(0,-4), ...W(-17.5,1)], [...T(-19,42), ...T(-21.5,21)], [...T(-12.5,14), ...T(-14.5,-3.5)]]);
  piece(c, jp, K.a, K.aD); c.save(); c.clip(jp);
  line(c, [T(-9,-6), [...T(-6,12), ...T(0,12)], [...T(6,12), ...T(9,-6)]], 4.4, K.b); line(c, [T(-15,-4), [...T(-12.5,14), ...T(-22,21)]], 4, K.b); line(c, [T(15,-4), [...T(12.5,14), ...T(22,21)]], 4, K.b);
  line(c, [T(-20,24), W(-17,0)], 4, K.b); line(c, [T(20,24), W(17,0)], 4, K.b);
  line(c, [W(-9,2), W(-6,9)], 1.2, K.aD); line(c, [W(10,3), W(7,12)], 1.2, K.aD);
  const m = T(0, 31); c.translate(m[0], m[1]); c.rotate(Math.atan2(ry, rx)); c.font = "24px 'Anton SC', Impact, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 2.6; c.strokeStyle = K.aD; c.lineJoin = 'round'; c.strokeText(j.no, 0, 1); c.fillStyle = K.num; c.fillText(j.no, 0, 1); c.restore();
  line(c, [T(-14.5,-3.5), T(-9,-5.5), [...T(-6,12), ...T(0,12)], [...T(6,12), ...T(9,-5.5)], T(14.5,-3.5)], 1.4); }
let head = function (c, P, K, j) { const [x, y] = P.h; const nk = pathOf(p => cap(p, lerp(P.n[0], x, .05), P.n[1] + 2, 7, lerp(P.n[0], x, .7), lerp(P.n[1], y, .55), 6.4)); piece(c, nk, K.skinD, K.skinD);
  c.save(); c.translate(x, y); c.rotate(P.tilt || 0); c.scale(.98, .98); const L = P.look * 3.6, st = j.hair;
  if (st === 'trenzas') { for (let i = 0; i < 6; i++) { const a = -13 + i * 5.2; piece(c, pathOf(p => { cap(p, a * .8, -8, 3, a * 1.12, 6 + (i % 2) * 4, 2.5); }), K.hair, '#0d0908', { w: 2 }); } }
  if (st === 'afro') piece(c, pathOf(p => { for (let i = 0; i < 9; i++) { const a = Math.PI * (.93 + i * 1.14 / 8); p.moveTo(Math.cos(a) * 10 + 8, -7 + Math.sin(a) * 10); p.arc(Math.cos(a) * 10, -7 + Math.sin(a) * 10, 8, 0, TAU); } }), K.hair, '#0d0908');
  if (st === 'moño') piece(c, pathOf(p => p.arc(-L * 1.5, -18, 5.5, 0, TAU)), K.hair, '#0d0908');
  for (const s of [-1, 1]) if (s * P.look < .75) piece(c, pathOf(p => p.ellipse(s * 11.6 + L * .2, 1, 2.8, 4.2, 0, 0, TAU)), K.skin, K.skinD, { w: 2.4 });
  const sk = poly([[-11.6,-6],[-11.5,-16.5,0,-16.5],[11.5,-16.5,11.6,-6],[11.8,5],[10,13,4 + L * .4,16],[L * .4,17.4,-4 + L * .4,16],[-10,13,-11.8,5]]); piece(c, sk, K.skin, K.skinD);
  c.save(); c.clip(sk);
  if (j.beard) { c.fillStyle = K.hair; c.beginPath(); c.moveTo(-13, 1); c.quadraticCurveTo(-9 + L * .5, 7, -5.5 + L, 6.2); c.quadraticCurveTo(L, 4.6, 5.5 + L, 6.2); c.quadraticCurveTo(9 + L * .5, 7, 13, 1); c.lineTo(13, 20); c.lineTo(-13, 20); c.fill(); }
  c.fillStyle = K.hair;
  if (st === 'fade' || st === 'afro' || st === 'moño' || st === 'trenzas') { c.beginPath(); c.moveTo(-13, -4); c.quadraticCurveTo(-10.5, -9.5, -8.5 + L * .4, -10); c.lineTo(8.5 + L * .4, -10); c.quadraticCurveTo(10.5, -9.5, 13, -4); c.lineTo(13, -20); c.lineTo(-13, -20); c.fill(); }
  if (st === 'corto') { c.beginPath(); c.moveTo(-13, -1); c.lineTo(-10, -7); c.quadraticCurveTo(-3 + L, -13, 5 + L, -8.5); c.lineTo(10, -8); c.lineTo(13, -1); c.lineTo(13, -20); c.lineTo(-13, -20); c.fill(); }
  c.restore();
  if (st === 'corto') piece(c, poly([[-11.5,-9],[-13,-18,-3,-19],[8,-22,12,-12],[9,-13,6,-11],[0,-15,-11.5,-9]]), K.hair, '#0d0908', { w: 2.4 });
  if (j.cinta) { c.save(); c.clip(sk); c.fillStyle = K.white; c.fillRect(-14, -11.5, 28, 5); c.restore(); line(c, [[-11.6,-11.5],[11.6,-11.5]], 1.4); line(c, [[-11.7,-6.5],[11.7,-6.5]], 1.4); }
  if (K.face) { for (const s of [-1, 1]) { const ex = s * 4.7 + L; c.fillStyle = '#f8f1e6'; c.beginPath(); c.ellipse(ex, -1.2, 2.5, 1.5, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(ex + P.look * .8, -1.2, 1.25, 0, TAU); c.fill(); line(c, [[ex - s * 2.4, -3.1], [ex + s * 3, -4.5]], 2.1, K.hair === '#1d1614' ? INK : K.hair); }
    line(c, [[L * 1.25 + .4, 0], [L * 1.5 + 1.8, 4.1, L * 1.25 - 1, 4.4]], 1.3, K.skinD); const my = 9.2;
    if (P.mouth > .5) { c.fillStyle = '#5a1712'; c.beginPath(); c.moveTo(L - 4, my - 1.6); c.quadraticCurveTo(L, my - .8, L + 4, my - 1.6); c.quadraticCurveTo(L + 2.5, my + 4, L, my + 4); c.quadraticCurveTo(L - 2.5, my + 4, L - 4, my - 1.6); c.fill(); c.fillStyle = '#fff'; c.fillRect(L - 2.9, my - 1.3, 5.8, 1.5); } else line(c, [[L - 3, my], [L + .5, my + 1, L + 3.4, my - .6]], 1.6, j.beard ? '#a8604c' : INK); }
  c.restore(); }
function ball(c, [x, y], hot, t) { const r = 11.5; if (hot) flame(c, x, y, r, t); piece(c, pathOf(p => p.arc(x, y, r, 0, TAU)), hot ? '#ff8a1e' : '#d9672b', hot ? '#e4480f' : '#a34318', { w: 2.8 });
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.rotate(x * .03 + .4); line(c, [[-r, 0], [r, 0]], 1.4); line(c, [[0, -r], [0, r]], 1.4); line(c, [[-8, -r], [-2, 0, -8, r]], 1.4); line(c, [[8, -r], [2, 0, 8, r]], 1.4); c.restore(); }
function flame(c, x, y, r, t) { const f = Math.floor(t * 12); for (const [k, col] of [[1.95, '#c92a0c'], [1.5, '#ff5a12'], [1.12, '#ffb52b']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = Math.PI * (.0 + i / 7), up = Math.max(0, -Math.sin(a)), jag = i % 2 ? 1 : .72, w = 1 + up * (k - .7) * jag * (1 + .22 * Math.sin(f * 2.1 + i * 1.7)), R = r * (k * .35 + .82) * w; const px = x + Math.cos(a) * R * .92 - up * 5, py = y + Math.sin(a) * R; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.fill(); }
  for (let i = 0; i < 6; i++) { const u = ((f * .11 + i * .37) % 1), sx = x - 6 + Math.sin(i * 5 + f * .4) * 14 - u * 12, sy = y - 16 - u * 34; c.fillStyle = i % 2 ? '#ff7a1a' : '#ffc23c'; c.beginPath(); c.arc(sx, sy, 2.2 * (1 - u), 0, TAU); c.fill(); } }
function figure(c, P, j, K, o = {}) { SLIM = .88; figure0(c, P, j, K, o); SLIM = 1; }
function figure0(c, P, j, K, o = {}) { const w = [P.p, P.n]; const ux = w[1][0] - w[0][0], uy = w[1][1] - w[0][1], L = Math.hypot(ux, uy), nx = -uy / L, ny = ux / L; const hl = [P.p[0] - nx * 9, P.p[1] - ny * 9 + 4], hr = [P.p[0] + nx * 9, P.p[1] + ny * 9 + 4];
  const al = { sleeve: j.sleeve === 0 || j.sleeve === 2, band: j.band, sc: j.sc }, ar = { sleeve: j.sleeve === 1 || j.sleeve === 2, band: false, sc: j.sc };
  const crossed = o.act === 'cruzado', upL = P.el[1] < P.sl[1] - 4 || o.team, upR = P.er[1] < P.sr[1] - 4 || o.team; const AL = () => { arm(c, P.sl, P.el, P.wl, K, al); if (!o.team && !crossed) hand(c, P.el, P.wl, K, P.hl, !o.ballL, -1); }, AR = () => { arm(c, P.sr, P.er, P.wr, K, ar); if (!o.team && !crossed) hand(c, P.er, P.wr, K, P.hr, !o.towel, 1); };
  if (!o.noarms) { if (upL) AL(); if (upR) AR(); }
  if (o.armsOnly) return;
  leg(c, hl, P.kl, P.al, P.fl, K, j, 0); leg(c, hr, P.kr, P.ar, P.fr, K, j, 1); shorts(c, P, K); torso(c, P, K, j); head(c, P, K, j);
  if (!o.noarms) { if (!upL) AL(); if (!upR) AR(); if (crossed) hand(c, [P.er[0], P.er[1]], [-20, P.wr[1] - 1], K, .1, 0, 1); } }
// Pabellón: focos, grada y parquet
const rnd = s => { s = Math.sin(s * 127.1) * 43758.5453; return s - Math.floor(s); }; const bgCache = {};
function arena(W, H, fy, col, seed = 1) { const key = [W, H, fy, col, seed].join(); if (bgCache[key]) return bgCache[key]; const o = document.createElement('canvas'), q = 2; o.width = W * q; o.height = H * q; const c = o.getContext('2d'); c.scale(q, q);
  let g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#111917'); g.addColorStop(1, '#2a302b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1b2421'; for (let i = 0; i < 4; i++) c.fillRect(0, 14 + i * 17, W, 1.2);
  const cs = ['#4d4a42','#5c4a3c','#3d4642','#6a5c4a','#473a35','#59605a']; for (let r = 0; r < 6; r++) for (let x = -4 + (r % 2) * 4; x < W + 6; x += 8.6) { const n = rnd(x + r * 91 + seed), y = fy - 62 + r * 10 + n * 3; c.globalAlpha = .4 + r * .11; c.fillStyle = cs[Math.floor(n * 6)]; c.beginPath(); c.roundRect(x - 4, y + 3, 8, 12, 3); c.fill(); c.fillStyle = ['#7a5743','#5a3d30','#a37b5e'][Math.floor(rnd(n * 50) * 3)]; c.beginPath(); c.arc(x, y, 2.7, 0, TAU); c.fill(); } c.globalAlpha = 1;
  for (const [lx, a] of [[.16, .34], [.5, 0], [.86, -.34]]) { const x = W * lx; g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, 'rgba(214,240,222,.34)'); g.addColorStop(1, 'rgba(214,240,222,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 4, 6); c.lineTo(x + 4, 6); c.lineTo(x + a * fy + 34, fy); c.lineTo(x + a * fy - 34, fy); c.fill(); c.fillStyle = '#f4fff4'; c.beginPath(); c.ellipse(x, 6, 6, 2.6, 0, 0, TAU); c.fill(); }
  c.fillStyle = shade(col, -.25); c.fillRect(0, fy - 9, W, 9); c.fillStyle = INK; c.fillRect(0, fy - 10, W, 1.4); c.fillRect(0, fy - 1, W, 1.6);
  g = c.createLinearGradient(0, fy, 0, H); g.addColorStop(0, '#c58a3d'); g.addColorStop(1, '#e2ae5c'); c.fillStyle = g; c.fillRect(0, fy + .6, W, H - fy); c.strokeStyle = 'rgba(120,70,20,.35)'; c.lineWidth = .8; for (let i = -14; i < 30; i++) { const x = W / 2 + (i - 7) * 13; c.beginPath(); c.moveTo(x, fy); c.lineTo(W / 2 + (x - W / 2) * 2.4, H + 8); c.stroke(); }
  c.strokeStyle = '#f8f0dd'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(W / 2, H + 6, W * .46, (H - fy) * .82, 0, Math.PI, TAU); c.stroke(); return bgCache[key] = o; }
function setup(cv, max = 3) { const d = Math.min(max, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, W, H, d]; }
// Cara con rasgos por jugador. Caja 100×100: centro de la cabeza en (50,42), base del cuello en (50,72)
const TONE = { a:['#f0c3a2','#d39b7a','#c9776b','#fbdcc2'], b:['#c98f64','#a16b47','#a85f4c','#e0ad83'], c:['#9c6845','#764931','#8b4d40','#b98259'], d:['#7b4b34','#583323','#74403a','#99664a'], e:['#5f3b2b','#422719','#5f3431','#7d5340'], ab:['#dfab86','#b98560','#b96c5d','#f0c6a6'], bc:['#b27d58','#8a5a3b','#99584a','#cd9c74'], cd:['#8b5a3c','#673e2a','#803f3b','#aa7552'], s:['#a9a39b','#8a847c','#8a847c','#b9b3ab'] };
const circ = (p, x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); };
const curve = (c, a, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(a)); };
const blob = (c, a, col, o = 1) => { c.globalAlpha = o; c.fillStyle = col; c.fill(new Path2D(a)); c.globalAlpha = 1; };
// Caricatura: aleja de la media los rasgos que definen a cada uno [rasgo, media, factor]
const CARIC = [['w', 0, 1.35], ['len', 1.8, 1.25], ['jaw', 12.3, 1.35], ['nose', 4.6, 1.5], ['lips', 1.1, 1.3], ['brow', 2.4, 1.4], ['ear', 1, 1.3]];
function headArt(c, j, k = 1) { const F = { w: 0, len: 0, jaw: 12.5, chin: 5, ear: 1, eye: 1, eyeX: 7, lid: 0, tilt: 0, nose: 4, noseL: 0, lips: 1, lipW: 6, brow: 2.4, browA: 0, browY: 0, hl: 24, eyeH: 1, hood: 0, bag: 0, arc: 2.4, noseB: 1, cheek: 0, earO: 0, earY: 0, surco: 0, hoyo: 0, ...j.f }; for (const [q, m, z] of CARIC) F[q] = m + (F[q] - m) * z; F.jaw = Math.max(10, F.jaw);
  const [sk, sd, lip, li] = TONE[j.tone], hair = j.hc || '#211814', hd = shade(hair, -.4), hi = shade(hair, j.hc ? .22 : .13), O = { dx: -3, dy: -1.4, w: 3.4 * k }, T = 17 + F.w, C = 16.6 + F.w + F.cheek, cy = 65.6 + F.len, x = v => (50 + v).toFixed(2), my = 57.4 + F.len * .62, ny = 50 + F.noseL + F.len * .3;
  // Pelo que cae por detrás
  if (j.hair === 'trenzas' && !j.corta) piece(c, pathOf(p => { for (let i = 0; i < 4; i++) { cap(p, 34 + i, 34, 3, 31.5 + i * 2.4, 60 - i * .6, 2.3); cap(p, 66 - i, 34, 3, 68.5 - i * 2.4, 60 - i * .6, 2.3); } }), hair, hd, { w: 2.6 * k });
  if (j.hair === 'locs') piece(c, pathOf(p => { for (let i = 0; i < 4; i++) { cap(p, 35 + i, 26, 3.8, 29 + i * 3, 50 + (i % 2) * 5, 2.8); cap(p, 65 - i, 26, 3.8, 71 - i * 3, 50 + (i % 2) * 5, 2.8); } }), hair, hd, { w: 2.6 * k });
  for (const m of [-1, 1]) { const ex = 50 + m * (T + .5 + F.earO * .9); piece(c, pathOf(p => p.ellipse(ex, 43.5 + F.earY, 3.6 * F.ear, 5.6 * F.ear, m * (.12 + F.earO * .16), 0, TAU)), sk, sd, { w: 2.8 * k, dx: -1 }); curve(c, `M${ex + m} ${41 + F.earY} q${-m * 2.4} 1.6 ${-m * .6} 4.6`, 1, sd); }
  const S = new Path2D(`M${x(-T)} 36 C${x(-T - .6)} 20 41 14 50 14 C59 14 ${x(T + .6)} 20 ${x(T)} 36 L${x(C)} 46 C${x(C - .2)} 52 ${x(F.jaw + 1.4)} ${cy - 8} ${x(F.jaw - 1.6)} ${cy - 5} Q${x(F.chin + 2.4)} ${cy - .6} ${x(F.chin)} ${cy} Q50 ${cy + 1.5} ${x(-F.chin)} ${cy} Q${x(-F.chin - 2.4)} ${cy - .6} ${x(-F.jaw + 1.6)} ${cy - 5} C${x(-F.jaw - 1.4)} ${cy - 8} ${x(-C + .2)} 52 ${x(-C)} 46 Z`); piece(c, S, sk, sd, O);
  if (j.tone === 's') return;
  c.save(); c.clip(S);
  blob(c, `M${x(-10)} 27 Q50 24 ${x(4)} 27 Q${x(3)} 32 ${x(-4)} 32.4 Q${x(-10)} 32 ${x(-10)} 27 Z`, li, .5); for (const m of [-1, 1]) blob(c, `M${x(m * 5 - 4)} 46.6 q4 2.6 8 0 q-1 4 -4 4.2 q-3 0 -4 -4.2Z`, m < 0 ? li : sd, .42); // pómulos
  for (const m of [-1, 1]) blob(c, `M${x(m * F.eyeX - 5)} 40 q5 -6 10 0 q-5 4 -10 0Z`, sd, .38);
  if (F.blush) for (const m of [-1, 1]) { c.globalAlpha = .3 * F.blush; c.fillStyle = '#e0605a'; c.beginPath(); c.ellipse(50 + m * (C - 6), 50, 5, 3.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  // Barba por zonas: lados, bigote, perilla
  const B = j.beard || {}; c.fillStyle = hair;
  if (B.side) { c.globalAlpha = B.side; const t = B.thin ? 4 : 0; c.fill(new Path2D(`M${x(-C - 3)} 39 L${x(-C + 2.4 - t * .2)} 40 C${x(-C + 3)} 50 ${x(-F.jaw + 4 - t * .7)} ${my - 4.6 + t} ${x(-7.6)} ${my - 3.8 + t * 1.4} Q50 ${my - 6 + t * 2.6} ${x(7.6)} ${my - 3.8 + t * 1.4} C${x(F.jaw - 4 + t * .7)} ${my - 4.6 + t} ${x(C - 3)} 50 ${x(C - 2.4 + t * .2)} 40 L${x(C + 3)} 39 L${x(C + 3)} 76 L${x(-C - 3)} 76 Z`)); }
  if (B.jaw) { c.globalAlpha = B.jaw; c.fill(new Path2D(`M${x(-C - 3)} 44 L${x(-C + 1.2)} 45 C${x(-C + 2)} 51 ${x(-F.jaw + 2)} ${my - 1} ${x(-F.lipW - 1.4)} ${my + 1.6} Q${x(-F.lipW + .6)} ${my + 5.4} ${x(-1.5)} ${my + 5.8} L${x(-1)} ${my + 3.4} H${x(1)} L${x(1.5)} ${my + 5.8} Q${x(F.lipW - .6)} ${my + 5.4} ${x(F.lipW + 1.4)} ${my + 1.6} C${x(F.jaw - 2)} ${my - 1} ${x(C - 2)} 51 ${x(C - 1.2)} 45 L${x(C + 3)} 44 L${x(C + 3)} 78 H${x(-C - 3)} Z`)); }
  if (B.mus) { c.globalAlpha = B.mus; c.fill(new Path2D(`M${x(-F.lipW - 1.6)} ${my + .6} Q${x(-F.lipW)} ${my - 3.6} ${x(-1)} ${my - 4.4} L${x(1)} ${my - 4.4} Q${x(F.lipW)} ${my - 3.6} ${x(F.lipW + 1.6)} ${my + .6} Q${x(F.lipW - 1.4)} ${my - 1.8} 50 ${my - 2} Q${x(-F.lipW + 1.4)} ${my - 1.8} ${x(-F.lipW - 1.6)} ${my + .6} Z`)); }
  if (B.chin) { c.globalAlpha = B.chin; c.fill(new Path2D(B.wide ? `M${x(-F.lipW - 1.8)} ${my - 1} Q${x(-F.lipW + .4)} ${my + 4.4} 50 ${my + 4.6} Q${x(F.lipW - .4)} ${my + 4.4} ${x(F.lipW + 1.8)} ${my - 1} L${x(F.lipW + 2)} ${cy - 1} Q50 ${cy + 5} ${x(-F.lipW - 2)} ${cy - 1} Z` : `M${x(-3)} ${my + 4.4} Q50 ${my + 3.6} ${x(3)} ${my + 4.4} C${x(5)} ${cy - 3} ${x(4)} ${cy + 1} 50 ${cy + 1.4} C${x(-4)} ${cy + 1} ${x(-5)} ${cy - 3} ${x(-3)} ${my + 4.4} Z`)); }
  c.globalAlpha = 1;
  if (F.surco) for (const m of [-1, 1]) { c.globalAlpha = F.surco; curve(c, `M${x(m * (F.nose + 1.4))} ${ny + .6} Q${x(m * (F.lipW + 2.4))} ${my - 4} ${x(m * (F.lipW + 2.6))} ${my - .4}`, 1, sd); c.globalAlpha = 1; }
  if (F.hoyo) curve(c, `M50 ${cy - 3.4} v2`, 1.2, sd);
  // Nacimiento del pelo
  const hl = F.hl; if (['fade','twists','locs','rizos','trenzas','afro'].includes(j.hair)) { blob(c, `M28 8 H72 V41 H${x(C - 1.6)} L${x(T - 2.6)} ${hl + 5} Q58 ${hl + .6} 50 ${hl + .6} Q42 ${hl + .6} ${x(-T + 2.6)} ${hl + 5} L${x(-C + 1.6)} 41 H28 Z`, hair, .5); blob(c, `M28 6 H72 V33 L${x(T - 2.6)} ${hl + 4} Q58 ${hl - .6} 50 ${hl - .6} Q42 ${hl - .6} ${x(-T + 2.6)} ${hl + 4} L28 33 Z`, hair); }
  if (j.hair === 'rizado') for (const m of [-1, 1]) blob(c, `M${x(m * (T + 2))} 30 L${x(m * (T - 3.4))} 30 Q${x(m * (C - 1.6))} 38 ${x(m * (C - .6))} 47 L${x(m * (C + 3))} 47 Z`, hair, .55);
  if (j.hair === 'melena' || j.hair === 'corto') blob(c, `M28 8 H72 V${j.hair === 'melena' ? 43 : 41} H${x(C - 1.4)} L${x(T - 2.6)} 31 L${x(-T + 2.6)} 31 L${x(-C + 1.4)} ${j.hair === 'melena' ? 43 : 41} H28 Z`, hair, j.hair === 'melena' ? .9 : .55), blob(c, `M${x(-T + 3)} 32 Q50 ${hl - 2} ${x(T - 3)} 32 L${x(T - 3)} 36 L${x(-T + 3)} 36Z`, sk);
  c.restore();
  if (B.larga) { const L = new Path2D(`M${x(-C + .6)} 45 C${x(-C + 2)} 52 ${x(-9)} ${my - 5} 50 ${my - 4.6} C${x(9)} ${my - 5} ${x(C - 2)} 52 ${x(C - .6)} 45 C${x(C + 2.4)} 58 ${x(C - 1)} 72 ${x(8)} 79 Q50 82.6 ${x(-8)} 79 C${x(-C + 1)} 72 ${x(-C - 2.4)} 58 ${x(-C + .6)} 45 Z`); piece(c, L, hair, hd, { w: 2.8 * k }); for (const [a, b] of [[-9, 62], [-4, 66], [1, 69], [6, 66], [10, 61], [-6, 72], [4, 74]]) curve(c, `M${x(a)} ${b} q1.6 2.6 0 5`, 1.1, hi); }
  // Volumen
  if (j.hair === 'rizado') { const h = j.hi || 0; piece(c, pathOf(p => { for (let i = 0; i <= 16; i++) { const a = Math.PI * (.93 + i * 1.14 / 16), e = Math.min(i, 16 - i); circ(p, 50 + Math.cos(a) * (T - .2 - (e < 2 ? .8 : 0)), 27 + Math.sin(a) * (14 + h), [1.5, 2.2][e] || 2.7 + (i % 2) * .5); } for (let i = 0; i < 9; i++) circ(p, 50 + (i - 4) * (T - 3) / 4, hl - 2.6 + Math.abs(i - 4) ** 2 * .34, 2.1 + (i % 2) * .4); p.ellipse(50, 20 - h * .5, T - 2, 7 + h * .5, 0, 0, TAU); }), hair, shade(hair, -.2), { w: 2.6 * k }); for (let i = 0; i < 26; i++) { const u = ((i * .381966) % 1) * 2 - 1, v = Math.sqrt(1 - u * u), X = 50 + u * (T - 3.4), Y = 21.5 - (7 + h) * v * ((i * .27) % 1) - (1 - v) * -3; curve(c, `M${X.toFixed(1)} ${Y.toFixed(1)} q.8 -1.5 1.7 -.2`, .8, hi); } }
  if (j.hair === 'calvo') blob(c, `M${x(-T)} 38 C${x(-T - .4)} 20 41 14.6 50 14.6 C59 14.6 ${x(T + .4)} 20 ${x(T)} 38 L${x(T - 2.4)} 33 Q${x(T - 4)} ${hl - 1} 50 ${hl - 3} Q${x(-T + 4)} ${hl - 1} ${x(-T + 2.4)} 33 Z`, hair, .34);
  if (j.hair === 'afro') { piece(c, pathOf(p => { for (let i = 0; i < 12; i++) { const a = Math.PI * (.93 + i * 1.14 / 11); circ(p, 50 + Math.cos(a) * (T + 1.6), 25 + Math.sin(a) * 16, 6); } for (let i = 0; i < 5; i++) circ(p, 38 + i * 6, 17.6 + Math.abs(i - 2) * .8, 6.4); }), hair, hd, { w: 2.8 * k }); for (let i = 0; i < 16; i++) curve(c, `M${34 + (i * 9) % 31} ${8 + (i % 5) * 3.2} q1.2 -1.8 2.4 0`, 1.1, hi); }
  if (j.hair === 'moño') { piece(c, pathOf(p => circ(p, 50, 9.6, 6.4)), hair, hd, { w: 2.8 * k }); piece(c, new Path2D(`M${x(-T - .4)} 36 C${x(-T - 1)} 18 41 11.4 50 11.4 C59 11.4 ${x(T + 1)} 18 ${x(T + .4)} 36 L${x(T - 2)} 30 Q${x(10)} ${hl - 1.4} 50 ${hl - 2} Q${x(-10)} ${hl - 1.4} ${x(-T + 2)} 30 Z`), hair, hd, { w: 2.8 * k }); for (const d of ['M38 24 Q41 16 48 13', 'M44.6 21.4 Q46 16 49 13', 'M55.4 21.4 Q54 16 51 13', 'M62 24 Q59 16 52 13']) curve(c, d, 1.2, hi); }
  if (j.hair === 'fade') { const h = j.hi || 0; blob(c, `M${x(-T + .2)} 31 C${x(-T)} ${18 - h} 40 ${12 - h} 50 ${12 - h} C60 ${12 - h} ${x(T)} ${18 - h} ${x(T - .2)} 31 L${x(T - 3)} ${hl + 3.4} Q58 ${hl - .6} 50 ${hl - .6} Q42 ${hl - .6} ${x(-T + 3)} ${hl + 3.4} Z`, hair); curve(c, `M${x(-T)} 35 C${x(-T - .6)} ${18 - h} 40 ${11.8 - h} 50 ${11.8 - h} C60 ${11.8 - h} ${x(T + .6)} ${18 - h} ${x(T)} 35`, 1.8 * k, INK); for (let i = 0; i < 15; i++) curve(c, `M${39 + (i * 7) % 22} ${14.6 - h * .7 + (i % 4) * 2.3} q1.1 -1.5 2.2 0`, 1, hi); }
  if (j.hair === 'corto') { piece(c, new Path2D(`M${x(-T - .4)} 36 C${x(-T - 2)} 24 ${x(-14)} 12 ${x(-5)} 10 C${x(4)} 7 ${x(14)} 10 ${x(T)} 20 C${x(T + 1.4)} 27 ${x(T + .6)} 32 ${x(T)} 37 L${x(T - 1.8)} 31 L${x(T - 4)} ${hl + 1} Q${x(8)} ${hl - 3.4} ${x(3)} ${hl - 2} Q${x(-4)} ${hl - 3.8} ${x(-9)} ${hl - 1.6} L${x(-T + 3.4)} ${hl + 2} L${x(-T + 1.8)} 31 Z`), hair, hd, { w: 2.8 * k }); for (const [a, b] of [[-9, 0], [-4, 1], [1, 0], [6, 1], [10.5, 3]]) curve(c, `M${x(a)} ${hl - 4} q.4 -4 ${1.6 + b * .3} -7`, 1.2, hi); }
  if (j.hair === 'melena') { piece(c, new Path2D(`M${x(-T + .4)} 41 C${x(-T - 5)} 38 ${x(-T - 3.6)} 31 ${x(-T - 2)} 28 C${x(-T - 5)} 22 ${x(-T + 1)} 14 ${x(-9)} 13 C${x(-7)} 8 ${x(2)} 7 ${x(6)} 10 C${x(13)} 9 ${x(T + 1)} 15 ${x(T + 1)} 21 C${x(T + 5)} 26 ${x(T + 3.4)} 31 ${x(T + 1.6)} 33 C${x(T + 3.6)} 37 ${x(T + 1)} 41 ${x(T - .4)} 41 C${x(T - 1)} 37 ${x(T - 1)} 33 ${x(T - 2.6)} 29 Q${x(12)} 30 ${x(9.4)} 24.6 Q${x(8.6)} 29.6 ${x(3.4)} 29.4 Q${x(4)} 26.4 ${x(1.6)} 24 Q${x(-1.4)} 30.6 ${x(-7.2)} 30 Q${x(-6)} 27 ${x(-7.6)} 25 Q${x(-10)} 30.4 ${x(-T + 2.6)} 30.6 C${x(-T + 1)} 34 ${x(-T + 1)} 37 ${x(-T + .4)} 41 Z`), hair, hd, { w: 2.8 * k }); for (const d of ['M42 26 Q39 18 46 13.4', 'M51.6 23.6 Q50 16 56 12.6', 'M59.6 23 Q59 18 63.4 16', 'M35.4 27 Q33.6 21 38.6 17.4', 'M46.4 25 Q45.4 19 50 14.6', 'M65 28 Q66.4 24 65 20.6']) curve(c, d, 1.25, hi); }
  if (j.hair === 'rizos') { piece(c, pathOf(p => { for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.0 + i / 9); circ(p, 50 + Math.cos(a) * (T - 1.4), 26 + Math.sin(a) * 13.4, 4.6 + (i % 2) * .8); } for (let i = 0; i < 6; i++) circ(p, 38.4 + i * 4.7, 20 + (i % 2) * 1.6, 4.2); }), hair, hd, { w: 2.8 * k }); for (let i = 0; i < 11; i++) curve(c, `M${36.6 + (i * 7) % 26} ${11.6 + (i % 4) * 3.4} q1.8 -2.6 3.4 0 q-.4 1.6 -1.6 1`, 1.1, hi); }
  if (j.hair === 'twists' || j.hair === 'locs') { piece(c, pathOf(p => { for (let i = 0; i < 10; i++) { const a = Math.PI * (1.04 + i * .92 / 9), n = i % 2; cap(p, 50 + Math.cos(a) * 11, 26 + Math.sin(a) * 10, 3.6, 50 + Math.cos(a) * (T + 1 + n * 1.4), 26 + Math.sin(a) * (16 + n * 2.4), 2.4); } for (let i = 0; i < 6; i++) cap(p, 38.6 + i * 4.6, 17, 3.6, 37.4 + i * 5, hl + .6 + (i % 2) * 1.8, 2.3); }), hair, hd, { w: 2.6 * k }); for (let i = 0; i < 5; i++) curve(c, `M${40.8 + i * 4.7} 13.6 l${((i - 2) * .6).toFixed(1)} 7`, 1.1, hi); }
  if (j.hair === 'trenzas') { piece(c, new Path2D(`M${x(-T)} 30 C${x(-T - .4)} 17 41 11.6 50 11.6 C59 11.6 ${x(T + .4)} 17 ${x(T)} 30 Q50 20 ${x(-T)} 30 Z`), hair, hd, { w: 2.8 * k }); for (const d of ['M37 25 Q38 17 44 12.6', 'M42.6 23 Q43.4 17 47 12.2', 'M50 22.4 V12', 'M57.4 23 Q56.6 17 53 12.2', 'M63 25 Q62 17 56 12.6']) curve(c, d, 1.3, sd); }
  if (j.cinta) { piece(c, new Path2D(`M${x(-T - .3)} 34 Q50 26.4 ${x(T + .3)} 34 L${x(T + .1)} 26.4 Q50 18.6 ${x(-T - .1)} 26.4 Z`), j.cinta, shade(j.cinta, -.16), { w: 2.4 * k }); }
  // Ojos, cejas, nariz y labios
  for (const m of [-1, 1]) { const ex = 50.4 + m * F.eyeX, w = 4 * F.eye, h = 2.5 * F.eye * F.eyeH * (1 - F.lid * .45), ey = 41.6; c.save(); const E = new Path2D(`M${ex - w} ${ey + (m > 0 ? 0 : -F.tilt)} Q${ex} ${ey - h * 1.7} ${ex + w} ${ey + (m > 0 ? -F.tilt : 0)} Q${ex} ${ey + h * 1.2} ${ex - w} ${ey + (m > 0 ? 0 : -F.tilt)} Z`); c.fillStyle = '#fbf6ec'; c.fill(E); c.clip(E); c.fillStyle = j.eye || '#3a2217'; c.beginPath(); c.arc(ex + .4, ey - .3, 2.1 * F.eye, 0, TAU); c.fill(); c.fillStyle = '#120b08'; c.beginPath(); c.arc(ex + .4, ey - .3, 1.05 * F.eye, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 1.1, ey - 1, .6, 0, TAU); c.fill(); c.restore();
    curve(c, `M${ex - w} ${ey + (m > 0 ? 0 : -F.tilt)} Q${ex} ${ey - h * 1.8} ${ex + w} ${ey + (m > 0 ? -F.tilt : 0)}`, 1.6, INK); if (F.hood) { c.globalAlpha = .75 * F.hood; curve(c, `M${ex - w - .4} ${ey - h * .9 - 1.5} Q${ex} ${ey - h * 1.8 - 2.6} ${ex + w + .6} ${ey - h * .7 - 1.3}`, 2, sd); c.globalAlpha = 1; } if (F.bag) { c.globalAlpha = .7 * F.bag; curve(c, `M${ex - w * .8} ${ey + h + 2.6} q${w * .8} 2 ${w * 1.6} 0`, 1.1, sd); c.globalAlpha = 1; } if (F.lid) curve(c, `M${ex - w * .8} ${ey - h - 1} Q${ex} ${ey - h * 1.8 - 1.7} ${ex + w * .8} ${ey - h - 1}`, .9, sd); curve(c, `M${ex - w * .6} ${ey + h + 1.4} q${w * .6} 1.1 ${w * 1.2} 0`, .8, sd);
    const by = 35.4 + F.browY, bi = 50.4 + m * (F.uni ? 1.6 : F.eyeX - 4.4), bo = ex + m * 5.8, bm = ex + m * 1.6, g = F.brow; blob(c, `M${bi} ${by + F.browA - g * .5} Q${bm} ${by - F.arc - g * .75} ${bo} ${by + .5 - F.browA * .3} Q${bm} ${by - F.arc + g * .55} ${bi} ${by + F.browA + g * .55} Q${bi - m * .9} ${by + F.browA} ${bi} ${by + F.browA - g * .5} Z`, j.bc || hair); }
  if (F.uni) curve(c, `M47.6 ${35.8 + F.browY} Q50.4 ${36.6 + F.browY} 53.2 ${35.8 + F.browY}`, 1.7, hair);
  const n = F.nose; blob(c, `M${50 + 1.4 * F.noseB} 41 Q${50 + 2.8 * F.noseB} ${ny - 5} ${x(n + .4)} ${ny - .6} Q${x(n)} ${ny + 1.8} 50.6 ${ny + 1.9} Q52 ${ny - 4} ${50 + 1.4 * F.noseB} 41 Z`, sd, .75); blob(c, `M${50 - F.noseB} 40 Q${50.6 - F.noseB * .4} ${ny - 4} ${50.4 - F.noseB} ${ny - .4} Q${49.6 - F.noseB * 1.4} ${ny - .8} ${50 - 1.6 * F.noseB} 40 Z`, li, .75);
  curve(c, `M${x(-n)} ${ny - 1.6} Q${x(-n - .8)} ${ny + 1} ${x(-n + 1.8)} ${ny + 1} Q50 ${ny + 2.8} ${x(n - 1.8)} ${ny + 1} Q${x(n + .8)} ${ny + 1} ${x(n)} ${ny - 1.6}`, 1.35, INK);
  const lw = F.lipW, lh = F.lips;
  if (j.smile === .5) { const M = new Path2D(`M${x(-lw)} ${my - .9} Q50 ${my + .3} ${x(lw + .4)} ${my - 1.5} Q${x(lw - 1.4)} ${my + 1.9} 50.4 ${my + 2.1} Q${x(-lw + 1.6)} ${my + 1.8} ${x(-lw)} ${my - .9} Z`); blob(c, `M${x(-lw + 1)} ${my + .4} Q50 ${my + 3} ${x(lw - .8)} ${my} Q${x(3)} ${my + 2.4 + 2.2 * lh} 50 ${my + 2.4 + 2.2 * lh} Q${x(-3)} ${my + 2.4 + 2.2 * lh} ${x(-lw + 1)} ${my + .4} Z`, lip); blob(c, `M${x(-lw)} ${my - .9} Q${x(-2)} ${my - 1.4 - 1.6 * lh} 50 ${my - .9 - 1.2 * lh} Q${x(2)} ${my - 1.4 - 1.6 * lh} ${x(lw + .4)} ${my - 1.5} Q50 ${my + .3} ${x(-lw)} ${my - .9} Z`, shade(lip, -.14)); c.fillStyle = '#fffaf0'; c.fill(M); c.strokeStyle = INK; c.lineWidth = .9; c.stroke(M); }
  else if (j.smile) { const M = new Path2D(`M${x(-lw - .6)} ${my - 1.4} Q50 ${my + .8} ${x(lw + .8)} ${my - 1.8} Q${x(lw - 1)} ${my + 4.6} 50.4 ${my + 4.8} Q${x(-lw + 1.4)} ${my + 4.6} ${x(-lw - .6)} ${my - 1.4} Z`); c.strokeStyle = lip; c.lineWidth = 2.6 * lh; c.stroke(M); c.fillStyle = '#5c1d18'; c.fill(M); c.save(); c.clip(M); c.fillStyle = '#fffaf0'; c.fillRect(40, my - 3, 21, 5.4); c.restore(); curve(c, `M${x(-lw - .6)} ${my - 1.4} Q50 ${my + .8} ${x(lw + .8)} ${my - 1.8}`, 1.3, INK); }
  else { blob(c, `M${x(-lw)} ${my} Q${x(-2.4)} ${my - 2.2 * lh} 50 ${my - 1.3 * lh} Q${x(2.4)} ${my - 2.2 * lh} ${x(lw)} ${my - .3} Q50 ${my + 1} ${x(-lw)} ${my} Z`, shade(lip, -.14)); blob(c, `M${x(-lw + .6)} ${my} Q50 ${my + 1} ${x(lw - .6)} ${my - .2} Q${x(2.4)} ${my + 3 * lh} 50 ${my + 3 * lh} Q${x(-2.4)} ${my + 3 * lh} ${x(-lw + .6)} ${my} Z`, lip); curve(c, `M${x(-lw)} ${my} Q50 ${my + 1.3} ${x(lw + (j.media || 0))} ${my - .4 - (j.media || 0)}`, 1.4, INK); }
  if (j.bucal) { c.save(); c.translate(50 + lw - .4, my + .6); c.rotate(.5); piece(c, pathOf(p => p.roundRect(-2, -3, 7.4, 6.4, 2.8)), '#dff2f9', '#a9cfdd', { w: 1.6 * k, dx: 0, dy: -1.2 }); curve(c, 'M-.2 .2 Q1.8 -1.2 3.8 .2', 1.1, '#7fb0c2'); c.restore(); }
}
function bust(cv, j) { const [c, W, H] = setup(cv); if (!W) return; c.clearRect(0, 0, W, H); const [A, B] = j.col, l = lum(A), base = l < .13 ? shade6(A, .12) : A, [sk, sd] = TONE[j.tone], nk = (j.f && j.f.neck) || 0;
  const back = l < .15 ? shade6(A, .42) : shade6(A, .5); c.fillStyle = back; c.fillRect(0, 0, W, H); c.fillStyle = shade(back, .28); c.beginPath(); c.moveTo(W * .36, 0); c.lineTo(W * .7, 0); c.lineTo(W * 1.12, H); c.lineTo(-W * .1, H); c.fill();
  const s = Math.max(W, H) / 100; c.translate((W - 100 * s) / 2, H - 100 * s); c.scale(s, s); const O = { dx: -3.2, dy: -1.5, w: 3.4 };
  piece(c, new Path2D(`M-4 112 C-3 92 2 82 16 78 C28 75 ${37 - nk} 75 ${40 - nk} 65 L${60 + nk} 65 C${63 + nk} 75 72 75 84 78 C98 82 103 92 104 112 Z`), sk, sd, O); blob(c, `M${41 - nk} 62 L${59 + nk} 62 L${61 + nk} 71 Q52 78 ${41 - nk} 71 Z`, sd); curve(c, 'M44 81 Q47 83 49 87 M56 81 Q53 83 51 87', 1.2, sd);
  const jr = new Path2D('M20 77 L32 74.6 C35 88 43 93 50 93 C57 93 65 88 68 74.6 L80 77 C79 88 82 96 88 101 L88 114 L12 114 L12 101 C18 96 21 88 20 77 Z'); piece(c, jr, base, shade(base, -.34), O);
  c.save(); c.clip(jr); curve(c, 'M32 73 C35 89 43 94 50 94 C57 94 65 89 68 73', 5.4, B); curve(c, 'M20 76 C21 88 18 96 11 102 M80 76 C79 88 82 96 89 102', 5, B); c.restore(); curve(c, 'M20 77 L32 74.6 C35 88 43 93 50 93 C57 93 65 88 68 74.6 L80 77', 1.7, INK); headArt(c, j); }
// Rasgos por jugador (id de la NBA). En f: eyeH apertura del ojo, hood párpado caído, bag ojera, arc arco de la ceja, noseB puente, cheek pómulo, earO/earY orejas, surco, hoyo; smile .5 = media sonrisa; beard.jaw = barba de mandíbula.
// hs = altura relativa, bw = anchura del cuerpo; lo demás, piel, pelo, barba y proporciones de la cara
// Barbas habituales: L bozo, S de tres días, P perilla fina, G perilla marcada, C recortada, M corta, F poblada
const BL = { mus:.3, chin:.25 }, BS = { side:.22, mus:.28 }, BP = { mus:.5, chin:.55 }, BG = { side:.3, thin:1, mus:.75, chin:.85, wide:1 }, BC = { side:.65, thin:1, mus:.7, chin:.85, wide:1 }, BM = { side:.48, mus:.55, chin:.5, wide:1 }, BF = { side:.88, mus:.85, chin:.95, wide:1 };
const R = (w, len, jaw, nose, lips, lid, brow) => ({ w, len, jaw, nose, lips, lid, brow });
const FACE = {
  // Lamette
  201939: { hs:.93, tone:'bc', hair:'fade', hi:2.4, hc:'#2a1d16', eye:'#5f7348', beard:{ side:.62, thin:1, mus:.85, chin:.92, wide:1 }, smile:1, bucal:1, f:{ len:1.4, jaw:11.6, ear:1.12, nose:4.6, eye:1.02, brow:2.5, lipW:6.2, hl:23, eyeH:0.92, earO:1, noseB:0.9, surco:0.5, arc:2.8 } },
  1628983: { hs:.98, tone:'c', hair:'trenzas', cinta:'#ffffff', beard:{ mus:.55, chin:.5 }, media:.9, f:{ w:-1.6, len:4, jaw:10.4, chin:4.4, lid:.75, tilt:.8, eye:1.02, nose:4.4, noseL:.8, lips:1.4, lipW:6, brow:2, browY:1, ear:.95, eyeH:0.8, hood:0.6, cheek:0.8, arc:2, noseB:0.85 } },
  1642843: { hs:1.02, tone:'a', hair:'melena', hc:'#8a6238', bc:'#7a5633', eye:'#4d7596', f:{ w:-1, len:3.4, jaw:12.4, chin:5.6, nose:3.4, noseL:1.4, brow:2, browA:-.3, lips:.72, lipW:5.6, eye:.92, blush:.5, lid:.2, eyeH:0.78, hood:0.4, arc:1.5, noseB:0.9, earO:0.4 } },
  1642867: { hs:.99, bw:1.05, tone:'c', hair:'twists', beard:{ mus:.4, chin:.45 }, f:{ w:.6, len:.6, jaw:13.4, nose:5, lips:1.35, lipW:6.2, brow:2.6, lid:.3, neck:2, eyeH:0.9, cheek:0.8, noseB:1.2 } },
  203999: { hs:1.06, bw:1.13, tone:'a', hair:'corto', hc:'#54392a', eye:'#5c7488', beard:{ side:.36, mus:.2 }, media:.6, f:{ w:2, len:1.6, jaw:15, chin:7, nose:5.2, noseL:1.6, eye:.84, eyeX:6.6, lid:.5, brow:2.7, browY:1.2, lips:.75, lipW:5.8, blush:.7, hl:23.6, ear:1.1, neck:3.4, eyeH:0.82, hood:0.3, bag:0.9, noseB:1.3, surco:0.5, earO:0.8, arc:1.8, hoyo:1 } },
  203076: { hs:1.05, tone:'d', hair:'fade', beard:{ side:.95, mus:.9, chin:1, wide:1 }, f:{ len:3, jaw:12.4, nose:4.9, brow:3.5, uni:1, browY:.6, lid:.4, lips:1.25, hl:22.6, eyeH:0.9, arc:1.8, noseB:1.15, cheek:0.3 } },
  1630183: { hs:1.02, bw:.94, tone:'c', hair:'rizos', beard:{ mus:.38, chin:.4 }, f:{ w:-2.2, len:4, jaw:9.8, chin:4, nose:4.1, lid:.8, tilt:-.5, lips:1.2, lipW:5.4, brow:2, ear:1.08, eyeH:0.72, hood:0.7, cheek:0.5, arc:1.7 } },
  1643411: { hs:.94, tone:'c', hair:'twists', beard:{ mus:.4, chin:.35 }, f:{ w:.2, jaw:12, nose:4.6, lips:1.25, eye:1.08, brow:2.3, eyeH:1.02, arc:2.8 } },
  1630549: { hs:1.02, bw:1.12, tone:'d', hair:'locs', beard:{ side:.85, mus:.8, chin:.95, wide:1 }, f:{ w:2, len:1, jaw:14.8, chin:7, nose:5.4, lips:1.3, lipW:6.4, brow:2.6, neck:3, eyeH:0.8, cheek:0.8, noseB:1.3 } },
  1642907: { hs:.97, tone:'cd', hair:'twists', beard:{ side:.3, mus:.6, chin:.7, wide:1 }, smile:1, f:{ len:1.4, jaw:11.8, nose:4.8, lips:1.2, brow:2.3, eyeH:0.9, earO:0.5, surco:0.4 } },
  1630559: { hs:.96, tone:'a', hair:'melena', hc:'#6d4c30', eye:'#5f7d94', beard:{ side:.22, mus:.3 }, f:{ len:1.8, jaw:12.2, nose:3.8, noseL:.8, brow:2.2, lips:.75, lipW:5.6, eye:.95, blush:.35, eyeH:0.84, hood:0.4, arc:1.5, noseB:0.85, surco:0.3 } },
  // Lagoza
  1643407: { hs:1.02, tone:'c', hair:'rizos', beard:{ mus:.25 }, f:{ w:-1.2, len:2.6, jaw:11, nose:4.3, lips:1.2, brow:2.1, eye:1.04, eyeH:0.95, arc:2.7, noseB:0.9 } },
  1630578: { hs:1.04, bw:1.08, tone:'a', hair:'corto', hc:'#2b1d17', beard:{ side:.82, mus:.85, chin:.85, wide:1 }, f:{ w:.8, len:1.6, jaw:13.4, chin:6, nose:4.9, noseL:1.4, brow:3, browY:.8, lips:.85, lid:.35, neck:2, eyeH:0.85, hood:0.3, noseB:1.3, bag:0.5, arc:1.7, surco:0.3 } },
  1641709: { hs:.98, tone:'c', hair:'twists', beard:{ mus:.3, chin:.3 }, f:{ w:-.8, len:2, jaw:11.4, nose:4.4, lips:1.2, lid:.35, brow:2.2, eyeH:0.85, cheek:0.5, arc:2 } },
  1628389: { hs:1.03, bw:1.08, tone:'d', hair:'fade', beard:{ mus:.6, chin:.75 }, f:{ w:.4, len:1.2, jaw:13, nose:5, lips:1.3, brow:2.5, neck:2.4, hl:22.8, eyeH:0.85, noseB:1.2, cheek:0.4, surco:0.3 } },
  1629655: { hs:1.05, tone:'c', hair:'fade', hi:1, beard:{ side:.6, mus:.6, chin:.8, wide:1 }, f:{ len:2.6, jaw:12, nose:4.7, lips:1.2, brow:2.3, lid:.3, eyeH:0.9, earO:0.6, arc:2 } },
  203507: { hs:1.06, bw:1.05, tone:'e', hair:'fade', hi:1.6, beard:{ side:.45, thin:1, mus:.55, chin:.65 }, smile:1, f:{ w:-.4, len:3.6, jaw:11.8, chin:4.8, nose:5.4, noseL:1, lips:1.25, lipW:6.6, brow:2.6, browY:.4, eye:.96, eyeH:0.9, noseB:1.35, surco:0.7, cheek:-0.4, earO:0.6, arc:2.9 } },
  1628369: { hs:1.0, tone:'c', hair:'rizado', beard:{ side:.75, thin:1, mus:.8, chin:.95, wide:1 }, f:{ len:2, jaw:12, nose:4.6, lips:1.15, brow:2.5, lid:.3, hl:22.6, eyeH:0.88, noseB:1.1, arc:2.2, bag:0.3 } },
  1626157: { hs:1.06, bw:1.05, tone:'bc', hair:'fade', hi:1, hc:'#241812', beard:{ side:.85, mus:.8, chin:.95, wide:1 }, f:{ w:.4, len:1.8, jaw:13, nose:4.9, lips:1.1, brow:3, eye:1.04, eyeH:0.95, noseB:1.25, arc:3, bag:0.3 } },
  1627783: { hs:1.02, tone:'e', hair:'twists', beard:{ mus:.5, chin:.65 }, f:{ w:-.6, len:2.8, jaw:11.4, nose:5, lips:1.3, brow:2.2, lid:.25, eyeH:0.85, cheek:0.9, noseB:1.1, arc:2.6 } },
  1631117: { hs:1.08, tone:'a', hair:'melena', hc:'#6b3f22', bc:'#5f3a21', eye:'#5d7a8c', beard:{ side:.6, mus:.85, chin:.7, wide:1 }, f:{ len:2.6, jaw:12.8, nose:4.2, noseL:1, brow:2.3, lips:.75, blush:.3, eyeH:0.8, hood:0.3, noseB:1.1, arc:1.4 } },
  // Lolo Sainz
  1643530: { hs:1.12, tone:'a', hair:'melena', hc:'#33231b', eye:'#4a3426', beard:{ side:.14, mus:.2 }, f:{ w:-1, len:3.8, jaw:11.8, nose:4.3, noseL:2, brow:2.7, lips:.85, ear:1.1, eyeH:0.85, hood:0.3, noseB:1.2, arc:1.6, earO:0.8 } },
  1630700: { hs:.98, tone:'bc', hair:'rizos', hc:'#2c1e17', beard:{ mus:.5, chin:.3 }, f:{ w:-.6, len:2, jaw:11.8, nose:4.3, lips:1, brow:2.3, eyeH:0.85, noseB:1.05, arc:2, cheek:0.4 } },
  1629630: { hs:.92, bw:.95, tone:'c', hair:'locs', beard:{ mus:.5, chin:.65 }, f:{ w:-1, len:1.6, jaw:11, nose:4.6, lips:1.25, brow:2.1, lid:.35, eyeH:0.82, hood:0.4, cheek:0.6, arc:2.6 } },
  201935: { hs:.97, bw:1.07, tone:'c', hair:'fade', hi:2.6, beard:{ side:1, mus:1, chin:1, wide:1, larga:1 }, f:{ w:.6, len:1, jaw:13.4, nose:4.9, lips:1.05, brow:2.7, lid:.6, hl:23, eyeH:0.7, hood:0.7, bag:0.6, noseB:1.2, arc:2 } },
  1626162: { hs:.99, tone:'b', hair:'trenzas', hc:'#2c1d15', beard:{ side:.35, mus:.55, chin:.6, wide:1 }, f:{ w:-1, len:2.2, jaw:11.2, nose:4.1, lips:1.05, brow:2.1, lid:.3, eyeH:0.8, hood:0.4, cheek:0.6, noseB:0.9 } },
  201142: { hs:1.07, bw:.94, tone:'cd', hair:'fade', beard:{ side:.35, mus:.6, chin:.75, wide:1 }, f:{ w:-1.6, len:4, jaw:10.6, chin:4.6, nose:4.7, lips:1.25, brow:2.1, lid:.55, ear:1.1, hl:22.4, eyeH:0.78, hood:0.6, bag:0.6, cheek:-0.3, earO:0.7, noseB:1.1 } },
  1629029: { hs:1.0, bw:1.07, tone:'a', hair:'corto', hc:'#6a4a31', eye:'#5b7f97', beard:{ side:.4, mus:.42, chin:.2, wide:1 }, media:.8, f:{ w:1.2, len:1, jaw:14, chin:6, nose:4.3, brow:2.4, lips:.85, blush:.5, eye:.98, eyeH:0.82, hood:0.3, noseB:1.05, arc:1.7, cheek:0.6, bag:0.4 } },
  1642264: { hs:.98, tone:'c', hair:'rizos', beard:{ mus:.4, chin:.35 }, f:{ len:1.6, jaw:12, nose:4.6, lips:1.2, brow:2.4, eyeH:0.95, arc:2.6, noseB:1.1 } },
  1641705: { hs:1.16, bw:.93, tone:'c', hair:'twists', beard:{ mus:.25, chin:.25 }, f:{ w:-2.4, len:5.2, jaw:9.6, chin:4, nose:4.4, noseL:1.2, lips:1.2, lipW:5.6, brow:2, ear:1.08, lid:.2, eyeH:0.85, cheek:0.5, noseB:1.2, earO:0.6, arc:2.2 } },
  1642845: { hs:.95, tone:'d', hair:'twists', smile:1, beard:{ mus:.25 }, f:{ w:-.4, len:1.2, jaw:11.4, nose:4.8, lips:1.2, brow:2.2, eye:1.05, eyeH:1, cheek:0.4, surco:0.4, arc:2.8 } },
  1642865: { hs:1.02, bw:1.07, tone:'bc', hair:'rizado', beard:{ side:.6, thin:1, mus:.65, chin:.8, wide:1 }, f:{ ...R(.4,1.8,12.8,4.7,1.1,.2,2.6), eyeH:.9, cheek:.5, noseB:1.2 } }, // Lendeborg
  1642272: { hs:.94, tone:'c', hair:'rizado', hi:1.4, beard:{ mus:.3, chin:.2 }, smile:1, f:{ ...R(-.6,1,11.6,4.4,1.1,0,2.3), eye:1.06, arc:2.8, cheek:.6, surco:.3 } }, // McCain
  // Agentes libres más valiosos (27 dic 2026). f = R(anchura, largo, mandíbula, nariz, labios, párpado, ceja)
  1630595: { hs:.99, tone:'c', hair:'twists', beard:BP, f:{ ...R(.2,2,12.2,4.7,1.2,.4,2.4), eyeH:0.8, hood:0.5, noseB:1.1 } }, // Cunningham
  202695: { hs:1.01, bw:1.05, tone:'c', hair:'trenzas', corta:1, beard:BG, f:{ ...R(-.4,3,12,5,1.25,.6,2.3), eyeH:0.7, hood:0.5, arc:1.6, cheek:0.7, noseB:1.3 } }, // Leonard
  1631096: { hs:1.13, bw:.88, tone:'a', hair:'corto', hc:'#6e5138', eye:'#5d7a8c', f:{ ...R(-2,4.4,10,3.9,.8,.2,2), eyeH:0.85, noseB:0.9, earO:0.8, arc:1.6 } }, // Holmgren
  1631105: { bw:1.13, tone:'d', hair:'fade', hi:1, beard:BC, f:R(1,1.4,13.6,5.2,1.3,.3,2.6) }, // Duren
  1630552: { hs:1.03, tone:'c', hair:'locs', beard:BP, f:R(-.6,2.6,11.4,4.5,1.15,.3,2.2) }, // Jalen Johnson
  1630178: { hs:.93, tone:'cd', hair:'fade', hi:2, beard:BP, smile:1, f:{ ...R(-.4,1.2,11.6,4.7,1.2,0,2.4), cheek:0.5, surco:0.5, arc:2.9, earO:0.4 } }, // Maxey
  1630567: { hs:1.03, bw:1.06, tone:'cd', hair:'locs', beard:BL, smile:1, f:{ ...R(.4,1.8,12.6,5.2,1.3,.1,2.3), surco:0.4, cheek:0.5 } }, // Barnes
  1630596: { hs:1.09, bw:.95, tone:'d', hair:'twists', beard:BL, f:R(-1.4,3.6,10.8,4.7,1.25,.4,2.1) }, // Mobley
  1641708: { hs:1, tone:'c', hair:'twists', beard:BP, f:R(-.6,1.8,11.6,4.5,1.2,.2,2.4) }, // Amen Thompson
  1628378: { hs:.94, bw:1.06, tone:'c', hair:'fade', beard:BC, f:{ ...R(.8,.6,13,4.7,1.15,.2,2.8), eyeH:0.9, noseB:1.1, arc:2 } }, // Mitchell
  1627750: { hs:.95, tone:'c', hair:'fade', hi:2, beard:BG, f:{ ...R(-.2,2,12,4.4,1,.5,2.6), eyeH:0.68, hood:0.6, arc:1.8, bag:0.4 } }, // Murray
  1627734: { bw:1.12, tone:'a', hair:'corto', hc:'#7b5a3a', bc:'#6d4d30', eye:'#5d7a8c', beard:BF, f:{ ...R(1.2,2,13.8,4.6,.8,.4,2.4), eyeH:0.75, hood:0.5, noseB:1.3, arc:1.5, bag:0.4 } }, // Sabonis
  1631114: { hs:.99, tone:'c', hair:'rizado', beard:BP, f:R(-.4,1.6,11.8,4.8,1.2,.1,2.3) }, // Jalen Williams
  1628401: { hs:.96, tone:'ab', hair:'calvo', hc:'#2a1d16', beard:BC, f:{ ...R(-.2,2,12,4.3,.95,.2,2.4), eyeH:0.85, arc:1.9, noseB:1.1, earO:0.6 } }, // White
  203954: { hs:1.08, bw:1.16, tone:'d', hair:'fade', hi:1, beard:BF, f:{ ...R(1.4,2.2,14,5.4,1.25,.5,2.8), eyeH:0.8, hood:0.3, bag:0.6, noseB:1.3 } }, // Embiid
  203497: { hs:1.13, bw:1.05, tone:'bc', hair:'fade', hi:2.2, hc:'#251a14', beard:BC, f:{ ...R(-.8,4.2,11.6,4.8,1.1,.3,2.7), eyeH:0.8, hood:0.4, noseB:1.4, arc:2, surco:0.4 } }, // Gobert
  1627759: { hs:1, bw:1.06, tone:'cd', hair:'fade', hi:1.6, beard:BC, f:{ ...R(.4,1.4,12.8,4.9,1.25,.3,2.6), eyeH:0.85, cheek:0.5, noseB:1.15 } }, // Jaylen Brown
  1628386: { hs:1.09, tone:'c', hair:'afro', beard:BG, f:R(-.8,2.6,11.4,4.7,1.2,.3,2.2) }, // Allen
  1642270: { hs:1.14, bw:1.16, tone:'a', hair:'corto', hc:'#3a271c', beard:BS, f:R(1.4,2.4,14.2,4.7,.85,.3,2.8) }, // Clingan
  1630162: { hs:.98, bw:1.07, tone:'cd', hair:'fade', hi:1.4, beard:BL, smile:1, f:{ ...R(.4,1,12.6,5.1,1.25,.1,2.5), cheek:0.7, surco:0.5, noseB:1.2, arc:2.7 } }, // Edwards
  1628392: { hs:1.07, bw:1.08, tone:'a', hair:'moño', hc:'#7d5a38', bc:'#6d4d30', eye:'#5d7a8c', beard:BF, f:R(.2,2.6,12.8,4.4,.8,.2,2.4) }, // Hartenstein
  1628384: { hs:1.01, bw:1.08, tone:'cd', hair:'fade', beard:BL, f:{ ...R(.8,1.4,13,5.2,1.3,.5,2.4), eyeH:0.78, noseB:1.3, cheek:0.5 } }, // Anunoby
  2544: { hs:1.03, bw:1.13, tone:'cd', hair:'fade', hi:-.6, beard:BF, f:{ ...R(1,1.8,13.6,5.1,1.15,.3,2.7), hl:21, eyeH:0.82, hood:0.4, bag:0.6, noseB:1.3, surco:0.5, arc:1.9 } }, // LeBron
  1628973: { hs:.92, bw:1.06, tone:'c', hair:'fade', beard:BC, f:{ ...R(.8,.6,13,4.6,1.05,.3,2.8), eyeH:0.82, noseB:1.1, arc:1.8, earO:0.5 } }, // Brunson
  1628368: { hs:.94, bw:.95, tone:'c', hair:'rizos', beard:BP, f:{ ...R(-1.2,1.8,11,4.5,1.15,.3,2.2), eyeH:0.9, cheek:-0.3, arc:2.7 } }, // Fox
  1629674: { hs:1.1, bw:1.1, tone:'d', hair:'trenzas', beard:BC, f:R(.2,2.8,12.4,5.1,1.25,.3,2.5) }, // Queta
  1630532: { hs:1.04, tone:'a', hair:'melena', hc:'#a98350', bc:'#8f6c41', eye:'#4d7596', beard:BS, f:{ ...R(-1,3.4,11.8,4,.8,.2,2), eyeH:0.8, hood:0.4, noseB:1.1, arc:1.6 } }, // Wagner
  1629645: { hs:.95, tone:'c', hair:'locs', beard:BG, f:R(-.4,1.4,11.8,4.6,1.15,.5,2.3) }, // Porter Jr.
  202331: { hs:1.01, tone:'c', hair:'fade', beard:BG, f:{ ...R(-.6,2.6,11.6,4.7,1.1,.4,2.3), eyeH:0.8, hood:0.4, noseB:1.05, arc:2 } }, // George
  203944: { bw:1.13, tone:'d', hair:'fade', beard:BF, f:{ ...R(1.2,1.4,13.8,5.2,1.2,.4,2.7), eyeH:0.8, noseB:1.25, bag:0.4 } }, // Randle
  1630168: { bw:1.08, tone:'c', hair:'rizos', beard:BP, f:R(.6,1.2,13,4.9,1.2,.2,2.4) }, // Okongwu
  204001: { hs:1.17, bw:.98, tone:'a', hair:'corto', hc:'#8a6a45', bc:'#7a5b3a', eye:'#4d7596', beard:BS, f:{ ...R(-1,4,11.8,4.2,.75,.3,2.2), eyeH:0.75, hood:0.4, noseB:1.1, arc:1.5, earO:0.6 } }, // Porziņģis
  1630166: { hs:1.02, bw:1.04, tone:'a', hair:'corto', hc:'#2f2019', beard:BM, f:{ ...R(.2,2.2,12.6,4.6,.85,.2,2.9), eyeH:0.82, noseB:1.2, arc:1.7 } }, // Avdija
  1628404: { hs:.97, bw:1.05, tone:'c', hair:'fade', beard:BF, f:R(.6,1,13,4.7,1.1,.2,2.6) }, // Hart
  1629638: { hs:.97, tone:'c', hair:'twists', beard:BG, f:R(-.8,1.8,11.4,4.4,1.1,.3,2.4) }, // Alexander-Walker
  1630169: { hs:.96, bw:.95, tone:'c', hair:'rizado', beard:BL, smile:1, f:{ ...R(-1,2.4,11.2,4.4,1.05,0,2.2), earO:0.9, surco:0.4, arc:2.9 } }, // Haliburton
  1628374: { hs:1.12, tone:'a', hair:'corto', hc:'#c3a067', bc:'#a78651', eye:'#4d7596', beard:BS, f:{ ...R(-.4,3,12.2,4.1,.8,.2,2.2), eyeH:0.72, hood:0.5, arc:1.4, noseB:0.95 } }, // Markkanen
  1630163: { hs:.99, bw:.93, tone:'bc', hair:'rizos', hc:'#5a3a24', beard:BL, f:{ ...R(-1,2.4,11.2,4.2,1.05,.5,2), eyeH:0.75, hood:0.6, arc:2.2 } }, // LaMelo
  1630581: { hs:1, tone:'a', hair:'melena', hc:'#5c4130', beard:BS, f:R(-.4,2.4,12,4,.85,.2,2.4) }, // Giddey
  1631094: { hs:1.04, bw:1.1, tone:'bc', hair:'twists', hc:'#2a1d16', beard:BP, f:{ ...R(.8,1.8,13.2,4.7,1.15,.4,2.6), eyeH:0.78, hood:0.4, noseB:1.15, arc:2 } }, // Banchero
  1630591: { hs:.97, tone:'c', hair:'locs', beard:BP, f:R(0,1.2,12.2,4.7,1.2,.2,2.4) }, // Suggs
  1628969: { hs:.99, bw:.94, tone:'d', hair:'fade', beard:BG, smile:1, f:{ ...R(-1.2,2.8,11,4.6,1.15,.1,2.2), surco:0.7, earO:0.6, arc:2.9 } }, // Mikal Bridges
  1631217: { hs:1.05, tone:'d', hair:'twists', beard:BL, f:R(-.6,2.4,11.6,4.9,1.3,.2,2.3) }, // Diabaté
  1626164: { hs:.98, tone:'ab', hair:'rizado', hi:.8, hc:'#1d1613', eye:'#2b1a12', beard:{ jaw:.9, mus:.62 }, smile:.5, f:{ w:-.4, len:2.8, jaw:13, chin:6, nose:4.4, noseB:1.35, noseL:1.4, lips:.95, lipW:5.6, eye:.86, eyeH:.66, eyeX:6.9, hood:.7, brow:2.9, arc:1.7, browA:.2, browY:1.2, hl:22.6, earO:.9, earY:3, surco:.35, bag:.25 } }, // Booker (con foto)
  1629027: { hs:.91, bw:.93, tone:'bc', hair:'rizos', hc:'#4a3224', beard:BC, f:{ ...R(-1,2,11.2,4.2,.95,.2,2.1), hl:21.6, eyeH:0.85, noseB:1, earO:0.6, arc:2 } }, // Trae Young
  202681: { hs:.93, tone:'c', hair:'fade', beard:BF, f:{ ...R(0,1.2,12.4,4.5,1.1,.4,2.6), eyeH:0.85, arc:2.6, noseB:1.05, bag:0.3 } }, // Irving
  1630530: { hs:1.02, bw:.95, tone:'c', hair:'fade', hi:2.4, beard:BL, f:R(-1,2.6,11.2,4.5,1.15,.2,2.2) }, // Murphy III
  1641706: { hs:1.03, bw:.93, tone:'c', hair:'twists', beard:BL, f:{ ...R(-1.6,3.2,10.6,4.5,1.2,.5,2.1), eyeH:0.72, hood:0.6 } }, // Brandon Miller
  1627826: { hs:1.1, bw:1.14, tone:'a', hair:'corto', hc:'#2b1d17', beard:BM, f:{ ...R(1.2,2.4,13.8,4.8,.85,.3,2.9), eyeH:0.8, noseB:1.4, bag:0.5, arc:1.6 } }, // Zubac
  1641717: { hs:.95, tone:'c', hair:'locs', beard:BL, f:R(-.2,1.2,12,4.7,1.2,.3,2.3) }, // Wallace
  1629627: { bw:1.24, tone:'cd', hair:'fade', hi:1, beard:BM, f:{ ...R(2.4,.4,15,5.4,1.3,.3,2.5), neck:3.4, eyeH:0.85, noseB:1.3, cheek:0.8 } }, // Zion
  1642349: { hs:.97, tone:'b', hair:'rizado', hc:'#2c1e17', beard:BL, f:R(-.6,1.8,11.8,4.3,1.05,.2,2.3) }, // Ajay Mitchell
  1631109: { hs:1.13, tone:'d', hair:'fade', hi:1, beard:BL, f:R(-.8,3.2,11.4,5,1.3,.3,2.2) }, // Mark Williams
  1630217: { hs:.97, bw:1.13, tone:'c', hair:'fade', beard:BF, f:R(1,.8,13.4,4.7,1.05,.2,2.7) }, // Bane
  1642851: { hs:1, bw:1.04, tone:'a', hair:'corto', hc:'#8f6b42', bc:'#7a5a37', eye:'#4d7596', f:{ ...R(.4,1.8,12.8,4,.8,.1,2.2), blush:.7 } }, // Knueppel
  1629639: { hs:.97, tone:'a', hair:'melena', hc:'#4a3224', beard:BS, f:{ ...R(-1,2,11.4,3.9,.85,.3,2.4), eyeH:0.8, hood:0.4, noseB:0.85, arc:1.7, cheek:0.4 } }, // Herro
  1628991: { hs:1.07, tone:'c', hair:'twists', beard:BG, f:R(-.4,2.4,11.8,4.8,1.2,.1,2.4) }, // Jackson Jr.
  1630193: { hs:.94, tone:'d', hair:'rizado', hi:1, beard:BG, smile:1, f:R(-.8,1.6,11.4,4.7,1.15,.1,2.2) }, // Quickley
  1631095: { hs:1.05, tone:'d', hair:'twists', beard:BP, f:R(-.6,2.4,11.6,4.8,1.25,.4,2.2) }, // Jabari Smith Jr.
  202696: { hs:1.09, bw:1.12, tone:'a', hair:'corto', hc:'#33231b', beard:BM, f:{ ...R(1,2.6,13.6,4.9,.8,.5,2.7), eyeH:0.75, hood:0.4, bag:0.6, noseB:1.35, arc:1.6 } }, // Vučević
  1631157: { hs:.95, tone:'c', hair:'twists', beard:BP, f:R(-.2,1.4,12,4.5,1.15,.3,2.4) }, // Rollins
  1643409: { hs:1.03, bw:1.1, tone:'c', hair:'fade', hi:1.2, beard:BL, f:R(1,1.4,13.2,4.8,1.2,.1,2.6) }, // Boozer
  1643408: { hs:.97, tone:'c', hair:'twists', beard:BL, f:R(-.8,1.8,11.4,4.5,1.2,.2,2.3) }, // Peterson
  1627832: { hs:.91, bw:1.08, tone:'c', hair:'fade', beard:BF, f:R(.8,.4,13,4.9,1.1,.5,2.6) }, // VanVleet
  203994: { hs:1.09, bw:1.18, tone:'a', hair:'corto', hc:'#2b1d17', beard:BF, f:{ ...R(1.8,1.8,14.6,5,.85,.4,3), eyeH:0.8, noseB:1.4, bag:0.4, arc:1.7 } }, // Nurkić
  1630202: { hs:.91, tone:'a', hair:'corto', hc:'#5a3f2b', beard:BS, f:R(-.2,1,12.2,3.9,.8,.1,2.5) }, // Pritchard
  203932: { hs:1.02, bw:1.1, tone:'c', hair:'fade', hi:1.6, beard:BC, f:R(.6,1.4,13,4.8,1.15,.2,2.5) }, // Gordon
  203952: { hs:1.01, tone:'cd', hair:'fade', hi:1, beard:BG, f:{ ...R(-.6,2.4,11.6,4.7,1.2,.6,2.3), eyeH:0.72, hood:0.6, cheek:0.4 } }, // Wiggins
  1627751: { hs:1.11, bw:1.07, tone:'a', hair:'moño', hc:'#4a3426', beard:BS, f:R(.2,3,12.6,4.6,.8,.3,2.5) }, // Poeltl
  1629628: { hs:1, bw:1.07, tone:'cd', hair:'fade', beard:BM, f:R(.6,1.4,13,5,1.2,.4,2.6) }, // Barrett
  1627742: { hs:1.04, bw:.9, tone:'d', hair:'locs', beard:BG, f:{ ...R(-2,4,10.4,4.6,1.2,.7,2.1), eyeH:0.68, hood:0.7, cheek:-0.4, arc:2 } }, // Ingram
  1641744: { hs:1.22, bw:1.18, tone:'a', hair:'corto', hc:'#1d1512', beard:BL, f:{ ...R(1.8,3,14.6,4.8,.95,.7,2.5), eyeH:0.62, hood:0.6, arc:1.5, cheek:0.9, noseB:1.1 } }, // Edey
  201950: { hs:.96, bw:1.05, tone:'c', hair:'fade', beard:BM, f:{ ...R(.2,1.2,12.4,4.7,1.05,.2,2.4), eyeH:0.88, arc:2.2, noseB:1.15 } }, // Holiday
  1631212: { hs:1.01, bw:.95, tone:'c', hair:'trenzas', beard:BL, f:R(-1,2.2,11.2,4.5,1.2,.3,2.2) }, // Watson
  1629011: { hs:1.1, bw:1.08, tone:'d', hair:'locs', beard:BC, f:R(0,2.6,12.4,5.1,1.25,.4,2.3) }, // Robinson
  1642259: { hs:1.11, bw:.95, tone:'d', hair:'twists', beard:BL, f:R(-1.2,3.2,11,4.8,1.25,.2,2.2) }, // Sarr
  1631128: { hs:.99, tone:'a', hair:'corto', hc:'#8a6540', bc:'#73532f', eye:'#4d7596', beard:BS, f:R(0,1.6,12.6,4,.8,.1,2.3) }, // Braun
  1627749: { hs:.96, bw:.95, tone:'c', hair:'locs', beard:BG, f:R(-1.2,2.4,11,4.5,1.15,.5,2.2) }, // Dejounte Murray
  1642263: { hs:.93, tone:'a', hair:'melena', hc:'#5e432d', f:R(-.8,1.4,11.6,3.8,.8,.1,2.2) }, // Sheppard
  1628978: { hs:.96, tone:'a', hair:'corto', hc:'#7c4527', bc:'#6b3a20', beard:BM, f:R(-.2,2,12.2,4.2,.8,.1,2.4) }, // DiVincenzo
  1642276: { hs:1.12, bw:.95, tone:'c', hair:'twists', beard:BL, f:R(-1,3,11.2,4.7,1.2,.5,2.2) }, // Ware
  1629028: { hs:1.09, bw:1.1, tone:'d', hair:'fade', hi:1.2, beard:BM, smile:1, f:R(.4,2,12.8,5,1.25,.2,2.4) }, // Ayton
  1628970: { hs:1, bw:1.07, tone:'c', hair:'fade', beard:BC, f:R(.6,1.2,13,4.8,1.15,.4,2.5) }, // Miles Bridges
  202699: { hs:1.02, bw:1.07, tone:'c', hair:'fade', beard:BF, f:R(.4,1.6,12.8,4.8,1.05,.3,2.5) }, // Harris
  1630170: { hs:.98, bw:.94, tone:'d', hair:'twists', beard:BP, f:R(-1,2.2,11.2,4.6,1.2,.3,2.3) }, // Vassell
  1629675: { hs:1.05, bw:1.15, tone:'c', hair:'fade', beard:BF, f:R(1.4,1,14,4.9,1.15,.3,2.6) }, // Reid
  1628976: { hs:1.05, bw:1.12, tone:'d', hair:'twists', beard:BM, f:R(1,1.4,13.4,5.1,1.25,.3,2.5) }, // Carter Jr.
  1631221: { hs:.93, tone:'a', hair:'corto', hc:'#3a271c', beard:BM, f:R(-.4,1.8,12,4.1,.8,.2,2.6) }, // Gillespie
  1629661: { hs:1.02, tone:'ab', hair:'fade', hi:1.6, hc:'#2a1d16', beard:BC, f:R(-.4,2.2,12,4.3,1,.2,2.4) }, // Cameron Johnson
  1630583: { hs:1.09, bw:.98, tone:'a', hair:'melena', hc:'#4d3625', beard:BS, f:R(-1,3.2,11.6,4.2,.85,.3,2.4) }, // Aldama
  1630577: { hs:1.01, tone:'c', hair:'rizos', beard:BP, f:R(-.4,1.8,11.8,4.6,1.15,.2,2.3) }, // Champagnie
  1629008: { hs:1.08, tone:'b', hair:'rizos', hc:'#33231a', beard:BL, f:R(-.8,2.8,11.4,4.3,1.05,.2,2.3) }, // Michael Porter Jr.
  1631170: { hs:.99, bw:1.04, tone:'ab', hair:'corto', hc:'#1f1612', beard:{ mus:.8, chin:.35, side:.25 }, f:{ ...R(.2,1.4,12.6,4.4,.95,.2,2.8), eyeH:0.85, arc:2, noseB:1.1 } }, // Jaquez Jr.
  1629636: { hs:.91, bw:.95, tone:'c', hair:'fade', hi:2, beard:BG, f:R(-.8,1.4,11.4,4.5,1.15,.2,2.3) }, // Garland
  1641710: { hs:1, tone:'c', hair:'afro', beard:BL, f:R(-1,2.4,11.2,4.5,1.15,.3,2.2) }, // Black
  1626181: { hs:.96, bw:1.06, tone:'c', hair:'fade', beard:BF, f:R(.4,1,12.8,4.6,1.05,.2,2.6) }, // Powell
  1631099: { hs:1.02, tone:'b', hair:'rizos', hc:'#2a1d16', beard:BL, f:R(0,1.8,12.2,4.4,1.05,.3,2.4) }, // Keegan Murray
  203081: { hs:.93, bw:1.05, tone:'c', hair:'fade', beard:BC, f:{ ...R(.4,1.4,12.6,4.8,1.15,.5,2.5), eyeH:0.72, hood:0.6, noseB:1.2, arc:1.8 } }, // Lillard
  1641726: { hs:1.12, tone:'c', hair:'twists', beard:BC, f:R(-.6,2.8,11.6,4.8,1.2,.1,2.4) }, // Lively II
  1642852: { hs:1.06, bw:1.15, tone:'d', hair:'twists', beard:BM, smile:1, f:R(1.2,1,13.8,5,1.25,.2,2.4) } // Queen
};
// Cuerpos del hero: el esqueleto de siempre con las caras nuevas
const kit0 = kit; kit = (j, m) => { const K = kit0(j, m); if (j.tone) { K.skin = TONE[j.tone][0]; K.skinD = TONE[j.tone][1]; } return K; };
const head0 = head; head = (c, P, K, j) => { if (!j.f) return head0(c, P, K, j); const n = (j.f.neck || 0) * .5; piece(c, pathOf(p => cap(p, P.n[0], P.n[1] + 2, 8.6 + n, lerp(P.n[0], P.h[0], .8), lerp(P.n[1], P.h[1], .6), 7.8 + n)), K.skinD, K.skinD); c.save(); c.translate(P.h[0], P.h[1] - 3 - (j.f.len || 0) * .5); c.rotate(P.tilt || 0); c.scale(.68, .68); c.translate(-50, -42); const sl = SLIM; SLIM = 1; headArt(c, j, 1.3); SLIM = sl; c.restore(); };
// Hero de jornada: js = quinteto de izquierda a derecha, con el capitán en el centro; t = segundos desde que empieza la entrada
const back = u => { u = Math.max(0, Math.min(1, u)); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
const DOWN = pose({ el:[-31,-130], er:[31,-130], wl:[-28,-100], wr:[28,-100], kl:[-15,-58], kr:[15,-58] });
function hero(cv, js, t) { const [c, W, H] = setup(cv, 2); if (!W || !js.length) return; const n = js.length, mid = (n - 1) / 2, gap = Math.min(W, 520) / 5.12, s = gap / 52, fy = H * .86, x0 = W / 2 - gap * mid - gap * .04;
  // Entran de fuera adentro y el capitán, el último
  const order = js.map((_, i) => i).sort((a, b) => js[a].cap - js[b].cap || Math.abs(b - mid) - Math.abs(a - mid) || a - b), IN = []; order.forEach((i, k) => IN[i] = [.35, .55, .8, 1.15, 1.65][k + 5 - n]); const front = order;
  c.drawImage(arena(W, H, fy, '#303030', 3), 0, 0, W, H); const on = Math.max(0, Math.min(1, (t - 2.1) / .25)); if (on < 1) { c.fillStyle = `rgba(6,10,9,${.72 - .72 * on})`; c.fillRect(0, 0, W, H); }
  for (let i = 0; i < n; i++) { const a = Math.max(0, Math.min(1, (t - IN[i] + .15) / .2)) * (1 - on * .7); if (a) { const x = x0 + gap * i, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,240,205,${.5 * a})`); g.addColorStop(1, 'rgba(255,240,205,0.03)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 5, 0); c.lineTo(x + 5, 0); c.lineTo(x + gap * .62, H); c.lineTo(x - gap * .62, H); c.fill(); } }
  const hug = Math.max(0, Math.min(1, (t - 2.25) / .45)), P = i => { const b = Math.sin(t * 2 + i * .9), Q = mixP(DOWN, TEAM, ease(hug)); return { ...Q, n: [0, -168 + b * .6], h: [(mid - i) * .7 * hug, -188 + b], sl: [-20, -160 + b * .6], sr: [20, -160 + b * .6], tilt: (i - mid) * -.022 * hug }; };
  const put = (i, f) => { const j = js[i], u = back((t - IN[i]) / .45), z = s * j.hs; c.save(); c.translate(x0 + gap * i, H + 104 * s + (1 - u) * 190 * s); c.scale(z * (j.bw || 1), z); f(P(i), j, kit(j)); c.restore(); };
  SLIM = .95; for (let i = 0; i < n; i++) if (t > IN[i]) put(i, (p, j, K) => { if (i) arm(c, p.sl, p.el, p.wl, K, {}); if (i < n - 1) arm(c, p.sr, p.er, p.wr, K, {}); });
  for (const i of front) if (t > IN[i]) put(i, (p, j, K) => { figure(c, p, j, K, { team: 1, noarms: 1 }); SLIM = .95; if (i === 0) { arm(c, p.sl, DOWN.el, DOWN.wl, K, {}); hand(c, DOWN.el, DOWN.wl, K, 0, 0, -1); } if (i === n - 1) { arm(c, p.sr, DOWN.er, DOWN.wr, K, {}); hand(c, DOWN.er, DOWN.wr, K, 0, 0, 1); }
    if (hug > .8) { if (i < n - 1) hand(c, [-33,-173], [-23,-166], kit(js[i + 1]), .3, 0, 1); if (i) hand(c, [33,-173], [23,-166], kit(js[i - 1]), -.3, 0, -1); } }); SLIM = 1;
  if (t > 2.05 && t < 2.3) { c.fillStyle = `rgba(255,250,235,${.55 * (1 - Math.abs(t - 2.16) / .14)})`; c.fillRect(0, 0, W, H); } }
// Quien no tenga rasgos sale como silueta gris con su camiseta. Altura por posición si no está definida
const HS = { G:.95, 'G-F':.98, 'F-G':.99, F:1.01, 'F-C':1.04, 'C-F':1.05, C:1.06 };
const look = p => { const t = FACE[p.id] || { tone:'s', f:{} }; return { ...t, hs: t.hs || HS[p.pos] || 1, col: p.col, no: String(p.no ?? ''), cap: p.cap ? 1 : 0 }; };
const lineup = ps => { const js = ps.map(p => ({ ...look(p), p })), c = js.filter(j => j.cap), r = js.filter(j => !j.cap).sort((a, b) => a.hs - b.hs); return c.length ? [...r.slice(0, Math.floor(r.length / 2)), ...c, ...r.slice(Math.floor(r.length / 2))] : r; };
return { bust: (cv, p) => bust(cv, look(p)), lineup, hero, has: id => !!FACE[id] };
})();
