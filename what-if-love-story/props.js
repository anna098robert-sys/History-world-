// ============================================================
// WHAT IF… You Met the Love of Your Life Twice?
// Cast styles (June, Max, officiant) + romantic environments & props
// (builds on ../animation/engine.js, characters.js, backgrounds.js)
// ============================================================
'use strict';

// ---------- cast ----------
const JUNE_YEL = '#e9b62b', JUNE_YEL_D = '#c08d12';
function juneHairBack(ctx, R, t) {
  const sw = Math.sin(t * 1.6) * 0.04;
  ctx.beginPath();
  ctx.moveTo(-1.02 * R, -0.5 * R);
  ctx.bezierCurveTo(-1.35 * R, 0.4 * R, -1.05 * R, 1.0 * R, (-1.3 + sw) * R, 1.75 * R);
  ctx.quadraticCurveTo(-0.9 * R, 1.95 * R, -0.55 * R, 1.7 * R);
  ctx.quadraticCurveTo(0, 1.9 * R, 0.55 * R, 1.7 * R);
  ctx.quadraticCurveTo(0.9 * R, 1.95 * R, (1.3 + sw) * R, 1.75 * R);
  ctx.bezierCurveTo(1.05 * R, 1.0 * R, 1.35 * R, 0.4 * R, 1.02 * R, -0.5 * R);
  ctx.closePath();
  fillStroke(ctx, '#6b2f22', 7, '#000');
  ctx.strokeStyle = '#8f4532'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  [[-1.1, 0.2, -1.15, 1.4], [1.1, 0.2, 1.15, 1.4], [-0.95, 0.6, -0.8, 1.6], [0.95, 0.6, 0.8, 1.6]].forEach(([a, b, c, d]) => {
    ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo((a + c) / 2 * R + 14, (b + d) / 2 * R, c * R, d * R); ctx.stroke(); });
}
const JUNE_HAIR = [
  ['M', -1.1, 0.25], ['Q', -1.18, -0.95, -0.4, -1.27], ['Q', 0.2, -1.47, 0.82, -1.06], ['Q', 1.2, -0.7, 1.1, 0.25],
  ['L', 0.95, 0.2], ['Q', 0.93, -0.36, 0.62, -0.56], ['Q', 0.3, -0.24, -0.12, -0.34], ['Q', -0.46, -0.42, -0.62, -0.64],
  ['Q', -0.9, -0.42, -0.93, 0.22]
];
function juneClip(ctx, R) { ctx.save(); ctx.translate(0.6 * R, -0.78 * R); ctx.rotate(-0.5); rrect(ctx, -16, -7, 32, 14, 6); fillStroke(ctx, '#ffcf3a', 4); ctx.restore(); }
function juneCoat(ctx, shY, hipY, f, OL) {
  ctx.beginPath();
  ctx.moveTo(-48, shY); ctx.quadraticCurveTo(0, shY - 12, 48, shY);
  ctx.quadraticCurveTo(66, -100, 74, -14); ctx.quadraticCurveTo(0, -4, -74, -14);
  ctx.quadraticCurveTo(-66, -100, -48, shY); ctx.closePath();
  fillStroke(ctx, JUNE_YEL, OL);
  ctx.save(); ctx.clip(); ctx.fillStyle = JUNE_YEL_D; ctx.globalAlpha = 0.5; ctx.fillRect(f > 0 ? -80 : 40, shY - 20, 40, 200); ctx.restore();
  line(ctx, 0, shY + 10, 0, -14, 4, 'rgba(0,0,0,0.35)');
  [-120, -92, -64].forEach(by => { circle(ctx, 10, by, 5); fillStroke(ctx, '#8a5a12', 3); });
  line(ctx, -64, -96, 64, -96, 7, JUNE_YEL_D);
  // scarf
  ctx.beginPath(); ctx.ellipse(0, shY + 2, 56, 18, 0, 0, TAU); fillStroke(ctx, '#f6efe2', 6);
  ctx.beginPath(); ctx.moveTo(18, shY + 10); ctx.quadraticCurveTo(30, shY + 50, 20, shY + 74); ctx.lineTo(36, shY + 70); ctx.quadraticCurveTo(42, shY + 40, 34, shY + 8); fillStroke(ctx, '#f6efe2', 5);
  ellipse(ctx, 0, shY - 2, 34, 11); fillStroke(ctx, '#0b0b0d', 4);
}
function juneDress(ctx, shY, hipY, f, OL) {
  ctx.beginPath();
  ctx.moveTo(-40, shY); ctx.quadraticCurveTo(0, shY - 10, 40, shY);
  ctx.quadraticCurveTo(52, -110, 36, -96); ctx.quadraticCurveTo(110, -20, 96, 4); ctx.quadraticCurveTo(0, 18, -96, 4);
  ctx.quadraticCurveTo(-110, -20, -36, -96); ctx.quadraticCurveTo(-52, -110, -40, shY); ctx.closePath();
  fillStroke(ctx, '#fbf8f2', OL);
  ctx.strokeStyle = 'rgba(160,150,170,0.45)'; ctx.lineWidth = 3;
  [-50, -20, 20, 50].forEach(x => { ctx.beginPath(); ctx.moveTo(x * 0.4, -96); ctx.quadraticCurveTo(x, -50, x * 1.6, 2); ctx.stroke(); });
  line(ctx, -38, -98, 38, -98, 6, '#f0e2b0');
  ellipse(ctx, 0, shY - 2, 30, 10); fillStroke(ctx, '#0b0b0d', 4);
}
function veilBack(ctx, R, t) { juneHairBack(ctx, R, t); ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(-0.8 * R, -1.1 * R); ctx.quadraticCurveTo(-1.8 * R, 0.8 * R, -1.6 * R, 2.6 * R); ctx.lineTo(1.6 * R, 2.6 * R); ctx.quadraticCurveTo(1.8 * R, 0.8 * R, 0.8 * R, -1.1 * R); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); }
const JUNE = {
  hair: JUNE_HAIR, hairCol: '#6b2f22', strandCol: '#4a1d14', strands: [[-0.4, -1.1, -0.5, -0.66], [0.2, -1.25, 0.1, -0.4], [0.7, -0.95, 0.75, -0.6]],
  hairBack: juneHairBack, hairFront: (c, R) => juneClip(c, R), lids: { normal: [0.82, 0.92], determined: [0.55, 0.85] }, brows: { normal: [-0.3, -0.27, 0.07], determined: [-0.2, -0.3, 0.04], half: [-0.24, -0.24, 0.03] }, eyeFill: '#fff8ea', eyeGlow: 'rgba(255,196,110,0.95)', lashes: true, browW: 5,
  rimCols: ['rgba(255,180,90,0.9)', 'rgba(255,120,160,0.5)', 'rgba(255,215,120,0.9)'], torso: juneCoat, sleeve: JUNE_YEL, sleeveFull: true,
  legCol: '#2a1d24', shoeCol: '#c62828'
};
const JUNE_BRIDE = Object.assign({}, JUNE, { torso: juneDress, sleeve: '#0b0b0d', sleeveFull: false, legCol: '#0b0b0d', shoeCol: '#fbf8f2', hairBack: veilBack });
const JUNE_BRIDE_NOVEIL = Object.assign({}, JUNE_BRIDE, { hairBack: juneHairBack });

const MAX_HAIR = [
  ['M', -1.0, -0.1], ['Q', -1.1, -1.05, -0.2, -1.27], ['Q', 0.8, -1.3, 1.04, -0.42], ['L', 1.0, -0.1],
  ['Q', 0.92, -0.56, 0.5, -0.64], ['Q', 0.0, -0.58, -0.42, -0.8], ['Q', -0.8, -0.62, -0.86, -0.06]
];
function maxJacket(ctx, shY, hipY, f, OL, o) {
  const suit = o.suit;
  ctx.beginPath();
  ctx.moveTo(-54, shY); ctx.quadraticCurveTo(0, shY - 14, 54, shY);
  ctx.quadraticCurveTo(70, -112, 62, hipY + 6); ctx.quadraticCurveTo(0, hipY + 16, -62, hipY + 6);
  ctx.quadraticCurveTo(-70, -112, -54, shY); ctx.closePath();
  fillStroke(ctx, '#f4f4f4', OL);
  if (suit) { poly(ctx, [[-8, shY + 6], [8, shY + 6], [12, -100], [0, -88], [-12, -100]]); fillStroke(ctx, '#7a1f3d', 4); }
  const jc = suit ? '#1e1e26' : '#2d4a7a';
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 54, shY + 2); ctx.quadraticCurveTo(sd * 72, -112, sd * 64, hipY + 8); ctx.lineTo(sd * 24, hipY + 12); ctx.lineTo(sd * 22, -120); ctx.lineTo(sd * 14, shY + 10); ctx.closePath(); fillStroke(ctx, jc, 6);
    if (!suit) { rrect(ctx, sd * 30 - 14, -134, 28, 22, 4); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,220,150,0.6)'; ctx.stroke(); line(ctx, sd * 24, hipY + 10, sd * 22, -120, 3, 'rgba(255,220,150,0.6)'); } });
  // collar
  [-1, 1].forEach(sd => { poly(ctx, [[sd * 14, shY - 2], [sd * 48, shY + 2], [sd * 24, shY + 36]]); fillStroke(ctx, jc, 5); });
  ellipse(ctx, 0, shY - 2, 34, 11); fillStroke(ctx, '#0b0b0d', 4);
}
const MAX = {
  hair: MAX_HAIR, hairCol: '#18181c', strands: [[-0.2, -1.15, 0.3, -0.7], [0.5, -1.1, 0.8, -0.6]], glasses: true, browW: 9, lids: { normal: [0.8, 0.88] }, brows: { normal: [-0.3, -0.3, 0.05] },
  eyeFill: '#eef7ff', eyeGlow: 'rgba(120,190,255,0.95)', rimCols: ['rgba(90,160,255,0.8)', 'rgba(120,120,220,0.4)', 'rgba(90,200,255,0.8)'],
  torso: maxJacket, sleeve: '#2d4a7a', sleeveFull: true, legCol: '#1f2a40', shoeCol: '#4a2e1a'
};
const MAX_SUIT = Object.assign({}, MAX, { torso: (c, s, h, f, OL, o) => maxJacket(c, s, h, f, OL, { suit: true }), sleeve: '#1e1e26', legCol: '#1e1e26', shoeCol: '#111' });
const OFFICIANT = {
  hair: [['M', -1.0, -0.2], ['Q', -1.05, -0.8, -0.7, -0.75], ['Q', -0.5, -0.6, -0.6, -0.2], ['Z']].filter(c => c[0] !== 'Z'),
  hairCol: '#d8d8dc', strands: [], glasses: true, browW: 7, rimRB: false, torso: (c, s, h, f, OL, o) => maxJacket(c, s, h, f, OL, { suit: true }), sleeve: '#55565e', sleeveFull: true, legCol: '#55565e'
};
const ME = (style, extra) => Object.assign({ style }, extra || {});

// ---------- props ----------
function umbrella(ctx, x, y, s, rot = 0, open = 1, inside = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line(ctx, 0, 0, 0, 170, 8, '#111'); line(ctx, 0, 0, 0, 170, 4, '#c9a96a');
  ctx.beginPath(); ctx.arc(-12, 170, 12, 0, Math.PI); ctx.lineWidth = 7; ctx.strokeStyle = '#111'; ctx.stroke();
  const w = 170 * open, h = lerp(20, 90, open) * (inside ? -1 : 1);
  ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(0, -h * 1.6, w, 0);
  for (let i = 4; i >= -4; i--) { const px = i / 4 * w; ctx.quadraticCurveTo(px + w / 8, -h * 0.15, px, (i === 2 ? 30 : 0)); }
  ctx.closePath(); fillStroke(ctx, '#ffcf3a', 6);
  // the broken panel
  ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.95, 26); ctx.lineTo(w * 0.75, -h * 0.3); ctx.closePath(); fillStroke(ctx, '#e3ad1e', 4);
  for (let i = -3; i <= 3; i++) line(ctx, 0, -h * 0.85, i / 4 * w, 0, 3, 'rgba(160,110,10,0.6)');
  ctx.restore();
}
function napkin(ctx, x, y, s, rot = 0, text = true, fade = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -170, -110, 340, 220, 6); fillStroke(ctx, '#fbf9f2', 5, '#8a8a8a');
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 3; line(ctx, 0, -110, 0, 110, 3, 'rgba(0,0,0,0.08)'); line(ctx, -170, 0, 170, 0, 3, 'rgba(0,0,0,0.06)');
  for (let i = -150; i < 160; i += 20) { circle(ctx, i, -98, 3); ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fill(); }
  if (text) {
    ctx.save(); ctx.globalAlpha = 1 - fade * 0.45;
    ctx.fillStyle = '#2a4aa0'; ctx.font = `italic 700 27px "DejaVu Serif", serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.filter = fade > 0 ? `blur(${fade * 1.6}px)` : 'none';
    ['June. Friday. Sunset.', 'The Lantern Bridge.'].forEach((l, i) => ctx.fillText(l, -6, -38 + i * 48));
    ctx.font = `700 60px ${FONT_TITLE}`; ctx.fillText('!', 120, 64);
    ctx.restore();
  }
  ctx.restore();
}
function ringBox(ctx, x, y, s, open = 0, content = 'ring', t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -60, -10, 120, 70, 12); fillStroke(ctx, '#7a1f3d', 6);
  rrect(ctx, -46, -4, 92, 30, 8); ctx.fillStyle = '#4a0f22'; ctx.fill();
  if (open > 0.4) {
    if (content === 'ring') { ctx.save(); glow(ctx, '#fff6c0', 20); circle(ctx, 0, -6, 18); ctx.lineWidth = 7; ctx.strokeStyle = '#ffd54a'; ctx.stroke(); noGlow(ctx); sparkle(ctx, 4, -26, 10, '#fff', t * 3); ctx.restore(); }
    else { ctx.save(); ctx.rotate(-0.1); rrect(ctx, -36, -12, 72, 30, 3); fillStroke(ctx, '#fbf9f2', 3, '#999'); ctx.restore(); }
  }
  ctx.save(); ctx.translate(0, -10); ctx.scale(1, lerp(1, -0.85, easeInOut(clamp(open))));
  rrect(ctx, -60, -40, 120, 40, 12); fillStroke(ctx, open > 0.5 ? '#4a0f22' : '#8a2747', 6);
  ctx.restore();
  ctx.restore();
}
function sketchbook(ctx, x, y, s, rot, page) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -230, -160, 460, 320, 10); fillStroke(ctx, '#1b1b22', 7);
  rrect(ctx, -218, -150, 214, 300, 4); fillStroke(ctx, '#fbf6ea', 3);
  rrect(ctx, 4, -150, 214, 300, 4); fillStroke(ctx, '#fbf6ea', 3);
  if (page) page(ctx);
  ctx.restore();
}
function juneSketch(ctx, p = 1, bang = 0) { // pencil portrait of June on the right page + "?" "!" signature
  const prog = clamp(p);
  ctx.save(); ctx.translate(110, -10);
  ctx.strokeStyle = '#3a3a3a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const stroke = (w, a, fn) => { ctx.lineWidth = w; ctx.globalAlpha = a; ctx.beginPath(); fn(); ctx.stroke(); };
  // long wavy hair
  if (prog > 0.1) stroke(3, 0.85, () => { ctx.moveTo(-58, -30); ctx.bezierCurveTo(-90, 40, -60, 90, -84, 130); ctx.moveTo(58, -30); ctx.bezierCurveTo(90, 40, 60, 90, 84, 130); });
  // face
  stroke(3.5, 0.9, () => ctx.arc(0, 0, 56, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(prog * 1.4)));
  if (prog > 0.35) stroke(3, 0.85, () => { ctx.moveTo(-60, -8); ctx.quadraticCurveTo(-56, -70, 0, -72); ctx.quadraticCurveTo(58, -70, 62, -6); ctx.moveTo(48, -40); ctx.quadraticCurveTo(10, -18, -30, -34); ctx.quadraticCurveTo(-44, -40, -52, -54); });
  if (prog > 0.6) {
    [-1, 1].forEach(sd => { stroke(3, 0.9, () => { ctx.ellipse(sd * 22, 8, 11, 13, 0, 0, TAU); }); stroke(2, 0.7, () => { ctx.moveTo(sd * 22 + sd * 9, -6); ctx.lineTo(sd * 22 + sd * 15, -12); }); stroke(2.5, 0.8, () => { ctx.moveTo(sd * 12, -14); ctx.quadraticCurveTo(sd * 22, -20, sd * 32, -14); }); });
    stroke(3, 0.9, () => { ctx.rect(30, -58, 18, 8); });
  }
  if (prog > 0.8) { ctx.globalAlpha = 0.25; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 6, 40 + i * 8); ctx.lineTo(-60 + i * 6, 30 + i * 8); ctx.stroke(); } }
  ctx.restore();
  ctx.fillStyle = '#2a2a2a'; ctx.font = `700 44px ${FONT_TITLE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (p > 0.95) ctx.fillText('?', 150, 118);
  if (bang > 0) { ctx.save(); ctx.globalAlpha = clamp(bang); ctx.fillStyle = '#d4880f'; ctx.fillText('!', 184, 118); ctx.restore(); }
}
function bokeh(ctx, n, seed, cols, t, y0 = 0, y1 = H, rmax = 40, alpha = 0.35) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = lerp(y0, y1, r()), rr = 8 + r() * rmax;
    circle(ctx, x + Math.sin(t * 0.3 + i) * 10, y, rr);
    ctx.fillStyle = cols[i % cols.length].replace('A', String(alpha * (0.5 + 0.5 * Math.sin(t + i)))); ctx.fill();
  }
}
function rainSplashes(ctx, t, y0, y1, n = 40) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 2 + hash(i)) % 1, x = hash(i * 3) * W, y = lerp(y0, y1, hash(i * 7));
    ctx.beginPath(); ctx.ellipse(x, y, 4 + ph * 26, 2 + ph * 7, 0, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(200,220,255,${0.5 * (1 - ph)})`; ctx.stroke();
  }
}
function skyline(ctx, base, seed, col, winCol, t, scale = 1) {
  const r = rng(seed);
  let x = -200;
  while (x < W + 200) {
    const w = (60 + r() * 120) * scale, h = (120 + r() * 380) * scale;
    rrect(ctx, x, base - h, w, h + 400, 3); ctx.fillStyle = col; ctx.fill();
    if (r() > 0.6) { rrect(ctx, x + w * 0.4, base - h - 40 * scale, 6, 40 * scale, 2); ctx.fill(); }
    if (winCol) for (let wy = base - h + 16; wy < base - 10; wy += 22 * scale) for (let wx = x + 10; wx < x + w - 10; wx += 18 * scale) {
      if (hash(wx * 3.1 + wy * 7.7 + seed) > 0.62) { ctx.fillStyle = winCol; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 0.5 + wx); ctx.fillRect(wx, wy, 8 * scale, 11 * scale); ctx.globalAlpha = 1; ctx.fillStyle = col; }
    }
    x += w + 6;
  }
}
function neonSign(ctx, x, y, txt, col, t, size = 46) {
  const flick = hash(Math.floor(t * 6) + x) > 0.08 ? 1 : 0.35;
  ctx.save(); ctx.globalAlpha = flick; ctx.font = `700 ${size}px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  glow(ctx, col, 30); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.fillStyle = col; ctx.globalAlpha = flick * 0.6; ctx.fillText(txt, x, y);
  ctx.restore();
}

// ---------- environments ----------
// The Lantern Bridge: mode 'night' | 'sunset' | 'autumn' | 'snow' | 'golden'
function bgBridge(ctx, t, mode = 'night') {
  const night = mode === 'night', golden = mode === 'golden' || mode === 'sunset';
  const skyCols = { night: ['#0b1030', '#2a1f5a'], sunset: ['#ff8f6b', '#ffd39a'], golden: ['#f6935e', '#ffd8a0'], autumn: ['#e58a5a', '#f8c98d'], snow: ['#6f7fa8', '#c9d3ea'] }[mode];
  sky(ctx, skyCols[0], skyCols[1], -300, 640);
  if (golden) { circle(ctx, 1380, 560, 150); ctx.fillStyle = '#fff0b8'; glow(ctx, '#ffc266', 90); ctx.fill(); noGlow(ctx); }
  if (night) { const r = rng(5); for (let i = 0; i < 60; i++) { circle(ctx, r() * W, r() * 300, 1 + r() * 1.6); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); } }
  skyline(ctx, 640, 3, night ? '#1a1838' : (mode === 'snow' ? '#5a6688' : '#8a4f6a'), night ? '#ffd27a' : null, t, 0.9);
  skyline(ctx, 660, 9, night ? '#231f48' : (mode === 'snow' ? '#4a5576' : '#6f3c58'), night ? '#7fe8ff' : null, t, 1.1);
  if (night) { neonSign(ctx, 360, 470, 'NOODLES', '#ff4fa0', t); neonSign(ctx, 1560, 430, 'OPEN 24H', '#4fe0ff', t, 40); }
  // canal
  const wcol = night ? ['#141a3e', '#0a0d24'] : (mode === 'snow' ? ['#7d8cb0', '#5a6888'] : ['#f0a070', '#9a5a6a']);
  ctx.fillStyle = vgrad(ctx, 640, 860, [[0, wcol[0]], [1, wcol[1]]]); ctx.fillRect(-500, 640, W + 1000, 400);
  // reflections
  for (let i = 0; i < 26; i++) { const x = hash(i) * W, len = 30 + hash(i * 2) * 90; ctx.fillStyle = night ? `rgba(255,${180 + (i % 3) * 30},120,${0.25 + 0.2 * Math.sin(t * 2 + i)})` : 'rgba(255,240,200,0.3)';
    ctx.fillRect(x + Math.sin(t * 1.5 + i) * 6, 660 + hash(i * 5) * 160, len, 4); }
  // bridge deck & railing
  ctx.fillStyle = '#2b2733'; ctx.fillRect(-500, 860, W + 1000, 400); line(ctx, -500, 860, W + 500, 860, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = -200; x < W + 200; x += 140) ctx.fillRect(x, 880, 70, 300);
  line(ctx, -500, 700, W + 500, 700, 12, '#111'); line(ctx, -500, 700, W + 500, 700, 6, '#4a4458');
  line(ctx, -500, 780, W + 500, 780, 8, '#111');
  for (let x = -480; x < W + 500; x += 60) line(ctx, x, 700, x, 860, 5, '#111');
  for (let x = -400; x < W + 500; x += 120) { ctx.beginPath(); ctx.arc(x + 30, 780, 30, Math.PI, 0); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke(); }
  // lantern posts
  [-80, 520, 1120, 1720].forEach((x, i) => {
    line(ctx, x, 860, x, 520, 14, '#111'); line(ctx, x, 860, x, 520, 8, '#3a3446');
    const lit = night || mode === 'golden' ? 1 : 0.4;
    ctx.fillStyle = radial(ctx, x, 500, 240, [[0, `rgba(255,190,100,${0.45 * lit})`], [1, 'rgba(255,190,100,0)']]); circle(ctx, x, 500, 240); ctx.fill();
    rrect(ctx, x - 26, 460, 52, 70, 10); fillStroke(ctx, `rgba(255,${200 + 30 * lit},${120 + 60 * (1 - lit)},1)`, 6);
    poly(ctx, [[x - 34, 462], [x, 430], [x + 34, 462]]); fillStroke(ctx, '#111', 4);
  });
  if (mode === 'autumn') for (let i = 0; i < 26; i++) { const ph = (t * 0.15 + hash(i)) % 1; ctx.save(); ctx.translate(hash(i * 3) * W + Math.sin(t + i) * 60, -40 + ph * 1000); ctx.rotate(t * 2 + i); ellipse(ctx, 0, 0, 14, 8); ctx.fillStyle = ['#e3762e', '#d4a017', '#b8481a'][i % 3]; ctx.fill(); ctx.restore(); }
  if (mode === 'snow') for (let i = 0; i < 120; i++) { const ph = (t * 0.08 + hash(i)) % 1; circle(ctx, (hash(i * 3) * W + Math.sin(t + i) * 30), -20 + ph * 1100, 2 + hash(i) * 4); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); }
}
function bgNoodle(ctx, t) {
  sky(ctx, '#0e0f2c', '#2a1a4a', -300, 700);
  skyline(ctx, 600, 21, '#1d1a3c', '#ffcf7a', t, 1.0);
  neonSign(ctx, 1500, 260, 'ラーメン', '#ff4f6a', t, 70);
  ctx.fillStyle = '#1b1b26'; ctx.fillRect(-500, 820, W + 1000, 500);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,${120 + i * 8},120,0.12)`; ctx.fillRect(hash(i) * W, 840 + hash(i * 3) * 200, 90 + hash(i) * 140, 5); }
  // stall
  rrect(ctx, 420, 520, 1080, 300, 12); fillStroke(ctx, '#5a3a24', 8);
  for (let i = 0; i < 12; i++) { ctx.beginPath(); const x0 = 380 + i * 96; ctx.moveTo(x0, 380); ctx.lineTo(x0 + 96, 380); ctx.lineTo(x0 + 96, 460); ctx.quadraticCurveTo(x0 + 48, 490, x0, 460); ctx.closePath(); fillStroke(ctx, i % 2 ? '#f3e7d0' : '#c62828', 6); }
  line(ctx, 380, 380, 1532, 380, 10, '#111');
  for (let i = 0; i < 4; i++) lantern(ctx, 520 + i * 300, 500, 0.9, t);
  rrect(ctx, 380, 720, 1160, 50, 8); fillStroke(ctx, '#8a5a32', 7);
  // steaming pot
  ctx.save(); ctx.translate(1320, 650); rrect(ctx, -80, -60, 160, 120, 14); fillStroke(ctx, '#9aa1ad', 6);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.5 + i / 4) % 1; circle(ctx, -40 + i * 26 + Math.sin(t * 2 + i) * 10, -80 - ph * 160, 18 + ph * 30); ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - ph)})`; ctx.fill(); } ctx.restore();
  // rain drips from the awning
  for (let i = 0; i < 26; i++) { const x = 400 + i * 45, ph = (t * 1.4 + hash(i)) % 1; line(ctx, x, 470 + ph * 360, x, 486 + ph * 360, 3, 'rgba(180,210,255,0.6)'); }
}
function bgTram(ctx, t, go) {
  sky(ctx, '#0e0f2c', '#2a1a4a', -300, 700);
  skyline(ctx, 640, 33, '#1d1a3c', '#ffd27a', t, 1.1);
  ctx.fillStyle = '#1b1b26'; ctx.fillRect(-500, 760, W + 1000, 500);
  line(ctx, -500, 860, W + 500, 860, 6, '#6a6a78'); line(ctx, -500, 900, W + 500, 900, 6, '#6a6a78');
  line(ctx, -500, 330, W + 500, 330, 3, '#555');
  ctx.save(); ctx.translate(780 + go * 1500, 0);
  rrect(ctx, -420, 560, 840, 320, 30); fillStroke(ctx, '#c62828', 8); rrect(ctx, -420, 820, 840, 40, 6); fillStroke(ctx, '#f3e7d0', 6);
  for (let i = 0; i < 6; i++) { rrect(ctx, -380 + i * 130, 600, 100, 120, 10); fillStroke(ctx, '#ffe9a6', 6); }
  line(ctx, 0, 560, 0, 340, 5, '#333'); line(ctx, -40, 340, 40, 340, 5, '#333');
  ctx.restore();
}
function bgLaundromat(ctx, t) {
  ctx.fillStyle = vgrad(ctx, -200, 900, [[0, '#cfeaea'], [1, '#8fc6c6']]); ctx.fillRect(-500, -300, W + 1000, 1200);
  for (let y = -300; y < 820; y += 60) line(ctx, -500, y, W + 500, y, 2, 'rgba(0,0,0,0.06)');
  // night window
  rrect(ctx, 1260, 120, 520, 300, 10); fillStroke(ctx, '#141838', 10);
  ctx.save(); rrect(ctx, 1260, 120, 520, 300, 10); ctx.clip(); skyline(ctx, 420, 41, '#23204a', '#ffd27a', t, 0.6); rain(ctx, t, 40, 'rgba(180,200,255,0.5)'); ctx.restore();
  neonSign(ctx, 1520, 90, 'WASH & DRY 24/7', '#4fe0ff', t, 38);
  // machines
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 200;
    rrect(ctx, x, 360, 180, 210, 14); fillStroke(ctx, '#f2f4f6', 6);
    rrect(ctx, x, 570, 180, 210, 14); fillStroke(ctx, '#f2f4f6', 6);
    [465, 680].forEach((cy, k) => {
      circle(ctx, x + 90, cy, 62); fillStroke(ctx, '#9aa1ad', 6);
      ctx.save(); circle(ctx, x + 90, cy, 50); ctx.clip(); ctx.fillStyle = '#2b3a5a'; ctx.fillRect(x, cy - 60, 180, 120);
      if ((i + k) % 2) { ctx.translate(x + 90, cy); ctx.rotate(t * 3 + i); [['#e3262e', 0], ['#ffcf3a', 2], ['#5ac8fa', 4]].forEach(([c, a]) => { ellipse(ctx, Math.cos(a) * 22, Math.sin(a) * 22, 22, 14, a); ctx.fillStyle = c; ctx.fill(); }); }
      ctx.restore(); circle(ctx, x + 72, cy - 18, 12); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    });
    circle(ctx, x + 150, 380, 6); ctx.fillStyle = (i + Math.floor(t * 2)) % 3 ? '#2bd16b' : '#e3262e'; ctx.fill();
  }
  ctx.fillStyle = '#d8d0c0'; ctx.fillRect(-500, 780, W + 1000, 500);
  for (let x = -500; x < W + 500; x += 80) for (let y = 780; y < 1300; y += 80) if (((x + y) / 80) % 2 === 0) { ctx.fillStyle = '#c4bba8'; ctx.fillRect(x, y, 80, 80); }
  line(ctx, -500, 780, W + 500, 780, 6);
  // bench
  rrect(ctx, 1320, 780, 440, 30, 8); fillStroke(ctx, '#8a5a32', 6); line(ctx, 1350, 810, 1350, 900, 10); line(ctx, 1730, 810, 1730, 900, 10);
}
function bgRooftopDawn(ctx, t, p = 0.5) {
  sky(ctx, lerp(0, 1, p) > 0.5 ? '#ff9a8a' : '#3a2a6a', '#ffd7a0', -300, 760);
  ctx.fillStyle = vgrad(ctx, -300, 760, [[0, `rgba(58,42,106,${1 - p})`], [1, 'rgba(255,215,160,0)']]); ctx.fillRect(-500, -300, W + 1000, 1060);
  circle(ctx, 1500, 700 - p * 160, 110); ctx.fillStyle = '#fff1c0'; glow(ctx, '#ffb070', 90); ctx.fill(); noGlow(ctx);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,200,140,0.05)'; poly(ctx, [[1500, 700 - p * 160], [i * 380 - 200, -300], [i * 380, -300]]); ctx.fill(); } ctx.restore();
  skyline(ctx, 760, 51, '#5a3a5a', null, t, 1.0);
  ctx.fillStyle = '#4a4050'; ctx.fillRect(-500, 760, W + 1000, 500); line(ctx, -500, 760, W + 500, 760, 8);
  rrect(ctx, -500, 740, W + 1000, 30, 4); fillStroke(ctx, '#5a5060', 6);
  // water tower
  ctx.save(); ctx.translate(300, 760); [-60, 60].forEach(x => line(ctx, x, 0, x * 0.7, -200, 10, '#2a2030')); rrect(ctx, -90, -340, 180, 150, 14); fillStroke(ctx, '#6b4a3a', 7); poly(ctx, [[-100, -340], [0, -420], [100, -340]]); fillStroke(ctx, '#3a2a30', 7); ctx.restore();
}
function bgApartment(ctx, t) { bgLivingRoom(ctx, t); }
function bgLaundryRoom(ctx, t) {
  ctx.fillStyle = '#e8eef2'; ctx.fillRect(-500, -300, W + 1000, 1100);
  rrect(ctx, 200, 140, 360, 260, 8); fillStroke(ctx, '#bfe3ff', 10);
  ctx.fillStyle = '#c9b38a'; ctx.fillRect(-500, 800, W + 1000, 400); line(ctx, -500, 800, W + 500, 800, 6);
  rrect(ctx, 760, 380, 420, 430, 20); fillStroke(ctx, '#fbfbfb', 7);
  circle(ctx, 970, 610, 130); fillStroke(ctx, '#9aa1ad', 8); circle(ctx, 970, 610, 104); fillStroke(ctx, '#2b3a5a', 5);
  rrect(ctx, 790, 400, 360, 60, 8); fillStroke(ctx, '#e8eef2', 5); circle(ctx, 1110, 430, 16); fillStroke(ctx, '#9aa1ad', 4);
  rrect(ctx, 1300, 680, 260, 130, 30); fillStroke(ctx, '#d9b878', 6);
}
function bgHotel(ctx, t) {
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-500, -300, W + 1000, 1200);
  rrect(ctx, 820, 100, 900, 560, 10); fillStroke(ctx, '#0a0a20', 12);
  ctx.save(); rrect(ctx, 820, 100, 900, 560, 10); ctx.clip();
  sky(ctx, '#05061a', '#251a4a', 100, 660);
  skyline(ctx, 660, 77, '#1a1838', '#ff7fbf', t, 1.2); skyline(ctx, 680, 78, '#24204a', '#7fe8ff', t, 1.5);
  ctx.restore();
  line(ctx, 1270, 100, 1270, 660, 10, '#111');
  // wall of sketches
  for (let i = 0; i < 9; i++) { const x = 80 + (i % 3) * 220, y = 120 + Math.floor(i / 3) * 190; ctx.save(); ctx.translate(x + 90, y + 80); ctx.rotate((hash(i) - 0.5) * 0.2);
    rrect(ctx, -90, -75, 180, 150, 4); fillStroke(ctx, '#fbf6ea', 4); ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-42, 6); ctx.quadraticCurveTo(-52, 50, -48, 66); ctx.moveTo(42, 6); ctx.quadraticCurveTo(52, 50, 48, 66); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle = '#3a2a2a'; ctx.fillRect(-500, 820, W + 1000, 400);
  rrect(ctx, 760, 720, 700, 34, 6); fillStroke(ctx, '#6b4423', 7);
  ctx.fillStyle = radial(ctx, 1380, 640, 380, [[0, 'rgba(255,200,120,0.4)'], [1, 'rgba(255,200,120,0)']]); circle(ctx, 1380, 640, 380); ctx.fill();
  line(ctx, 1380, 720, 1420, 600, 8); poly(ctx, [[1380, 590], [1460, 590], [1440, 640], [1400, 640]]); fillStroke(ctx, '#ffe7a3', 5);
}
function bgRestaurant(ctx, t) {
  ctx.fillStyle = vgrad(ctx, -300, 900, [[0, '#3a1f1a'], [1, '#5a2e22']]); ctx.fillRect(-500, -300, W + 1000, 1200);
  for (let y = -300; y < 700; y += 46) for (let x = -500 + (y / 46 % 2) * 46; x < W + 500; x += 92) { rrect(ctx, x, y, 88, 42, 4); ctx.fillStyle = 'rgba(120,50,30,0.35)'; ctx.fill(); }
  // string lights
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let x = -100; x < W + 100; x += 30) ctx.lineTo(x, 90 + k * 110 + Math.sin(x / W * Math.PI * 2 + k) * 40); ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke();
    for (let x = -60; x < W + 100; x += 90) { const y = 90 + k * 110 + Math.sin(x / W * Math.PI * 2 + k) * 40 + 10; circle(ctx, x, y, 8); ctx.fillStyle = '#ffd27a'; glow(ctx, '#ffb347', 20); ctx.fill(); noGlow(ctx); } }
  bokeh(ctx, 26, 4, ['rgba(255,190,110,A)', 'rgba(255,140,90,A)'], t, 200, 650, 46, 0.35);
  ctx.fillStyle = '#2a1410'; ctx.fillRect(-500, 760, W + 1000, 500);
}
function dinnerTable(ctx, t) {
  rrect(ctx, 380, 720, 1160, 46, 10); fillStroke(ctx, '#f3e7d0', 7);
  ctx.fillStyle = '#e8d8b8'; ctx.fillRect(400, 766, 1120, 120); ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.strokeRect(400, 766, 1120, 120);
  [[760, 0], [1160, 1]].forEach(([x, i]) => { candle(ctx, x + 200 * i - 100 + 140, 712, 0.55, t + i); });
  [[620], [960], [1300]].forEach(([x]) => { ellipse(ctx, x, 712, 70, 14); fillStroke(ctx, '#fff', 4); });
}
function bgPartyRooftop(ctx, t, raining = 1) {
  sky(ctx, '#0b1030', '#2a1f5a', -300, 700);
  skyline(ctx, 700, 61, '#1a1838', '#ffd27a', t, 1.0);
  bokeh(ctx, 18, 9, ['rgba(255,120,180,A)', 'rgba(120,220,255,A)', 'rgba(255,210,120,A)'], t, 300, 700, 30, 0.3);
  ctx.fillStyle = '#2b2733'; ctx.fillRect(-500, 760, W + 1000, 500); line(ctx, -500, 760, W + 500, 760, 8);
  // fairy lights
  for (let k = 0; k < 3; k++) { ctx.beginPath(); for (let x = -100; x < W + 100; x += 30) ctx.lineTo(x, 120 + k * 70 + Math.sin(x / 300 + k) * 30); ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke();
    for (let x = -80; x < W + 100; x += 70) { const y = 128 + k * 70 + Math.sin(x / 300 + k) * 30; circle(ctx, x, y, 7); ctx.fillStyle = ['#ffd27a', '#ff8fb5', '#9fe8ff'][(x / 70 + k) % 3 | 0]; glow(ctx, '#ffd27a', 16); ctx.fill(); noGlow(ctx); } }
  // door & awning (right)
  rrect(ctx, 1480, 360, 260, 400, 8); fillStroke(ctx, '#3a3446', 8);
  for (let i = 0; i < 8; i++) { ctx.beginPath(); const x0 = 760 + i * 120; ctx.moveTo(x0, 300); ctx.lineTo(x0 + 120, 300); ctx.lineTo(x0 + 120, 370); ctx.quadraticCurveTo(x0 + 60, 395, x0, 370); ctx.closePath(); fillStroke(ctx, i % 2 ? '#e8e2f0' : '#4a6fa8', 6); }
  line(ctx, 760, 300, 1720, 300, 10, '#111'); line(ctx, 780, 300, 780, 760, 8, '#111');
  // plants
  [[200, 760], [520, 760]].forEach(([x, y]) => { rrect(ctx, x - 50, y - 90, 100, 90, 10); fillStroke(ctx, '#8a5a32', 6); for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x, y - 90); ctx.rotate(-0.9 + i * 0.36); ellipse(ctx, 0, -60, 14, 60); fillStroke(ctx, '#3f8a5a', 4); ctx.restore(); } });
}
function bgBedroomNight(ctx, t) {
  ctx.fillStyle = '#1c1a34'; ctx.fillRect(-500, -300, W + 1000, 1200);
  rrect(ctx, 1080, 120, 560, 460, 10); fillStroke(ctx, '#0b0d24', 12);
  ctx.save(); rrect(ctx, 1080, 120, 560, 460, 10); ctx.clip(); skyline(ctx, 580, 88, '#23204a', '#ffcf7a', t, 0.8); rain(ctx, t, 60, 'rgba(170,190,255,0.5)');
  for (let i = 0; i < 12; i++) { const ph = (t * 0.2 + hash(i)) % 1; const x = 1100 + hash(i * 3) * 520; line(ctx, x, 120 + ph * 460, x + 2, 150 + ph * 460, 4, 'rgba(200,220,255,0.6)'); } ctx.restore();
  line(ctx, 1360, 120, 1360, 580, 10, '#111');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(120,140,255,0.08)'; poly(ctx, [[1080, 580], [1640, 580], [1400, 1100], [700, 1100]]); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#2a2440'; ctx.fillRect(-500, 820, W + 1000, 400);
  rrect(ctx, 200, 640, 700, 180, 20); fillStroke(ctx, '#3a4a7a', 7); rrect(ctx, 220, 600, 180, 70, 30); fillStroke(ctx, '#e8e2f0', 6);
}
function bgWedding(ctx, t, storm = 0) {
  sky(ctx, lerp(0, 1, storm) > 0.5 ? '#3a2a5a' : '#5a3a8a', '#ffb070', -300, 700);
  ctx.fillStyle = `rgba(30,30,50,${0.45 * storm})`; ctx.fillRect(-500, -300, W + 1000, 1000);
  circle(ctx, 1500, 600, 120); ctx.fillStyle = `rgba(255,220,150,${1 - storm * 0.6})`; glow(ctx, '#ffb070', 70); ctx.fill(); noGlow(ctx);
  for (let i = 0; i < 6; i++) cloud(ctx, ((i * 360 + t * 12) % (W + 800)) - 400, 60 + (i % 3) * 70, 1.3, storm > 0.5 ? '#4a4466' : '#6a5a8a');
  skyline(ctx, 640, 71, '#4a3a6a', '#ffd27a', t, 0.8);
  ctx.fillStyle = '#5a7a4a'; ctx.fillRect(-500, 640, W + 1000, 600);
  ctx.fillStyle = '#e8e2d0'; poly(ctx, [[900, 640], [1020, 640], [1300, 1200], [620, 1200]]); ctx.fill();
  // string lights
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let x = -100; x < W + 100; x += 30) ctx.lineTo(x, 100 + k * 90 + Math.sin(x / 260 + k) * 30); ctx.lineWidth = 2; ctx.strokeStyle = '#111'; ctx.stroke();
    for (let x = -70; x < W + 100; x += 80) { const y = 108 + k * 90 + Math.sin(x / 260 + k) * 30; circle(ctx, x, y, 7); ctx.fillStyle = '#fff2c0'; glow(ctx, '#ffd27a', 18); ctx.fill(); noGlow(ctx); } }
  // flower arch
  ctx.save(); ctx.translate(960, 640);
  ctx.beginPath(); ctx.arc(0, -40, 260, Math.PI, 0); ctx.lineWidth = 26; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#f4efe6'; ctx.stroke();
  line(ctx, -260, -40, -260, 200, 22); line(ctx, 260, -40, 260, 200, 22); line(ctx, -260, -40, -260, 200, 12, '#f4efe6'); line(ctx, 260, -40, 260, 200, 12, '#f4efe6');
  for (let i = 0; i < 18; i++) { const a = Math.PI + i / 17 * Math.PI; circle(ctx, Math.cos(a) * 260, -40 + Math.sin(a) * 260, 20 + (i % 3) * 4); fillStroke(ctx, ['#ffb3c6', '#ffffff', '#ffe08a'][i % 3], 4); }
  ctx.restore();
  // chairs
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) [-1, 1].forEach(sd => { const x = 960 + sd * (200 + c * 120 + r * 30), y = 900 + r * 90; rrect(ctx, x - 34, y - 70, 68, 70, 10); fillStroke(ctx, '#f8f4ea', 5); });
}

// ---------- end card ----------
function endCard(ctx, t) {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#120c2e'], [1, '#2a1240']]); ctx.fillRect(0, 0, W, H);
  bokeh(ctx, 40, 12, ['rgba(255,120,180,A)', 'rgba(120,200,255,A)', 'rgba(255,210,140,A)'], t, 0, H, 50, 0.25);
  const m = easeInOut(seg(t, 0.3, 2.2));
  ctx.save(); ctx.font = `150px ${FONT_TITLE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  glow(ctx, '#ffffff', 40); ctx.fillStyle = '#fff'; ctx.fillText('?', lerp(560, 905, m), 300);
  glow(ctx, '#ffc266', 40); ctx.fillStyle = '#ffd27a'; ctx.fillText('!', lerp(1360, 1015, m), 300);
  ctx.restore();
  const a = seg(t, 2.0, 2.8);
  ctx.save(); ctx.globalAlpha = a;
  outlinedText(ctx, 'WHAT IF', W / 2, 480, 64, '#ffd27a', '#111', 10);
  outlinedText(ctx, 'WHAT IF… YOUR LOVE STORY', W / 2, 600, 92, '#fff', '#111', 16);
  outlinedText(ctx, 'WAS DIFFERENT?', W / 2, 710, 110, '#ffcf3a', '#111', 18);
  ctx.restore();
  const b = easeOutBack(seg(t, 3.6, 4.2));
  ctx.save(); ctx.translate(W / 2, 880); ctx.scale(b, b);
  rrect(ctx, -380, -60, 760, 120, 60); fillStroke(ctx, '#e3262e', 8);
  outlinedText(ctx, 'SUBSCRIBE FOR MORE STORIES!', 0, 4, 52, '#fff', '#111', 8);
  ctx.restore();
}
