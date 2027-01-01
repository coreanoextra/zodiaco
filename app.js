'use strict';
const $ = (s) => document.querySelector(s), D = window.D;
const AN = ['mouse', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'];
const ES = ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Oveja', 'Mono', 'Gallo', 'Perro', 'Cerdo'], FEM = [0, 5, 7];
const KO = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
const NICK = ['astuta', 'trabajador', 'valiente', 'prudente', 'poderoso', 'misteriosa', 'impulsivo', 'amable', 'ingenioso', 'meticuloso', 'leal', 'bonachón'];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const COLS = ['azul', 'rojo', 'amarillo', 'blanco', 'negro'];              // stems in pairs: wood, fire, earth, metal, water
const CK = {azul: '푸른', rojo: '붉은', amarillo: '노란', blanco: '흰', negro: '검은'};
const PAL = {blanco: ['#FFFDF8', '#F4EDE2', '#D8CBB8', '#3B2417'], negro: ['#625B5D', '#494345', '#2C2728', '#FFFFFF'], azul: ['#5079AC', '#426A9C', '#31547F', '#FFFFFF'], rojo: ['#C4503F', '#AE4234', '#8A3027', '#FFFFFF'], amarillo: ['#F8D386', '#EEBB58', '#C68E36', '#3B2417']};
const CUSH = {...PAL, azul: ['#86AAD4', '#628ABC', '#3E6393'], rojo: ['#D9705E', '#BC4B3B', '#8A3027']};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- which year: 설날 decides, 입춘 only for the 사주 note ---------- */
const info = (Y) => { const c = (Y - 4) % 60, a = c % 12, s = c % 10, col = COLS[s >> 1], f = FEM.includes(a);
  return {Y, c, a, s, col, name: AN[a], f, es: `${ES[a]} ${f ? col.replace(/o$/, 'a') : col}`, ko: `${CK[col]} ${KO[a]}띠`}; };
const reading = (y, m, d) => { const md = m * 100 + d, r = info(md < D.seollal[y] ? y - 1 : y); return {...r, y, m, d, saju: md === D.ipchun[y] ? r.Y : md < D.ipchun[y] ? y - 1 : y}; };
const day = (md, Y) => `${md % 100} de ${MES[Math.floor(md / 100) - 1]}${Y ? ' de ' + Y : ''}`;
const check = (y, m, d) => {
  if (!d || !m || !y) return 'Completa el día, el mes y el año.';
  if (String(y).length < 4) return 'Escribe el año con cuatro cifras.';
  const t = new Date(y, m - 1, d), now = new Date();
  if (t.getMonth() !== m - 1 || t.getDate() !== d) return 'Esa fecha no existe. Revísala.';
  if (t > now) return 'Esa fecha todavía no ha llegado.';
  if (y < 1920) return 'Solo puedo calcular fechas desde 1920.';
  return D.seollal[y + 1] ? '' : 'Todavía no puedo calcular ese año.'; };

/* ---------- pictures ---------- */
const one = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; }), nap = (ms) => new Promise((k) => setTimeout(k, ms));
const cache = {}, pic = (src) => cache[src] || (cache[src] = one(src).catch(() => nap(400).then(() => one(src + '?2'))).catch(() => nap(1200).then(() => one(src + '?3'))).catch((e) => { delete cache[src]; throw e; }));
const loadPet = async (n, c) => { const o = {n, c}, im = await pic(`${n}_${c}.webp`); for (const [p, r] of Object.entries(D.atlas[n])) o[p] = {im, r}; return o; };

/* ---------- the cut-out animal of the films, on a canvas ---------- */
const SIZE = {mouse: .84, ox: 1, tiger: 1, rabbit: .98, dragon: 1.12, snake: .86, horse: 1.04, sheep: .93, monkey: .92, rooster: .92, dog: .93, pig: .92};
const EAR = {mouse: [78, 82, 13], ox: [96, 45, 13], tiger: [72, 88, 9], rabbit: [62, 96, 11], horse: [62, 92, 13], sheep: [94, 28, 14], monkey: [94, 50, 7], dog: [68, 92, 10], pig: [66, 88, 10], rooster: [80, 12, 16]};
const ARM = {mouse: [.2, .46, .8, -34], ox: [.2, .46, .84, -36], tiger: [.2, .44, .84, -38], rabbit: [.2, .46, .8, -32], dog: [.2, .46, .8, -34], horse: [.2, .46, .86, -34], sheep: [.24, .5, .92, -40], monkey: [.21, .42, .82, -40], pig: [.2, .46, .82, -36], dragon: [.235, .09, .6, -58]};
const cl = (v) => Math.max(0, Math.min(1, v)), ease = (x) => { const c = cl(x); return c * c * (3 - 2 * c); }, up = (t, a, b) => ease((t - a) / (b - a)), damp = (d, k, f) => d < 0 ? 0 : Math.exp(-k * d) * Math.cos(f * d), rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const beat = (t, bs, k = 5.5, f = 17) => bs.reduce((s, b) => { const d = t - b; return s + (d < 0 || d > 2 ? 0 : damp(d, k, f) * cl(d / .07)); }, 0);
const blinks = (t, seed) => { let b = -1 - 3 * rnd(seed * 7.3 + 1); for (let i = 0; b <= t; i++) { if (t < b + .13) return true; b += 2.4 + 2 * rnd(seed * 3.1 + i * 1.7); } return false; };
const spin = (g, x, y, deg, sx = 1, sy = 1) => { g.translate(x, y); g.rotate(deg * Math.PI / 180); g.scale(sx, sy); g.translate(-x, -y); };
const put = (g, im, f, ox, oy, deg, o = 1) => { if (!im || !f) return; const w = f.w * f.s, h = f.h * f.s; g.save(); g.globalAlpha *= o; if (deg) spin(g, f.x + w * ox / 100, f.y + h * oy / 100, deg); g.drawImage(im.im, ...im.r, f.x, f.y, w, h); g.restore(); };
function pet(g, P, x, ground, h, t, {hops = [], waves = [], seed = AN.indexOf(P.n), still = false} = {}) {
  const n = P.n, R = D.rig[n], k = h / R.h, fly = n === 'dragon', bird = n === 'rooster', snake = n === 'snake', H = R.head, B = R.body;
  const br = still ? 0 : Math.sin((t + seed * .7) * 2.1), cx = H.x + H.w * H.s / 2, neck = H.y + H.h * H.s * (fly ? .9 : .93);
  let y = 0, sq = 1, lag = 0;
  for (const b of hops) { if (t < b - .22 || t > b + 2) continue; const c = up(t, b - .22, b), a = cl((t - b) / .42), l = t - b - .42; y += 4 * a * (1 - a) * h * .17;
    if (!fly) sq += -.09 * c * (1 - up(t, b, b + .1)) + .05 * Math.sin(Math.PI * a) - (l > 0 ? .075 * Math.exp(-7 * l) * Math.sin(17 * l) : 0); const d = t - b; lag += d < 0 ? 0 : -8 * damp(d, 3.2, 9) * cl(d / .1); }
  const wob = still ? 0 : Math.sin((t + seed) * 1.9 - .7), float = fly && !still ? .032 * h * Math.sin((t + seed) * 1.9) : 0, air = cl(y / (h * .2)), tw = beat(t, hops.map((b) => b + .42));
  const wv = waves.find((b) => t > b && t < b + 2.1), wu = wv === undefined ? 0 : Math.min(up(t, wv, wv + .45), 1 - up(t, wv + 1.65, wv + 2.1)), sw = wv === undefined ? 0 : Math.sin((t - wv - .3) * 11.5) * wu, am = ARM[n];
  g.save(); g.translate(x, ground); const sh = g.createRadialGradient(0, 0, 0, 0, 0, 1), ss = (fly ? .8 : 1) - .22 * air; sh.addColorStop(0, 'rgba(70,46,24,.42)'); sh.addColorStop(1, 'rgba(70,46,24,0)'); g.scale(.42 * h * ss, .062 * h * ss); g.fillStyle = sh; g.globalAlpha = (fly ? .7 : 1) - .45 * air; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(x - cx * k, ground - h + (fly ? -.05 * h + float : 0) - y); g.scale(k, k); spin(g, cx, R.h, 0, 1 + (1 - sq) * .6, sq);
  const body = () => { if (wv !== undefined && am) { put(g, P.waveB, B, 50, 100, 0); if (wu < .12) put(g, P.bodyS, B, 50, 100, 0, 1 - wu / .12); } else put(g, P.bodyS, B, 50, 100, 0); };
  const arm = () => { if (wv === undefined || !am) return; const a = P.waveA, W = a.r[2] * am[2] * B.s, V = a.r[3] * am[2] * B.s, ax = B.x + am[0] * B.w * B.s, ay = B.y + am[1] * B.h * B.s; g.save(); spin(g, ax, ay, -176 + (176 + am[3]) * wu + 13 * sw); g.drawImage(a.im, ...a.r, ax - W / 2, ay - V * .86, W, V); g.restore(); };
  const e = EAR[n], ears = () => { if (!e) return; put(g, P.earL, R.earL, e[0], e[1], -e[2] * tw - lag * .7 + .8 * br + (bird ? 96 * wu + 15 * sw : 0)); put(g, P.earR, R.earR, 100 - e[0], e[1], e[2] * tw + lag * .7 - .8 * br); };
  const tail = still ? 0 : fly ? 10 * Math.sin((t + seed) * 1.9 - 1.6) - 9 * tw : 3.5 * Math.sin((t + seed) * 1.7) - (bird || snake ? 9 : 18) * tw + lag * (bird ? .5 : 1) + (snake ? 24 * sw + 8 * wu : 0);
  g.save(); if (fly) spin(g, cx, neck, 2.6 * wob); put(g, P.tail, R.tail, fly ? 16 : 6, fly ? 94 : 96, tail); if (!fly) spin(g, cx, R.h, 0, 1 - .004 * br, 1 + .009 * br); body(); if (bird) ears(); if (fly) arm(); g.restore();
  g.save(); g.translate(0, -2.4 * br); spin(g, cx, neck, still ? 0 : .7 * Math.sin((t + seed) * 1.3) + (fly ? 1.5 * wob : 0)); if (!bird) ears(); put(g, !still && blinks(t, seed + .37) ? P.blink : P.head, H, 50, 100, 0);
  if (snake && R.tongue) { g.save(); spin(g, cx, R.tongue.y + 6, 0, 1, still ? 1 : cl(.25 + .75 * Math.abs(Math.sin(t * 2.3)))); put(g, P.tongue, R.tongue, 50, 0, 0); g.restore(); } g.restore();
  if (!fly) arm(); g.restore();
}
function cushion(g, x, y, w, col) { const c = CUSH[col] || ['#F3E6CF', '#E8D5B5', '#C9AE84']; g.save(); g.translate(x - w / 2, y - w * .13); g.scale(w / 200, w / 200); const el = (cx, cy, rx, ry) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); };
  g.fillStyle = 'rgba(80,56,30,.22)'; el(100, 56, 104, 20); g.fill(); g.fillStyle = c[2]; g.fill(new Path2D('M4 28 C4 8 46 2 100 2 C154 2 196 8 196 28 L196 38 C196 58 154 66 100 66 C46 66 4 58 4 38 Z'));
  const l = g.createLinearGradient(0, 2, 0, 58); l.addColorStop(0, c[0]); l.addColorStop(.55, c[1]); l.addColorStop(1, c[2]); g.fillStyle = l; el(100, 30, 96, 28); g.fill(); g.strokeStyle = c[2]; g.globalAlpha = .35; g.lineWidth = 2; g.setLineDash([6, 5]); el(100, 29, 70, 18); g.stroke(); g.restore(); }
/** height that fits the picture into (w, h); the dragon is wide */
const fit = (n, w, h) => Math.min(h * (SIZE[n] / 1.12) ** .45, D.rig[n].h * w / D.rig[n].w);

/* ---------- the tarot cards of film 2: navy and gold ---------- */
const GOLD = '#E2B655', GOLD2 = '#F7DE95', CREAM = '#FFF3D2', KF = (w, s) => `${w} ${s}px "Apple SD Gothic Neo", "Noto Sans KR", Mont, sans-serif`;
const WIN = {blanco: ['#C9D6F4', '#8F9ED2', '#F4EDE2', '#3B2417'], negro: ['#FFF6DC', '#E9C98A', '#494345', '#FFFFFF'], azul: ['#FFF9E8', '#F6D9A8', '#426A9C', '#FFFFFF'], rojo: ['#FFF9E8', '#F8DDA6', '#AE4234', '#FFFFFF'], amarillo: ['#F4EEFF', '#BBA9EA', '#EEBB58', '#3B2417']};
const rr = (c, x, y, w, h, r) => { const [a, b] = Array.isArray(r) ? r : [r, r]; c.beginPath(); c.moveTo(x + a, y); c.arcTo(x + w, y, x + w, y + h, a); c.arcTo(x + w, y + h, x, y + h, b); c.arcTo(x, y + h, x, y, b); c.arcTo(x, y, x + w, y, a); c.closePath(); };
const spark = (c, x, y, s, o = 1, f = GOLD2) => { if (o <= 0) return; c.save(); c.globalAlpha *= o; c.translate(x, y); c.scale(s / 20, s / 20); c.fillStyle = f; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(1, -1, 10, 0); c.quadraticCurveTo(1, 1, 0, 10); c.quadraticCurveTo(-1, 1, -10, 0); c.quadraticCurveTo(-1, -1, 0, -10); c.fill(); c.restore(); };
const sheetOf = (k, fn) => { const o = document.createElement('canvas'); o.width = 400 * k; o.height = 600 * k; const c = o.getContext('2d'); c.scale(k, k); const l = c.createLinearGradient(0, 0, 220, 600); l.addColorStop(0, '#3A2A7C'); l.addColorStop(.7, '#1B1446'); c.fillStyle = l; rr(c, 0, 0, 400, 600, 34); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 7; rr(c, 4, 4, 392, 592, 31); c.stroke(); c.lineWidth = 2; c.globalAlpha = .6; rr(c, 15, 15, 370, 570, 22); c.stroke(); c.globalAlpha = 1; fn(c); return o; };
const back = sheetOf(1, (c) => { c.translate(200, 300); c.strokeStyle = c.fillStyle = GOLD; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 104, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 72, 0, 7); c.fill(); c.fillStyle = '#2A1F5C'; c.beginPath(); c.arc(28, -16, 60, 0, 7); c.fill(); c.lineWidth = 6; c.lineCap = 'round';
  for (let k = 0; k < 16; k++) { const A = k * Math.PI / 8, b = k % 2 ? 138 : 160; c.beginPath(); c.moveTo(118 * Math.cos(A), 118 * Math.sin(A)); c.lineTo(b * Math.cos(A), b * Math.sin(A)); c.stroke(); } for (const [x, y] of [[-140, -235], [140, -235], [-140, 235], [140, 235]]) spark(c, x, y, 40); });
/** everything of the face that does not move, 400 × 600 */
const face = (r) => sheetOf(2.4, (c) => { const [a, b, deep, ink] = WIN[r.col]; c.save(); rr(c, 42, 40, 316, 392, [158, 16]); c.clip(); let l = c.createRadialGradient(200, 270, 0, 200, 270, 250); l.addColorStop(0, a); l.addColorStop(1, b); c.fillStyle = l; c.fillRect(0, 0, 400, 460); c.fillStyle = '#FFFFFF';
  for (let k = 0; k < 18; k++) { c.globalAlpha = .34; c.beginPath(); c.moveTo(200, 270); c.arc(200, 270, 400, k * Math.PI / 9, k * Math.PI / 9 + .17); c.fill(); } c.restore(); c.strokeStyle = GOLD; c.lineWidth = 5; rr(c, 42, 40, 316, 392, [158, 16]); c.stroke(); for (const x of [46, 354]) spark(c, x, 54, 34);
  c.textAlign = 'center'; c.fillStyle = GOLD2; let n = 52; do c.font = F(800, n--); while (c.measureText(r.es).width > 336); c.fillText(r.es, 200, 472 + n * .36); rr(c, 36, 510, 328, 58, 15); c.fillStyle = deep; c.fill(); c.lineWidth = 2.5; c.stroke(); c.fillStyle = ink; c.font = F(800, 32); c.fillText(NICK[r.a], 200, 550); });
function inCard(c, P, t, o) { cushion(c, 200, 382, 232, P.c); const h = fit(P.n, 300, 286), R = D.rig[P.n], cx = (R.head.x + R.head.w * R.head.s / 2 - R.w / 2) * h / R.h; pet(c, P, P.n === 'dragon' ? 200 + cx : 200, 378, h, t, o); }

/* ---------- stage: the hanbok chibi reads, one card flies out and turns over ---------- */
const F = (w, s) => `${w} ${s}px Mont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
const cv = $('#stage'), g = cv.getContext('2d'); let W = 0, S = 0, mode = 'form', t0 = performance.now(), last = 0, me = null, front = null, me0 = 0, hops = [], waves = [], res = null, art = null, look = 0, lit = 0;
const size = () => { const q = Math.min(2.5, devicePixelRatio || 1); W = cv.clientWidth; S = cv.clientHeight; cv.width = W * q; cv.height = S * q; g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; };
const SPIN = calm ? .4 : 3.15, FULL = 3.15, mix = (a, b, u) => a + (b - a) * u, filled = () => ['#d', '#m', '#y'].reduce((n, s) => n + (s === '#y' ? $(s).value.length === 4 : !!$(s).value), 0);
const STARS = Array.from({length: 70}, (_, i) => [rnd(i + 3), .012 + .32 * rnd(i + 41), 4 + 7 * rnd(i + 77), 6 * rnd(i + 9)]).filter(([a, b]) => Math.abs(a - .5) > (b < .2 ? .44 : .36) || b < .035).slice(0, 18);   // never behind words
const cardAt = (c, x, y, h, rot = 0, sx = 1, o = 1) => { if (o <= 0) return; c.save(); c.globalAlpha *= o; c.translate(x, y); c.rotate(rot); c.scale(sx * h / 600, h / 600); c.shadowColor = 'rgba(8,4,34,.55)'; c.shadowBlur = h * .05; c.shadowOffsetY = h * .03; c.drawImage(back, -200, -300); c.restore(); };
const glow = (x, y, r, c, o) => { if (o <= 0) return; const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(${c},${o})`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
function reader(t, x, base, h, o) {                            // chibi, crystal ball, cloud
  if (!art || o <= 0) return; const [man, orb, cloud] = art, f = Math.round(look), w = h * 272 / 488, bob = calm ? 0 : 3 * Math.sin(t * 1.3), br = calm ? 0 : Math.sin(t * 2.1) * .005, y = base + bob; g.save(); g.globalAlpha = o; const d = h * .31, oy = y - d * .62; glow(x, oy, d * (1.3 + 1.3 * lit), '206,160,255', .35 + .5 * lit);
  g.save(); g.translate(x, y); g.scale(1 - br * .5, 1 + br); g.drawImage(man, f % 7 * 272, Math.floor(f / 7) * 488, 272, 488, -w / 2, -h, w, h); g.restore();
  const cw = h * .98, ch = cw * 258 / 730; g.drawImage(cloud, x - cw / 2, y - ch * .5, cw, ch); glow(x, oy, d * .85, '214,170,255', .25 + .3 * lit); g.drawImage(orb, x - d / 2, oy - d * .5, d, d * 314 / 333); glow(x, oy, d * .62, '255,236,190', .75 * lit * (.85 + .15 * Math.sin(t * 5)));
  if (!calm) for (let i = 0; i < 5; i++) { const u = (t * .32 + i / 5) % 1; spark(g, x + Math.sin(i * 2.3 + u * 3) * d * (.35 + .35 * u), oy - d * .25 - u * d * .6, 5 + 6 * (i % 2), Math.sin(Math.PI * u) * lit); } g.restore(); }
function draw(now) {
  const t = (now - t0) / 1000, dt = Math.min(.1, (now - last) / 1000); last = now; g.clearRect(0, 0, W, S);
  const hf = Math.max(136, .235 * S), sf = .385 * S, base = hf + sf * .9, h = Math.min(sf * .9, 330), x = W / 2, hr = Math.max(84, .13 * S), gr = .57 * S, H = Math.min(gr * .97, (W - 96) * 1.5), cy = hr + gr / 2, n = mode === 'form' ? filled() : 3, k = 1 - Math.exp(-dt * 5);
  look += ((mode === 'spin' ? 19 : n === 3 ? 13 : n * 4) - look) * k; lit += ((mode === 'spin' ? 1 : n * .25) - lit) * k; const ss = now / 1000;
  for (const [a, b, s, p] of STARS) spark(g, a * W, b * S, s, calm ? .6 : .25 + .6 * Math.abs(Math.sin(ss * .7 + p)), CREAM);
  if (mode !== 'result') { const T = mode === 'spin' ? t * FULL / SPIN : 0, u = up(T, 0, .6), e = ease(T / 2.2), v = up(T, 2.25, 3.05), c0 = h * .34, L = [];
    for (let i = 0; i < 6; i++) { const sd = i < 3 ? -1 : 1, j = i % 3, a = Math.PI / 2 + (i - 2) * Math.PI / 3 - (1 - e) * Math.PI * 4, s = Math.sin(a), fl = calm ? 0 : Math.sin(ss * 1.2 + i * 1.7);
      L.push([i, s, mix(x + sd * W * [.3, .39, .31][j], x + Math.cos(a) * W * .37, u), mix(base - h * [.85, .5, .15][j] + 4 * fl, base - h * .48 + s * h * .2, u), c0 * mix([.92, 1, .9][j], .82 + .28 * s, u), mix(sd * [.2, .1, -.12][j] + .03 * fl, 0, u)]); }
    const put1 = ([i, , X, Y, Z, R]) => i === 2 ? cardAt(g, mix(X, x, v), mix(Y, cy, v), mix(Z, H, v), R) : cardAt(g, X, Y, Z, R, 1, 1 - up(T, 2.2, 2.7)); L.sort((a, b) => a[1] - b[1]);
    if (mode === 'form') L.forEach(put1); else L.filter((c) => c[1] < 0 && c[0] !== 2).forEach(put1); reader(ss, x, base, h, 1 - up(T, 2.35, 3)); if (mode === 'spin') { const fr = L.filter((c) => c[1] >= 0 || c[0] === 2); glow(x, mix(base - h * .3, cy, v), H * .75 * v, '247,222,149', .5 * v); fr.forEach(put1); } }
  if (mode === 'result' && me) { const d = (now - me0) / 1000, f = calm ? 1 : up(d, .1, .75), sx = Math.max(.015, Math.abs(Math.cos(Math.PI * f))), lift = Math.sin(Math.PI * f); glow(x, cy, H * .75, '247,222,149', .5 + .15 * lift);
    if (f < .5) cardAt(g, x, cy, H * (1 + .04 * lift), 0, sx); else { const z = H * (1 + .04 * lift) / 600; g.save(); g.translate(x, cy); g.scale(sx * z, z); g.translate(-200, -300); g.save(); g.shadowColor = 'rgba(8,4,34,.55)'; g.shadowBlur = 20; g.shadowOffsetY = 10; g.drawImage(front, 0, 0, 400, 600); g.restore(); inCard(g, me, calm ? 0 : d, {hops, waves, still: calm}); g.restore(); }
    if (!calm && d > .6 && d < 2.4) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .2, q = cl((d - .6 - .03 * (i % 4)) / 1.5), R = H * (.3 + .3 * (1 - (1 - q) ** 3)); spark(g, x + Math.cos(a) * R * .8, cy + Math.sin(a) * R, 9 + 7 * (i % 3), Math.sin(Math.PI * q) * .9); } }
  if (!document.hidden) requestAnimationFrame(draw); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(draw); });
cv.addEventListener('click', () => { if (mode !== 'result' || !me) return; const d = (performance.now() - me0) / 1000; if (d < 1 || d - (hops.at(-1) ?? -9) < 1) return; hops.push(d + .22); if (hops.length % 2 === 0) waves.push(d + .9); });

/* ---------- picture for the story, 1080 × 1920 ---------- */
const wrap = (c, s, w) => { const o = []; let l = ''; for (const x of s.split(' ')) { const n = l ? l + ' ' + x : x; if (c.measureText(n).width > w && l) { o.push(l); l = x; } else l = n; } o.push(l); return o; };
async function story(r, P, fr) {
  const bg = await pic('palacio.webp'); await Promise.all([document.fonts.load(F(800, 90), 'aé'), document.fonts.load(F(600, 40), 'aé')]);
  const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = 1080; k.height = 1920; c.imageSmoothingQuality = 'high'; const bh = 1920 * 1.16, bw = bh * bg.width / bg.height; c.drawImage(bg, 540 - bw * .514, 0, bw, bh);
  STARS.forEach(([a, b, s]) => spark(c, a * 1080, b * 1920, s * 2.4, .7, CREAM)); c.textAlign = 'center'; c.fillStyle = '#FFFBEF'; c.font = F(800, 57); c.fillText('Según el zodiaco coreano, soy', 540, 300);
  const H = 900, z = H / 600; const l = c.createRadialGradient(540, 800, 0, 540, 800, 700); l.addColorStop(0, 'rgba(247,222,149,.55)'); l.addColorStop(1, 'rgba(247,222,149,0)'); c.fillStyle = l; c.fillRect(0, 100, 1080, 1400); c.save(); c.translate(540 - 200 * z, 352); c.scale(z, z); c.save(); c.shadowColor = 'rgba(8,4,34,.55)'; c.shadowBlur = 44; c.shadowOffsetY = 20; c.drawImage(fr, 0, 0, 400, 600); c.restore(); inCard(c, P, 0, {still: true}); c.restore();
  c.font = F(600, 37); const L = wrap(c, D.text[r.c], 800), hh = L.length * 52 + 62, by = 1296; c.fillStyle = 'rgba(27,20,70,.86)'; rr(c, 92, by, 896, hh, 40); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); c.fillStyle = CREAM; L.forEach((x, i) => c.fillText(x, 540, by + 68 + i * 52)); c.font = F(700, 29); c.globalAlpha = .9; c.fillText('@coreanoextra', 540, by + hh + 52); c.globalAlpha = 1;
  return jpg(k, 'mi-carta-coreana.jpg'); }
const jpg = (k, name) => new Promise((ok, no) => k.toBlob((b) => b ? ok(new File([b], name, {type: 'image/jpeg'})) : no(new Error('blob')), 'image/jpeg', .92));
/** the whole reading, 1080 × 1920 */
const rows = (r) => { const el = D.stem[r.s][3]; return [[`El ${r.col}`, ` es el color del elemento ${D.col[r.s >> 1]}`, el], [`${FEM.includes(r.a) ? 'La' : 'El'} ${ES[r.a].toLowerCase()}`, ` representa en Corea ${D.ani[r.a]}`, null]]; }, ELC = {madera: '#4F86C6', fuego: '#D9534A', tierra: '#F0BE3C', metal: '#FFFDF8', agua: '#3A3A46'};
async function lectura(r) {
  const [bg, seer, ic] = await Promise.all([pic('palacio.webp'), pic('maga.webp'), pic(`icono_${r.name}.webp`)]), k = document.createElement('canvas'), c = k.getContext('2d'); k.width = 1080; k.height = 1920; c.imageSmoothingQuality = 'high'; const bh = 1920 * 1.16, bw = bh * bg.width / bg.height; c.drawImage(bg, 540 - bw * .514, 0, bw, bh); STARS.forEach(([a, b, s]) => spark(c, a * 1080, b * 1920, s * 2.4, .7, CREAM));
  const [key, p, q, ch] = D.combo[r.c], X = 128, WW = 824;
  const text = (runs, x, y, w, z, col, on) => { let cx = x; const lh = z * 1.4; c.fillStyle = col; c.textAlign = 'left'; for (const [t, wt] of runs) { c.font = F(wt, z); const sp = c.measureText(' ').width; for (const m of t.split(' ').filter(Boolean)) { const mw = c.measureText(m).width; if (cx > x && cx + mw > x + w) { cx = x; y += lh; } if (on) c.fillText(m, cx, y + z); cx += mw + sp; } } return y + lh; };
  const body = (z, y0, on) => { let y = y0 + 50; c.textAlign = 'center'; c.font = F(800, z * 1.62); c.fillStyle = '#3B2417'; if (on) c.fillText(r.es, 540, y + z * 1.3); y += z * 2.2; const d = z * 2.1;
    for (const [b, t, el] of rows(r)) { const e = text([[b, 800], [t, 500]], X + d + 24, y, WW - d - 24, z, '#3B2417', false), h = Math.max(d, e - y); if (on) { const yy = y + (h - d) / 2; if (el) { c.fillStyle = ELC[el]; c.beginPath(); c.arc(X + d / 2, yy + d / 2, d * .4, 0, 7); c.fill(); c.strokeStyle = 'rgba(59,36,23,.25)'; c.lineWidth = 3; c.stroke(); } else { c.fillStyle = '#D5C6F4'; c.beginPath(); c.arc(X + d / 2, yy + d / 2, d * .54, 0, 7); c.fill(); c.drawImage(ic, X + d * .08, yy + d * .08, d * .84, d * .84); } text([[b, 800], [t, 500]], X + d + 24, y + (h - e + y) / 2, WW - d - 24, z, '#3B2417', true); } y += h + z * .55; }
    y += z * .35; if (on) { c.fillStyle = '#E5D5BB'; c.fillRect(X, y, WW, 2); } y += z * .75; y = text([[key, 800]], X, y, WW, z * 1.3, '#3A2A7C', on) + z * .1; y = text([[p, 500]], X, y, WW, z, '#3B2417', on) + z * .55; y = text([[q, 500]], X, y, WW, z, '#3B2417', on) + z * .75;
    const e = text([['Tu reto:', 800], [ch, 500]], X + 30, y + z * .55, WW - 60, z, '#3B2417', false) + z * .55; if (on) { c.fillStyle = '#EFEAFB'; rr(c, X, y, WW, e - y, 34); c.fill(); text([['Tu reto:', 800], [ch, 500]], X + 30, y + z * .55, WW - 60, z, '#3B2417', true); } return e + 50; };
  let z = 41; while (body(z, 0, false) > 1180 && z > 28) z -= .5; const hh = body(z, 0, false), sw = 400, sh = sw * seer.height / seer.width, top = Math.max(560, (1880 - hh - sh) / 2 + sh - 40);
  const l = c.createRadialGradient(540, top - sh * .5, 0, 540, top - sh * .5, 520); l.addColorStop(0, 'rgba(178,140,255,.6)'); l.addColorStop(1, 'rgba(178,140,255,0)'); c.fillStyle = l; c.fillRect(0, 0, 1080, 1200); c.drawImage(seer, 540 - sw / 2, top - sh + 16, sw, sh);
  c.save(); c.shadowColor = 'rgba(8,4,34,.5)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = '#FFFAEE'; rr(c, 78, top, 924, hh, 56); c.fill(); c.restore(); c.strokeStyle = '#E2B655'; c.lineWidth = 5; rr(c, 78, top, 924, hh, 56); c.stroke(); body(z, top, true);
  c.textAlign = 'center'; c.fillStyle = CREAM; c.font = F(700, 29); c.globalAlpha = .9; c.fillText('@coreanoextra', 540, top + hh + 56); c.globalAlpha = 1; return jpg(k, 'mi-lectura-coreana.jpg'); }
let file = null, url = '', files = [], btn = null;
const sheet = () => { if (!file) return; const ua = navigator.userAgent, app = /Instagram|FBAN|FBAV|TikTok|musical_ly/i.test(ua), andr = /Android/i.test(ua); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file); $('#pic').src = url; $('#save').href = url; $('#save').download = file.name; $('#save').hidden = app; $('#open').hidden = !(app && andr);
  if (app && andr && res) $('#open').href = `intent://${location.host}${location.pathname}#r=${res.Y};Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;end`.replace('#r=', '?r=').replace(';Intent', '#Intent');
  $('#how').textContent = app && andr ? 'Ábrelo en Chrome para guardar la imagen y compártela en tu historia de Instagram.' : app || /iPhone|iPad/.test(ua) ? 'Mantén pulsada la imagen para guardarla y compártela en tu historia de Instagram.' : 'Guarda la imagen y compártela en tu historia de Instagram.'; $('#sheet').hidden = false; $('#close').focus(); };
const keep = async (i) => { file = files[i]; btn = $(['#share', '#share2'][i]); if (!file) return; const ua = navigator.userAgent, ios = /iPhone|iPad|Macintosh/.test(ua) && navigator.maxTouchPoints > 1, app = /Instagram|FBAN|FBAV|TikTok|musical_ly/i.test(ua);
  if (!ios && !app) { const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); return; }   // straight to the gallery / downloads
  if (ios && navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file]}); return; } catch (e) { if (e.name === 'AbortError') return; } } sheet(); };
$('#share').onclick = () => keep(0); $('#share2').onclick = () => keep(1);
const shut = () => { $('#sheet').hidden = true; btn?.focus(); }; $('#close').onclick = shut; $('#sheet').onclick = (e) => { if (e.target === $('#sheet') || e.target.className === 'in') shut(); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) shut(); });

/* ---------- music of the first film: on by default; where the phone blocks sound, it starts with the first touch ---------- */
const AC = window.AudioContext || window.webkitAudioContext; let ac, gain, src, head, started = false, muted = false, nap0 = 0; const LOOP = [5.88, 42.8], IN = 7.5068, VOL = .6;   // IN: where intro.mp3 begins inside musica.mp3
const bytes = (f) => fetch(f).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }), sound = (b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no));
const setVol = (v, s) => { if (!gain) return; const g1 = gain.gain, n = ac.currentTime; g1.cancelScheduledValues(n); g1.setValueAtTime(g1.value, n); g1.linearRampToValueAtTime(v, n + s); };
const icon = () => { const on = !muted; $('#snd').setAttribute('aria-pressed', on); $('#snd').setAttribute('aria-label', on ? 'Quitar la música' : 'Poner la música'); };
const play = (buf, when, at, v0) => { const s = ac.createBufferSource(), k = ac.createGain(); s.buffer = buf; k.gain.value = v0; s.connect(k); k.connect(gain); s.start(when, at); return {s, k, when}; };
async function music() {                                       // 8 small seconds play at once, the whole tune takes over underneath
  if (!AC || started) return; started = true; ac = new AC(); gain = ac.createGain(); gain.gain.value = muted ? 0 : VOL; gain.connect(ac.destination); ac.resume(); fxLoad();
  const full = bytes('musica.mp3').then(sound).catch(() => null); try { const b = await bytes('intro.mp3').then(sound); head = play(b, ac.currentTime + .02, 0, 1); } catch (e) {}
  const b = await full; if (!b) return; const n = ac.currentTime + .05, el = head ? n - head.when : 0, over = el > 7.9; src = play(b, n, IN + Math.max(0, el) % (LOOP[1] - IN), 0); src.s.loop = true; src.s.loopStart = LOOP[0]; src.s.loopEnd = LOOP[1];
  src.k.gain.setValueAtTime(0, n); src.k.gain.linearRampToValueAtTime(1, n + (over ? .3 : .03)); if (head) { head.k.gain.setValueAtTime(1, n); head.k.gain.linearRampToValueAtTime(0, n + .03); head.s.stop(n + .1); } }
const FX = {}, fxLoad = () => { for (const n of ['cartas', 'carta']) FX[n] ??= bytes(n + '.mp3').then(sound).catch(() => { FX[n] = undefined; }); };
const fx = async (n, wait = 0) => { if (muted || calm || !ac) return; fxLoad(); const at = ac.currentTime + wait, b = await FX[n]; if (!b || muted || ac.state !== 'running') return; const late = Math.max(0, ac.currentTime + .01 - at); if (late < b.duration) play(b, Math.max(at, ac.currentTime + .01), late, .7); };
const wakeUp = () => { clearTimeout(nap0); if (!ac || document.hidden) return; if (ac.state !== 'running') ac.resume(); };
$('#snd').onclick = () => { if (!AC) return; if (!ac || ac.state !== 'running') { muted = false; music(); wakeUp(); } else muted = !muted; setVol(muted ? 0 : VOL, .25); icon(); };
const wake = (e) => { if (muted || e.target.closest?.('#snd')) return; music(); if (ac.state !== 'running') { wakeUp(); setVol(VOL, .05); } }; for (const n of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(n, wake, {passive: true});
/* leaving: down to silence first, then stop (stopping in the middle of a note rings) */
const leave = () => { if (!ac) return; clearTimeout(nap0); setVol(0, .04); nap0 = setTimeout(() => ac.suspend(), 140); }, come = () => { if (document.hidden) return; if (!muted) music(); if (!ac) return; wakeUp(); if (!muted) setVol(VOL, .5); };
document.addEventListener('visibilitychange', () => document.hidden ? leave() : come()); addEventListener('pagehide', leave); addEventListener('pageshow', (e) => { if (e.persisted) come(); }); icon(); if (!document.hidden) music();

/* ---------- flow ---------- */
const view = (v) => { mode = v; document.body.dataset.view = v; $('#form').hidden = v === 'result'; $('#result').hidden = $('#bar').hidden = v !== 'result'; };
const KT = (s) => s.replace(/사주/g, '<span lang="ko">사주</span>');
function fill(r) {
  const st = D.stem[r.s], T = $('#title'), s = `Eres ${r.f ? 'una' : 'un'} ${r.es.toLowerCase()}!`; T.textContent = s; T.style.fontSize = Math.min(33, (W - 36) / (s.length * .575)) + 'px'; $('#sub').textContent = '';
  $('#trait').src = `rasgo_${r.name}.webp`; $('#nick').innerHTML = `${r.es}<small>en coreano, <span lang="ko">${r.ko}</span></small>`; const [k, p, q, ch] = D.combo[r.c];
  $('#els').innerHTML = rows(r).map(([b, t, el]) => `<div class="el">${el ? `<i class="${el}"></i>` : `<img src="icono_${r.name}.webp" alt="" width="42" height="42">`}<p><b>${b}</b>${t}</p></div>`).join('');
  $('#rel').textContent = k; $('#rText').textContent = p; $('#rStem').textContent = q; $('#reto').innerHTML = `<b>Tu reto:</b> ${ch}`;
  const s0 = D.seollal[r.Y], e = new Date(Date.UTC(r.Y + 1, Math.floor(D.seollal[r.Y + 1] / 100) - 1, D.seollal[r.Y + 1] % 100) - 864e5); $('#yrange').textContent = `Año ${r.f ? 'de la' : 'del'} ${r.es.toLowerCase()}: del ${day(s0, r.Y)} al ${day((e.getUTCMonth() + 1) * 100 + e.getUTCDate(), r.Y + 1)}.`;
  const n = $('#note'); n.hidden = !r.m || r.m > 2; if (!n.hidden) { const S = D.seollal[r.y], md = r.m * 100 + r.d, w = md < S ? `Naciste antes del Año Nuevo coreano, que en ${r.y} fue el ${day(S)}. Por eso tu año es ${r.Y}.` : md === S ? `Naciste justo el día del Año Nuevo coreano de ${r.y}. Por eso tu año es ${r.Y}.` : `Naciste después del Año Nuevo coreano, que en ${r.y} fue el ${day(S)}. Por eso tu año es ${r.Y}.`, o = info(r.saju);
    n.innerHTML = `<p>${w}</p>` + (r.saju !== r.Y ? `<p>Ojo: en el <span lang="ko">사주</span> el año empieza con <span lang="ko">입춘</span>, hacia el 4 de febrero. Ahí cuentas como ${o.es.toLowerCase()}.</p>` : ''); } }
async function go(r) {
  document.activeElement?.blur(); res = r; file = null; files = []; $('#share').disabled = $('#share2').disabled = true; fx('cartas'); view('spin'); $('#title').textContent = 'Leyendo tu año…'; $('#sub').textContent = ''; scrollTo({top: 0}); t0 = performance.now(); hops = [1.1]; waves = [2];
  try { const [P] = await Promise.all([loadPet(r.name, r.col), pic(`rasgo_${r.name}.webp`), pic(`icono_${r.name}.webp`), pic('maga.webp'), document.fonts.load(F(800, 32), 'aé').catch(() => {}), new Promise((k) => setTimeout(k, SPIN * 1000))]); if (res !== r) return; front = face(r); fill(r); me = P; me0 = performance.now(); view('result'); if (!calm) fx('carta', .22); const a = await story(r, P, front); if (res !== r) return; files[0] = a; $('#share').disabled = false; const b = await lectura(r); if (res !== r) return; files[1] = b; $('#share2').disabled = false; }
  catch (e) { if (res === r) { home(); $('#err').textContent = 'No se ha podido cargar. Comprueba tu conexión.'; } } }
const H1 = $('#title').innerHTML, H2 = $('#sub').innerHTML;
const home = () => { res = null; me = null; view('form'); $('#title').innerHTML = H1; $('#title').style.fontSize = ''; $('#sub').innerHTML = H2; t0 = performance.now(); scrollTo({top: 0}); history.replaceState(null, '', location.pathname); };
$('#again').onclick = home; MES.forEach((m, i) => $('#m').add(new Option(m, i + 1)));
for (const id of ['#d', '#y']) $(id).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); $('#err').textContent = ''; }); $('#m').onchange = () => { $('#err').textContent = ''; if (!$('#y').value) $('#y').focus(); };
$('#form').onsubmit = (e) => { e.preventDefault(); const [d, m, y] = ['#d', '#m', '#y'].map((s) => +$(s).value), w = check(y, m, d); $('#err').textContent = w; if (!w) { go(reading(y, m, d)); } };
addEventListener('resize', size); size(); requestAnimationFrame(draw);
Promise.all(['maestro', 'bola', 'nube'].map((x) => pic(x + '.webp'))).then((a) => { art = a; }).catch(() => {}); pic('palacio.webp').catch(() => {});
const q = +new URLSearchParams(location.search).get('r'); if (q >= 1919 && q <= 2027 && D.seollal[q + 1]) go(info(q));   // opened from the app's browser: same result, only the animal year travels
