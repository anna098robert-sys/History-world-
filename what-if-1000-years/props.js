// ============================================================
// Props & environments for "What If You Travelled 1000 Years Into the Past?"
// (builds on ../animation/engine.js, characters.js, backgrounds.js)
// ============================================================
'use strict';

function parchment(ctx, x, y, w, h, title, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  rrect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = radial(ctx, 0, 0, Math.max(w, h) * 0.7, [[0, '#f8ebc6'], [0.75, '#ecd49c'], [1, '#c99d58']]);
  ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#5a3a1a'; ctx.stroke();
  // rolled ends
  [-1, 1].forEach(s => { rrect(ctx, -w / 2 - 14, s * h / 2 - 16, w + 28, 32, 16); fillStroke(ctx, '#d9b878', 6, '#5a3a1a'); });
  if (title) outlinedText(ctx, title, 0, -h / 2 + 62, o.size || 64, o.col || '#7a1f1f', '#fff4dc', 8);
  ctx.restore();
}

function viewer(ctx, lt, x, y, w, h, drawFn) { // framed "window" with its own scene inside
  ctx.save();
  rrect(ctx, x - w / 2, y - h / 2, w, h, 24); ctx.clip();
  ctx.translate(x - w / 2, y - h / 2); ctx.scale(w / W, h / H);
  drawFn(ctx);
  ctx.restore();
  rrect(ctx, x - w / 2, y - h / 2, w, h, 24); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.stroke();
}

// ---------- King Cnut ----------
function drawCnut(ctx, x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // round Viking shield and crossed axes behind the throne
  ctx.save(); ctx.translate(0, -470);
  circle(ctx, 0, 0, 130); fillStroke(ctx, '#c9302c', 9);
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4); ctx.fillStyle = '#f2e6c9'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 124, -0.35, 0.35); ctx.closePath(); ctx.fill(); ctx.restore(); }
  circle(ctx, 0, 0, 30); fillStroke(ctx, '#9aa1ad', 7);
  ctx.restore();
  throne(ctx, 0, 0, 1.0);
  drawPrince(ctx, 0, -30, 1.0, { t, sit: true, expr: o.expr || 'smug', robe: '#2f5aa8', hair: '#c9822e', mus: '#a8641c', cape: '#7a1218', look: o.look || 0 });
  ctx.restore();
}

// ---------- longship ----------
function longship(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5) * 6); ctx.rotate(Math.sin(t * 1.2) * 0.02); ctx.scale(s, s);
  line(ctx, 0, -40, 0, -330, 14, '#111'); line(ctx, 0, -40, 0, -330, 8, '#7a5030');
  ctx.beginPath(); ctx.moveTo(-150, -300); ctx.quadraticCurveTo(0, -250 + Math.sin(t * 2) * 10, 150, -300); ctx.lineTo(160, -110); ctx.quadraticCurveTo(0, -80, -160, -110); ctx.closePath(); fillStroke(ctx, '#f2e6c9', 7);
  ctx.save(); ctx.clip(); for (let i = -3; i < 4; i++) { ctx.fillStyle = '#c9302c'; ctx.fillRect(i * 50 - 12, -320, 25, 260); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-320, -90); ctx.quadraticCurveTo(-300, 10, -150, 20); ctx.lineTo(150, 20); ctx.quadraticCurveTo(300, 10, 320, -90);
  ctx.quadraticCurveTo(350, -170, 300, -190); ctx.quadraticCurveTo(310, -120, 260, -60); ctx.lineTo(-260, -60); ctx.quadraticCurveTo(-310, -120, -300, -190); ctx.quadraticCurveTo(-350, -170, -320, -90); ctx.closePath();
  fillStroke(ctx, '#8a5a32', 8);
  for (let i = -4; i <= 4; i++) { circle(ctx, i * 58, -40, 20); fillStroke(ctx, i % 2 ? '#f2c14e' : '#c9302c', 5); }
  ctx.restore();
}

function water(ctx, y, t, col1 = '#2e6fb5', col2 = '#5aa0e0') {
  ctx.fillStyle = vgrad(ctx, y, H + 200, [[0, col2], [1, col1]]); ctx.fillRect(-1000, y, W + 2000, H + 600);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
  for (let r = 0; r < 6; r++) {
    ctx.beginPath();
    for (let x = -200; x < W + 200; x += 30) ctx.lineTo(x, y + 30 + r * 50 + Math.sin(x * 0.02 + t * 2 + r) * 6);
    ctx.stroke();
  }
}

// ---------- Song dynasty China ----------
function pagoda(ctx, x, y, s, tiers = 4, col = '#c0392b') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < tiers; i++) {
    const w = 220 - i * 34, by = -i * 110;
    rrect(ctx, -w / 2 + 20, by - 90, w - 40, 90, 4); fillStroke(ctx, col, 6);
    for (let k = 0; k < 3; k++) { rrect(ctx, -w / 2 + 40 + k * (w - 80) / 3, by - 70, 20, 40, 3); fillStroke(ctx, '#ffd36b', 3); }
    ctx.beginPath(); ctx.moveTo(-w / 2 - 40, by - 70); ctx.quadraticCurveTo(-w / 2, by - 100, -w / 2 + 10, by - 120); ctx.lineTo(w / 2 - 10, by - 120);
    ctx.quadraticCurveTo(w / 2, by - 100, w / 2 + 40, by - 70); ctx.quadraticCurveTo(0, by - 95, -w / 2 - 40, by - 70); ctx.closePath(); fillStroke(ctx, '#2f4f4f', 6);
  }
  line(ctx, 0, -tiers * 110 - 10, 0, -tiers * 110 - 70, 8, '#d4a017');
  ctx.restore();
}
function lantern(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + x) * 0.06); ctx.scale(s, s);
  line(ctx, 0, -60, 0, -30, 3);
  ctx.fillStyle = radial(ctx, 0, 0, 90, [[0, 'rgba(255,170,60,0.5)'], [1, 'rgba(255,170,60,0)']]); circle(ctx, 0, 0, 90); ctx.fill();
  ellipse(ctx, 0, 0, 30, 36); fillStroke(ctx, '#e3262e', 5);
  line(ctx, 0, -36, 0, 36, 3, 'rgba(0,0,0,0.3)'); rrect(ctx, -14, 32, 28, 8, 2); fillStroke(ctx, '#d4a017', 3);
  ctx.restore();
}
function paperMoney(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -60, -100, 120, 200, 6); fillStroke(ctx, '#efe0b8', 5, '#5a3a1a');
  rrect(ctx, -48, -88, 96, 176, 4); ctx.lineWidth = 3; ctx.strokeStyle = '#5a3a1a'; ctx.stroke();
  ctx.fillStyle = '#3b2a1a'; ctx.font = `700 40px "WenQuanYi Zen Hei", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('交', 0, -45); ctx.fillText('子', 0, 2);
  rrect(ctx, -26, 36, 52, 40, 4); ctx.fillStyle = '#c0392b'; ctx.fill();
  ctx.restore();
}
function bgChina(ctx, t) {
  sky(ctx, '#ffb27a', '#ffe3b0', -300, 760);
  circle(ctx, 1450, 260, 110); ctx.fillStyle = '#fff1c4'; glow(ctx, '#ffd27a', 60); ctx.fill(); noGlow(ctx);
  // misty mountains
  [['#9cb9a8', 560, 160, 0.006], ['#7fa391', 640, 120, 0.009], ['#62877a', 720, 80, 0.012]].forEach(([c, y, a, f], i) => {
    ctx.beginPath(); ctx.moveTo(-200, H);
    for (let x = -200; x <= W + 200; x += 20) ctx.lineTo(x, y - Math.abs(Math.sin(x * f + i * 2)) * a);
    ctx.lineTo(W + 200, H); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  pagoda(ctx, 420, 820, 1.0, 5); pagoda(ctx, 1560, 820, 0.8, 4, '#a93226');
  ctx.fillStyle = '#c8a06a'; ctx.fillRect(-200, 800, W + 400, 400); line(ctx, -200, 800, W + 200, 800, 6);
  // lantern string
  ctx.beginPath(); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 150 + Math.sin(x / W * Math.PI) * 120); ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.stroke();
  for (let i = 1; i < 8; i++) { const x = i * W / 8; lantern(ctx, x, 210 + Math.sin(x / W * Math.PI) * 120, 0.9, t); }
}

// ---------- Persia ----------
function dome(ctx, x, y, s, col = '#2a9d8f') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -140, -200, 280, 200, 6); fillStroke(ctx, '#e9d8a6', 7);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-90 + i * 70, -20); ctx.lineTo(-90 + i * 70, -110); ctx.arc(-70 + i * 70, -110, 20, Math.PI, 0); ctx.lineTo(-50 + i * 70, -20); fillStroke(ctx, '#3b4a5a', 5); }
  ctx.beginPath(); ctx.moveTo(-120, -200); ctx.quadraticCurveTo(-130, -360, 0, -400); ctx.quadraticCurveTo(130, -360, 120, -200); ctx.closePath(); fillStroke(ctx, col, 7);
  line(ctx, 0, -400, 0, -450, 7, '#d4a017'); circle(ctx, 0, -458, 10); fillStroke(ctx, '#d4a017', 4);
  ctx.restore();
}
function minaret(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -30, -420, 60, 420, 6); fillStroke(ctx, '#e9d8a6', 6);
  rrect(ctx, -46, -300, 92, 24, 6); fillStroke(ctx, '#c9a96a', 5);
  poly(ctx, [[-34, -420], [0, -500], [34, -420]]); fillStroke(ctx, '#2a9d8f', 6);
  ctx.restore();
}
function bgPersia(ctx, t) {
  sky(ctx, '#2b1d5c', '#e8865a', -300, 760);
  const r = rng(3); for (let i = 0; i < 50; i++) { circle(ctx, r() * W, r() * 300, 1 + r() * 2); ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * Math.sin(t * 2 + i)})`; ctx.fill(); }
  ctx.beginPath(); ctx.arc(1600, 160, 60, 0.6, 5.4); ctx.arc(1620, 150, 52, 5.4, 0.6, true); ctx.fillStyle = '#fff3c4'; ctx.fill();
  minaret(ctx, 260, 780, 1.0); dome(ctx, 560, 780, 1.1); dome(ctx, 1500, 780, 0.9, '#3a86c8'); minaret(ctx, 1780, 780, 0.9);
  ctx.fillStyle = '#d8b880'; ctx.fillRect(-200, 760, W + 400, 500); line(ctx, -200, 760, W + 200, 760, 6);
}
function bigBook(ctx, x, y, s, t, glowA = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glowA > 0) { ctx.fillStyle = radial(ctx, 0, -40, 260, [[0, `rgba(255,230,150,${0.55 * glowA})`], [1, 'rgba(255,230,150,0)']]); circle(ctx, 0, -40, 260); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(-90, -40, -180, -20); ctx.lineTo(-180, 60); ctx.quadraticCurveTo(-90, 40, 0, 70); ctx.quadraticCurveTo(90, 40, 180, 60); ctx.lineTo(180, -20); ctx.quadraticCurveTo(90, -40, 0, -10); ctx.closePath();
  fillStroke(ctx, '#fbf3dc', 6);
  ctx.strokeStyle = 'rgba(60,40,20,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) { [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 30, -2 + i * 15); ctx.quadraticCurveTo(sd * 90, -18 + i * 15, sd * 150, -6 + i * 15); ctx.stroke(); }); }
  line(ctx, 0, -10, 0, 70, 4, '#5a3a1a');
  ctx.restore();
}

// ---------- London c.1026 ----------
function bgLondon(ctx, t) {
  sky(ctx, '#8fc6f0', '#dff1ff', -300, 700);
  cloud(ctx, (200 + t * 15) % (W + 400) - 200, 140, 0.9); cloud(ctx, (1100 + t * 10) % (W + 400) - 200, 100, 0.7);
  hill(ctx, 520, 25, 0.004, 1, '#8cc56f');
  // town wall
  ctx.fillStyle = '#a99f8c'; rrect(ctx, 160, 470, 1600, 120, 6); fillStroke(ctx, '#a99f8c', 6);
  for (let x = 170; x < 1750; x += 60) { rrect(ctx, x, 448, 34, 26, 3); fillStroke(ctx, '#a99f8c', 5); }
  const r = rng(12);
  for (let i = 0; i < 26; i++) { const x = 200 + i * 60 + r() * 30, w = 60 + r() * 40, h = 60 + r() * 60;
    rrect(ctx, x, 560 - h, w, h, 3); fillStroke(ctx, ['#f1e3c4', '#e9d4a8', '#ddc79a'][i % 3], 5);
    poly(ctx, [[x - 10, 562 - h], [x + w / 2, 520 - h - r() * 20], [x + w + 10, 562 - h]]); fillStroke(ctx, '#c99a45', 5); }
  // church tower (old St Paul's style)
  rrect(ctx, 900, 330, 90, 240, 4); fillStroke(ctx, '#bdb4a2', 6); poly(ctx, [[890, 335], [945, 240], [1000, 335]]); fillStroke(ctx, '#6c7a89', 6);
  line(ctx, 945, 240, 945, 200, 6); line(ctx, 930, 215, 960, 215, 6);
  // the Thames and a wooden bridge
  water(ctx, 640, t, '#3e78b0', '#6aa6dc');
  ctx.fillStyle = '#7a5030'; rrect(ctx, -100, 650, W + 200, 30, 4); fillStroke(ctx, '#8a5a32', 6);
  for (let x = -60; x < W + 100; x += 120) { rrect(ctx, x, 680, 22, 140, 4); fillStroke(ctx, '#6b4423', 5); }
}
function stadium(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 30, 240, 90); fillStroke(ctx, '#6c7a89', 8);
  ellipse(ctx, 0, 0, 240, 90); fillStroke(ctx, '#9aa6b5', 8);
  ellipse(ctx, 0, 0, 170, 56); fillStroke(ctx, '#4caf50', 6);
  line(ctx, 0, -56, 0, 56, 4, '#fff'); ellipse(ctx, 0, 0, 30, 12); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  [-200, -100, 100, 200].forEach(px => { line(ctx, px, -60, px, -160, 7); rrect(ctx, px - 22, -184, 44, 26, 4); fillStroke(ctx, '#fff7c2', 5); });
  ctx.restore();
}
function crowdDots(ctx, x, y, w, h, n, p, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < n * p; i++) { const px = x + r() * w, py = y + r() * h; circle(ctx, px, py, 7); ctx.fillStyle = ['#e3262e', '#2a7fff', '#ffcf3a', '#2bd16b', '#f08a2c'][i % 5]; ctx.fill(); circle(ctx, px, py - 11, 5); ctx.fillStyle = '#f2c9a0'; ctx.fill(); }
}

// ---------- food ----------
function bowl(ctx, x, y, s, col = '#8a7a3a', steamT = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, -40, 90, 24); fillStroke(ctx, col, 6);
  ctx.beginPath(); ctx.moveTo(-90, -40); ctx.quadraticCurveTo(-80, 30, 0, 30); ctx.quadraticCurveTo(80, 30, 90, -40); fillStroke(ctx, '#8a5a32', 6);
  for (let i = 0; i < 5; i++) { circle(ctx, -50 + i * 25, -42 + (i % 2) * 6, 7); ctx.fillStyle = ['#6fae4f', '#e08a3a', '#c9b37a'][i % 3]; ctx.fill(); }
  if (steamT != null) for (let i = 0; i < 3; i++) { const ph = (steamT * 0.6 + i / 3) % 1; ctx.beginPath(); ctx.moveTo(-30 + i * 30, -60); ctx.quadraticCurveTo(-30 + i * 30 + Math.sin(steamT * 3 + i) * 20, -100 - ph * 40, -30 + i * 30, -140 - ph * 60); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ph)})`; ctx.stroke(); }
  ctx.restore();
}
function bread(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 90, 50); fillStroke(ctx, '#c98a3a', 6);
  [-40, 0, 40].forEach(dx => line(ctx, dx - 14, -24, dx + 14, -6, 5, '#8a5a22'));
  ctx.restore();
}
function cheese(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly(ctx, [[-70, 30], [70, 30], [70, -10], [-70, -40]]); fillStroke(ctx, '#f6c945', 6);
  poly(ctx, [[-70, -40], [70, -10], [70, -20], [-60, -48]]); fillStroke(ctx, '#ffe07a', 5);
  [[-30, 0, 9], [20, 10, 7], [40, -2, 5]].forEach(([a, b, r]) => { circle(ctx, a, b, r); ctx.fillStyle = '#d9a520'; ctx.fill(); });
  ctx.restore();
}
function potato(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 0, 50, 34, 0.2); fillStroke(ctx, '#c99a5a', 6); [[-15, -8], [12, 6], [20, -12]].forEach(([a, b]) => { circle(ctx, a, b, 4); ctx.fillStyle = '#8a6a3a'; ctx.fill(); }); ctx.restore(); }
function tomato(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(ctx, 0, 0, 44); fillStroke(ctx, '#e3262e', 6); poly(ctx, [[0, -46], [-22, -52], [-10, -40], [-26, -32], [0, -38], [26, -32], [10, -40], [22, -52]]); fillStroke(ctx, '#3fae5a', 4); ellipse(ctx, -14, -14, 10, 14, -0.6); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(); ctx.restore(); }
function corn(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(0.4); ellipse(ctx, 0, 0, 26, 60); fillStroke(ctx, '#ffd23f', 6); for (let i = -2; i <= 2; i++) line(ctx, -22, i * 20, 22, i * 20, 3, 'rgba(160,110,0,0.5)'); ctx.beginPath(); ctx.moveTo(-26, 30); ctx.quadraticCurveTo(-50, -20, -10, -50); ctx.quadraticCurveTo(-20, 0, 0, 62); fillStroke(ctx, '#5cb84a', 5); ctx.restore(); }
function chocolate(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -50, -36, 100, 72, 6); fillStroke(ctx, '#6b3a1a', 6); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rrect(ctx, -42 + i * 30, -28 + j * 32, 24, 24, 3); ctx.fillStyle = '#7d4824'; ctx.fill(); } ctx.restore(); }
function honeyPot(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-60, -80); ctx.quadraticCurveTo(-100, 0, -60, 60); ctx.lineTo(60, 60); ctx.quadraticCurveTo(100, 0, 60, -80); ctx.closePath(); fillStroke(ctx, '#c97b2a', 7);
  ellipse(ctx, 0, -80, 64, 18); fillStroke(ctx, '#ffb52e', 6);
  ctx.beginPath(); ctx.moveTo(-40, -78); ctx.quadraticCurveTo(-46, -40, -30, -30); ctx.quadraticCurveTo(-20, -50, -10, -76); ctx.fillStyle = '#ffb52e'; ctx.fill();
  rrect(ctx, -46, -20, 92, 46, 8); fillStroke(ctx, '#f4e2b8', 4); outlinedText(ctx, 'HONEY', 0, 4, 22, '#7a4a12', '#f4e2b8', 2);
  for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; bee(ctx, Math.cos(a) * 120, -110 + Math.sin(a * 1.3) * 40, 0.8, t + i); }
  ctx.restore();
}
function bee(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, -6, -14, 10, 14 * Math.abs(Math.sin(t * 40)), -0.4); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  ellipse(ctx, 0, 0, 18, 12); fillStroke(ctx, '#ffd23f', 4); line(ctx, -2, -11, -2, 11, 4); line(ctx, 8, -9, 8, 9, 4);
  ctx.restore();
}
function chest(ctx, x, y, s, t, label) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -110, -60, 220, 110, 10); fillStroke(ctx, '#7a5030', 7);
  ctx.beginPath(); ctx.moveTo(-110, -60); ctx.quadraticCurveTo(0, -150, 110, -60); ctx.closePath(); fillStroke(ctx, '#8a5a32', 7);
  [-70, 70].forEach(px => line(ctx, px, -110 + Math.abs(px) * 0.5, px, 50, 12, '#d4a017'));
  rrect(ctx, -24, -50, 48, 52, 6); fillStroke(ctx, '#d4a017', 5); circle(ctx, 0, -28, 7); ctx.fillStyle = '#111'; ctx.fill();
  for (let i = 0; i < 4; i++) sparkle(ctx, Math.cos(t * 2 + i * 1.6) * 150, -60 + Math.sin(t * 3 + i) * 70, 14, '#fff6a0', t * 3);
  if (label) outlinedText(ctx, label, 0, 100, 40, '#fff', '#111', 8);
  ctx.restore();
}
function stamp(ctx, lt, t0, x, y, txt, col = '#d62828', size = 70, rot = -0.15) {
  if (lt < t0) return;
  const a = seg(lt, t0, t0 + 0.18);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(2.2, 1, easeOut(a)); ctx.scale(sc, sc); ctx.globalAlpha = a;
  ctx.font = `${size}px ${FONT_TITLE}`; const w = ctx.measureText(txt).width + 40;
  rrect(ctx, -w / 2, -size * 0.7, w, size * 1.3, 12); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4);
  ctx.restore();
}
function crossOut(ctx, x, y, r, p) {
  if (p <= 0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#e3262e'; ctx.lineWidth = 16;
  const a = clamp(p * 2), b = clamp(p * 2 - 1);
  ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x - r + 2 * r * a, y - r + 2 * r * a); ctx.stroke();
  if (b > 0) { ctx.beginPath(); ctx.moveTo(x + r, y - r); ctx.lineTo(x + r - 2 * r * b, y - r + 2 * r * b); ctx.stroke(); }
  ctx.restore();
}
function iconCard(ctx, x, y, s, a, drawFn, label) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); const sc = easeOutBack(clamp(a)) * s; ctx.scale(sc, sc);
  rrect(ctx, -110, -110, 220, 220, 36); fillStroke(ctx, '#fffaf0', 8);
  drawFn(ctx);
  if (label) outlinedText(ctx, label, 0, 150, 40, '#fff', '#111', 8);
  ctx.restore();
}

// ---------- icons ----------
function iconSignal(ctx) { for (let i = 0; i < 4; i++) { rrect(ctx, -60 + i * 32, 40 - i * 26 - 20, 22, 20 + i * 26, 4); fillStroke(ctx, '#888', 4); } }
function iconBolt(ctx) { poly(ctx, [[10, -80], [-40, 10], [0, 10], [-20, 80], [45, -15], [5, -15]]); fillStroke(ctx, '#ffd23f', 6); }
function iconCoffee(ctx) { rrect(ctx, -50, -30, 80, 90, 10); fillStroke(ctx, '#fff', 6); ctx.beginPath(); ctx.arc(36, 14, 22, -1.4, 1.4); ctx.lineWidth = 9; ctx.strokeStyle = '#111'; ctx.stroke(); ellipse(ctx, -10, -30, 40, 10); fillStroke(ctx, '#6b3a1a', 5); for (let i = 0; i < 3; i++) line(ctx, -30 + i * 20, -50, -26 + i * 20, -80, 5, '#aaa'); }
function iconPill(ctx) { ctx.save(); ctx.rotate(-0.6); rrect(ctx, -70, -28, 140, 56, 28); fillStroke(ctx, '#fff', 6); ctx.beginPath(); ctx.rect(-70, -28, 70, 56); ctx.save(); ctx.clip(); rrect(ctx, -70, -28, 140, 56, 28); ctx.fillStyle = '#e3262e'; ctx.fill(); ctx.restore(); rrect(ctx, -70, -28, 140, 56, 28); ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.restore(); }
function iconSyringe(ctx) { ctx.save(); ctx.rotate(0.7); rrect(ctx, -20, -60, 40, 100, 6); fillStroke(ctx, '#dff3ff', 6); rrect(ctx, -10, -20, 20, 50, 3); ctx.fillStyle = '#5ac8fa'; ctx.fill(); line(ctx, 0, 40, 0, 80, 5); line(ctx, -30, -60, 30, -60, 8); line(ctx, 0, -60, 0, -90, 8); ctx.restore(); }
function iconShower(ctx) { ctx.save(); line(ctx, -40, 60, -40, -60, 10); line(ctx, -40, -60, 20, -60, 10); ellipse(ctx, 30, -48, 34, 14); fillStroke(ctx, '#bbb', 6); for (let i = 0; i < 5; i++) line(ctx, 10 + i * 10, -26, 4 + i * 12, 40, 4, '#5ac8fa'); ctx.restore(); }
function iconPizza(ctx) { poly(ctx, [[-70, -50], [70, -50], [0, 80]]); fillStroke(ctx, '#ffd36b', 6); rrect(ctx, -80, -70, 160, 28, 14); fillStroke(ctx, '#c98a3a', 6); [[-20, -20], [20, -10], [0, 25]].forEach(([a, b]) => { circle(ctx, a, b, 13); fillStroke(ctx, '#e3262e', 4); }); }
function iconBed(ctx) { rrect(ctx, -90, -10, 180, 50, 8); fillStroke(ctx, '#5a6fd1', 6); rrect(ctx, -90, -60, 20, 120, 4); fillStroke(ctx, '#8a5a32', 5); rrect(ctx, -66, -34, 60, 28, 12); fillStroke(ctx, '#fff', 5); line(ctx, 80, 40, 80, 60, 10); }
function iconPhone(ctx) { drawPhone(ctx, 0, 0, 80, 150, 0, { mode: 'home', battery: 87, signal: true, wifi: true }); }

// ---------- health ----------
function drawPig(ctx, x, y, s, t, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), s);
  [-50, -20, 30, 60].forEach(lx => { rrect(ctx, lx - 10, -40, 20, 40, 6); fillStroke(ctx, '#f4a7b9', 5); });
  ellipse(ctx, 0, -70, 100, 60); fillStroke(ctx, '#f7b6c6', 7);
  ctx.beginPath(); ctx.arc(-108, -84, 12, 0, Math.PI * 1.6); ctx.lineWidth = 5; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.save(); ctx.translate(90, -86 + Math.sin(t * 4) * 2);
  poly(ctx, [[-20, -40], [-6, -70], [8, -40]]); fillStroke(ctx, '#f4a7b9', 5);
  circle(ctx, 0, 0, 44); fillStroke(ctx, '#f7b6c6', 6);
  ellipse(ctx, 30, 10, 20, 16); fillStroke(ctx, '#f48aa5', 5); circle(ctx, 24, 10, 4); ctx.fillStyle = '#7a2a3a'; ctx.fill(); circle(ctx, 36, 10, 4); ctx.fill();
  circle(ctx, 4, -12, 5); ctx.fillStyle = '#111'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
function germ(ctx, x, y, s, t, col = '#7bd34a') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + x) * 0.3); ctx.scale(s, s);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 40 : 52 + Math.sin(t * 6 + i) * 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
  fillStroke(ctx, col, 5);
  [-14, 14].forEach(dx => { circle(ctx, dx, -6, 9); fillStroke(ctx, '#fff', 3); circle(ctx, dx + 2, -4, 4); ctx.fillStyle = '#111'; ctx.fill(); });
  ctx.beginPath(); ctx.arc(0, 10, 12, 0.2, Math.PI - 0.2); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke();
  line(ctx, -26, -24, -8, -14, 4); line(ctx, 26, -24, 8, -14, 4);
  ctx.restore();
}
function stink(ctx, x, y, t, n = 3, col = 'rgba(140,200,60,0.75)') {
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.5 + i / n) % 1;
    ctx.beginPath(); const bx = x + (i - (n - 1) / 2) * 50;
    for (let k = 0; k < 20; k++) { const f = k / 19; ctx.lineTo(bx + Math.sin(f * 8 + t * 3 + i) * 14, y - f * 160 - ph * 40); }
    ctx.lineWidth = 7; ctx.strokeStyle = col.replace('0.75', String(0.75 * (1 - ph * 0.6))); ctx.lineCap = 'round'; ctx.stroke();
  }
}
function fly(ctx, x, y, t) { circle(ctx, x, y, 6); ctx.fillStyle = '#111'; ctx.fill(); ellipse(ctx, x - 5, y - 8, 6, 9 * Math.abs(Math.sin(t * 50)), -0.4); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill(); ellipse(ctx, x + 5, y - 8, 6, 9 * Math.abs(Math.sin(t * 50)), 0.4); ctx.fill(); }
function leechJar(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -50, -110, 100, 120, 18); fillStroke(ctx, 'rgba(180,220,230,0.7)', 6);
  rrect(ctx, -56, -126, 112, 22, 6); fillStroke(ctx, '#8a5a32', 5);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let k = 0; k < 10; k++) ctx.lineTo(-30 + k * 6, -60 + i * 26 + Math.sin(k * 0.9 + t * 4 + i) * 6); ctx.lineWidth = 9; ctx.strokeStyle = '#3a2a2a'; ctx.lineCap = 'round'; ctx.stroke(); }
  outlinedText(ctx, 'LEECHES', 0, 40, 26, '#fff', '#111', 6);
  ctx.restore();
}
function barChart(ctx, x, y, a, bars) {
  // bars: [[label, value, max, col]]
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -460, -380, 920, 520, 30); fillStroke(ctx, 'rgba(255,250,240,0.95)', 8);
  line(ctx, -380, 60, 400, 60, 6);
  bars.forEach(([lab, val, valTxt, col], i) => {
    const bx = -210 + i * 420, h = 340 * val * easeOut(clamp(a * 1.3 - i * 0.3));
    rrect(ctx, bx - 70, 60 - h, 140, h, 10); fillStroke(ctx, col, 6);
    if (h > 40) outlinedText(ctx, valTxt, bx, 60 - h - 40, 54, '#111', '#fff', 6);
    ctx.fillStyle = '#111'; ctx.font = `700 34px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lab.split('\n').forEach((l, k) => ctx.fillText(l, bx, 96 + k * 38));
  });
  ctx.restore();
}

// ---------- time & knowledge ----------
function sundial(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -40, -120, 80, 120, 6); fillStroke(ctx, '#a99f8c', 6);
  ellipse(ctx, 0, -130, 130, 40); fillStroke(ctx, '#c9c0ac', 6);
  for (let i = 0; i < 12; i++) { const a = Math.PI + i / 11 * Math.PI; line(ctx, Math.cos(a) * 90, -130 + Math.sin(a) * 26, Math.cos(a) * 112, -130 + Math.sin(a) * 33, 4, '#5a5040'); }
  poly(ctx, [[0, -130], [0, -210], [50, -130]]); fillStroke(ctx, '#7a6a50', 5);
  ctx.save(); ctx.globalAlpha = 0.35; poly(ctx, [[0, -130], [Math.cos(t * 0.3 + 2.4) * 110, -130 + Math.sin(t * 0.3 + 2.4) * 30], [Math.cos(t * 0.3 + 2.5) * 110, -130 + Math.sin(t * 0.3 + 2.5) * 30]]); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
  ctx.restore();
}
function churchBell(ctx, x, y, s, t, ringing) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -160, -40, 320, 30, 6); fillStroke(ctx, '#6b4423', 6);
  ctx.save(); ctx.translate(0, -10); ctx.rotate(ringing ? Math.sin(t * 6) * 0.4 : 0);
  ctx.beginPath(); ctx.moveTo(-40, 10); ctx.quadraticCurveTo(-50, 100, -100, 150); ctx.lineTo(100, 150); ctx.quadraticCurveTo(50, 100, 40, 10); ctx.closePath(); fillStroke(ctx, '#d4a017', 7);
  circle(ctx, 0, 160, 18); fillStroke(ctx, '#8a6a12', 5);
  ctx.restore();
  if (ringing) for (let i = 0; i < 3; i++) { const ph = (t * 1.5 + i / 3) % 1; ctx.beginPath(); ctx.arc(0, 90, 160 + ph * 160, -0.6, 0.6); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,220,120,${1 - ph})`; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 90, 160 + ph * 160, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); }
  ctx.restore();
}
function cauldron(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  flame(ctx, -40, 0, 50, t); flame(ctx, 30, 0, 60, t + 0.5);
  ctx.beginPath(); ctx.moveTo(-120, -160); ctx.quadraticCurveTo(-140, -10, 0, -10); ctx.quadraticCurveTo(140, -10, 120, -160); ctx.closePath(); fillStroke(ctx, '#2c2c34', 7);
  ellipse(ctx, 0, -160, 124, 30); fillStroke(ctx, '#7fc8ff', 6);
  for (let i = 0; i < 7; i++) { const ph = (t * 1.6 + hash(i)) % 1; circle(ctx, -80 + hash(i * 3) * 160, -160 - ph * 30, 6 + ph * 8); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,255,255,${1 - ph})`; ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; circle(ctx, -40 + i * 40 + Math.sin(t + i) * 20, -200 - ph * 160, 20 + ph * 30); ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - ph)})`; ctx.fill(); }
  ctx.restore();
}
function solarDiagram(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 300, 120); ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = '#5a3a1a'; ctx.stroke(); ctx.setLineDash([]);
  circle(ctx, 0, 0, 70); ctx.fillStyle = '#ffcf3a'; glow(ctx, '#ffb300', 40); ctx.fill(); noGlow(ctx); ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.4; line(ctx, Math.cos(a) * 84, Math.sin(a) * 84, Math.cos(a) * 104, Math.sin(a) * 104, 6, '#ffb300'); }
  const a = t * 0.9; const ex = Math.cos(a) * 300, ey = Math.sin(a) * 120;
  circle(ctx, ex, ey, 34); fillStroke(ctx, '#3a86c8', 6);
  ctx.beginPath(); ctx.arc(ex - 6, ey - 4, 18, 0.5, 3.5); ctx.fillStyle = '#4caf50'; ctx.fill();
  ctx.restore();
}
function techChain(ctx, x, y, a, t) {
  const items = [['MINE', d => { line(d, -40, 40, 40, -40, 10, '#8a5a32'); poly(d, [[20, -70], [70, -20], [40, -10], [10, -40]]); fillStroke(d, '#9aa1ad', 5); }],
    ['FACTORY', d => { poly(d, [[-70, 60], [-70, -10], [-30, 10], [-30, -10], [10, 10], [10, -60], [40, -60], [40, 60]]); fillStroke(d, '#c0392b', 6); for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i / 2) % 1; circle(d, 25, -70 - ph * 50, 12 + ph * 14); d.fillStyle = `rgba(160,160,160,${1 - ph})`; d.fill(); } }],
    ['SHIP', d => { poly(d, [[-70, 10], [70, 10], [50, 50], [-50, 50]]); fillStroke(d, '#3a86c8', 6); rrect(d, -40, -30, 30, 40, 3); fillStroke(d, '#e3262e', 4); rrect(d, 0, -30, 30, 40, 3); fillStroke(d, '#ffcf3a', 4); }],
    ['CHIP', d => { rrect(d, -50, -50, 100, 100, 10); fillStroke(d, '#2b2b3a', 6); for (let i = -2; i <= 2; i++) { line(d, i * 18, -50, i * 18, -70, 5); line(d, i * 18, 50, i * 18, 70, 5); } rrect(d, -24, -24, 48, 48, 4); fillStroke(d, '#d4a017', 4); }],
    ['PHONE', d => iconPhone(d)]];
  items.forEach(([lab, fn], i) => {
    const ai = clamp(a * 6 - i);
    const ix = x + (i - 2) * 360;
    iconCard(ctx, ix, y, 1.0, ai, fn, lab);
    if (i < 4 && clamp(a * 6 - i - 0.6) > 0) { const p = clamp(a * 6 - i - 0.6); line(ctx, ix + 118, y, ix + 118 + 120 * p, y, 10, '#fff'); if (p > 0.9) poly(ctx, [[ix + 248, y], [ix + 228, y - 16], [ix + 228, y + 16]]), ctx.fillStyle = '#fff', ctx.fill(); }
  });
}
function quillWriting(ctx, x, y, s, t, text, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -180, -120, 360, 240, 10); fillStroke(ctx, '#f6e7c1', 6, '#5a3a1a');
  ctx.font = `italic 700 44px "DejaVu Serif", serif`; ctx.fillStyle = '#2a1a0a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const shown = text.slice(0, Math.floor(text.length * p));
  shown.split('\n').forEach((l, i) => ctx.fillText(l, -150, -50 + i * 60));
  const lines = shown.split('\n'); const lw = ctx.measureText(lines[lines.length - 1]).width;
  ctx.save(); ctx.translate(-150 + lw, -60 + (lines.length - 1) * 60); ctx.rotate(-0.6 + Math.sin(t * 20) * 0.05);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -120, 20, -200); ctx.quadraticCurveTo(-10, -120, 0, 0); fillStroke(ctx, '#fff', 4);
  ctx.restore();
  ctx.restore();
}

// ---------- daily life ----------
function drawOx(ctx, x, y, s, t, walk) { drawCow(ctx, x, y, s, { t, chew: false, eyes: 'half', flip: false, headY: Math.sin(walk || 0) * 4 }); }
function plough(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -200, -60, 40, -30, 12, '#6b4423'); line(ctx, 0, -40, -40, 20, 14, '#5a3a1a'); poly(ctx, [[-60, 20], [0, 20], [-30, 40]]); fillStroke(ctx, '#9aa1ad', 5);
  line(ctx, 0, -40, 60, -140, 10, '#6b4423');
  ctx.restore();
}
function fieldRows(ctx, y0, t) {
  ctx.fillStyle = '#8a6a3a'; ctx.fillRect(-1000, y0, W + 2000, H);
  for (let i = 0; i < 9; i++) { const y = y0 + 20 + i * i * 6; line(ctx, -1000, y, W + 1000, y, 4 + i, 'rgba(60,40,20,0.35)'); }
}
function candle(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = radial(ctx, 0, -80, 420, [[0, 'rgba(255,190,90,0.45)'], [1, 'rgba(255,170,60,0)']]); circle(ctx, 0, -80, 420); ctx.fill();
  rrect(ctx, -20, -70, 40, 90, 6); fillStroke(ctx, '#f8f1dc', 5); ellipse(ctx, 0, 22, 50, 12); fillStroke(ctx, '#9aa1ad', 5);
  line(ctx, 0, -70, 0, -84, 3); flame(ctx, 0, -84, 26, t);
  ctx.restore();
}
function strawBed(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -220, -50, 440, 60, 20); fillStroke(ctx, '#e8c35a', 6);
  const r = rng(9); ctx.strokeStyle = 'rgba(150,100,20,0.6)'; ctx.lineWidth = 3;
  for (let i = 0; i < 30; i++) { const px = -200 + r() * 400, py = -40 + r() * 40; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 20, py - 6); ctx.stroke(); }
  rrect(ctx, -200, -80, 300, 40, 18); fillStroke(ctx, '#8a7a5a', 5);
  ctx.restore();
}

// ---------- inventions timeline ----------
const INVENTIONS = [
  ['1026', 'You are here', d => castleSilhouette(d, 0, 60, 0.32, '#7f8fb0')],
  ['1440', 'Printing press', d => { rrect(d, -60, -60, 120, 110, 6); fillStroke(d, '#8a5a32', 6); line(d, -40, -60, -40, -90, 8); line(d, 40, -60, 40, -90, 8); line(d, -50, -90, 50, -90, 10); rrect(d, -40, 0, 80, 30, 4); fillStroke(d, '#fff', 4); }],
  ['1609', 'Telescope', d => { d.save(); d.rotate(-0.5); rrect(d, -80, -18, 160, 36, 10); fillStroke(d, '#d4a017', 6); rrect(d, 40, -24, 40, 48, 8); fillStroke(d, '#8a5a32', 5); d.restore(); line(d, 0, 10, -30, 70, 6); line(d, 0, 10, 30, 70, 6); }],
  ['1712', 'Steam engine', d => { rrect(d, -70, -30, 110, 80, 10); fillStroke(d, '#2c2c34', 6); rrect(d, 30, -80, 30, 60, 4); fillStroke(d, '#2c2c34', 5); circle(d, -30, 60, 26); fillStroke(d, '#e3262e', 5); circle(d, 40, 60, 26); fillStroke(d, '#e3262e', 5); }],
  ['1879', 'Light bulb', d => { circle(d, 0, -20, 50); d.fillStyle = '#fff6b0'; glow(d, '#ffe066', 30); d.fill(); noGlow(d); d.lineWidth = 6; d.strokeStyle = '#111'; d.stroke(); rrect(d, -24, 26, 48, 40, 6); fillStroke(d, '#9aa1ad', 5); }],
  ['1903', 'Airplane', d => { rrect(d, -80, -12, 160, 24, 10); fillStroke(d, '#f2e6c9', 5); rrect(d, -20, -60, 30, 120, 6); fillStroke(d, '#f2e6c9', 5); rrect(d, -20, -70, 30, 12, 4); fillStroke(d, '#c0392b', 4); }],
  ['1969', 'Moon landing', d => { circle(d, 0, 0, 60); fillStroke(d, '#d8d8e0', 6); circle(d, -20, -14, 12); d.fillStyle = '#b8b8c4'; d.fill(); circle(d, 22, 18, 9); d.fill(); line(d, 10, -60, 10, -100, 4); poly(d, [[10, -100], [44, -90], [10, -80]]); fillStroke(d, '#e3262e', 3); }],
  ['2007', 'Smartphone', d => iconPhone(d)]
];
