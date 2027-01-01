// Podio de fin de jornada (overlay de Hoy): cada equipo sale con su mejor jugador de la jornada. Se carga solo cuando hace falta (podioArma en index.html) y usa las piezas de assets/ilustra.js.
// Al cambiar este archivo, subir IL_V en index.html.
window.PODIO = (() => { const { figure, setup, layer, look, mix, pabellon, INK, clamp, ease, back } = ILU.kit;
const azar = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }, ORO = ['#FFD257', '#F8B538', '#FFF1C4'], PAPEL = [...ORO, '#e23bf0', '#8d6bff', '#ffffff'];
// Trofeo propio: copa con un balón encima
function copa(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; const P = d => new Path2D(d), f = (d, k2, w = 2.4) => { const p = P(d); c.fillStyle = k2; c.fill(p); if (w) { c.lineWidth = w; c.stroke(p); } };
  c.lineWidth = 9; c.stroke(P('M-17 -50 C-36 -52 -34 -28 -13 -28 M17 -50 C36 -52 34 -28 13 -28')); c.strokeStyle = '#F8B538'; c.lineWidth = 4.4; c.stroke(P('M-17 -50 C-36 -52 -34 -28 -13 -28 M17 -50 C36 -52 34 -28 13 -28')); c.strokeStyle = INK;
  const b = P('M0 0'); b.arc(0, -66, 15, 0, 7); c.fillStyle = '#FFD257'; c.fill(b); c.save(); c.clip(b); c.fillStyle = '#D08A17'; c.beginPath(); c.arc(5, -61, 17, 0, 7); c.arc(-5, -71, 15, 0, 7, true); c.fill('evenodd'); c.lineWidth = 1.6; c.stroke(P('M-16 -66 H16 M0 -82 V-50 M-11 -79 Q-2 -66 -11 -53 M11 -79 Q2 -66 11 -53')); c.restore(); c.lineWidth = 2.4; c.stroke(b);
  f('M-20 -55 H20 C20 -34 13 -22 5 -19 V-11 H-5 V-19 C-13 -22 -20 -34 -20 -55Z', '#F8B538'); f('M6 -54 H19 C19 -34 12 -23 4 -20 V-12 H1 V-20 C6 -28 7 -40 6 -54Z', '#C27C0E', 0); f('M-15 -51 H-10 C-10 -40 -8 -32 -5 -27 C-12 -32 -15 -42 -15 -51Z', '#FFF1C4', 0);
  f('M-14 -11 H14 L17 0 H-17Z', '#4b2fb0'); f('M4 -10 H13 L16 -1 H5Z', '#2c1590', 0); c.restore(); }
// J = [1.º, 2.º, 3.º] en el formato de ilPlayer; alto = altura de cada escalón en px. t = segundos desde que empieza la entrada
function draw(cv, J, alto, t) { const [c, W, H, d] = setup(cv, 2); if (!W) return; const K = Math.min(W, 420), px = [W / 2, W / 2 - K * .345, W / 2 + K * .345], base = i => H - alto[i];
  if (cv._k !== W + '|' + H + '|' + d || cv._j !== J) { cv._k = W + '|' + H + '|' + d; cv._j = J;
    cv._bg = layer(W, H, d, q => pabellon(q, W, H));
    cv._f = J.map((p, i) => { if (!p) return null; const j = look(p), zc = Math.min(Math.min(K, 358) / 350 * .8, (base(0) - 74) / 250), z = zc * (i ? .74 : 1), y = base(i) - (i ? 178 : 190) * z; return { z, x:px[i], y, img:layer(290 * z, 330 * z, d, q => { q.scale(z, z); q.translate(145, 104); figure(q, { ...j, pose:i ? 'espalda' : 'toalla' }, 1); if (i) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(24,8,84,${i > 1 ? .4 : .32})`; q.fillRect(-145, -104, 290, 330); } }) }; });
    cv._p = Array.from({ length:54 }, (_, i) => ({ x:azar(i + 1) * W, v:46 + azar(i + 60) * 46, at:azar(i + 120) * 3.6, s:3 + azar(i + 180) * 3.4, k:PAPEL[i % PAPEL.length], g:azar(i + 240) * 6 })); }
  c.clearRect(0, 0, W, H); c.drawImage(cv._bg, 0, 0, W, H);
  const luz = clamp((t - .75) / .4), fy = cv._f[0] ? cv._f[0].y + 20 : H * .5;
  // Rayos y halo dorados detrás del campeón
  if (luz) { c.save(); c.globalAlpha = luz; c.translate(W / 2, fy); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + t * .03, r = H; const g = c.createRadialGradient(0, 0, 30, 0, 0, W * .62); g.addColorStop(0, 'rgba(255,210,87,.5)'); g.addColorStop(1, 'rgba(255,210,87,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - .09) * r, Math.sin(a - .09) * r); c.lineTo(Math.cos(a + .09) * r, Math.sin(a + .09) * r); c.fill(); }
    const g = c.createRadialGradient(0, 0, 10, 0, 0, K * .36); g.addColorStop(0, 'rgba(255,226,150,.75)'); g.addColorStop(.5, 'rgba(248,181,56,.3)'); g.addColorStop(1, 'rgba(248,181,56,0)'); c.fillStyle = g; c.fillRect(-W, -H, 2 * W, 2 * H); c.restore(); }
  // Suben al podio en orden inverso: tercero, segundo y campeón
  for (const i of [2, 1, 0]) { const f = cv._f[i]; if (!f) continue; const u = clamp((t - [.75, .4, .1][i]) / .42); if (!u) continue; const e = i ? ease(u) : back(u); c.save(); c.beginPath(); c.rect(0, 0, W, base(i || 2) + 6); c.clip(); c.drawImage(f.img, f.x - 145 * f.z, f.y - 104 * f.z + (1 - e) * 200 + Math.sin(t * 1.7 + i * 2) * .9, 290 * f.z, 330 * f.z); c.restore(); }
  const q = back((t - 1.25) / .4); if (t > 1.25) copa(c, W / 2 + K * .158, base(0) + 3, Math.min(K / 350, H / 400) * .8 * q);
  // Confeti: cae durante la entrada y se posa; el que queda en el aire se ve también en la imagen fija
  if (t > .9) for (const p of cv._p) { const s = Math.min(t, 7) - .9 - p.at * .35, y = -12 + s * p.v; if (s < 0 || y > H) continue; if (y < 84 && y > 8 && Math.abs(p.x - W / 2) < K * .46) continue; if (Math.abs(p.x - W / 2) < K * .17 && y > fy - 62 && y < fy + 70) continue; const a = p.g + s * 3; c.save(); c.translate(p.x + Math.sin(s * 2 + p.g) * 7, y); c.rotate(a * .6); c.scale(1, .35 + .65 * Math.abs(Math.cos(a))); c.fillStyle = p.k; c.fillRect(-p.s / 2, -p.s * .8, p.s, p.s * 1.6); c.restore(); } }
// El comisionado: personaje propio en tono de parodia, sin nombre. Poses: 1 pulgares arriba, 2 entrega el trofeo, 3 declaraciones con micrófono
const COMI = { hs:1, tone:'a', hair:'calvo', hc:'#8d7b74', bc:'#7c6a62', eye:'#4d6272', beard:{}, smile:1, col:['#2a1a55', '#8d6bff'], no:'', traje:{ col:'#232a45', camisa:'#f4f1ff', corbata:'#2f5fc4' }, f:{ w:-1.6, len:3.4, jaw:11.2, chin:4.6, nose:4.9, noseL:1.6, lips:.7, lipW:7, brow:2, ba:.2, arc:2.9, eyeH:.8, hood:.2, bag:.5, edad:.7, surco:.9, ear:1.25, earO:.9, neck:-1, cheek:.3 } };
const PP = d => new Path2D(d), SK = '#eab795', PU = 'M-14 8 C-19 -6 -19 -20 -13 -29 ';
const pinta = c => (d, k, w = 2) => { const p = PP(d); c.fillStyle = k; c.fill(p); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(p); } };
// Mano cerrada: un solo volumen y tres pliegues, con o sin pulgar arriba
function mano(c, x, y, a, k, pulgar) { const f = pinta(c); c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); f(PU + (pulgar ? 'C-10 -36 -12 -46 -9 -56 C-6 -63 4 -61 4 -52 C4 -44 2 -38 3 -33 L14 -33' : 'C-8 -35 2 -34 14 -33') + ' C21 -32 21 -25 18 -24 C23 -22 22 -14 18 -14 C22 -12 20 -4 16 -4 C18 0 15 8 11 8Z', SK); f(PU + 'C-14 -16 -12 -4 -6 8Z', mix(SK, '#4a1560', .36), 0); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(PP('M18 -24 H4 M18 -14 H3 M16 -4 H4' + (pulgar ? ' M3 -33 C-1 -29 -2 -26 -2 -22' : ''))); c.restore(); }
// Brazo en alto; que = lo que lleva la mano
function brazo(c, m, a, que) { const T = COMI.traje.col, f = pinta(c); c.save(); c.scale(m, 1); c.lineJoin = c.lineCap = 'round'; c.translate(84, 104); c.rotate(a); c.translate(-84, -104);
  if (que) { c.save(); c.translate(152, 6); c.rotate(.1); que(); c.restore(); } mano(c, 150, 8, .2, 1.12, !que);
  f('M129 9 L163 22 L158 36 L122 22Z', '#f4f1ff');
  f('M44 74 C62 76 76 76 88 72 C100 62 112 40 120 17 L162 33 C156 66 140 102 120 128 C104 148 88 158 74 166 C66 140 52 104 44 74Z', T); f('M149 28 L162 33 C156 66 140 102 120 128 C104 148 88 158 74 166 L71 154 C112 132 138 84 149 28Z', mix(T, '#ffffff', .2), 0); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(PP('M96 74 C100 84 98 94 92 102 M110 96 C112 104 110 110 104 116')); c.restore(); }
// Brazo caído
function caido(c, m) { const f = pinta(c), T = COMI.traje.col; c.save(); c.scale(m, 1); c.lineJoin = 'round'; f('M44 74 C68 76 90 82 98 106 C106 134 108 170 108 210 L74 210 C74 172 72 146 64 126 C56 110 48 92 44 74Z', T); f('M88 84 C106 104 108 150 108 210 L98 210 C98 160 98 112 82 82Z', mix(T, '#ffffff', .2), 0); c.restore(); }
// Micrófono a la altura de la barbilla
function micro(c, g) { const f = pinta(c), T = COMI.traje.col; c.save(); c.lineJoin = c.lineCap = 'round'; c.translate(0, g * 20); f('M44 74 C68 76 92 84 100 108 C108 132 112 152 110 176 L72 180 C74 156 70 142 64 126Z', T); 
  c.save(); c.translate(38, 100); c.rotate(-.42); f('M-5 -22 H5 L4 44 H-4Z', '#17151f'); c.fillStyle = '#5b5670'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(-10, -47, 20, 27, 10); c.fill(); c.stroke(); c.lineWidth = 1; c.stroke(PP('M-9 -38 H9 M-9 -31 H9 M-4 -46 V-21 M4 -46 V-21')); c.fillStyle = '#F8B538'; c.fillRect(-9, -23, 18, 5); c.lineWidth = 2; c.strokeRect(-9, -23, 18, 5); c.restore();
  f('M110 176 C106 190 92 192 82 184 L42 142 L66 116 L104 148Z', T); f('M37 139 L63 109 L71 118 L46 147Z', '#f4f1ff'); mano(c, 54, 124, -.72, 1.05, false); c.restore(); }
function comi(cv, pose, t) { const [c, W, H] = setup(cv, 3); if (!W) return; const e = back(clamp(t / .45)), s = W / 356 * (pose === 3 ? 1.28 : 1); c.clearRect(0, 0, W, H); c.translate(W / 2 + (pose === 2 ? 24 : pose === 3 ? 18 : 0) * s, H - (pose === 3 ? 140 : 118) * s + (1 - e) * H); c.scale(s, s); const g = Math.sin(Math.min(1, Math.max(0, (t - .45) / 1.1)) * Math.PI * 4) * .07;
  figure(c, pose === 3 ? { ...COMI, smile:.5 } : COMI);
  if (pose === 2) { caido(c, 1); brazo(c, -1, g * .7, () => copa(c, 2, 14, 1.35)); } else if (pose === 3) { caido(c, -1); } else { brazo(c, -1, g); brazo(c, 1, g); }
  // Gafas finas
  c.lineJoin = c.lineCap = 'round'; for (const [w, k] of [[3.4, INK], [1.3, '#c9c3da']]) { c.strokeStyle = k; c.lineWidth = w; for (const m of [-1, 1]) { c.beginPath(); c.roundRect(m * 17.6 - 12.6, -9, 25.2, 18, 6.5); c.stroke(); c.beginPath(); c.moveTo(m * 30.2, -3); c.lineTo(m * 38, -5); c.stroke(); } c.beginPath(); c.moveTo(-5, -2); c.quadraticCurveTo(0, -5, 5, -2); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.28)'; for (const x of [-27, 8]) { c.beginPath(); c.moveTo(x + 3, 6); c.lineTo(x + 11, -7); c.lineTo(x + 16, -7); c.lineTo(x + 8, 6); c.fill(); }
  if (pose === 3) micro(c, g); }
return { draw, comi };
})();
