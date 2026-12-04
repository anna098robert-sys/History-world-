// ============================================================
// "What If My Crush Likes Me Back?" — characters from the reference sheet
// BOY: messy ginger hair, big brown eyes, royal-blue hoodie (small white logo), dark jeans, blue/white sneakers
// EMMA: long chestnut-auburn hair, pink bow, big brown eyes, pink hoodie, black pleated skirt, pink sneakers
// RYAN: Emma's cousin (tall, dark-brown hair, green varsity jacket)
// One drawing function for all three so proportions never drift.
// ============================================================
'use strict';
const INK = '#1d1420';
const KIDS = {
  boy: { skin: '#f8d0ae', skinD: '#e8b48c', hair: '#e8682c', hairD: '#b9441a', hairL: '#ffa060', iris: '#7a4420', irisL: '#d9963f', hood: '#2f4fc4', hoodD: '#20389a', hoodL: '#4f6fe0',
    pants: '#1f2d55', pantsD: '#152040', shoe: '#2b55d0', h: 1.0, girl: false },
  emma: { skin: '#fbd9c2', skinD: '#efbf9f', hair: '#a8432a', hairD: '#76291a', hairL: '#d4664a', iris: '#7a4024', hood: '#f48fbd', hoodD: '#d96a9e', hoodL: '#ffb3d4',
    skirt: '#1e1e26', shoe: '#ff7fb0', h: 0.96, girl: true },
  ryan: { skin: '#e9b892', skinD: '#d39e78', hair: '#4a2e1c', hairD: '#2e1c10', hairL: '#6a4630', iris: '#3a2a1a', hood: '#2e7a4a', hoodD: '#1f5a35', hoodL: '#48a06a',
    pants: '#2a2a33', pantsD: '#1c1c24', shoe: '#eeeeee', h: 1.12, girl: false, ryan: true }
};

// o: { t, walk, bob, lean, armL/armR [shoulder, elbow], expr, look [lx,ly], blush 0..1, headTilt, sit, back, holdItem, mouth, brows }
function drawKid(ctx, who, x, y, s, o = {}) {
  const P = KIDS[who], t = o.t || 0;
  ctx.save();
  ctx.translate(x, y + (o.bob || 0) * s);
  ctx.rotate(o.lean || 0);
  ctx.scale(s * P.h, s * P.h);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const OL = 5;
  const hipY = -120, shY = -222;
  // ---------------- legs ----------------
  const wp = o.walk || 0, amp = o.walkAmp == null ? 0.35 : o.walkAmp;
  if (!o.sit) {
    [-1, 1].forEach(sd => {
      const a = (wp ? Math.sin(wp) * amp * sd : 0) + (sd < 0 ? (o.legL || 0) : (o.legR || 0));
      const kx = sd * 16 + Math.sin(a) * 58, ky = hipY + Math.cos(a) * 58;
      const lift = wp ? Math.max(0, Math.sin(wp * 1 + (sd > 0 ? Math.PI : 0))) * 10 : 0;
      const fx = kx + Math.sin(a * 0.6) * 54, fy = ky + 56 - lift;
      if (P.girl) {
        ctx.beginPath(); ctx.moveTo(sd * 16, hipY + 10); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - 10);
        ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 15; ctx.strokeStyle = P.skin; ctx.stroke();
        // socks
        ctx.beginPath(); ctx.moveTo(fx + (kx - fx) * 0.35, fy - 10 + (ky - fy) * 0.35); ctx.lineTo(fx, fy - 10); ctx.lineWidth = 17; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(sd * 16, hipY); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy - 8);
        ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 26; ctx.strokeStyle = sd > 0 ? P.pants : P.pantsD; ctx.stroke();
      }
      // sneaker
      ctx.save(); ctx.translate(fx + sd * 4, fy);
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-24, -20, -4, -20); ctx.quadraticCurveTo(22, -16, 28, -2); ctx.lineTo(28, 4); ctx.lineTo(-22, 4); ctx.closePath();
      ctx.fillStyle = P.shoe; ctx.fill(); ctx.lineWidth = OL; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(-22, -2, 50, 7); ctx.strokeRect(-22, -2, 50, 7);
      ctx.beginPath(); ctx.moveTo(14, -12); ctx.quadraticCurveTo(24, -8, 27, -2); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.restore();
    });
  }
  // ---------------- arms (back arm first) ----------------
  const arm = (side, ab) => {
    const sx = side * 46, sy = shY + 18;
    const [ex, ey, hx, hy] = limbPts(sx, sy, ab[0], ab[1], 50, 46, side);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 26; ctx.strokeStyle = side > 0 ? P.hood : P.hoodD; ctx.stroke();
    // cuff + hand
    ellipse(ctx, hx, hy, 13, 14.5); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, hx + side * 10, hy - 5, 5, 7, side * 0.5); ctx.fillStyle = P.skin; ctx.fill(); ctx.stroke();
    const cx = ex + (hx - ex) * 0.78, cy = ey + (hy - ey) * 0.78;
    circle(ctx, cx, cy, 15); ctx.fillStyle = P.hoodD; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    return [hx, hy];
  };
  // back hair (long hair behind the body for Emma)
  if (P.girl && !o.back) emmaHairBack(ctx, -318, t, o);
  const hl = arm(-1, o.armL || [0.18, 0.15]);
  // ---------------- torso ----------------
  if (P.girl) {
    // pleated skirt
    ctx.beginPath(); ctx.moveTo(-50, hipY - 30); ctx.lineTo(50, hipY - 30); ctx.lineTo(66, hipY + 26); ctx.lineTo(-66, hipY + 26); ctx.closePath();
    ctx.fillStyle = P.skirt; ctx.fill(); ctx.lineWidth = OL; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = '#3a3a48'; ctx.lineWidth = 3; [-36, -12, 12, 36].forEach(px => { ctx.beginPath(); ctx.moveTo(px * 0.75, hipY - 26); ctx.lineTo(px, hipY + 24); ctx.stroke(); });
  }
  const hemY = P.girl ? hipY - 22 : hipY + 6;
  ctx.beginPath();
  ctx.moveTo(-48, shY + 6); ctx.quadraticCurveTo(0, shY - 8, 48, shY + 6);
  ctx.quadraticCurveTo(66, shY + 40, 62, hemY); ctx.quadraticCurveTo(0, hemY + 12, -62, hemY);
  ctx.quadraticCurveTo(-66, shY + 40, -48, shY + 6); ctx.closePath();
  ctx.fillStyle = P.hood; ctx.fill(); ctx.lineWidth = OL; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = P.hoodD; ctx.globalAlpha = 0.6; ctx.fillRect(-70, shY - 10, 22, 160); ctx.globalAlpha = 0.35; ctx.fillStyle = P.hoodL; ctx.fillRect(30, shY - 10, 16, 160); ctx.globalAlpha = 1;
  ctx.fillStyle = P.hoodD; ctx.fillRect(-70, hemY - 12, 140, 14);
  ctx.restore();
  if (P.ryan) { // varsity jacket: white sleeves stripes + letter
    ctx.fillStyle = '#fff'; ctx.fillRect(-4, shY + 10, 8, hemY - shY - 14);
    outlinedText(ctx, 'R', -28, shY + 50, 30, '#ffd23f', INK, 5);
  } else {
    // kangaroo pocket
    ctx.beginPath(); ctx.moveTo(-36, hemY - 8); ctx.lineTo(-28, hemY - 42); ctx.lineTo(28, hemY - 42); ctx.lineTo(36, hemY - 8);
    ctx.lineWidth = 3.5; ctx.strokeStyle = P.hoodD; ctx.stroke();
    // drawstrings
    line(ctx, -12, shY + 14, -14, shY + 46, 4, '#ffffff'); line(ctx, 12, shY + 14, 14, shY + 46, 4, '#ffffff');
    if (!P.girl) { // small white logo
      ctx.save(); ctx.translate(26, shY + 44); ctx.rotate(-0.4); ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(-8, -2, 0, -10); ctx.quadraticCurveTo(8, -2, 0, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-9, 6); ctx.quadraticCurveTo(-14, -4, -6, -6); ctx.fill(); ctx.beginPath(); ctx.moveTo(9, 6); ctx.quadraticCurveTo(14, -4, 6, -6); ctx.fill();
      ctx.restore();
    }
  }
  // hood around neck
  ctx.beginPath(); ctx.ellipse(0, shY + 4, 40, 15, 0, 0, TAU); ctx.fillStyle = P.hoodD; ctx.fill(); ctx.lineWidth = OL; ctx.strokeStyle = INK; ctx.stroke();
  // neck
  rrect(ctx, -12, shY - 22, 24, 28, 8); ctx.fillStyle = P.skinD; ctx.fill();
  // ---------------- head ----------------
  ctx.save(); ctx.translate(o.headX || 0, -318 + (o.headY || 0)); ctx.rotate(o.headTilt || 0);
  if (o.back) drawHeadBack(ctx, who, P, t);
  else drawFace(ctx, who, P, t, o);
  ctx.restore();
  // ---------------- front arm ----------------
  const hr = arm(1, o.armR || [0.18, 0.15]);
  if (o.holdItem) o.holdItem(ctx, hl, hr);
  ctx.restore();
}

// ---------- v2: anime-style heads (prettier faces, eyes and hair) ----------
function faceShape(ctx) {
  ctx.beginPath();
  ctx.moveTo(-64, -18);
  ctx.bezierCurveTo(-66, 30, -52, 60, -16, 76);
  ctx.quadraticCurveTo(0, 83, 16, 76);
  ctx.bezierCurveTo(52, 60, 66, 30, 64, -18);
  ctx.bezierCurveTo(62, -84, -62, -84, -64, -18);
  ctx.closePath();
}

function emmaHairBack(ctx, hy, t, o) {
  const sw = Math.sin(t * 1.5) * 5 + (o.hairSwing || 0);
  const P = KIDS.emma;
  ctx.save(); ctx.translate(o.headX || 0, hy + (o.headY || 0));
  ctx.beginPath();
  ctx.moveTo(-74, -30);
  ctx.bezierCurveTo(-112, 40, -84, 120, -104 + sw, 190);
  ctx.quadraticCurveTo(-96, 214, -72 + sw, 222); ctx.quadraticCurveTo(-60, 200, -46, 214);
  ctx.quadraticCurveTo(-24, 230, -6, 208); ctx.quadraticCurveTo(14, 228, 34, 210);
  ctx.quadraticCurveTo(54, 226, 70 + sw, 214); ctx.quadraticCurveTo(98, 206, 104 + sw, 186);
  ctx.bezierCurveTo(86, 120, 112, 40, 74, -30); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -30, 220, [[0, P.hair], [1, P.hairD]]); ctx.fill(); ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = P.hairD; ctx.lineWidth = 4;
  [[-80, 30, -90, 190], [80, 30, 90, 186], [-52, 70, -50, 200], [52, 70, 48, 200], [0, 90, 2, 200]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.bezierCurveTo(a - 10, (b + d) / 2, c + 12, (b + d) / 2 + 20, c + sw * 0.5, d); ctx.stroke(); });
  ctx.restore();
}

function drawHeadBack(ctx, who, P, t) {
  if (P.girl) {
    ellipse(ctx, 0, -6, 76, 74); ctx.fillStyle = P.hair; ctx.fill(); ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-74, 0); ctx.bezierCurveTo(-104, 80, -86, 160, -96, 214); ctx.lineTo(96, 214); ctx.bezierCurveTo(86, 160, 104, 80, 74, 0); ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.hairD; ctx.lineWidth = 4; [-44, -14, 16, 46].forEach(px => { ctx.beginPath(); ctx.moveTo(px * 0.6, -54); ctx.quadraticCurveTo(px, 80, px * 1.1, 204); ctx.stroke(); });
    emmaBow(ctx, -40, -70, -0.3, P.bowScale || 1);
  } else {
    faceShape(ctx); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
    kidHair(ctx, P, t, true);
  }
}

function emmaBow(ctx, x, y, rot, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  [-1, 1].forEach(sd => {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(sd * 30, -40, sd * 58, -26, sd * 52, 0); ctx.bezierCurveTo(sd * 50, 24, sd * 26, 22, 0, 0);
    ctx.fillStyle = '#ff7fb0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sd * 10, -2); ctx.quadraticCurveTo(sd * 30, -22, sd * 42, -10); ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffc2dc'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sd * 6, 6); ctx.quadraticCurveTo(sd * 16, 16, sd * 22, 22); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#ff6aa3'; ctx.stroke();
  });
  ellipse(ctx, 0, 0, 12, 11); ctx.fillStyle = '#ff4f97'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

// soft anime spikes for the boy (and a neat cut for Ryan)
function kidHair(ctx, P, t, back = false) {
  const w = i => Math.sin(t * 2 + i) * 1.0;
  const crown = P.ryan
    ? [[-70, 18], [-76, -36], [-58, -72], [-22, -90], [22, -90], [58, -74], [76, -36], [70, 18], [54, -18], [26, -34], [-6, -26], [-34, -38], [-56, -16]]
    : [[-66, 34], [-84, 10], [-74, -6], [-96, -36], [-72, -46], [-88, -82], [-52, -78], [-58, -116], [-22, -96], [-6, -130], [16, -98], [42, -124], [48, -90], [84, -102], [72, -64], [100, -54], [74, -32], [92, -4], [68, 8], [66, 34],
       [58, -10], [50, -34], [38, -10], [26, -36], [10, -8], [-2, -34], [-18, -10], [-30, -36], [-44, -12], [-54, -34], [-62, -8]];
  const pathIt = () => { ctx.beginPath(); crown.forEach(([a, b], i) => { const p = [a + w(i), b]; if (!i) ctx.moveTo(...p); else { const q = crown[i - 1]; ctx.quadraticCurveTo((q[0] + a) / 2 + (b - q[1]) * 0.12, (q[1] + b) / 2 - (a - q[0]) * 0.12, p[0], p[1]); } }); ctx.closePath(); };
  if (back) { ellipse(ctx, 0, -10, 74, 66); ctx.fillStyle = P.hair; ctx.fill(); }
  pathIt();
  ctx.fillStyle = vgrad(ctx, -130, 30, [[0, P.hairL || P.hair], [0.35, P.hair], [1, P.hairD]]); ctx.fill();
  ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
  if (!P.ryan) {
    // inner strand shadows and a glossy highlight band
    ctx.strokeStyle = P.hairD; ctx.lineWidth = 4;
    [[-60, -66, -40, -20], [-24, -86, -14, -24], [14, -88, 18, -22], [46, -80, 42, -24], [70, -52, 58, -6]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 6, (b + d) / 2, c, d); ctx.stroke(); });
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffd0a0';
    [[-48, -70, 14], [-14, -80, 16], [22, -80, 15], [52, -70, 12]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y - r * 0.9, x + r, y); ctx.quadraticCurveTo(x, y - r * 0.2, x - r, y); ctx.fill(); });
    ctx.restore();
  }
}

const KID_BROWS = { normal: [0, 0], happy: [-4, 0], sad: [5, -9], worried: [5, -9], angry: [-6, 11], surprised: [-12, 0], shy: [3, -6], smug: [-2, 6], determined: [-4, 8], love: [-6, 0], laugh: [-6, 0], shocked: [-16, 0], closed: [0, 0], sparkle: [-6, 0] };
function animeEye(ctx, P, cx, cy, sd, ex, lk, t, who, o) {
  let rx = P.girl ? 19 : 18, ry = P.girl ? 25 : 23;
  if (ex === 'surprised' || ex === 'shocked') { rx *= 1.06; ry *= 1.08; }
  if (ex === 'smug') ry *= 0.6;
  const bt = (t + (who === 'emma' ? 1.7 : 0)) % 3.9; let open = 1; if (bt < 0.12 && !o.noBlink) open = Math.abs(bt - 0.06) / 0.06 * 0.9 + 0.1;
  if (ex === 'happy' || ex === 'laugh' || ex === 'closed') {
    ctx.beginPath(); ctx.moveTo(cx - rx, cy + 4); ctx.quadraticCurveTo(cx, cy - ry * 0.8, cx + rx, cy + 4); ctx.lineWidth = 6.5; ctx.strokeStyle = INK; ctx.stroke();
    if (P.girl) { line(ctx, cx + sd * rx, cy + 2, cx + sd * (rx + 8), cy - 6, 3.5, INK); }
    return;
  }
  const R = ry * open;
  // sclera
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, R, 0, 0, TAU);
  if (ex === 'angry' || ex === 'determined') { ctx.save(); ctx.clip(); ctx.restore(); }
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.clip();
  // lid clipping for angry / sad / smug
  if (ex === 'angry' || ex === 'determined') { ctx.fillStyle = P.skin; ctx.beginPath(); ctx.moveTo(cx - sd * rx * 1.4, cy - R * 0.2); ctx.lineTo(cx + sd * rx * 1.4, cy - R * 1.2); ctx.lineTo(cx + sd * rx * 1.4, cy - R * 2); ctx.lineTo(cx - sd * rx * 1.4, cy - R * 2); ctx.closePath(); }
  if (ex === 'shocked') {
    circle(ctx, cx + lk[0] * 3, cy + lk[1] * 3, 4); ctx.fillStyle = INK; ctx.fill();
  } else if (ex === 'love') {
    heartShape(ctx, cx, cy + 2, rx * 0.85, '#ff4f8a');
  } else {
    const ir = ex === 'surprised' ? 0.62 : 0.82;
    const ix = cx + lk[0] * 5, iy = cy + 3 + lk[1] * 4;
    const g = ctx.createLinearGradient(0, iy - R * ir, 0, iy + R * ir);
    g.addColorStop(0, '#1d1420'); g.addColorStop(0.35, P.iris); g.addColorStop(1, P.irisL || shade(P.iris, 0.45));
    ctx.beginPath(); ctx.ellipse(ix, iy, rx * ir, R * ir * 0.98, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(29,20,32,0.7)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ix, iy + 2, rx * ir * 0.42, R * ir * 0.45, 0, 0, TAU); ctx.fillStyle = '#140c16'; ctx.fill();
    // highlights
    ctx.beginPath(); ctx.ellipse(ix - rx * 0.32, iy - R * 0.36, rx * 0.3, R * 0.24, -0.4, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
    circle(ctx, ix + rx * 0.3, iy + R * 0.32, rx * 0.13); ctx.fill();
    if (ex === 'sparkle' || ex === 'sad' || ex === 'worried') sparkle(ctx, ix + rx * 0.2, iy - R * 0.1, 6, '#ffffff', 0);
  }
  if (ex === 'angry' || ex === 'determined') ctx.fill();
  ctx.restore();
  // upper lid: thick line with a little wing (+ lashes for Emma)
  ctx.beginPath(); ctx.ellipse(cx, cy, rx + 1.5, R + 1.5, 0, Math.PI * 1.06, Math.PI * 1.94);
  ctx.lineWidth = P.girl ? 7.5 : 6.5; ctx.strokeStyle = INK; ctx.stroke();
  const ox = cx + sd * (rx + 1), oy = cy - R * 0.35;
  ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo(ox + sd * 8, oy - 6, ox + sd * 12, oy - 12); ctx.lineWidth = 4; ctx.stroke();
  if (P.girl) { ctx.beginPath(); ctx.moveTo(cx + sd * rx * 0.75, cy - R * 0.85); ctx.quadraticCurveTo(cx + sd * (rx + 4), cy - R * 1.15, cx + sd * (rx + 8), cy - R * 1.08); ctx.lineWidth = 3.5; ctx.stroke(); }
  // lower lash hint
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.9, R + 1, 0, Math.PI * (sd > 0 ? 0.12 : 0.62), Math.PI * (sd > 0 ? 0.38 : 0.88)); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(29,20,32,0.7)'; ctx.stroke();
  if (ex === 'sad' || ex === 'worried') { ctx.beginPath(); ctx.moveTo(cx - rx, cy - R - 2 + (sd > 0 ? -6 : 6)); ctx.lineTo(cx + rx, cy - R - 2 + (sd > 0 ? 6 : -6)); ctx.lineWidth = 0.01; ctx.stroke(); }
}
function shade(hex, amt) { // lighten a hex colour towards white
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(v + (255 - v) * amt).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}

function drawFace(ctx, who, P, t, o) {
  const ex = o.expr || 'normal';
  const lk = o.look || [0, 0];
  // ears
  [-1, 1].forEach(sd => { ellipse(ctx, sd * 63, 14, 10, 15); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke(); ellipse(ctx, sd * 63, 15, 4, 8); ctx.fillStyle = P.skinD; ctx.fill(); });
  faceShape(ctx);
  ctx.fillStyle = P.skin; ctx.fill();
  ctx.save(); faceShape(ctx); ctx.clip();
  ctx.fillStyle = 'rgba(190,110,90,0.16)'; ellipse(ctx, 0, -46, 80, 34); ctx.fill();       // hair shadow on the forehead
  ctx.fillStyle = 'rgba(190,110,90,0.10)'; ellipse(ctx, 40, 40, 40, 56); ctx.fill();
  ctx.restore();
  faceShape(ctx); ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
  // blush (soft, always a little)
  const bl = clamp(Math.max(o.blush || (ex === 'shy' || ex === 'love' ? 0.85 : 0), P.baseBlush || 0, P.girl ? 0.35 : 0.2));
  ctx.save(); ctx.globalAlpha = bl;
  [-1, 1].forEach(sd => { ctx.fillStyle = radial(ctx, sd * 36, 36, 22, [[0, 'rgba(255,105,135,0.75)'], [1, 'rgba(255,105,135,0)']]); ellipse(ctx, sd * 36, 36, 22, 13); ctx.fill();
    if (bl > 0.6) for (let i = 0; i < 3; i++) line(ctx, sd * 36 - 9 + i * 8, 40, sd * 36 - 4 + i * 8, 32, 2.2, 'rgba(225,70,100,0.85)'); });
  ctx.restore();
  // eyes
  const eY = 14, eX = P.girl ? 29 : 28;
  [-1, 1].forEach(sd => animeEye(ctx, P, sd * eX + lk[0] * 5, eY + lk[1] * 3, sd, ex, lk, t, who, o));
  // nose: tiny
  ctx.beginPath(); ctx.moveTo(1 + lk[0] * 4, 34); ctx.lineTo(4 + lk[0] * 4, 38); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(150,80,60,0.75)'; ctx.stroke();
  // mouth
  const m = o.mouth || { normal: 'smile', happy: 'grin', laugh: 'laugh', sad: 'frown', worried: 'wavy', angry: 'grit', surprised: 'o', shocked: 'O', shy: 'small', smug: 'smirk', determined: 'line', love: 'grin', sparkle: 'grin', closed: 'smile' }[ex] || 'smile';
  const my = 52, mx = lk[0] * 4;
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  const inside = '#a8323e', tongue = '#ff8a96';
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(mx - 9, my - 3); ctx.quadraticCurveTo(mx, my + 5, mx + 9, my - 3); ctx.stroke(); }
  else if (m === 'small') { ctx.beginPath(); ctx.moveTo(mx - 5, my - 2); ctx.quadraticCurveTo(mx, my + 2, mx + 5, my - 2); ctx.stroke(); }
  else if (m === 'grin' || m === 'laugh') {
    const d = m === 'laugh' ? 20 : 13;
    ctx.beginPath(); ctx.moveTo(mx - 13, my - 6); ctx.quadraticCurveTo(mx, my - 2, mx + 13, my - 6); ctx.quadraticCurveTo(mx + 10, my + d, mx, my + d); ctx.quadraticCurveTo(mx - 10, my + d, mx - 13, my - 6); ctx.closePath();
    ctx.fillStyle = inside; ctx.fill(); ctx.save(); ctx.clip(); ellipse(ctx, mx, my + d, 10, 8); ctx.fillStyle = tongue; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 13, my - 8, 26, 5); ctx.restore(); ctx.stroke();
  }
  else if (m === 'frown') { ctx.beginPath(); ctx.moveTo(mx - 8, my + 2); ctx.quadraticCurveTo(mx, my - 6, mx + 8, my + 2); ctx.stroke(); }
  else if (m === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(mx - 11 + i * 3.7, my - 1 + (i % 2 ? -2.5 : 2.5)); ctx.stroke(); }
  else if (m === 'grit') { rrect(ctx, mx - 12, my - 6, 24, 11, 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); line(ctx, mx - 12, my - 0.5, mx + 12, my - 0.5, 2, INK); }
  else if (m === 'o') { ellipse(ctx, mx, my, 5.5, 7); ctx.fillStyle = inside; ctx.fill(); ctx.stroke(); }
  else if (m === 'O') { ellipse(ctx, mx, my + 3, 10, 14); ctx.fillStyle = inside; ctx.fill(); ctx.save(); ctx.clip(); ellipse(ctx, mx, my + 14, 8, 6); ctx.fillStyle = tongue; ctx.fill(); ctx.restore(); ctx.stroke(); }
  else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - 8, my - 1); ctx.quadraticCurveTo(mx + 3, my + 3, mx + 11, my - 7); ctx.stroke(); }
  else if (m === 'line') { line(ctx, mx - 7, my, mx + 7, my, 4, INK); }
  else if (m === 'talk') { const op = 2 + Math.abs(Math.sin(t * 17)) * 8; ctx.beginPath(); ctx.ellipse(mx, my, 8, op, 0, 0, TAU); ctx.fillStyle = inside; ctx.fill(); ctx.stroke(); }
  // hair on top
  if (P.girl) emmaHairFront(ctx, P, t);
  else kidHair(ctx, P, t);
  // brows (drawn over the bangs so expressions always read)
  const bw = KID_BROWS[o.brows || ex] || KID_BROWS.normal;
  [-1, 1].forEach(sd => {
    const cx = sd * eX + lk[0] * 5, by = eY - 34 + bw[0] + lk[1] * 2;
    ctx.beginPath(); ctx.moveTo(cx - sd * 13, by + bw[1] * 0.5); ctx.quadraticCurveTo(cx + sd * 2, by - 5, cx + sd * 14, by - bw[1] * 0.4 + 2);
    ctx.lineWidth = P.girl ? 5 : 6.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = P.girl ? 2.5 : 3.5; ctx.strokeStyle = P.hairD; ctx.stroke();
  });
  if (ex === 'angry' && !P.girl) { const ph = (t * 1.5) % 1; [-1, 1].forEach(sd => { circle(ctx, sd * (92 + ph * 30), -64 - ph * 40, 12 + ph * 10); ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - ph)})`; ctx.fill(); }); }
  if (o.sweat) sweatDrop(ctx, 76, -28 + ((t * 30) % 20), 0.9);
}

function emmaHairFront(ctx, P, t) {
  const sw = Math.sin(t * 1.5) * 3;
  // crown with soft volume
  ctx.beginPath();
  ctx.moveTo(-76, 34);
  ctx.bezierCurveTo(-92, -66, -40, -100, 6, -98);
  ctx.bezierCurveTo(60, -98, 96, -62, 78, 34);
  // side-swept anime bangs (right to left), pointed tips
  ctx.lineTo(64, 44); ctx.quadraticCurveTo(70, 0, 58, -34);
  ctx.quadraticCurveTo(52, -16, 42, -12); ctx.quadraticCurveTo(38, -30, 26, -42);
  ctx.quadraticCurveTo(20, -20, 6, -14); ctx.quadraticCurveTo(4, -32, -8, -46);
  ctx.quadraticCurveTo(-16, -24, -30, -16); ctx.quadraticCurveTo(-30, -32, -42, -42);
  ctx.quadraticCurveTo(-52, -22, -60, -10); ctx.quadraticCurveTo(-62, 20, -64, 44); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, -100, 40, [[0, P.hairL], [0.4, P.hair], [1, P.hairD]]); ctx.fill();
  ctx.lineWidth = 5.5; ctx.strokeStyle = INK; ctx.stroke();
  // glossy highlight band ("angel ring")
  ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#ffb59a';
  [[-46, -66, 12], [-20, -76, 13], [8, -78, 13], [36, -72, 12], [58, -58, 10]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.moveTo(x - r, y + 3); ctx.quadraticCurveTo(x, y - r, x + r, y + 3); ctx.quadraticCurveTo(x, y - 2, x - r, y + 3); ctx.fill(); });
  ctx.restore();
  ctx.strokeStyle = P.hairD; ctx.lineWidth = 3.5;
  [[-34, -62, -36, -14], [-4, -74, -6, -30], [24, -70, 26, -26], [50, -56, 50, -14]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a - 6, (b + d) / 2, c, d); ctx.stroke(); });
  // long side locks framing the face
  [-1, 1].forEach(sd => {
    ctx.beginPath(); ctx.moveTo(sd * 66, 6);
    ctx.bezierCurveTo(sd * 80, 60, sd * 64, 110, sd * (74 + sw * 0.5), 156);
    ctx.quadraticCurveTo(sd * 62, 150, sd * 58, 132); ctx.quadraticCurveTo(sd * 54, 146, sd * 48, 140);
    ctx.bezierCurveTo(sd * 56, 100, sd * 50, 60, sd * 52, 24); ctx.closePath();
    ctx.fillStyle = vgrad(ctx, 0, 160, [[0, P.hair], [1, P.hairD]]); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sd * 60, 30); ctx.quadraticCurveTo(sd * 66, 90, sd * 62, 130); ctx.lineWidth = 2.5; ctx.strokeStyle = P.hairD; ctx.stroke();
  });
  emmaBow(ctx, 52, -90, 0.4, P.bowScale || 1);
}

function heartShape(ctx, x, y, r, col) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, r * 0.9);
  ctx.bezierCurveTo(-r * 1.6, -r * 0.3, -r * 0.7, -r * 1.4, 0, -r * 0.5);
  ctx.bezierCurveTo(r * 0.7, -r * 1.4, r * 1.6, -r * 0.3, 0, r * 0.9);
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  circle(ctx, -r * 0.45, -r * 0.45, r * 0.22); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  ctx.restore();
}
