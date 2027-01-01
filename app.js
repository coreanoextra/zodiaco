'use strict';
const $ = (s) => document.querySelector(s), D = window.D;
const AN = ['mouse', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'];
const ES = ['Rata', 'Buey', 'Tigre', 'Conejo', 'Dragón', 'Serpiente', 'Caballo', 'Oveja', 'Mono', 'Gallo', 'Perro', 'Cerdo'], FEM = [0, 5, 7];
const KO = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
const BR = ['자子', '축丑', '인寅', '묘卯', '진辰', '사巳', '오午', '미未', '신申', '유酉', '술戌', '해亥'];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const COLS = ['azul', 'rojo', 'amarillo', 'blanco', 'negro'];              // stems in pairs: wood, fire, earth, metal, water
const CK = {azul: '푸른', rojo: '붉은', amarillo: '노란', blanco: '흰', negro: '검은'};
const PAL = {blanco: ['#FFFDF8', '#F4EDE2', '#D8CBB8', '#3B2417'], negro: ['#625B5D', '#494345', '#2C2728', '#FFFFFF'], azul: ['#5079AC', '#426A9C', '#31547F', '#FFFFFF'], rojo: ['#C4503F', '#AE4234', '#8A3027', '#FFFFFF'], amarillo: ['#F8D386', '#EEBB58', '#C68E36', '#3B2417']};
const CUSH = {...PAL, azul: ['#86AAD4', '#628ABC', '#3E6393'], rojo: ['#D9705E', '#BC4B3B', '#8A3027']};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- which year: 설날 decides, 입춘 only for the 사주 note ---------- */
const info = (Y) => { const c = (Y - 4) % 60, a = c % 12, s = c % 10, col = COLS[s >> 1], f = FEM.includes(a);
  return {Y, c, a, s, col, name: AN[a], es: `${ES[a]} ${f ? col.replace(/o$/, 'a') : col}`, ko: `${CK[col]} ${KO[a]}띠`}; };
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

/* ---------- stage ---------- */
const cv = $('#stage'), g = cv.getContext('2d'); const PAD = 80; let W = 0, HH = 0, mode = 'form', t0 = performance.now(), pets = [], me = null, me0 = 0, hops = [], waves = [], sil = [], res = null;
const size = () => { const q = Math.min(3, devicePixelRatio || 1); W = cv.clientWidth; HH = cv.clientHeight; cv.width = W * q; cv.height = HH * q; g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; };
const SPIN = calm ? .3 : 2.3, step = (u) => Math.floor(17 * (1 - (1 - u) ** 2.4));    // silhouettes slow down
function draw(now) {
  const t = (now - t0) / 1000; g.clearRect(0, 0, W, HH); const q = HH - PAD, base = PAD + q * .845, big = Math.min(q * .82, 300), cw = big * .96;
  if (mode === 'form') pets.forEach((p, i) => { const s = [.235, .5, .765][i], m = i === 1 ? 1 : .82, h = fit(p.n, W * .4, big * .84) * m; pet(g, p, W * s, base + (i === 1 ? 6 : -10), h, calm ? 0 : t, {hops: [2 + i * 1.3, 9 + i * 1.3, 16 + i * 1.3], still: calm}); });
  if (mode === 'spin') { cushion(g, W / 2, base, cw); const u = cl(t / SPIN), i = sil[step(u) % 12]; if (i) { const h = big * .8 * (1 - .04 * Math.sin(u * 60) * (1 - u)), w = h * i.width / i.height, k = Math.min(1, W * .8 / w); g.drawImage(i, W / 2 - w * k / 2, base - h * k, w * k, h * k); } }
  if (mode === 'result' && me) { const d = (now - me0) / 1000, a = up(d, 0, .5), l = g.createRadialGradient(W / 2, base - big * .42, 0, W / 2, base - big * .42, big * .8); l.addColorStop(0, `rgba(255,240,190,${.75 * a})`); l.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = l; g.fillRect(0, 0, W, HH);
    cushion(g, W / 2, base, cw, me.c); const h = fit(me.n, W * .84, big), R = D.rig[me.n], cx = (R.head.x + R.head.w * R.head.s / 2 - R.w / 2) * h / R.h, mx = me.n === 'dragon' ? W / 2 + cx : W / 2; g.save(); const s = calm ? 1 : .86 + .14 * a + .05 * damp(d - .1, 6, 13) * cl(d / .1); g.translate(W / 2, base); g.scale(s, s); g.translate(-W / 2, -base); pet(g, me, mx, base - cw * .01, h, calm ? 0 : d, {hops, waves, still: calm}); g.restore(); }
  if (!document.hidden) requestAnimationFrame(draw); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(draw); });
cv.addEventListener('click', () => { if (mode !== 'result' || !me) return; const d = (performance.now() - me0) / 1000; if (d - (hops.at(-1) ?? -9) < 1) return; hops.push(d + .22); if (hops.length % 2 === 0) waves.push(d + .9); });

/* ---------- picture for the story, 1080 × 1920 ---------- */
const F = (w, s) => `${w} ${s}px Mont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif`;
const wrap = (c, s, w) => { const o = []; let l = ''; for (const x of s.split(' ')) { const n = l ? l + ' ' + x : x; if (c.measureText(n).width > w && l) { o.push(l); l = x; } else l = n; } o.push(l); return o; };
async function story(r, P) {
  const bg = await pic('campo.webp'); await Promise.all([document.fonts.load(F(800, 90), 'aé'), document.fonts.load(F(600, 40), 'aé')]);
  const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = 1080; k.height = 1920; c.imageSmoothingQuality = 'high'; c.fillStyle = '#FEF1DD'; c.fillRect(0, 0, 1080, 1920); const bw = 1920 * bg.width / bg.height; c.drawImage(bg, (1080 - bw) / 2, 0, bw, 1920);
  c.textAlign = 'center'; c.fillStyle = '#7A5F4C'; c.font = F(700, 46); c.fillText('En Corea soy', 540, 318); c.fillStyle = '#3B2417'; let s = 118; do { c.font = F(800, s); s -= 2; } while (c.measureText(r.es).width > 900); c.fillText(r.es, 540, 438); c.font = F(700, 58); c.fillText(r.ko, 540, 526);
  const base = 1124, l = c.createRadialGradient(540, 870, 0, 540, 870, 480); l.addColorStop(0, 'rgba(255,240,190,.7)'); l.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = l; c.fillRect(0, 400, 1080, 900); cushion(c, 540, base, 560, r.col);
  const h = fit(P.n, 840, 560), R = D.rig[P.n], cx = (R.head.x + R.head.w * R.head.s / 2 - R.w / 2) * h / R.h; pet(c, P, P.n === 'dragon' ? 540 + cx : 540, base - 6, h, 0, {still: true});
  c.font = F(600, 39); const L = wrap(c, D.text[r.c], 800), bh = L.length * 56 + 72, by = 1262; c.save(); c.shadowColor = 'rgba(70,42,16,.25)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = 'rgba(255,252,245,.92)'; c.beginPath(); if (c.roundRect) c.roundRect(96, by, 888, bh, 46); else c.rect(96, by, 888, bh); c.fill(); c.restore();
  c.fillStyle = '#3B2417'; L.forEach((x, i) => c.fillText(x, 540, by + 76 + i * 56)); c.font = F(700, 30); c.globalAlpha = .8; c.fillText('@coreanoextra', 540, by + bh + 56); c.globalAlpha = 1;
  return new Promise((ok, no) => k.toBlob((b) => b ? ok(new File([b], 'mi-animal-coreano.jpg', {type: 'image/jpeg'})) : no(new Error('blob')), 'image/jpeg', .92)); }
let file = null, url = '';
const sheet = () => { if (!file) return; const ua = navigator.userAgent, app = /Instagram|FBAN|FBAV|TikTok|musical_ly/i.test(ua), andr = /Android/i.test(ua); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file); $('#pic').src = url; $('#save').href = url; $('#save').hidden = app; $('#open').hidden = !(app && andr);
  if (app && andr && res) $('#open').href = `intent://${location.host}${location.pathname}#r=${res.Y};Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;end`.replace('#r=', '?r=').replace(';Intent', '#Intent');
  $('#how').textContent = app && andr ? 'Ábrelo en Chrome para guardar la imagen y compártela en tu historia de Instagram.' : app || /iPhone|iPad/.test(ua) ? 'Mantén pulsada la imagen para guardarla y compártela en tu historia de Instagram.' : 'Guarda la imagen y compártela en tu historia de Instagram.'; $('#sheet').hidden = false; $('#close').focus(); };
$('#share').onclick = async () => { if (!file) return; const ua = navigator.userAgent, ios = /iPhone|iPad|Macintosh/.test(ua) && navigator.maxTouchPoints > 1, app = /Instagram|FBAN|FBAV|TikTok|musical_ly/i.test(ua);
  if (!ios && !app) { const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = 'mi-animal-coreano.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); return; }   // straight to the gallery / downloads
  if (ios && navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file]}); return; } catch (e) { if (e.name === 'AbortError') return; } } sheet(); };
const shut = () => { $('#sheet').hidden = true; $('#share').focus(); }; $('#close').onclick = shut; $('#sheet').onclick = (e) => { if (e.target === $('#sheet') || e.target.className === 'in') shut(); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) shut(); });

/* ---------- music of the first film: starts with the button, loops without a seam ---------- */
const AC = window.AudioContext || window.webkitAudioContext; let ac, gain, src, tune, muted = false; const LOOP = [5.88, 42.8];
const getTune = () => tune || (tune = fetch('musica.mp3').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { tune = null; }));
const setVol = (v, s) => { if (gain) { gain.gain.cancelScheduledValues(ac.currentTime); gain.gain.setValueAtTime(gain.gain.value, ac.currentTime); gain.gain.linearRampToValueAtTime(v, ac.currentTime + s); } };
const icon = () => { const on = !!gain && !muted; $('#snd').setAttribute('aria-pressed', on); $('#snd').setAttribute('aria-label', on ? 'Quitar la música' : 'Poner la música'); };
async function music() {                                       // call it inside a tap
  if (!AC || src) return; if (!ac) { ac = new AC(); gain = ac.createGain(); gain.gain.value = 0; gain.connect(ac.destination); } ac.resume(); icon();
  const b = await getTune(); if (!b || src) return; const buf = await new Promise((ok, no) => ac.decodeAudioData(b.slice(0), ok, no)).catch(() => null); if (!buf || src) return;
  src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = LOOP[0]; src.loopEnd = LOOP[1]; src.connect(gain); src.start(); setVol(muted ? 0 : .6, 1.2); }
$('#snd').onclick = () => { if (!gain) { muted = false; music(); return; } muted = !muted; if (!muted) ac.resume(); setVol(muted ? 0 : .6, .35); icon(); };
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); }); addEventListener('pointerdown', getTune, {once: true, passive: true}); icon();

/* ---------- flow ---------- */
const view = (v) => { mode = v; document.body.dataset.view = v; $('#form').hidden = v === 'result'; $('#result').hidden = $('#bar').hidden = v !== 'result'; };
const KT = (s) => s.replace(/사주/g, '<span lang="ko">사주</span>');
function fill(r) {
  const st = D.stem[r.s], p = PAL[r.col], css = document.documentElement.style; ['--hi', '--mid', '--lo', '--txt'].forEach((n, i) => css.setProperty(n, p[i]));
  $('#title').textContent = r.es; $('#sub').innerHTML = `<span class="ko" lang="ko">${r.ko}</span>`; const b = BR[r.a]; $('#yname').textContent = `${st[0]}${b[0]}년`;
  const s0 = D.seollal[r.Y], e = new Date(Date.UTC(r.Y + 1, Math.floor(D.seollal[r.Y + 1] / 100) - 1, D.seollal[r.Y + 1] % 100) - 864e5); $('#yrange').innerHTML = `Del ${day(s0, r.Y)}<br>al ${day((e.getUTCMonth() + 1) * 100 + e.getUTCDate(), r.Y + 1)}`;
  const A = $('#tStem').children, Z = $('#tAnim').children; A[0].textContent = st[0]; A[1].textContent = st[1]; A[2].textContent = `${st[3][0].toUpperCase()}${st[3].slice(1)}, ${r.col}`; Z[0].textContent = b[0]; Z[1].textContent = b[1]; Z[2].textContent = ES[r.a];
  $('#rStem').innerHTML = `<b><span lang="ko">${st[0]}</span> es ${st[2]}.</b> ${st[4]}`; $('#rText').innerHTML = KT(D.text[r.c]);
  const n = $('#note'); n.hidden = !r.m || r.m > 2; if (!n.hidden) { const S = D.seollal[r.y], md = r.m * 100 + r.d, w = md < S ? `Naciste antes del Año Nuevo coreano, que en ${r.y} fue el ${day(S)}. Por eso tu año es ${r.Y}.` : md === S ? `Naciste justo el día del Año Nuevo coreano de ${r.y}. Por eso tu año es ${r.Y}.` : `Naciste después del Año Nuevo coreano, que en ${r.y} fue el ${day(S)}. Por eso tu año es ${r.Y}.`, o = info(r.saju);
    n.innerHTML = `<p>${w}</p>` + (r.saju !== r.Y ? `<p>Ojo: en el <span lang="ko">사주</span> el año empieza con <span lang="ko">입춘</span>, hacia el 4 de febrero. Ahí cuentas como ${o.es.toLowerCase()}.</p>` : ''); } }
async function go(r) {
  document.activeElement?.blur(); res = r; file = null; $('#share').disabled = true; view('spin'); $('#title').textContent = 'Tu animal es…'; $('#sub').textContent = ''; scrollTo({top: 0}); t0 = performance.now(); hops = [.3]; waves = [1.1];
  try { const [P] = await Promise.all([loadPet(r.name, r.col), Promise.all(AN.map(async (n, i) => { sil[i] = await pic(`sil_${n}.webp`); })), new Promise((k) => setTimeout(k, SPIN * 1000 + 150))]); if (res !== r) return; fill(r); me = P; me0 = performance.now(); view('result'); file = await story(r, P); $('#share').disabled = false; }
  catch (e) { if (res === r) { home(); $('#err').textContent = 'No se ha podido cargar. Comprueba tu conexión.'; } } }
const H1 = $('#title').innerHTML, H2 = $('#sub').innerHTML;
const home = () => { res = null; me = null; view('form'); $('#title').innerHTML = H1; $('#sub').innerHTML = H2; t0 = performance.now(); scrollTo({top: 0}); history.replaceState(null, '', location.pathname); };
$('#again').onclick = home; MES.forEach((m, i) => $('#m').add(new Option(m, i + 1)));
for (const id of ['#d', '#y']) $(id).addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); $('#err').textContent = ''; }); $('#m').onchange = () => { $('#err').textContent = ''; if (!$('#y').value) $('#y').focus(); };
$('#form').onsubmit = (e) => { e.preventDefault(); const [d, m, y] = ['#d', '#m', '#y'].map((s) => +$(s).value), w = check(y, m, d); $('#err').textContent = w; if (!w) { music(); go(reading(y, m, d)); } };
addEventListener('resize', size); size(); requestAnimationFrame(draw);
Promise.all([['tiger', 'negro'], ['sheep', 'rojo'], ['rabbit', 'blanco']].map((x) => loadPet(...x))).then((p) => { pets = p; t0 = performance.now(); }).catch(() => {});
const q = +new URLSearchParams(location.search).get('r'); if (q >= 1919 && q <= 2027 && D.seollal[q + 1]) go(info(q));   // opened from the app's browser: same result, only the animal year travels
