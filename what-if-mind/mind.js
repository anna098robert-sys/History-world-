// ============================================================
// AMORIELLE — "What If Your Crush Could Read Your Mind?!"
// Character tweaks for this story + new locations + thought-bubble visuals
// (builds on ../what-if-crush/kids.js and env.js)
// ============================================================
'use strict';
// Emma: pink eyes and a larger bow; the boy: rosy cheeks
Object.assign(KIDS.emma, { iris: '#d64a8a', bowScale: 1.35 });
Object.assign(KIDS.boy, { baseBlush: 0.3 });

// ---------------- thought bubble ----------------
// drawFn draws content inside a box of size w×h centred at (0,0)
function thoughtBubble(ctx, x, y, w, h, appear, tail, drawFn, t = 0) {
  if (appear <= 0) return;
  const a = easeOutBack(clamp(appear));
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6); ctx.scale(a, a);
  const blobs = [];
  const n = 14;
  for (let i = 0; i < n; i++) { const an = i / n * TAU; blobs.push([Math.cos(an) * w * 0.48, Math.sin(an) * h * 0.46, Math.min(w, h) * 0.2 + (i % 2) * 8]); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
  blobs.forEach(([bx, by, r]) => { circle(ctx, bx, by, r); ctx.stroke(); });
  ellipse(ctx, 0, 0, w * 0.5, h * 0.48); ctx.stroke();
  blobs.forEach(([bx, by, r]) => { circle(ctx, bx, by, r - 3.5); ctx.fill(); });
  ellipse(ctx, 0, 0, w * 0.5 - 3, h * 0.48 - 3); ctx.fill();
  if (tail) [[0.62, 18], [0.8, 12], [0.93, 7]].forEach(([f, r]) => { circle(ctx, tail[0] * f / a, tail[1] * f / a, r); ctx.fill(); ctx.stroke(); });
  ctx.save(); ellipse(ctx, 0, 0, w * 0.5, h * 0.48); ctx.clip(); drawFn(ctx, w, h); ctx.restore();
  ctx.restore();
}
// pink "signal" waves travelling from his thoughts to Emma
function mindWaves(ctx, x0, y0, x1, y1, t, a = 1) {
  if (a <= 0) return;
  const ang = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(ang); ctx.globalAlpha = a;
  for (let i = 0; i < 5; i++) {
    const p = (t * 0.9 + i / 5) % 1;
    ctx.beginPath(); ctx.arc(p * d, 0, 26 + p * 30, -0.7, 0.7);
    ctx.lineWidth = 7; ctx.strokeStyle = `rgba(255,95,170,${1 - p})`; glow(ctx, '#ff5fa8', 16); ctx.stroke();
  }
  noGlow(ctx);
  for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; heartShape(ctx, p * d, Math.sin(p * 9 + i) * 24, 9, '#ff7fb0'); }
  ctx.restore();
}
function comicMark(ctx, x, y, kind, t, s = 1) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 12) * 4); ctx.scale(s, s);
  if (kind === '!?') { outlinedText(ctx, '!?', 0, 0, 110, '#ffd23f', INK, 18); }
  else if (kind === 'burst') { ctx.save(); for (let i = 0; i < 8; i++) { ctx.rotate(TAU / 8); line(ctx, 0, -70, 0, -110, 8, INK); line(ctx, 0, -70, 0, -110, 4, '#ffd23f'); } ctx.restore(); }
  else if (kind === 'sparkles') { for (let i = 0; i < 5; i++) sparkle(ctx, Math.cos(t * 2 + i * 1.3) * 90, Math.sin(t * 2 + i * 1.3) * 50, 16, '#fff6a0', t * 3); }
  ctx.restore();
}

// ---------------- thought contents ----------------
function thToothpaste(c) { c.save(); c.rotate(-0.3); rrect(c, -90, -26, 150, 52, 14); fillStroke(c, '#fff', 6, INK); rrect(c, 60, -16, 30, 32, 6); fillStroke(c, '#5ac8fa', 5, INK); line(c, -60, -12, 20, -12, 6, '#5ac8fa'); c.restore(); outlinedText(c, '?!', 70, -60, 56, '#ff4f7a', INK, 8); }
function thStrawberry(c, t) {
  c.save(); c.translate(0, 10); c.rotate(Math.sin(t * 2) * 0.1);
  c.beginPath(); c.moveTo(0, 70); c.bezierCurveTo(-80, 20, -70, -50, 0, -40); c.bezierCurveTo(70, -50, 80, 20, 0, 70); fillStroke(c, '#ff3b5c', 6, INK);
  for (let i = 0; i < 9; i++) { ellipse(c, -30 + (i % 3) * 30, -10 + Math.floor(i / 3) * 24, 3, 5); c.fillStyle = '#ffe08a'; c.fill(); }
  poly(c, [[-34, -44], [0, -30], [34, -44], [10, -50], [0, -70], [-10, -50]]); fillStroke(c, '#3fae5a', 5, INK);
  c.restore();
}
function thElephant(c, t) {
  c.save(); c.scale(0.95, 0.95);
  // purple elephant with sunglasses eating pizza
  [-50, -20, 30, 60].forEach(x => { rrect(c, x - 14, 30, 28, 60, 10); fillStroke(c, '#9a6ad8', 5, INK); });
  ellipse(c, 0, 10, 90, 60); fillStroke(c, '#9a6ad8', 6, INK);
  ellipse(c, -60, -10, 30, 44); fillStroke(c, '#b48cf0', 5, INK);
  circle(c, 70, -30, 52); fillStroke(c, '#9a6ad8', 6, INK);
  ellipse(c, 40, -30, 26, 36); fillStroke(c, '#b48cf0', 5, INK);
  c.beginPath(); c.moveTo(100, -10); c.quadraticCurveTo(140, 20, 120 + Math.sin(t * 6) * 6, 50); c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.lineWidth = 14; c.strokeStyle = '#9a6ad8'; c.stroke();
  rrect(c, 52, -50, 34, 20, 6); c.fillStyle = '#111'; c.fill(); rrect(c, 90, -50, 30, 20, 6); c.fill(); line(c, 86, -42, 90, -42, 4, '#111');
  c.save(); c.translate(124, 60); c.rotate(-0.4 + Math.sin(t * 6) * 0.1); poly(c, [[-26, -16], [26, -16], [0, 40]]); fillStroke(c, '#ffd36b', 5, INK); rrect(c, -30, -24, 60, 12, 6); fillStroke(c, '#d98a3a', 4, INK); circle(c, -6, 0, 6); c.fillStyle = '#e3262e'; c.fill(); circle(c, 8, 12, 5); c.fill(); c.restore();
  c.restore();
}
function miniKid(c, who, x, y, s, o) { drawKid(c, who, x, y, s, Object.assign({ t: 0, noBlink: true }, o)); }
function thHands(c, t) { c.fillStyle = '#ffd9a8'; c.fillRect(-300, -200, 600, 400); miniKid(c, 'boy', -40, 120, 0.42, { expr: 'happy', armR: [1.0, -0.15] }); miniKid(c, 'emma', 38, 120, 0.42, { expr: 'happy', armL: [1.0, -0.15] }); heartShape(c, 0, -90, 16, '#ff4f7a'); }
function thMovie(c, t) {
  c.fillStyle = '#2a1f48'; c.fillRect(-300, -200, 600, 400);
  rrect(c, -150, -110, 300, 110, 6); c.fillStyle = '#bfe6ff'; c.fill(); c.globalAlpha = 0.5 + 0.2 * Math.sin(t * 3); heartShape(c, 0, -56, 26, '#ff7fb0'); c.globalAlpha = 1;
  miniKid(c, 'boy', -40, 160, 0.36, { expr: 'happy', look: [1, -1] }); miniKid(c, 'emma', 36, 160, 0.36, { expr: 'closed', headTilt: -0.35, headX: -18 });
  rrect(c, -20, 40, 40, 44, 6); fillStroke(c, '#e3262e', 4, INK); for (let i = 0; i < 4; i++) { circle(c, -12 + i * 8, 36, 8); fillStroke(c, '#fff6d0', 3, INK); }
}
function thPopcorn(c) { rrect(c, -40, -20, 80, 90, 8); fillStroke(c, '#e3262e', 5, INK); for (let i = 0; i < 3; i++) line(c, -24 + i * 24, -18, -24 + i * 24, 68, 8, '#fff'); for (let i = 0; i < 7; i++) { circle(c, -36 + i * 12, -26 - (i % 2) * 12, 15); fillStroke(c, '#fff6d0', 4, INK); } }
function thWow(c) { outlinedText(c, 'WOW', 0, 6, 110, '#ff4f7a', INK, 14); }
function thRing(c, t) { miniKid(c, 'boy', -40, 120, 0.42, { expr: 'shy', armR: [1.0, -0.15] }); miniKid(c, 'emma', 38, 120, 0.42, { expr: 'happy', armL: [1.0, -0.15] }); heartShape(c, 0, -100, 22, '#ff4f7a'); outlinedText(c, '?', 90, -70, 60, '#2f4fc4', INK, 8); }
function thBlank(c, t) { c.fillStyle = '#f2f2f2'; c.fillRect(-300, -200, 600, 400); line(c, -100, 0, 100, 0, 6, '#ccc'); }

// ---------------- cafeteria ----------------
function bgCafeteria(ctx, t) {
  ctx.fillStyle = vgrad(ctx, -300, 760, [[0, '#fbe9f2'], [1, '#efd7e8']]); ctx.fillRect(-600, -400, W + 1200, 1160);
  for (let i = 0; i < 4; i++) { rrect(ctx, -100 + i * 560, 80, 420, 300, 10); fillStroke(ctx, '#cfeeff', 9, INK); line(ctx, 110 + i * 560, 80, 110 + i * 560, 380, 7, INK); }
  sunBeams(ctx, 400, 100, 0.9, 6, 'rgba(255,245,215,0.06)', 1500, 1.0);
  // serving counter with trays (no text)
  rrect(ctx, 1300, 440, 700, 140, 10); fillStroke(ctx, '#c9cfd9', 7, INK);
  for (let i = 0; i < 5; i++) { rrect(ctx, 1330 + i * 130, 450, 110, 40, 8); fillStroke(ctx, ['#ffd36b', '#9fd8a0', '#ff9f80', '#f4e1b0', '#c9a0e8'][i], 4, INK); }
  ctx.fillStyle = '#d9c3d6'; ctx.fillRect(-600, 600, W + 1200, 800); line(ctx, -600, 600, W + 600, 600, 5, INK);
  for (let x = -600; x < W + 600; x += 120) for (let y = 600; y < 1400; y += 120) if (((x + y) / 120) % 2 === 0) { ctx.fillStyle = '#ccb3c9'; ctx.fillRect(x, y, 120, 120); }
  // background tables
  [[300, 700], [1650, 700]].forEach(([x, y]) => { rrect(ctx, x - 160, y - 20, 320, 30, 10); fillStroke(ctx, '#f6f6fa', 5, INK); line(ctx, x - 130, y + 10, x - 130, y + 90, 8, INK); line(ctx, x + 130, y + 10, x + 130, y + 90, 8, INK); });
}
function lunchTable(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -420, -24, 840, 44, 14); fillStroke(ctx, '#f6f6fa', 6, INK);
  rrect(ctx, -400, 20, 800, 110, 10); fillStroke(ctx, '#dcdce6', 5, INK);
  [[-170, '#ffb3cf'], [170, '#bcd2ff']].forEach(([tx, col]) => { rrect(ctx, tx - 90, -48, 180, 34, 8); fillStroke(ctx, col, 4, INK); circle(ctx, tx - 40, -40, 16); fillStroke(ctx, '#ffd36b', 3, INK); rrect(ctx, tx + 10, -56, 50, 22, 6); fillStroke(ctx, '#9fd8a0', 3, INK); });
  ctx.restore();
}

// ---------------- school gates at sunset ----------------
function bgGates(ctx, t, glowA = 1) {
  sky(ctx, '#ff7a8a', '#ffd2a0', -300, 720);
  ctx.fillStyle = vgrad(ctx, -300, 400, [[0, 'rgba(120,80,200,0.55)'], [1, 'rgba(120,80,200,0)']]); ctx.fillRect(-600, -400, W + 1200, 800);
  circle(ctx, 960, 600, 170); ctx.fillStyle = '#fff2b8'; glow(ctx, '#ffb060', 100 * glowA); ctx.fill(); noGlow(ctx);
  sunBeams(ctx, 960, 600, -Math.PI / 2, 11, 'rgba(255,220,170,0.05)', 1700, 3.2);
  for (let i = 0; i < 4; i++) cloud(ctx, ((i * 520 + t * 8) % (W + 600)) - 300, 120 + (i % 2) * 70, 1.0, i % 2 ? '#ffc2c8' : '#ffd8c0');
  // school building silhouette
  ctx.fillStyle = '#7a4a6a'; ctx.fillRect(-200, 400, 2400, 300); poly(ctx, [[760, 400], [960, 290], [1160, 400]]); ctx.fill();
  for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgba(255,220,150,0.6)'; ctx.fillRect(-120 + i * 190, 450, 60, 80); }
  // gate: brick pillars + iron gate swung open
  [[420], [1500]].forEach(([x]) => { rrect(ctx, x - 60, 300, 120, 460, 6); fillStroke(ctx, '#b55a44', 7, INK); for (let y = 310; y < 760; y += 30) line(ctx, x - 58, y, x + 58, y, 2, 'rgba(60,20,10,0.3)'); rrect(ctx, x - 76, 280, 152, 36, 6); fillStroke(ctx, '#d6c2b0', 6, INK); circle(ctx, x, 250, 28); fillStroke(ctx, '#ffe7a3', 5, INK); });
  [[480, 1], [1440, -1]].forEach(([x, sd]) => { for (let i = 0; i < 6; i++) line(ctx, x + sd * i * 30, 380 + i * 6, x + sd * i * 30, 760, 7, '#2a2238'); line(ctx, x, 400, x + sd * 160, 430, 8, '#2a2238'); line(ctx, x, 600, x + sd * 160, 620, 8, '#2a2238'); });
  ctx.fillStyle = '#c9a07a'; ctx.fillRect(-600, 760, W + 1200, 700); line(ctx, -600, 760, W + 600, 760, 6, INK);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,140,90,0.45)'; ctx.fillRect(-600, -400, W + 1200, 1800); ctx.restore();
}
function glowHearts(ctx, t, n, cx, cy, r) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + t * 0.5, rr = r + Math.sin(t * 2 + i) * 30;
    ctx.save(); glow(ctx, '#ff7fb0', 20); heartShape(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.55, 14 + (i % 3) * 5, ['#ff7fb0', '#ff4f7a', '#ffb3d1'][i % 3]); ctx.restore();
  }
}

// ---------------- AMORIELLE end card ----------------
function endCardAmorielle(ctx, t) {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#ffd1e2'], [0.5, '#e6cfff'], [1, '#c9d8ff']]); ctx.fillRect(0, 0, W, H);
  floatingHearts(ctx, t, 20, 80, W - 80, H + 80);
  const a = easeOutBack(seg(t, 0.3, 1.0));
  ctx.save(); ctx.translate(W / 2, 330); ctx.scale(a, a);
  ctx.save(); glow(ctx, '#ff7fb0', 40); outlinedText(ctx, 'AMORIELLE', 0, 0, 150, '#ff4f9a', '#fff', 20); ctx.restore();
  outlinedText(ctx, 'Every Heart Has a Story.', 0, 120, 64, '#6a3fc8', '#fff', 10);
  ctx.restore();
  const b = easeOutBack(seg(t, 1.8, 2.4));
  ctx.save(); ctx.translate(W / 2, 680); ctx.scale(b, b);
  rrect(ctx, -380, -60, 760, 120, 60); fillStroke(ctx, '#e3262e', 8, '#fff');
  outlinedText(ctx, 'SUBSCRIBE FOR MORE STORIES!', 0, 4, 52, '#fff', INK, 8);
  ctx.restore();
  drawKid(ctx, 'boy', 360, 1150, 1.3, { t, expr: 'love', armR: [2.5, 0.4] });
  drawKid(ctx, 'emma', 1560, 1150, 1.3, { t, expr: 'happy', armL: [2.5, 0.4] });
}
