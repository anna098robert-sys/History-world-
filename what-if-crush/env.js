// ============================================================
// Environments & props — "What If My Crush Likes Me Back?"
// ============================================================
'use strict';
const HAND = '"Caveat", "Fredoka", cursive';
const PURPLE = '#6a3fc8';

function sunBeams(ctx, x, y, ang, n, col, len = 1600, spread = 0.5) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = ang + (i / (n - 1) - 0.5) * spread;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - 0.03) * len, y + Math.sin(a - 0.03) * len); ctx.lineTo(x + Math.cos(a + 0.03) * len, y + Math.sin(a + 0.03) * len); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function dust(ctx, t, n, x0, x1, y0, y1, col = 'rgba(255,240,200,0.6)') {
  for (let i = 0; i < n; i++) { const x = lerp(x0, x1, hash(i)) + Math.sin(t * 0.4 + i) * 20, y = lerp(y0, y1, (hash(i * 3) + t * 0.02 * hash(i * 7)) % 1); circle(ctx, x, y, 1.5 + hash(i) * 2.5); ctx.fillStyle = col; ctx.fill(); }
}

// ---------------- classroom (camera faces the students; the board is behind the camera) ----------------
function bgClassroom(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, -300, 760, [[0, '#f7ecd6'], [1, '#efdcbc']]); ctx.fillRect(-600, -400, W + 1200, 1160);
  ctx.fillStyle = '#d9c29a'; ctx.fillRect(-600, 560, W + 1200, 40); line(ctx, -600, 560, W + 600, 560, 4, 'rgba(0,0,0,0.15)');
  // windows on the left
  for (let i = 0; i < 2; i++) {
    const x = -60 + i * 420;
    rrect(ctx, x, 90, 360, 400, 10); fillStroke(ctx, '#bfe6ff', 10, INK);
    ctx.save(); rrect(ctx, x, 90, 360, 400, 10); ctx.clip();
    ctx.fillStyle = vgrad(ctx, 90, 490, [[0, '#9fd8ff'], [1, '#e6f6ff']]); ctx.fillRect(x, 90, 360, 400);
    cloud(ctx, x + 60 + (t * 6 % 200), 170, 0.5); ellipse(ctx, x + 180, 520, 260, 120); ctx.fillStyle = '#8fd17a'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 280, 420, 90, 0, TAU); ctx.fillStyle = '#ffb3c6'; ctx.fill(); ctx.restore();
    line(ctx, x + 180, 90, x + 180, 490, 8, INK); line(ctx, x, 290, x + 360, 290, 8, INK);
  }
  // bulletin board, clock, poster
  rrect(ctx, 900, 120, 420, 260, 8); fillStroke(ctx, '#c9935a', 8, INK);
  [[930, 150, '#fff6a0', -0.05], [1060, 160, '#bfe6ff', 0.06], [1190, 150, '#ffd1e0', -0.04], [980, 270, '#c9f5c9', 0.04], [1130, 280, '#fff', -0.06]].forEach(([x, y, c, r]) => { ctx.save(); ctx.translate(x + 50, y + 40); ctx.rotate(r); rrect(ctx, -50, -40, 100, 80, 3); fillStroke(ctx, c, 3, INK); circle(ctx, 0, -32, 5); ctx.fillStyle = '#e3262e'; ctx.fill(); ctx.restore(); });
  const clockT = o.clock || [8, 47];
  circle(ctx, 1560, 200, 80); fillStroke(ctx, '#fff', 8, INK);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, 1560 + Math.cos(a) * 62, 200 + Math.sin(a) * 62, 1560 + Math.cos(a) * 70, 200 + Math.sin(a) * 70, 4, INK); }
  const ha = (clockT[0] % 12 + clockT[1] / 60) / 12 * TAU - Math.PI / 2, ma = clockT[1] / 60 * TAU - Math.PI / 2;
  line(ctx, 1560, 200, 1560 + Math.cos(ha) * 38, 200 + Math.sin(ha) * 38, 8, INK); line(ctx, 1560, 200, 1560 + Math.cos(ma) * 58, 200 + Math.sin(ma) * 58, 5, INK);
  rrect(ctx, 1700, 300, 220, 280, 8); fillStroke(ctx, '#2f4fc4', 6, INK); outlinedText(ctx, 'READ', 1810, 360, 44, '#ffd23f', INK, 6); outlinedText(ctx, '★', 1810, 460, 90, '#fff', INK, 6);
  // floor
  ctx.fillStyle = '#c99a62'; ctx.fillRect(-600, 600, W + 1200, 800);
  for (let y = 620; y < 1400; y += 46) line(ctx, -600, y, W + 600, y, 3, 'rgba(90,50,20,0.18)');
  // sunlight from the windows
  sunBeams(ctx, 300, 120, 0.65, 5, 'rgba(255,240,200,0.07)', 1700, 0.5);
}
function desk(ctx, x, y, s, items = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -110, 20, -120, 170, 10, '#7a7f8a'); line(ctx, 110, 20, 120, 170, 10, '#7a7f8a');
  rrect(ctx, -150, -20, 300, 40, 10); fillStroke(ctx, '#d8a868', 6, INK);
  rrect(ctx, -130, 20, 260, 90, 8); fillStroke(ctx, '#b08048', 5, INK);
  if (items & 1) { ctx.save(); ctx.rotate(-0.06); rrect(ctx, -90, -34, 90, 16, 3); fillStroke(ctx, '#e3262e', 3, INK); rrect(ctx, -84, -48, 90, 16, 3); fillStroke(ctx, '#5ac8fa', 3, INK); ctx.restore(); }
  if (items & 2) { ctx.save(); ctx.translate(60, -24); ctx.rotate(0.3); rrect(ctx, -40, -6, 80, 10, 4); fillStroke(ctx, '#ffd23f', 3, INK); ctx.restore(); }
  ctx.restore();
}
function backpack(ctx, x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -40, -80, 80, 90, 20); fillStroke(ctx, col, 5, INK); rrect(ctx, -26, -30, 52, 30, 8); fillStroke(ctx, col, 4, INK); ctx.restore(); }

// ---------------- hallway with lockers ----------------
function bgHallway(ctx, t, o = {}) {
  ctx.fillStyle = vgrad(ctx, -300, 760, [[0, '#e9f1f7'], [1, '#d6e4ee']]); ctx.fillRect(-600, -400, W + 1200, 1160);
  // high windows
  for (let i = 0; i < 6; i++) { rrect(ctx, -300 + i * 420, 40, 300, 120, 8); fillStroke(ctx, '#cfeeff', 7, INK); }
  sunBeams(ctx, 400, 80, 1.2, 6, 'rgba(255,245,210,0.06)', 1400, 1.2);
  // lockers
  const col = o.lockerCol || '#4f86c6';
  for (let i = -6; i < 22; i++) {
    const x = i * 110;
    rrect(ctx, x, 220, 104, 520, 6); fillStroke(ctx, i % 5 === 2 ? '#e86a5a' : col, 6, INK);
    for (let k = 0; k < 4; k++) line(ctx, x + 30, 250 + k * 14, x + 74, 250 + k * 14, 4, 'rgba(0,0,0,0.25)');
    rrect(ctx, x + 78, 450, 12, 46, 4); fillStroke(ctx, '#d0d6de', 3, INK);
    line(ctx, x + 6, 480, x + 98, 480, 3, 'rgba(0,0,0,0.15)');
  }
  // notice board between lockers
  if (o.poster !== false) { rrect(ctx, 1210, 260, 200, 150, 6); fillStroke(ctx, '#fff6d8', 5, INK); outlinedText(ctx, 'SPRING DANCE', 1310, 310, 26, '#e3262e', '#fff6d8', 3); heartShape(ctx, 1310, 360, 22, '#ff7fb0'); }
  ctx.fillStyle = '#cfd6de'; ctx.fillRect(-600, 740, W + 1200, 700); line(ctx, -600, 740, W + 600, 740, 6, INK);
  for (let x = -600; x < W + 600; x += 160) line(ctx, x, 740, x - 200, 1400, 3, 'rgba(0,0,0,0.08)');
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) ellipse(ctx, -200 + i * 420 + 150, 820, 140, 18); ctx.fill(); ctx.restore();
}

// ---------------- courtyard with a blossom tree ----------------
function bgCourtyard(ctx, t, o = {}) {
  const gold = o.gold || 0;
  sky(ctx, gold ? '#ffb07a' : '#8fd0ff', gold ? '#ffe2b0' : '#e8f6ff', -300, 600);
  // school building
  rrect(ctx, -200, 140, 2400, 480, 0); ctx.fillStyle = '#c96a4a'; ctx.fill();
  for (let y = 150; y < 620; y += 26) for (let x = -200 + ((y / 26) % 2) * 30; x < 2200; x += 60) { ctx.strokeStyle = 'rgba(90,30,20,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 60, 26); }
  for (let i = 0; i < 7; i++) { rrect(ctx, -100 + i * 320, 220, 160, 200, 6); fillStroke(ctx, '#cfeeff', 7, INK); line(ctx, -20 + i * 320, 220, -20 + i * 320, 420, 5, INK); }
  line(ctx, -200, 140, 2200, 140, 8, INK);
  // lawn & path
  ctx.fillStyle = '#8fcf6a'; ctx.fillRect(-600, 600, W + 1200, 800); line(ctx, -600, 600, W + 600, 600, 5, INK);
  ctx.beginPath(); ctx.moveTo(760, 600); ctx.lineTo(1160, 600); ctx.lineTo(1500, 1400); ctx.lineTo(420, 1400); ctx.closePath(); ctx.fillStyle = '#e8d8b8'; ctx.fill();
  // blossom tree
  ctx.save(); ctx.translate(1520, 760);
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-30, -200, -10, -330); ctx.lineTo(30, -330); ctx.quadraticCurveTo(30, -200, 40, 0); ctx.closePath(); fillStroke(ctx, '#7a4a2a', 6, INK);
  line(ctx, 0, -280, -140, -420, 18, '#7a4a2a'); line(ctx, 10, -300, 150, -440, 18, '#7a4a2a');
  [[-200, -460, 150], [0, -560, 190], [200, -470, 160], [-80, -400, 140], [120, -380, 130], [-260, -360, 110], [270, -360, 110]].forEach(([x, y, r]) => { circle(ctx, x, y, r); ctx.fillStyle = '#ffb3cf'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); });
  [[-200, -460, 150], [0, -560, 190], [200, -470, 160], [-80, -400, 140], [120, -380, 130], [-260, -360, 110], [270, -360, 110]].forEach(([x, y, r]) => { circle(ctx, x, y, r - 4); ctx.fillStyle = '#ffb3cf'; ctx.fill(); });
  for (let i = 0; i < 40; i++) { circle(ctx, (hash(i) - 0.5) * 560, -360 - hash(i * 3) * 360, 6 + hash(i * 5) * 6); ctx.fillStyle = i % 2 ? '#ff8fb5' : '#ffe0ec'; ctx.fill(); }
  ctx.restore();
  // bench
  rrect(ctx, 300, 700, 360, 26, 8); fillStroke(ctx, '#b07a48', 5, INK); rrect(ctx, 300, 650, 360, 22, 8); fillStroke(ctx, '#b07a48', 5, INK); line(ctx, 320, 726, 320, 790, 8, INK); line(ctx, 640, 726, 640, 790, 8, INK);
  if (gold) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,170,90,0.5)'; ctx.fillRect(-600, -400, W + 1200, 1800); ctx.restore(); }
}
function petals(ctx, t, n = 30) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.08 + hash(i)) % 1;
    const x = hash(i * 3) * W + Math.sin(t * 1.2 + i) * 60 - ph * 200, y = -40 + ph * (H + 80);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ellipse(ctx, 0, 0, 9, 5); ctx.fillStyle = i % 2 ? '#ff9dc0' : '#ffd1e2'; ctx.fill(); ctx.restore();
  }
}

// ---------------- bedroom (evening) with a mirror ----------------
function bgBedroom(ctx, t) {
  ctx.fillStyle = vgrad(ctx, -300, 760, [[0, '#3a3f7a'], [1, '#4a3f6a']]); ctx.fillRect(-600, -400, W + 1200, 1160);
  rrect(ctx, 1300, 120, 420, 320, 8); fillStroke(ctx, '#1a1d4a', 10, INK);
  ctx.save(); rrect(ctx, 1300, 120, 420, 320, 8); ctx.clip(); const r = rng(3); for (let i = 0; i < 30; i++) { circle(ctx, 1300 + r() * 420, 120 + r() * 320, 1.5 + r() * 2); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); }
  circle(ctx, 1640, 200, 40); ctx.fillStyle = '#fff6d0'; ctx.fill(); ctx.restore();
  line(ctx, 1510, 120, 1510, 440, 8, INK);
  // posters
  rrect(ctx, 120, 140, 200, 260, 6); fillStroke(ctx, '#ff8fb5', 5, INK); outlinedText(ctx, '🦩', 220, 270, 110, '#fff', INK, 0);
  // floor & bed
  ctx.fillStyle = '#6a4a3a'; ctx.fillRect(-600, 760, W + 1200, 700); line(ctx, -600, 760, W + 600, 760, 6, INK);
  rrect(ctx, 1260, 620, 600, 200, 20); fillStroke(ctx, '#2f4fc4', 6, INK); rrect(ctx, 1280, 590, 160, 70, 26); fillStroke(ctx, '#fff', 5, INK);
  // lamp glow
  ctx.fillStyle = radial(ctx, 1180, 560, 500, [[0, 'rgba(255,200,120,0.35)'], [1, 'rgba(255,200,120,0)']]); ctx.fillRect(600, 100, 1200, 900);
}
function mirror(ctx, x, y, w, h, drawReflection) {
  ctx.save();
  ellipse(ctx, x, y, w / 2 + 16, h / 2 + 16); fillStroke(ctx, '#c9935a', 8, INK);
  ctx.save(); ellipse(ctx, x, y, w / 2, h / 2); ctx.clip();
  ctx.fillStyle = vgrad(ctx, y - h / 2, y + h / 2, [[0, '#b9c8e8'], [1, '#8fa0c8']]); ctx.fillRect(x - w / 2, y - h / 2, w, h);
  if (drawReflection) drawReflection(ctx);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; poly(ctx, [[x - w / 2, y - h / 2], [x - w / 2 + 80, y - h / 2], [x - w / 2, y - h / 2 + 140]]); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ---------------- sunset street: bakery & bridge ----------------
function bgSunsetStreet(ctx, t, pan = 0) {
  sky(ctx, '#ff8a6a', '#ffd9a0', -300, 700);
  circle(ctx, 1200 - pan * 0.15, 560, 150); ctx.fillStyle = '#fff2b8'; glow(ctx, '#ffb060', 90); ctx.fill(); noGlow(ctx);
  sunBeams(ctx, 1200 - pan * 0.15, 560, -Math.PI / 2, 9, 'rgba(255,220,160,0.05)', 1600, 3.0);
  ctx.save(); ctx.translate(-pan * 0.3, 0);
  for (let i = -2; i < 14; i++) { const x = i * 260, h = 140 + hash(i) * 160; ctx.fillStyle = '#c86a6a'; ctx.fillRect(x, 620 - h, 200, h + 20); }
  ctx.restore();
  ctx.save(); ctx.translate(-pan, 0);
  // bakery
  rrect(ctx, 100, 360, 640, 380, 6); fillStroke(ctx, '#f6e2c4', 7, INK);
  for (let i = 0; i < 8; i++) { ctx.beginPath(); const x0 = 80 + i * 85; ctx.moveTo(x0, 360); ctx.lineTo(x0 + 85, 360); ctx.lineTo(x0 + 85, 430); ctx.quadraticCurveTo(x0 + 42, 455, x0, 430); ctx.closePath(); fillStroke(ctx, i % 2 ? '#fff' : '#ff8fb5', 5, INK); }
  outlinedText(ctx, 'BAKERY', 420, 320, 56, '#fff', INK, 9);
  rrect(ctx, 160, 480, 300, 200, 8); fillStroke(ctx, '#ffe7a8', 6, INK); [[230, 600], [310, 610], [390, 600]].forEach(([x, y]) => { ellipse(ctx, x, y, 32, 18); fillStroke(ctx, '#d99a4a', 4, INK); });
  rrect(ctx, 520, 500, 120, 240, 6); fillStroke(ctx, '#8a5a32', 6, INK);
  // trees
  [900, 1500, 2300].forEach(x => { line(ctx, x, 740, x, 560, 22, '#6a4a2a'); circle(ctx, x, 500, 110); fillStroke(ctx, '#e8a060', 6, INK); circle(ctx, x - 70, 540, 70); fillStroke(ctx, '#d98a50', 6, INK); });
  // bridge
  ctx.fillStyle = '#7a8aa8'; ctx.fillRect(1900, 720, 1600, 40);
  line(ctx, 1900, 620, 3500, 620, 10, INK); for (let x = 1920; x < 3500; x += 60) line(ctx, x, 620, x, 720, 6, INK);
  ctx.restore();
  // sidewalk
  ctx.fillStyle = '#d9b48a'; ctx.fillRect(-600, 740, W + 1200, 700); line(ctx, -600, 740, W + 600, 740, 6, INK);
  for (let x = -600 - (pan % 180); x < W + 600; x += 180) line(ctx, x, 740, x - 120, 1100, 3, 'rgba(90,50,20,0.2)');
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,150,80,0.45)'; ctx.fillRect(-600, -400, W + 1200, 1800); ctx.restore();
}

// ---------------- notes & letter ----------------
function note(ctx, x, y, s, text, rot = 0, open = 1, dated = null) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = 360, h = lerp(70, 240, easeInOut(clamp(open)));
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; rrect(ctx, -w / 2 + 8, -h / 2 + 10, w, h, 6); ctx.fill();
  rrect(ctx, -w / 2, -h / 2, w, h, 6); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#9a8a7a'; ctx.stroke();
  for (let i = 1; i < 6; i++) { const ly = -h / 2 + i * h / 6; line(ctx, -w / 2 + 14, ly, w / 2 - 14, ly, 2, 'rgba(90,140,220,0.25)'); }
  line(ctx, -w / 2 + 40, -h / 2 + 4, -w / 2 + 40, h / 2 - 4, 2, 'rgba(230,80,80,0.35)');
  if (open > 0.6) {
    ctx.save(); ctx.globalAlpha = seg(open, 0.6, 1);
    ctx.fillStyle = PURPLE; ctx.font = `700 58px ${HAND}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lines = text.split('\n'); lines.forEach((l, i) => ctx.fillText(l, 10, (i - (lines.length - 1) / 2) * 62 + (dated ? 14 : 0)));
    if (dated) { ctx.font = `700 32px ${HAND}`; ctx.textAlign = 'right'; ctx.fillText(dated, w / 2 - 22, -h / 2 + 30); }
    ctx.restore();
  }
  ctx.restore();
}
function flamingo(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, 0, 40, 0, 110, 5, '#ff7fa0'); line(ctx, 0, 70, 18, 90, 5, '#ff7fa0');
  ellipse(ctx, 0, 20, 46, 30); fillStroke(ctx, '#ff8fb5', 5, INK);
  ctx.beginPath(); ctx.moveTo(30, 10); ctx.quadraticCurveTo(70, -40, 40, -70); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#ff8fb5'; ctx.stroke();
  circle(ctx, 40, -74, 16); fillStroke(ctx, '#ff8fb5', 5, INK); circle(ctx, 44, -78, 3); ctx.fillStyle = INK; ctx.fill();
  poly(ctx, [[54, -74], [74, -66], [56, -64]]); fillStroke(ctx, '#333', 3, INK);
  ctx.restore();
}
function floatingHearts(ctx, t, n, x0, x1, y0, cols = ['#ff7fb0', '#ff4f7a', '#ffb3d1']) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.25 + hash(i)) % 1; heartShape(ctx, lerp(x0, x1, hash(i * 3)) + Math.sin(t * 2 + i) * 20, y0 - ph * 400, 12 + hash(i) * 10, cols[i % cols.length]); }
}
function endCardCrush(ctx, t) {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#ffd1e2'], [1, '#c9d8ff']]); ctx.fillRect(0, 0, W, H);
  floatingHearts(ctx, t, 18, 100, W - 100, H + 100);
  const a = easeOutBack(seg(t, 0.3, 1.0));
  ctx.save(); ctx.translate(W / 2, 330); ctx.scale(a, a);
  outlinedText(ctx, 'WHAT IF…', 0, -100, 70, '#ff4f7a', '#fff', 12);
  outlinedText(ctx, 'YOUR CRUSH LIKES YOU BACK?', 0, 10, 96, '#2f4fc4', '#fff', 16);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = seg(t, 1.2, 1.8);
  outlinedText(ctx, 'Tell us your crush story in the comments 💌', W / 2, 520, 48, '#3a2418', '#fff', 8);
  ctx.restore();
  const b = easeOutBack(seg(t, 2.2, 2.8));
  ctx.save(); ctx.translate(W / 2, 680); ctx.scale(b, b);
  rrect(ctx, -380, -60, 760, 120, 60); fillStroke(ctx, '#e3262e', 8, '#fff');
  outlinedText(ctx, 'SUBSCRIBE FOR MORE STORIES!', 0, 4, 52, '#fff', '#3a2418', 8);
  ctx.restore();
  drawKid(ctx, 'boy', 360, 1150, 1.3, { t, expr: 'shy', armR: [2.5, 0.4] });
  drawKid(ctx, 'emma', 1560, 1150, 1.3, { t, expr: 'happy', armL: [2.5, 0.4] });
}
