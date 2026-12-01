// ============================================================
// Engine: math, easing, camera, text, effects, phone UI
// "What If You Travelled 1000 Years Into The Past With A Smartphone?"
// ============================================================
'use strict';
const W = 1920, H = 1080, FPS = 24;
const TAU = Math.PI * 2;

// ---------- math ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeIn = t => t * t * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeOutElastic = t => (t === 0 || t === 1) ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1;
const easeOutBounce = x => {
  const n1 = 7.5625, d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};
// keyframe interpolation: keys = [[t, value], ...]
function kf(t, keys, ease = easeInOut) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const e = ease(seg(t, t0, t1));
      if (Array.isArray(v0)) return v0.map((v, j) => lerp(v, v1[j], e));
      return lerp(v0, v1, e);
    }
  }
  return keys[keys.length - 1][1];
}
// deterministic pseudo random
function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function noise1(x) { const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }

// ---------- camera ----------
const CAM = { x: W / 2, y: H / 2, z: 1, r: 0, sx: 0, sy: 0 };
function camera(ctx, x, y, z = 1, r = 0, shake = 0, t = 0) {
  CAM.x = x; CAM.y = y; CAM.z = z; CAM.r = r;
  CAM.sx = shake ? noise1(t * 30) * shake : 0;
  CAM.sy = shake ? noise1(t * 30 + 99) * shake : 0;
  ctx.translate(W / 2 + CAM.sx, H / 2 + CAM.sy);
  ctx.rotate(r);
  ctx.scale(z, z);
  ctx.translate(-x, -y);
}
function toScreen(x, y) {
  let dx = (x - CAM.x) * CAM.z, dy = (y - CAM.y) * CAM.z;
  const c = Math.cos(CAM.r), s = Math.sin(CAM.r);
  return [W / 2 + CAM.sx + dx * c - dy * s, H / 2 + CAM.sy + dx * s + dy * c];
}

// ---------- shapes ----------
function rrect(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); }
function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, TAU); }
function fillStroke(ctx, fill, lw = 6, stroke = '#111') {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
}
function poly(ctx, pts, close = true) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
function line(ctx, x1, y1, x2, y2, lw, col = '#111') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
}
function glow(ctx, col, blur) { ctx.shadowColor = col; ctx.shadowBlur = blur; }
function noGlow(ctx) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; }
function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

// ---------- text ----------
const FONT_TITLE = '"Luckiest Guy", "Inter Display Black", sans-serif';
const FONT_BODY = '"Fredoka", "Inter", sans-serif';
function outlinedText(ctx, txt, x, y, size, fill = '#fff', stroke = '#111', lw = null, font = FONT_TITLE, align = 'center') {
  ctx.save();
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lw == null ? size * 0.18 : lw;
  ctx.strokeStyle = stroke;
  ctx.strokeText(txt, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(txt, x, y);
  ctx.restore();
}
function wrapLines(ctx, text, maxW) {
  const out = [];
  text.split('\n').forEach(par => {
    const words = par.split(' '); let cur = '';
    words.forEach(w => {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { out.push(cur); cur = w; } else cur = test;
    });
    out.push(cur);
  });
  return out;
}
// speech bubble in SCREEN space. tail points to (tx,ty). appear 0..1
function bubble(ctx, x, y, text, o = {}) {
  const a = o.appear == null ? 1 : o.appear;
  if (a <= 0) return;
  const size = o.size || 50;
  const maxW = o.maxW || 620;
  ctx.save();
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  const lines = wrapLines(ctx, text, maxW);
  const lw = Math.max(...lines.map(l => ctx.measureText(l).width));
  const bw = lw + size * 1.4, bh = lines.length * size * 1.22 + size * 0.9;
  const sc = easeOutBack(clamp(a));
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  const shout = o.shout, think = o.think;
  ctx.lineWidth = 7; ctx.strokeStyle = '#111'; ctx.fillStyle = o.fill || '#fff';
  // tail
  if (o.tx != null && !think) {
    const tx = (o.tx - x) / sc, ty = (o.ty - y) / sc;
    const ang = Math.atan2(ty, tx);
    const bx = Math.cos(ang) * Math.min(bw, bh) * 0.25, by = Math.sin(ang) * bh * 0.3;
    const px = -Math.sin(ang) * 22, py = Math.cos(ang) * 22;
    poly(ctx, [[bx + px, by + py], [tx * 0.85, ty * 0.85], [bx - px, by - py]]);
    ctx.fill(); ctx.stroke();
  }
  if (shout) {
    const n = 18; const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const an = i / (n * 2) * TAU; const rr = i % 2 ? 1.0 : 1.22;
      pts.push([Math.cos(an) * bw * 0.62 * rr, Math.sin(an) * bh * 0.72 * rr]);
    }
    poly(ctx, pts); ctx.fill(); ctx.stroke();
  } else if (think) {
    const bumps = 12;
    ctx.beginPath();
    for (let i = 0; i < bumps; i++) {
      const an = i / bumps * TAU;
      ctx.moveTo(Math.cos(an) * bw * 0.5 + bh * 0.3, Math.sin(an) * bh * 0.55);
      ctx.arc(Math.cos(an) * bw * 0.5, Math.sin(an) * bh * 0.55, bh * 0.3, 0, TAU);
    }
    ctx.fill(); ctx.stroke();
    ellipse(ctx, 0, 0, bw * 0.5, bh * 0.55); ctx.fill();
    if (o.tx != null) {
      const tx = (o.tx - x) / sc, ty = (o.ty - y) / sc;
      [0.55, 0.72, 0.86].forEach((f, i) => { circle(ctx, tx * f, ty * f, 16 - i * 4); ctx.fill(); ctx.stroke(); });
    }
  } else {
    rrect(ctx, -bw / 2, -bh / 2, bw, bh, size * 0.7); ctx.fill(); ctx.stroke();
    // cover tail seam
    if (o.tx != null) {
      ctx.fillStyle = o.fill || '#fff';
      const tx = (o.tx - x) / sc, ty = (o.ty - y) / sc; const ang = Math.atan2(ty, tx);
      const bx = Math.cos(ang) * Math.min(bw, bh) * 0.25, by = Math.sin(ang) * bh * 0.3;
      const px = -Math.sin(ang) * 18, py = Math.cos(ang) * 18;
      poly(ctx, [[bx + px, by + py], [tx * 0.8, ty * 0.8], [bx - px, by - py]]); ctx.fill();
    }
  }
  ctx.fillStyle = o.color || '#111';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // typewriter reveal
  const chars = o.typing == null ? 1e9 : Math.floor(o.typing * text.length);
  let shown = 0;
  lines.forEach((l, i) => {
    const vis = l.slice(0, Math.max(0, chars - shown)); shown += l.length + 1;
    const ly = (i - (lines.length - 1) / 2) * size * 1.22;
    ctx.textAlign = 'left';
    ctx.fillText(vis, -ctx.measureText(l).width / 2, ly + size * 0.04);
  });
  ctx.restore();
}
// timed bubble helper: shows between t0..t1 with pop in/out
function sayAt(ctx, lt, t0, t1, wx, wy, text, o = {}) {
  if (lt < t0 || lt > t1 + 0.2) return;
  const [sx, sy] = toScreen(wx, wy);
  const appear = lt > t1 ? 1 - seg(lt, t1, t1 + 0.2) : seg(lt, t0, t0 + 0.25);
  const bx = o.bx != null ? o.bx : sx + (o.dx || 0), by = o.by != null ? o.by : sy + (o.dy || -170);
  bubble(ctx, clamp(bx, 360, W - 360), clamp(by, 120, H - 120), text,
    Object.assign({ tx: sx, ty: sy, appear, typing: seg(lt, t0 + 0.05, t0 + 0.05 + Math.min(1.2, text.length * 0.02)) }, o));
}
// big comic "pow" text (screen space)
function popText(ctx, lt, t0, t1, x, y, txt, size = 130, fill = '#ffd400', rot = -0.06) {
  if (lt < t0 || lt > t1) return;
  const a = seg(lt, t0, t0 + 0.3), out = seg(lt, t1 - 0.25, t1);
  const sc = easeOutBack(a) * (1 - out * 0.3);
  ctx.save(); ctx.globalAlpha = 1 - out;
  ctx.translate(x, y); ctx.rotate(rot + Math.sin(lt * 8) * 0.015); ctx.scale(sc, sc);
  outlinedText(ctx, txt, 0, 6, size, '#111', '#111', size * 0.24);
  outlinedText(ctx, txt, 0, 0, size, fill, '#111', size * 0.16);
  ctx.restore();
}

// ---------- effects ----------
function speedLines(ctx, cx, cy, t, n = 40, col = 'rgba(255,255,255,0.55)', inner = 380) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = hash(i * 3.1) * TAU;
    const ph = (t * 3 + hash(i)) % 1;
    const r0 = inner + ph * 400, r1 = r0 + 200 + hash(i * 7) * 300;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.strokeStyle = col; ctx.lineWidth = 3 + hash(i * 9) * 8; ctx.stroke();
  }
  ctx.restore();
}
function hSpeedLines(ctx, t, dir = 1, col = 'rgba(255,255,255,0.5)') {
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const y = hash(i * 1.7) * H;
    const len = 200 + hash(i * 2.3) * 500;
    const x = ((hash(i * 5.1) * W * 2 - t * 2600 * dir) % (W * 2) + W * 2) % (W * 2) - W * 0.5;
    line(ctx, x, y, x + len, y, 3 + hash(i) * 5, col);
  }
  ctx.restore();
}
function sparkle(ctx, x, y, r, col = '#fff', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU, rr = i % 2 ? r * 0.25 : r;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fillStyle = col; glow(ctx, col, r); ctx.fill();
  ctx.restore();
}
function sweatDrop(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -28);
  ctx.bezierCurveTo(14, -6, 18, 6, 0, 14); ctx.bezierCurveTo(-18, 6, -14, -6, 0, -28);
  fillStroke(ctx, '#7fd4ff', 4);
  ellipse(ctx, -4, 2, 3, 6); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
function emote(ctx, x, y, kind, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (kind === '!' || kind === '?' || kind === '!?') {
    outlinedText(ctx, kind, 0, 0, 110, kind === '?' ? '#7fd4ff' : '#ffd400', '#111', 18);
  } else if (kind === 'anger') {
    ctx.strokeStyle = '#e3262e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * TAU / 4 + 0.4);
      ctx.beginPath(); ctx.moveTo(8, -8); ctx.quadraticCurveTo(26, -8, 26, -26); ctx.stroke();
      ctx.restore();
    }
  } else if (kind === 'heart') {
    ctx.beginPath(); ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-40, -10, -20, -40, 0, -18); ctx.bezierCurveTo(20, -40, 40, -10, 0, 18);
    fillStroke(ctx, '#ff4f7a', 5);
  } else if (kind === 'stars') {
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + i * TAU / 3;
      sparkle(ctx, Math.cos(a) * 60, Math.sin(a) * 18, 18, '#ffd400', t * 3);
    }
  } else if (kind === 'zz') {
    outlinedText(ctx, 'z', 0, 0, 50, '#fff', '#111', 8);
    outlinedText(ctx, 'Z', 30, -40, 70, '#fff', '#111', 10);
  }
  ctx.restore();
}
function musicNote(ctx, x, y, s, col, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 16, 12, -0.4); fillStroke(ctx, col, 4);
  ellipse(ctx, 44, -10, 16, 12, -0.4); fillStroke(ctx, col, 4);
  ctx.beginPath(); ctx.moveTo(13, -4); ctx.lineTo(13, -62); ctx.lineTo(57, -72); ctx.lineTo(57, -14);
  ctx.lineWidth = 12; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
  ctx.restore();
}
function vignette(ctx, strength = 0.55, col = '0,0,0') {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function flash(ctx, a, col = '255,255,255') { if (a > 0) { ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0, 0, W, H); } }
function letterbox(ctx, a) { if (a <= 0) return; const h = 90 * a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); }
function dustPuff(ctx, x, y, p, s = 1, col = 'rgba(220,200,160,') {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    const r = (20 + 90 * easeOut(p)) * s;
    circle(ctx, x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 0.5, (26 - 14 * p) * s);
    ctx.fillStyle = col + (0.85 * (1 - p)) + ')'; ctx.fill();
  }
}
function impactStar(ctx, x, y, r, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); fillStroke(ctx, col, 6); ctx.restore();
}

// ---------- time portal ----------
function portal(ctx, x, y, r, t, open = 1) {
  if (open <= 0) return;
  const R = r * open;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = radial(ctx, 0, 0, R * 1.6, [[0, 'rgba(160,240,255,0.9)'], [0.45, 'rgba(40,140,255,0.55)'], [1, 'rgba(20,60,255,0)']]);
  circle(ctx, 0, 0, R * 1.6); ctx.fill();
  ctx.fillStyle = radial(ctx, 0, 0, R, [[0, '#eaffff'], [0.25, '#7fe8ff'], [0.6, '#1d7bff'], [1, '#0a1f8a']]);
  circle(ctx, 0, 0, R); ctx.fill();
  // spiral arms
  ctx.globalCompositeOperation = 'lighter';
  for (let arm = 0; arm < 6; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const f = i / 60;
      const a = arm * TAU / 6 + t * 3 + f * 5.5;
      const rr = R * (1 - f) * 0.98;
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.strokeStyle = `rgba(190,250,255,${0.55})`; ctx.lineWidth = R * 0.06; ctx.stroke();
  }
  for (let i = 0; i < 40; i++) {
    const a = hash(i) * TAU + t * (1.5 + hash(i * 2) * 2);
    const ph = (t * 0.7 + hash(i * 5)) % 1;
    const rr = R * (1.25 - ph);
    circle(ctx, Math.cos(a) * rr, Math.sin(a) * rr, 3 + hash(i * 3) * 6);
    ctx.fillStyle = `rgba(220,255,255,${ph})`; ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineWidth = 10; ctx.strokeStyle = '#bff6ff'; glow(ctx, '#5fd8ff', 40);
  circle(ctx, 0, 0, R); ctx.stroke();
  ctx.restore();
}
// electric blue energy crackle
function energyBolts(ctx, x, y, r, t, n = 6, col = '#9ff4ff') {
  ctx.save(); glow(ctx, '#3fc8ff', 25); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const ft = Math.floor(t * 12);
  for (let i = 0; i < n; i++) {
    const a = hash(i + ft * 13) * TAU; let px = x, py = y;
    ctx.beginPath(); ctx.moveTo(px, py);
    for (let k = 1; k <= 6; k++) {
      const rr = r * k / 6;
      px = x + Math.cos(a) * rr + (hash(i * 7 + k + ft) - 0.5) * 30;
      py = y + Math.sin(a) * rr + (hash(i * 9 + k + ft) - 0.5) * 30;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- smartphone ----------
// draws phone centred at (0,0) after transform; w,h phone size; scr = screen state
function drawPhone(ctx, x, y, w, h, rot, scr = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const glowA = scr.mode === 'black' ? 0 : (scr.glow == null ? 1 : scr.glow);
  if (glowA > 0) {
    ctx.fillStyle = radial(ctx, 0, 0, h * 1.4, [[0, `rgba(170,220,255,${0.45 * glowA})`], [1, 'rgba(170,220,255,0)']]);
    circle(ctx, 0, 0, h * 1.4); ctx.fill();
  }
  rrect(ctx, -w / 2, -h / 2, w, h, w * 0.16); fillStroke(ctx, '#20232b', Math.max(2, w * 0.05));
  const m = w * 0.07;
  ctx.save();
  rrect(ctx, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, w * 0.1); ctx.clip();
  drawScreen(ctx, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, scr);
  ctx.restore();
  // camera notch
  circle(ctx, 0, -h / 2 + m * 2.2, w * 0.035); ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
}
function statusBar(ctx, x, y, w, h, scr) {
  const u = w / 100;
  ctx.fillStyle = scr.dark === false ? '#222' : '#fff';
  ctx.font = `700 ${6 * u}px ${FONT_BODY}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText(scr.clock || '9:41', x + 6 * u, y + 7 * u);
  // signal bars (crossed if no signal)
  const bx = x + 50 * u, by = y + 9.5 * u;
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = scr.signal ? 1 : 0.3;
    ctx.fillRect(bx + i * 3 * u, by - (2 + i * 1.6) * u, 2 * u, (2 + i * 1.6) * u);
  }
  ctx.globalAlpha = 1;
  if (!scr.signal) { line(ctx, bx - 1 * u, by - 7 * u, bx + 12 * u, by + 1 * u, 1.4 * u, '#ff3b3b'); }
  // wifi
  const wx = x + 69 * u, wy = y + 10 * u;
  ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.4 * u; ctx.globalAlpha = scr.wifi ? 1 : 0.3;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(wx, wy, i * 2.2 * u, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (!scr.wifi) line(ctx, wx - 6 * u, wy - 7 * u, wx + 6 * u, wy + 1 * u, 1.4 * u, '#ff3b3b');
  // battery
  const bat = scr.battery == null ? 87 : scr.battery;
  const btx = x + 78 * u, bty = y + 4.5 * u;
  ctx.strokeStyle = scr.dark === false ? '#222' : '#fff'; ctx.lineWidth = 0.9 * u;
  rrect(ctx, btx, bty, 14 * u, 6 * u, 1.2 * u); ctx.stroke();
  ctx.fillStyle = bat <= 15 ? '#ff3b3b' : (bat <= 30 ? '#ffb400' : '#4cd964');
  ctx.fillRect(btx + 1 * u, bty + 1 * u, 12 * u * bat / 100, 4 * u);
  ctx.fillStyle = scr.dark === false ? '#222' : '#fff';
  ctx.font = `700 ${4.2 * u}px ${FONT_BODY}`; ctx.textAlign = 'right';
  ctx.fillText(Math.round(bat) + '%', btx - 1 * u, bty + 3.2 * u);
}
function appIcon(ctx, x, y, s, col, glyph) {
  rrect(ctx, x, y, s, s, s * 0.25); ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 ${s * 0.55}px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(glyph, x + s / 2, y + s * 0.54);
}
function drawScreen(ctx, x, y, w, h, scr) {
  const u = w / 100, mode = scr.mode || 'home', t = scr.t || 0;
  if (mode === 'black') { ctx.fillStyle = '#05060a'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(255,255,255,0.06)'; poly(ctx, [[x + w * 0.6, y], [x + w, y], [x + w, y + h * 0.3]]); ctx.fill(); return; }
  if (mode === 'feed') {
    ctx.fillStyle = '#f3f4f8'; ctx.fillRect(x, y, w, h);
    const off = (t * 60 * u) % (60 * u);
    for (let i = -1; i < 6; i++) {
      const cy = y + 16 * u + i * 60 * u - off;
      rrect(ctx, x + 5 * u, cy, w - 10 * u, 52 * u, 4 * u); ctx.fillStyle = '#fff'; ctx.fill();
      const hue = (hash(Math.floor(i + t)) * 360) | 0;
      rrect(ctx, x + 8 * u, cy + 12 * u, w - 16 * u, 32 * u, 3 * u); ctx.fillStyle = `hsl(${hue},70%,65%)`; ctx.fill();
      circle(ctx, x + 12 * u, cy + 6 * u, 3.5 * u); ctx.fillStyle = `hsl(${hue + 90},60%,55%)`; ctx.fill();
      ctx.fillStyle = '#ccc'; ctx.fillRect(x + 18 * u, cy + 4.5 * u, 30 * u, 3 * u);
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, w, 14 * u);
    statusBar(ctx, x, y, w, h, Object.assign({ signal: true, wifi: true, dark: false }, scr));
    return;
  }
  // dark gradient wallpaper
  ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#1b2a6b'], [0.6, '#3a1d6e'], [1, '#0d1030']]);
  ctx.fillRect(x, y, w, h);
  if (mode === 'home' || mode === 'nowifi' || mode === 'battery') {
    ctx.save(); ctx.globalAlpha = 0.5;
    ctx.fillStyle = radial(ctx, x + w * 0.7, y + h * 0.3, w * 0.8, [[0, '#ff4fa0'], [1, 'rgba(255,79,160,0)']]);
    ctx.fillRect(x, y, w, h); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${20 * u}px ${FONT_BODY}`; ctx.fillText(scr.clock || '9:41', x + w / 2, y + h * 0.2);
    ctx.font = `400 ${5 * u}px ${FONT_BODY}`; ctx.fillText(scr.date || 'Tuesday, 1 December', x + w / 2, y + h * 0.2 + 15 * u);
    const cols = ['#ff5f57', '#4cd964', '#5ac8fa', '#ffcc00', '#af52de', '#ff9500', '#34c759', '#007aff'];
    const gl = ['♪', '☎', '✉', '☀', '★', '⌚', '✓', '⚙'];
    for (let i = 0; i < 8; i++) appIcon(ctx, x + (10 + (i % 4) * 21) * u, y + h * 0.55 + Math.floor(i / 4) * 24 * u, 16 * u, cols[i], gl[i]);
    if (mode === 'nowifi') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y, w, h);
      rrect(ctx, x + 8 * u, y + h * 0.3, w - 16 * u, 56 * u, 6 * u); ctx.fillStyle = '#fff'; ctx.fill();
      // wifi symbol with slash
      const wx = x + w / 2, wy = y + h * 0.3 + 30 * u;
      ctx.strokeStyle = '#888'; ctx.lineWidth = 3 * u;
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(wx, wy, i * 6 * u, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); }
      circle(ctx, wx, wy, 2 * u); ctx.fillStyle = '#888'; ctx.fill();
      line(ctx, wx - 16 * u, wy - 22 * u, wx + 16 * u, wy + 4 * u, 3.5 * u, '#ff3b3b');
      ctx.fillStyle = '#222'; ctx.font = `700 ${8 * u}px ${FONT_BODY}`; ctx.fillText('No Wi-Fi', wx, wy + 12 * u);
      ctx.font = `400 ${4.5 * u}px ${FONT_BODY}`; ctx.fillStyle = '#666'; ctx.fillText('No networks found', wx, wy + 20 * u);
    }
    if (mode === 'battery') {
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x, y, w, h);
      const bat = scr.battery;
      const bx = x + 18 * u, by = y + h * 0.36, bw = 64 * u, bh = 30 * u;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * u; rrect(ctx, bx, by, bw, bh, 5 * u); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw, by + bh * 0.3, 4 * u, bh * 0.4);
      const col = bat <= 15 ? '#ff3b3b' : bat <= 30 ? '#ffb400' : '#4cd964';
      const blink = bat <= 15 ? (Math.sin(t * 14) > 0 ? 1 : 0.35) : 1;
      ctx.globalAlpha = blink; ctx.fillStyle = col;
      rrect(ctx, bx + 3 * u, by + 3 * u, Math.max(2 * u, (bw - 6 * u) * bat / 100), bh - 6 * u, 3 * u); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = col; ctx.font = `700 ${22 * u}px ${FONT_BODY}`; ctx.textAlign = 'center';
      ctx.fillText(Math.round(bat) + '%', x + w / 2, by + bh + 26 * u);
      if (bat <= 15) { ctx.font = `700 ${6 * u}px ${FONT_BODY}`; ctx.fillStyle = '#fff'; ctx.fillText('LOW BATTERY', x + w / 2, by - 10 * u); }
    }
  } else if (mode === 'flashlight') {
    ctx.fillStyle = '#0b0b10'; ctx.fillRect(x, y, w, h);
    const on = scr.on ? 1 : 0;
    circle(ctx, x + w / 2, y + h * 0.5, 22 * u); ctx.fillStyle = on ? '#fff' : '#333'; if (on) glow(ctx, '#fff', 30 * u); ctx.fill(); noGlow(ctx);
    ctx.fillStyle = on ? '#111' : '#ddd'; ctx.font = `700 ${16 * u}px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚡', x + w / 2, y + h * 0.5);
    ctx.fillStyle = '#fff'; ctx.font = `700 ${6 * u}px ${FONT_BODY}`; ctx.fillText(on ? 'Flashlight ON' : 'Flashlight', x + w / 2, y + h * 0.72);
  } else if (mode === 'music') {
    ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#ff2d87'], [1, '#5b16b8']]); ctx.fillRect(x, y, w, h);
    rrect(ctx, x + 14 * u, y + h * 0.16, w - 28 * u, w - 28 * u, 6 * u); ctx.fillStyle = '#111'; ctx.fill();
    // album art equalizer
    for (let i = 0; i < 9; i++) {
      const bh = (0.25 + 0.75 * Math.abs(Math.sin(t * 9 + i * 1.3))) * 50 * u;
      ctx.fillStyle = `hsl(${i * 40 + t * 120},90%,60%)`;
      ctx.fillRect(x + 20 * u + i * 7 * u, y + h * 0.16 + (w - 28 * u) - 6 * u - bh, 5 * u, bh);
    }
    ctx.fillStyle = '#fff'; ctx.font = `700 ${7 * u}px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PARTY MIX 2026', x + w / 2, y + h * 0.68);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 12 * u, y + h * 0.75, w - 24 * u, 1.5 * u);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 12 * u, y + h * 0.75, (w - 24 * u) * ((t * 0.05) % 1), 1.5 * u);
    ctx.font = `700 ${12 * u}px ${FONT_BODY}`; ctx.fillText('⏮  ❚❚  ⏭', x + w / 2, y + h * 0.85);
  } else if (mode === 'calc') {
    ctx.fillStyle = '#111'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff'; ctx.font = `400 ${(scr.display || '0').length > 7 ? 13 * u : 17 * u}px ${FONT_BODY}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(scr.display || '0', x + w - 8 * u, y + h * 0.27);
    const keys = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '=', ''];
    for (let i = 0; i < 20; i++) {
      if (!keys[i]) continue;
      const kx = x + 6 * u + (i % 4) * 22 * u, ky = y + h * 0.4 + Math.floor(i / 4) * 21 * u;
      const op = i % 4 === 3 || keys[i] === '=';
      circle(ctx, kx + 9 * u, ky + 9 * u, 9 * u);
      ctx.fillStyle = scr.press === keys[i] ? '#fff' : (op ? '#ff9500' : (i < 4 ? '#a5a5a5' : '#333')); ctx.fill();
      ctx.fillStyle = i < 4 && !op ? '#111' : '#fff'; ctx.font = `700 ${8 * u}px ${FONT_BODY}`; ctx.textAlign = 'center';
      ctx.fillText(keys[i], kx + 9 * u, ky + 9.5 * u);
    }
  } else if (mode === 'camera' || mode === 'selfie') {
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
    if (scr.drawPhoto) { ctx.save(); scr.drawPhoto(ctx, x, y, w, h); ctx.restore(); }
    if (mode === 'camera') {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y + h - 26 * u, w, 26 * u);
      circle(ctx, x + w / 2, y + h - 13 * u, 9 * u); ctx.fillStyle = '#fff'; ctx.fill();
      circle(ctx, x + w / 2, y + h - 13 * u, 7 * u); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2 * u; ctx.stroke();
      ctx.fillStyle = '#ffd400'; ctx.font = `700 ${5 * u}px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.fillText('⚡ FLASH ON', x + w / 2, y + 22 * u);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y + h - 18 * u, w, 18 * u);
      ctx.fillStyle = '#fff'; ctx.font = `700 ${5 * u}px ${FONT_BODY}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('Photos  ·  1026 AD', x + 6 * u, y + h - 9 * u);
    }
  }
  statusBar(ctx, x, y, w, h, scr);
}

// rounded "thought/ui" panel for title cards
function titleCard(ctx, lt, dur, top, main, sub) {
  const a = seg(lt, 0, 0.6), o = seg(lt, dur - 0.5, dur);
  ctx.save(); ctx.globalAlpha = 1 - o;
  const sc = easeOutBack(a);
  ctx.translate(W / 2, H / 2); ctx.scale(sc, sc);
  if (top) outlinedText(ctx, top, 0, -150, 64, '#7fe8ff', '#111', 14);
  outlinedText(ctx, main, 0, 0, 170, '#ffd400', '#111', 30);
  if (sub) outlinedText(ctx, sub, 0, 140, 60, '#fff', '#111', 12);
  ctx.restore();
}
