// ============================================================
// Backgrounds / environments
// ============================================================
'use strict';

function cloud(ctx, x, y, s, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  [[0, 0, 60], [60, -20, 70], [130, 0, 55], [70, 20, 60], [-50, 15, 40], [180, 20, 40]].forEach(([a, b, r]) => { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, TAU); });
  ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function sky(ctx, top, bot, y0 = 0, y1 = H) { ctx.fillStyle = vgrad(ctx, y0, y1, [[0, top], [1, bot]]); ctx.fillRect(-2000, y0 - 2000, W + 4000, y1 - y0 + 2000); }
function hill(ctx, y, amp, freq, phase, col, x0 = -1000, x1 = W + 1000) {
  ctx.beginPath(); ctx.moveTo(x0, H + 800);
  for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, y + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.35);
  ctx.lineTo(x1, H + 800); ctx.closePath(); fillStroke(ctx, col, 6);
}
function grassTufts(ctx, y0, y1, n, seed, col = '#2f8a3a') {
  const r = rng(seed); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r() * (W + 800) - 400, y = lerp(y0, y1, r());
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 12, y - 16); ctx.moveTo(x, y); ctx.lineTo(x, y - 22); ctx.moveTo(x + 8, y); ctx.lineTo(x + 13, y - 15); ctx.stroke();
  }
}
function flowers(ctx, y0, y1, n, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * (W + 800) - 400, y = lerp(y0, y1, r());
    const c = ['#fff', '#ffd400', '#ff7aa8', '#b48cff'][Math.floor(r() * 4)];
    for (let k = 0; k < 5; k++) { circle(ctx, x + Math.cos(k * TAU / 5) * 7, y + Math.sin(k * TAU / 5) * 7, 5); ctx.fillStyle = c; ctx.fill(); }
    circle(ctx, x, y, 4); ctx.fillStyle = '#e39a00'; ctx.fill();
  }
}
function castleSilhouette(ctx, x, y, s, col = '#7f8fb0', windows = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
  const tower = (tx, tw, th) => {
    ctx.fillRect(tx, -th, tw, th);
    for (let i = 0; i < 4; i++) ctx.fillRect(tx + i * tw / 3.5, -th - 16, tw / 6, 16);
    poly(ctx, [[tx - 8, -th - 16], [tx + tw / 2, -th - 90], [tx + tw + 8, -th - 16]]); ctx.fill();
  };
  ctx.fillRect(-160, -120, 320, 120);
  for (let i = 0; i < 9; i++) ctx.fillRect(-160 + i * 37, -138, 20, 18);
  tower(-210, 70, 200); tower(140, 70, 200); tower(-45, 90, 290);
  if (windows) { ctx.fillStyle = '#ffd36b'; [[-180, -150], [168, -150], [-8, -230], [-8, -170]].forEach(([a, b]) => ctx.fillRect(a, b, 14, 22)); }
  ctx.restore();
}

// ---------- Modern living room ----------
function bgLivingRoom(ctx, t, o = {}) {
  // wall
  ctx.fillStyle = vgrad(ctx, -200, 760, [[0, '#f6d7a7'], [1, '#efc58c']]); ctx.fillRect(-600, -400, W + 1200, 1160);
  // wallpaper stripes
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  for (let x = -600; x < W + 600; x += 90) ctx.fillRect(x, -400, 40, 1160);
  // window with city
  ctx.save(); rrect(ctx, 1240, 130, 460, 360, 16); fillStroke(ctx, '#7ec8ff', 10); rrect(ctx, 1240, 130, 460, 360, 16); ctx.clip();
  ctx.fillStyle = vgrad(ctx, 130, 490, [[0, '#ffb26b'], [1, '#ffd9a0']]); ctx.fillRect(1240, 130, 460, 360);
  circle(ctx, 1600, 260, 50); ctx.fillStyle = '#fff3c4'; ctx.fill();
  const r = rng(5);
  for (let i = 0; i < 9; i++) { const bx = 1240 + i * 55, bh = 120 + r() * 200; ctx.fillStyle = i % 2 ? '#5b6fa8' : '#6c7fb8'; ctx.fillRect(bx, 490 - bh, 50, bh);
    ctx.fillStyle = '#ffe9a6'; for (let wy = 490 - bh + 14; wy < 480; wy += 28) for (let wx = bx + 8; wx < bx + 44; wx += 16) if (r() > 0.4) ctx.fillRect(wx, wy, 8, 12); }
  ctx.restore();
  line(ctx, 1470, 130, 1470, 490, 10, '#fff'); line(ctx, 1240, 310, 1700, 310, 10, '#fff');
  rrect(ctx, 1240, 130, 460, 360, 16); ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.stroke();
  // curtains
  ctx.fillStyle = '#4fb38a'; [[1190, 110], [1660, 110]].forEach(([cx, cy]) => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 90, cy); ctx.quadraticCurveTo(cx + 60, cy + 250, cx + 80, cy + 440); ctx.lineTo(cx - 10, cy + 440); ctx.closePath(); fillStroke(ctx, '#4fb38a', 6); });
  line(ctx, 1160, 110, 1780, 110, 12, '#5a3a1a');
  // framed picture with ? (hero's own poster)
  rrect(ctx, 260, 140, 260, 200, 10); fillStroke(ctx, '#2b2b3a', 10);
  outlinedText(ctx, '?', 390, 245, 140, '#ff4a4a', '#111', 12);
  // shelf with plant
  rrect(ctx, 620, 260, 300, 22, 6); fillStroke(ctx, '#8a5a32', 6);
  rrect(ctx, 650, 200, 50, 60, 8); fillStroke(ctx, '#ff8a3d', 5);
  [[-0.6], [0], [0.6], [-0.3], [0.3]].forEach(([a], i) => { ctx.save(); ctx.translate(675, 205); ctx.rotate(a + Math.sin(t + i) * 0.04); ellipse(ctx, 0, -40, 12, 40); fillStroke(ctx, '#3fae5a', 4); ctx.restore(); });
  [[760, 210, '#5ac8fa'], [800, 220, '#ffcc00'], [840, 200, '#ff5f57']].forEach(([bx, by, c]) => { ctx.fillStyle = c; rrect(ctx, bx, by, 30, 260 - by, 4); fillStroke(ctx, c, 4); });
  // floor
  ctx.fillStyle = '#b77a45'; ctx.fillRect(-600, 760, W + 1200, 600);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 4;
  for (let y = 790; y < H + 300; y += 50) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(W + 600, y); ctx.stroke(); }
  line(ctx, -600, 760, W + 600, 760, 8);
  // rug
  ellipse(ctx, 900, 930, 620, 90); fillStroke(ctx, '#5a6fd1', 6);
  ellipse(ctx, 900, 930, 520, 66); ctx.lineWidth = 6; ctx.strokeStyle = '#ffcf3a'; ctx.stroke();
  // floor lamp
  line(ctx, 260, 860, 260, 470, 12); rrect(ctx, 220, 850, 80, 20, 8); fillStroke(ctx, '#333', 5);
  poly(ctx, [[200, 480], [320, 480], [290, 390], [230, 390]]); fillStroke(ctx, '#ffe7a3', 6);
  ctx.fillStyle = radial(ctx, 260, 480, 300, [[0, 'rgba(255,240,180,0.35)'], [1, 'rgba(255,240,180,0)']]); ctx.fillRect(-40, 180, 600, 600);
  // side table with mug
  rrect(ctx, 1500, 700, 180, 20, 6); fillStroke(ctx, '#8a5a32', 6); line(ctx, 1520, 720, 1520, 860, 10); line(ctx, 1660, 720, 1660, 860, 10);
  rrect(ctx, 1560, 650, 44, 52, 8); fillStroke(ctx, '#fff', 5); ctx.beginPath(); ctx.arc(1610, 676, 14, -1.3, 1.3); ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); const sx = 1572 + i * 10; ctx.moveTo(sx, 640); ctx.quadraticCurveTo(sx + 10 * Math.sin(t * 2 + i), 615, sx, 590 - (t * 20 % 10)); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.stroke(); }
}
function sofaBack(ctx) {
  rrect(ctx, 560, 470, 760, 260, 60); fillStroke(ctx, '#2f9fb5', 8);
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; rrect(ctx, 580, 490, 720, 100, 40); ctx.fill();
}
function sofaFront(ctx) {
  rrect(ctx, 600, 640, 680, 110, 30); fillStroke(ctx, '#38b4cc', 8);
  line(ctx, 940, 650, 940, 740, 5, 'rgba(0,0,0,0.25)');
  rrect(ctx, 500, 560, 130, 230, 50); fillStroke(ctx, '#2a8ea3', 8);
  rrect(ctx, 1250, 560, 130, 230, 50); fillStroke(ctx, '#2a8ea3', 8);
  rrect(ctx, 560, 790, 30, 50, 6); fillStroke(ctx, '#5a3a1a', 5); rrect(ctx, 1290, 790, 30, 50, 6); fillStroke(ctx, '#5a3a1a', 5);
  // cushion
  ctx.save(); ctx.translate(1215, 600); ctx.rotate(0.2); rrect(ctx, -55, -55, 110, 100, 30); fillStroke(ctx, '#ffcf3a', 6); ctx.restore();
}

// ---------- Medieval field ----------
function bgField(ctx, t, o = {}) {
  sky(ctx, '#5fb9ff', '#cdeeff', -300, 700);
  circle(ctx, 1600, 170, 80); ctx.fillStyle = '#fff6b0'; glow(ctx, '#fff2a0', 60); ctx.fill(); noGlow(ctx);
  [[200, 160, 1.0], [800, 110, 0.8], [1250, 220, 0.6], [-100, 260, 0.7]].forEach(([x, y, s], i) => cloud(ctx, ((x + t * 12 * (1 + i * 0.3)) % (W + 600)) - 300, y, s));
  castleSilhouette(ctx, 1450, 520, 0.6, '#8fa3c8');
  hill(ctx, 560, 40, 0.004, 1, '#8fd27a');
  hill(ctx, 650, 30, 0.006, 3, '#6fc25c');
  // fence
  for (let x = -200; x < W + 200; x += 120) { rrect(ctx, x, 640, 16, 80, 4); fillStroke(ctx, '#a0703f', 4); }
  line(ctx, -200, 665, W + 200, 665, 10, '#111'); line(ctx, -200, 665, W + 200, 665, 5, '#c08a50');
  line(ctx, -200, 695, W + 200, 695, 10, '#111'); line(ctx, -200, 695, W + 200, 695, 5, '#c08a50');
  hill(ctx, 760, 18, 0.003, 5, '#5cb84a');
  grassTufts(ctx, 780, H + 100, 90, 3);
  flowers(ctx, 790, H + 60, 40, 9);
}

// ---------- Medieval village ----------
function house(ctx, x, y, w, h, seed, night = false, t = 0) {
  const r = rng(seed);
  const wall = night ? '#5a5f7a' : ['#f1e3c4', '#efd9b0', '#e9dcc0'][Math.floor(r() * 3)];
  const beam = night ? '#2a2236' : '#5a3a1f';
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -w / 2, -h, w, h, 4); fillStroke(ctx, wall, 7);
  // timber frame
  ctx.strokeStyle = beam; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-w / 2, -h * 0.5); ctx.lineTo(w / 2, -h * 0.5);
  ctx.moveTo(-w / 4, -h); ctx.lineTo(-w / 4, 0); ctx.moveTo(w / 4, -h); ctx.lineTo(w / 4, 0);
  ctx.moveTo(-w / 2, -h); ctx.lineTo(-w / 4, -h * 0.5); ctx.moveTo(w / 2, -h); ctx.lineTo(w / 4, -h * 0.5);
  ctx.stroke();
  // door
  ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-28, -90); ctx.arc(0, -90, 28, Math.PI, 0); ctx.lineTo(28, 0); ctx.closePath(); fillStroke(ctx, night ? '#2a1c12' : '#7a4a22', 6);
  // windows
  const winCol = night ? '#ffb347' : '#3b4a5a';
  [[-w / 2 + w * 0.12, -h * 0.82], [w / 2 - w * 0.12 - 46, -h * 0.82]].forEach(([wx, wy]) => {
    rrect(ctx, wx, wy, 46, 50, 4); if (night) glow(ctx, '#ffa030', 30); fillStroke(ctx, winCol, 6); noGlow(ctx);
    line(ctx, wx + 23, wy, wx + 23, wy + 50, 5); line(ctx, wx, wy + 25, wx + 46, wy + 25, 5);
  });
  // thatched roof
  const rh = h * 0.75;
  ctx.beginPath(); ctx.moveTo(-w / 2 - 30, -h + 10); ctx.quadraticCurveTo(0, -h - rh * 1.35, w / 2 + 30, -h + 10); ctx.closePath();
  fillStroke(ctx, night ? '#4a4030' : '#c99a45', 7);
  ctx.strokeStyle = night ? 'rgba(0,0,0,0.3)' : 'rgba(110,70,20,0.5)'; ctx.lineWidth = 4;
  for (let i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 - 30 + i * (w + 60) / 7, -h + 8); ctx.lineTo(-w / 2 - 10 + i * (w + 20) / 7 * 0.9 + w * 0.05, -h - rh * 0.4); ctx.stroke(); }
  // chimney + smoke
  if (r() > 0.4) {
    rrect(ctx, w * 0.18, -h - rh * 0.62, 34, 70, 4); fillStroke(ctx, night ? '#4a4a5a' : '#9a8a7a', 6);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.25 + i / 4 + seed * 0.1) % 1;
      circle(ctx, w * 0.18 + 17 + Math.sin(ph * 6 + i) * 14, -h - rh * 0.62 - 10 - ph * 140, 14 + ph * 22);
      ctx.fillStyle = `rgba(${night ? '120,120,140' : '230,230,230'},${0.6 * (1 - ph)})`; ctx.fill();
    }
  }
  ctx.restore();
}
function bgVillage(ctx, t, o = {}) {
  const night = !!o.night;
  if (night) {
    sky(ctx, '#0b1033', '#25306b', -300, 700);
    const r = rng(77);
    for (let i = 0; i < 120; i++) { const x = r() * (W + 800) - 400, y = r() * 600 - 250, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); circle(ctx, x, y, 1.5 + r() * 2.5); ctx.fillStyle = `rgba(255,255,255,${0.4 + tw * 0.6})`; ctx.fill(); }
    circle(ctx, 1550, 150, 70); ctx.fillStyle = '#f6f1d0'; glow(ctx, '#f6f1d0', 50); ctx.fill(); noGlow(ctx);
    circle(ctx, 1525, 135, 14); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fill();
  } else {
    sky(ctx, o.dusk ? '#ff8a5c' : '#64bdfc', o.dusk ? '#ffd29a' : '#d7f0ff', -300, 700);
    if (!o.dusk) [[300, 130, 0.9], [1000, 90, 0.7], [1500, 180, 0.8]].forEach(([x, y, s], i) => cloud(ctx, ((x + t * 10 * (1 + i * 0.2)) % (W + 600)) - 300, y, s));
    else { circle(ctx, 960, 560, 160); ctx.fillStyle = '#ffde7a'; glow(ctx, '#ffb347', 80); ctx.fill(); noGlow(ctx); }
  }
  castleSilhouette(ctx, 1520, 470, 0.55, night ? '#2b3366' : (o.dusk ? '#b46a6a' : '#8fa3c8'), night);
  hill(ctx, 520, 30, 0.004, 2, night ? '#1c2a3a' : '#86c96f');
  // houses back row
  const houses = o.houses || [[120, 640, 300, 210, 1], [520, 620, 260, 190, 2], [1380, 630, 300, 200, 3], [1800, 640, 280, 210, 4], [-260, 640, 280, 200, 5], [2150, 630, 280, 200, 6]];
  houses.forEach(([x, y, w, h, sd]) => house(ctx, x, y, w, h, sd, night, t));
  // ground / dirt road
  ctx.fillStyle = night ? '#24303a' : '#7cbf5a'; ctx.fillRect(-1000, 640, W + 2000, 900);
  ctx.beginPath(); ctx.moveTo(-1000, 760); ctx.quadraticCurveTo(W / 2, 680, W + 1000, 760); ctx.lineTo(W + 1000, 1500); ctx.lineTo(-1000, 1500); ctx.closePath();
  fillStroke(ctx, night ? '#3a3a44' : '#c8a06a', 6);
  ctx.strokeStyle = night ? 'rgba(0,0,0,0.25)' : 'rgba(120,80,40,0.35)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-1000, 880); ctx.quadraticCurveTo(W / 2, 820, W + 1000, 880); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1000, 990); ctx.quadraticCurveTo(W / 2, 930, W + 1000, 990); ctx.stroke();
  const r2 = rng(11);
  for (let i = 0; i < 40; i++) { ellipse(ctx, r2() * (W + 600) - 300, 780 + r2() * 300, 6 + r2() * 8, 4 + r2() * 4); ctx.fillStyle = night ? 'rgba(0,0,0,0.25)' : 'rgba(110,80,50,0.35)'; ctx.fill(); }
  if (!o.noProps) {
    // well
    ctx.save(); ctx.translate(860, 700);
    rrect(ctx, -70, -70, 140, 70, 10); fillStroke(ctx, night ? '#555a6a' : '#9a9aa8', 6);
    line(ctx, -60, -70, -60, -170, 10, '#111'); line(ctx, 60, -70, 60, -170, 10, '#111');
    poly(ctx, [[-90, -160], [0, -220], [90, -160]]); fillStroke(ctx, night ? '#3a2a1a' : '#8a5a32', 6);
    ctx.restore();
    // hay cart
    ctx.save(); ctx.translate(1180, 740);
    ellipse(ctx, 0, -110, 120, 60); fillStroke(ctx, night ? '#7a6a3a' : '#e8c35a', 6);
    rrect(ctx, -130, -70, 260, 40, 6); fillStroke(ctx, night ? '#3a2a1a' : '#8a5a32', 6);
    circle(ctx, -80, -20, 34); fillStroke(ctx, night ? '#2a1c12' : '#6b4423', 6); circle(ctx, 80, -20, 34); fillStroke(ctx, night ? '#2a1c12' : '#6b4423', 6);
    ctx.restore();
    if (!night) { drawChicken(ctx, 1020 + Math.sin(t * 0.7) * 40, 820, 0.9, t, Math.cos(t * 0.7) < 0); drawChicken(ctx, 300, 860, 0.8, t + 1, true); }
  }
}

// ---------- Interiors ----------
function stoneWall(ctx, col1 = '#8a8e9c', col2 = '#7a7e8c', y0 = -400, y1 = 800, seed = 3) {
  ctx.fillStyle = col1; ctx.fillRect(-1000, y0, W + 2000, y1 - y0);
  const r = rng(seed);
  for (let y = y0; y < y1; y += 70) {
    const off = ((y - y0) / 70) % 2 ? 0 : 60;
    for (let x = -1000 + off; x < W + 1000; x += 120) {
      rrect(ctx, x + 3, y + 3, 114, 64, 10); ctx.fillStyle = r() > 0.5 ? col1 : col2; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
    }
  }
}
function torch(ctx, x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = radial(ctx, 0, -40, 260, [[0, 'rgba(255,190,90,0.45)'], [1, 'rgba(255,170,60,0)']]); circle(ctx, 0, -40, 260); ctx.fill();
  poly(ctx, [[-14, -20], [14, -20], [6, 50], [-6, 50]]); fillStroke(ctx, '#5a3a1a', 5);
  flame(ctx, 0, -20, 34, t);
  ctx.restore();
}
function flame(ctx, x, y, s, t) {
  for (let k = 0; k < 3; k++) {
    const sc = 1 - k * 0.3; const col = ['#ff6a00', '#ffb300', '#fff3a0'][k];
    ctx.beginPath();
    const fl = Math.sin(t * 14 + k) * 0.12 + noise1(t * 6 + k * 10) * 0.15;
    ctx.moveTo(x - s * 0.6 * sc, y);
    ctx.quadraticCurveTo(x - s * 0.7 * sc, y - s * 0.9 * sc, x + s * fl * 2, y - s * 1.8 * sc);
    ctx.quadraticCurveTo(x + s * 0.7 * sc, y - s * 0.9 * sc, x + s * 0.6 * sc, y);
    ctx.quadraticCurveTo(x, y + s * 0.35 * sc, x - s * 0.6 * sc, y);
    ctx.fillStyle = col; if (k === 0) glow(ctx, '#ff8a00', 30); ctx.fill(); noGlow(ctx);
  }
}
function bgThroneRoom(ctx, t, o = {}) {
  stoneWall(ctx, '#6c6a7e', '#625f74', -400, 760, 8);
  // stained windows with light beams
  [[520, 120], [1400, 120]].forEach(([wx, wy]) => {
    ctx.beginPath(); ctx.moveTo(wx - 70, wy + 260); ctx.lineTo(wx - 70, wy + 40); ctx.arc(wx, wy + 40, 70, Math.PI, 0); ctx.lineTo(wx + 70, wy + 260); ctx.closePath();
    const g = ctx.createLinearGradient(wx - 70, wy, wx + 70, wy + 260); g.addColorStop(0, '#5ac8fa'); g.addColorStop(0.33, '#ffcc00'); g.addColorStop(0.66, '#ff5f57'); g.addColorStop(1, '#af52de');
    fillStroke(ctx, g, 10);
    line(ctx, wx, wy - 30, wx, wy + 260, 6); line(ctx, wx - 70, wy + 120, wx + 70, wy + 120, 6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,240,200,0.10)';
    poly(ctx, [[wx - 70, wy + 40], [wx + 70, wy + 40], [wx + 300, 1100], [wx - 100, 1100]]); ctx.fill();
    ctx.restore();
  });
  // banners
  [[300, 80], [760, 80], [1160, 80], [1620, 80]].forEach(([bx, by], i) => {
    const sw = Math.sin(t * 1.5 + i) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 60, by); ctx.lineTo(bx + 60, by); ctx.lineTo(bx + 60 + sw, by + 300); ctx.lineTo(bx + sw, by + 250); ctx.lineTo(bx - 60 + sw, by + 300); ctx.closePath();
    fillStroke(ctx, '#8b1020', 7);
    line(ctx, bx + sw * 0.5, by + 80, bx + sw * 0.5, by + 180, 10, '#ffcf3a'); line(ctx, bx - 30 + sw * 0.5, by + 120, bx + 30 + sw * 0.5, by + 120, 10, '#ffcf3a');
    line(ctx, bx - 80, by, bx + 80, by, 12, '#5a3a1a');
  });
  // floor
  ctx.fillStyle = '#4a4658'; ctx.fillRect(-1000, 760, W + 2000, 700);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 4;
  for (let y = 800; y < 1500; y += 60) { ctx.beginPath(); ctx.moveTo(-1000, y); ctx.lineTo(W + 1000, y); ctx.stroke(); }
  line(ctx, -1000, 760, W + 1000, 760, 8);
  // red carpet
  poly(ctx, [[o.carpetX || 1440, 760], [(o.carpetX || 1440) + 200, 760], [(o.carpetX || 1440) + 600, 1400], [(o.carpetX || 1440) - 500, 1400]]); fillStroke(ctx, '#b3122a', 6);
  // torches
  torch(ctx, 120, 420, t); torch(ctx, 960, 400, t + 1); torch(ctx, 1800, 420, t + 2);
}
function throne(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly(ctx, [[-130, 0], [130, 0], [110, -60], [-110, -60]]); fillStroke(ctx, '#7a5a3a', 7); // step
  ctx.beginPath(); ctx.moveTo(-100, -60); ctx.lineTo(-100, -380); ctx.quadraticCurveTo(0, -470, 100, -380); ctx.lineTo(100, -60); ctx.closePath(); fillStroke(ctx, '#d4a017', 8);
  ctx.beginPath(); ctx.moveTo(-70, -150); ctx.lineTo(-70, -360); ctx.quadraticCurveTo(0, -420, 70, -360); ctx.lineTo(70, -150); ctx.closePath(); fillStroke(ctx, '#8b1020', 6);
  rrect(ctx, -120, -170, 240, 60, 12); fillStroke(ctx, '#d4a017', 7);
  circle(ctx, 0, -430, 18); fillStroke(ctx, '#e3262e', 5);
  ctx.restore();
}
function bgCottage(ctx, t, o = {}) {
  // wooden plank wall
  ctx.fillStyle = '#8a5a32'; ctx.fillRect(-1000, -400, W + 2000, 1160);
  for (let x = -1000; x < W + 1000; x += 110) { line(ctx, x, -400, x, 760, 5, 'rgba(0,0,0,0.3)'); circle(ctx, x + 55, 200 + (x % 3) * 60, 6); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill(); }
  // beams
  rrect(ctx, -1000, 40, W + 2000, 40, 4); fillStroke(ctx, '#5a3a1a', 6);
  // floor
  ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-1000, 760, W + 2000, 700); line(ctx, -1000, 760, W + 1000, 760, 8);
  // hanging herbs, pots
  [[300, 80], [380, 80], [1600, 80]].forEach(([hx, hy], i) => { line(ctx, hx, hy, hx, hy + 60, 4); ellipse(ctx, hx, hy + 90, 16, 34); fillStroke(ctx, ['#5a8a3a', '#8a7a3a', '#7a3a5a'][i], 4); });
}
function fireplace(ctx, x, y, t, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -260, -460, 520, 460, 12); fillStroke(ctx, '#8d8f9a', 8);
  for (let yy = -440; yy < 0; yy += 60) for (let xx = -250 + ((yy / 60) % 2 ? 0 : 40); xx < 250; xx += 90) { rrect(ctx, xx, yy, 84, 54, 8); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-170, -200); ctx.arc(0, -200, 170, Math.PI, 0); ctx.lineTo(170, 0); ctx.closePath(); fillStroke(ctx, '#1b1416', 8);
  rrect(ctx, -300, -480, 600, 40, 8); fillStroke(ctx, '#5a3a1a', 7);
  // logs
  ctx.save(); ctx.translate(0, -24); ctx.rotate(0.15); rrect(ctx, -110, -16, 220, 32, 14); fillStroke(ctx, '#6b4423', 5); ctx.restore();
  ctx.save(); ctx.translate(0, -24); ctx.rotate(-0.15); rrect(ctx, -110, -16, 220, 32, 14); fillStroke(ctx, '#7a5030', 5); ctx.restore();
  ctx.fillStyle = radial(ctx, 0, -120, 300, [[0, 'rgba(255,170,60,0.55)'], [1, 'rgba(255,170,60,0)']]); circle(ctx, 0, -120, 300); ctx.fill();
  flame(ctx, -50, -40, 70, t); flame(ctx, 40, -40, 90, t + 0.7); flame(ctx, 0, -36, 110, t + 1.3);
  ctx.restore();
}
function bgBarn(ctx, t, o = {}) {
  ctx.fillStyle = '#7a3b26'; ctx.fillRect(-1000, -400, W + 2000, 1160);
  for (let x = -1000; x < W + 1000; x += 90) line(ctx, x, -400, x, 760, 5, 'rgba(0,0,0,0.35)');
  // cross beams
  [[300, 0.6], [1500, -0.6]].forEach(([bx, a]) => { ctx.save(); ctx.translate(bx, 380); ctx.rotate(a); rrect(ctx, -280, -18, 560, 36, 6); fillStroke(ctx, '#5a2a18', 6); ctx.restore(); });
  rrect(ctx, -1000, 100, W + 2000, 40, 4); fillStroke(ctx, '#5a2a18', 6);
  // light shafts through planks
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  [[500, 0.18], [900, 0.12], [1300, 0.15]].forEach(([lx, a]) => { ctx.fillStyle = `rgba(255,230,160,${a})`; poly(ctx, [[lx, -100], [lx + 40, -100], [lx + 340, 1100], [lx + 220, 1100]]); ctx.fill(); });
  ctx.restore();
  // dust motes
  for (let i = 0; i < 40; i++) { const x = (hash(i) * W + Math.sin(t * 0.5 + i) * 30), y = (hash(i * 3) * 900 + t * 10 * hash(i * 7)) % 900; circle(ctx, x, y, 2 + hash(i) * 2); ctx.fillStyle = 'rgba(255,240,200,0.5)'; ctx.fill(); }
  ctx.fillStyle = '#a07a3a'; ctx.fillRect(-1000, 760, W + 2000, 700); line(ctx, -1000, 760, W + 1000, 760, 8);
  const r = rng(4); ctx.strokeStyle = '#e8c35a'; ctx.lineWidth = 3;
  for (let i = 0; i < 120; i++) { const x = r() * (W + 400) - 200, y = 770 + r() * 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20 * (r() - 0.5) * 2, y - 6); ctx.stroke(); }
}
function hayBale(ctx, x, y, w = 220, h = 130) {
  rrect(ctx, x - w / 2, y - h, w, h, 18); fillStroke(ctx, '#e8c35a', 7);
  ctx.strokeStyle = 'rgba(150,100,20,0.6)'; ctx.lineWidth = 3;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + 10 + i * w / 10, y - h + 10); ctx.lineTo(x - w / 2 + 20 + i * w / 10, y - 10); ctx.stroke(); }
  line(ctx, x - w / 4, y - h, x - w / 4, y, 8, '#8a5a32'); line(ctx, x + w / 4, y - h, x + w / 4, y, 8, '#8a5a32');
}
function bgStorm(ctx, t, o = {}) {
  sky(ctx, '#20263d', '#4a5574', -300, 760);
  for (let i = 0; i < 6; i++) cloud(ctx, ((i * 380 + t * 40) % (W + 800)) - 400, 60 + (i % 3) * 60, 1.4, i % 2 ? '#3a4260' : '#2c3350');
  hill(ctx, 800, 60, 0.0025, 0.5, '#2d4a33');
  // lone tree
  ctx.save(); ctx.translate(1550, 760); line(ctx, 0, 0, 0, -260, 40, '#111'); line(ctx, 0, 0, 0, -260, 28, '#3b2a1c');
  line(ctx, 0, -200, -90, -300, 18, '#3b2a1c'); line(ctx, 0, -220, 80, -310, 18, '#3b2a1c'); ctx.restore();
}
function rain(ctx, t, n = 160, col = 'rgba(180,200,255,0.5)') {
  ctx.strokeStyle = col; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const x = (hash(i) * (W + 400) + t * 300) % (W + 400) - 200;
    const y = (hash(i * 3) * (H + 200) + t * 1800) % (H + 200) - 100;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 12, y + 40); ctx.stroke();
  }
}
function lightningBolt(ctx, x0, y0, x1, y1, seed, w = 10) {
  const r = rng(seed); const pts = [[x0, y0]];
  const n = 10;
  for (let i = 1; i < n; i++) { const f = i / n; pts.push([lerp(x0, x1, f) + (r() - 0.5) * 120, lerp(y0, y1, f)]); }
  pts.push([x1, y1]);
  ctx.save(); glow(ctx, '#bfe8ff', 40);
  poly(ctx, pts, false); ctx.lineWidth = w * 2.2; ctx.strokeStyle = 'rgba(160,220,255,0.6)'; ctx.lineJoin = 'miter'; ctx.stroke();
  poly(ctx, pts, false); ctx.lineWidth = w; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.restore();
}
function bgCorridor(ctx, t, scroll) {
  stoneWall(ctx, '#6c6a7e', '#625f74', -400, 760, 21);
  // scrolling pillars & torches
  for (let i = -2; i < 8; i++) {
    const x = ((i * 420 - scroll) % (420 * 6) + 420 * 6) % (420 * 6) - 420;
    rrect(ctx, x - 50, -100, 100, 860, 6); fillStroke(ctx, '#545066', 7);
    rrect(ctx, x - 64, 690, 128, 70, 6); fillStroke(ctx, '#4a465a', 7);
    torch(ctx, x + 210, 380, t + i);
  }
  ctx.fillStyle = '#4a4658'; ctx.fillRect(-1000, 760, W + 2000, 700); line(ctx, -1000, 760, W + 1000, 760, 8);
  for (let i = -2; i < 12; i++) { const x = ((i * 240 - scroll * 1.1) % (240 * 12) + 240 * 12) % (240 * 12) - 240; line(ctx, x, 760, x - 160, H, 4, 'rgba(0,0,0,0.3)'); }
  rrect(ctx, -1000, 840, W + 2000, 120, 0); ctx.fillStyle = '#b3122a'; ctx.fill(); line(ctx, -1000, 840, W + 1000, 840, 6); line(ctx, -1000, 960, W + 1000, 960, 6);
}
function marketStall(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  line(ctx, -260, 0, -260, -380, 16, '#111'); line(ctx, -260, 0, -260, -380, 9, '#8a5a32');
  line(ctx, 260, 0, 260, -380, 16, '#111'); line(ctx, 260, 0, 260, -380, 9, '#8a5a32');
  // awning stripes
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); const x0 = -300 + i * 75;
    ctx.moveTo(x0, -400); ctx.lineTo(x0 + 75, -400); ctx.lineTo(x0 + 75, -330); ctx.quadraticCurveTo(x0 + 37, -300, x0, -330); ctx.closePath();
    fillStroke(ctx, i % 2 ? '#fff4e0' : '#e3262e', 6);
  }
  // counter
  rrect(ctx, -300, -150, 600, 150, 8); fillStroke(ctx, '#a0703f', 7);
  for (let i = 0; i < 4; i++) line(ctx, -300, -120 + i * 34, 300, -120 + i * 34, 3, 'rgba(0,0,0,0.25)');
  // goods: apples, cabbages, coins
  for (let i = 0; i < 5; i++) { circle(ctx, -230 + i * 34, -168, 18); fillStroke(ctx, '#e3262e', 4); }
  for (let i = 0; i < 3; i++) { circle(ctx, 120 + i * 50, -176, 26); fillStroke(ctx, '#7ec850', 5); }
  ctx.restore();
}
