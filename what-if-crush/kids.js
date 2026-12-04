// ============================================================
// "What If My Crush Likes Me Back?" — characters from the reference sheet
// BOY: messy ginger hair, big brown eyes, royal-blue hoodie (small white logo), dark jeans, blue/white sneakers
// EMMA: long chestnut-auburn hair, pink bow, big brown eyes, pink hoodie, black pleated skirt, pink sneakers
// RYAN: Emma's cousin (tall, dark-brown hair, green varsity jacket)
// One drawing function for all three so proportions never drift.
// ============================================================
'use strict';
const INK = '#3a2418';
const KIDS = {
  boy: { skin: '#f8d0ae', skinD: '#e8b48c', hair: '#e8682c', hairD: '#b9441a', hairL: '#ffa060', iris: '#6a3a1e', hood: '#2f4fc4', hoodD: '#20389a', hoodL: '#4f6fe0',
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
    circle(ctx, hx, hy, 13.5); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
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

function emmaHairBack(ctx, hy, t, o) {
  const sw = Math.sin(t * 1.5) * 4 + (o.hairSwing || 0);
  const P = KIDS.emma;
  ctx.save(); ctx.translate(o.headX || 0, hy + (o.headY || 0));
  ctx.beginPath();
  ctx.moveTo(-70, -20);
  ctx.bezierCurveTo(-96, 60, -80, 140, -92 + sw, 205);
  ctx.quadraticCurveTo(-60, 222, -40, 196); ctx.quadraticCurveTo(-20, 216, 0, 200); ctx.quadraticCurveTo(20, 216, 40, 196); ctx.quadraticCurveTo(60, 222, 92 + sw, 205);
  ctx.bezierCurveTo(80, 140, 96, 60, 70, -20); ctx.closePath();
  ctx.fillStyle = P.hairD; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = P.hair; ctx.lineWidth = 5;
  [[-74, 40, -84, 180], [74, 40, 84, 180], [-50, 80, -54, 190], [50, 80, 54, 190]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2 + 10, (b + d) / 2, c + sw * 0.5, d); ctx.stroke(); });
  ctx.restore();
}

function drawHeadBack(ctx, who, P, t) {
  // back of the head: just hair (used when a character faces away)
  if (P.girl) {
    ellipse(ctx, 0, 0, 72, 70); ctx.fillStyle = P.hair; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-70, 0); ctx.bezierCurveTo(-96, 80, -80, 160, -90, 210); ctx.lineTo(90, 210); ctx.bezierCurveTo(80, 160, 96, 80, 70, 0); ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.hairD; ctx.lineWidth = 4; [-40, -10, 20, 50].forEach(px => { ctx.beginPath(); ctx.moveTo(px * 0.6, -50); ctx.quadraticCurveTo(px, 80, px * 1.1, 200); ctx.stroke(); });
    emmaBow(ctx, -40, -66, -0.3);
  } else {
    ellipse(ctx, 0, 4, 66, 68); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    kidHair(ctx, P, t, true);
  }
}

function emmaBow(ctx, x, y, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 40, -34, sd * 48, -6); ctx.quadraticCurveTo(sd * 44, 22, 0, 0); ctx.fillStyle = '#ff7fb0'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sd * 8, 2); ctx.quadraticCurveTo(sd * 30, -14, sd * 36, -4); ctx.lineWidth = 3; ctx.strokeStyle = '#ffb3d1'; ctx.stroke(); });
  circle(ctx, 0, 0, 10); ctx.fillStyle = '#ff5d9e'; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
}

// spiky ginger hair (boy) / short dark hair (Ryan)
function kidHair(ctx, P, t, back = false) {
  const spikes = P.ryan
    ? [[-72, 6], [-74, -40], [-56, -70], [-20, -86], [20, -86], [56, -72], [74, -40], [72, 6], [56, -26], [30, -44], [0, -36], [-30, -46], [-56, -26]]
    : [[-74, 10], [-86, -24], [-70, -40], [-88, -66], [-56, -72], [-60, -104], [-28, -88], [-14, -118], [8, -92], [30, -116], [40, -86], [70, -98], [64, -66], [90, -58], [72, -36], [86, -10], [70, 8],
       [58, -22], [46, -10], [34, -36], [18, -16], [4, -40], [-12, -14], [-24, -40], [-40, -12], [-52, -34], [-62, -4]];
  ctx.beginPath();
  spikes.forEach(([a, b], i) => { const w = Math.sin(t * 2 + i) * 1.2; i ? ctx.lineTo(a + w, b) : ctx.moveTo(a, b); });
  ctx.closePath();
  if (back) { ctx.save(); ctx.fillStyle = P.hair; ellipse(ctx, 0, -8, 70, 64); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); spikes.forEach(([a, b], i) => { const w = Math.sin(t * 2 + i) * 1.2; i ? ctx.lineTo(a + w, b) : ctx.moveTo(a, b); }); ctx.closePath();
  ctx.fillStyle = P.hair; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  if (!P.ryan) {
    ctx.fillStyle = P.hairD; [[-60, -60, -40, -76, -46, -46], [-10, -80, 10, -90, 4, -60], [40, -76, 60, -84, 50, -54]].forEach(([a, b, c, d, e, f]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); });
    ctx.fillStyle = P.hairL; [[-30, -70, -18, -84, -22, -64], [20, -72, 30, -86, 28, -66]].forEach(([a, b, c, d, e, f]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); });
  }
}

const KID_BROWS = { normal: [0, 0], happy: [-4, 0], sad: [6, -10], worried: [6, -10], angry: [-8, 12], surprised: [-12, 0], shy: [4, -6], smug: [-2, 6], determined: [-4, 8], love: [-6, 0], laugh: [-6, 0], shocked: [-16, 0] };
function drawFace(ctx, who, P, t, o) {
  const ex = o.expr || 'normal';
  const lk = o.look || [0, 0];
  // head shape
  ellipse(ctx, 0, 4, 66, 68); ctx.fillStyle = P.skin; ctx.fill();
  // ears
  [-1, 1].forEach(sd => { ellipse(ctx, sd * 64, 14, 11, 15); ctx.fillStyle = P.skin; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); });
  ellipse(ctx, 0, 4, 66, 68); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ellipse(ctx, 0, 4, 66, 68); ctx.clip(); ctx.fillStyle = 'rgba(200,120,90,0.12)'; ellipse(ctx, 30, 30, 50, 60); ctx.fill(); ctx.restore();
  // blush
  const bl = clamp(o.blush || (ex === 'shy' || ex === 'love' ? 0.8 : 0));
  if (bl > 0) {
    ctx.save(); ctx.globalAlpha = bl;
    [-1, 1].forEach(sd => { ellipse(ctx, sd * 36, 34, 18, 9); ctx.fillStyle = 'rgba(255,110,130,0.55)'; ctx.fill();
      for (let i = 0; i < 3; i++) line(ctx, sd * 36 - 10 + i * 8, 38, sd * 36 - 4 + i * 8, 30, 2.5, 'rgba(230,80,100,0.8)'); });
    ctx.restore();
  }
  // eyes
  const eY = 12, eX = 26;
  [-1, 1].forEach(sd => {
    const cx = sd * eX + lk[0] * 6, cy = eY + lk[1] * 4;
    if (ex === 'happy' || ex === 'laugh' || ex === 'closed') {
      ctx.beginPath(); ctx.arc(cx, cy + 6, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
      if (P.girl) line(ctx, cx + sd * 13, cy, cx + sd * 19, cy - 5, 3, INK);
      return;
    }
    if (ex === 'love') { heartShape(ctx, cx, cy, 15, '#ff4f7a'); return; }
    let ry = P.girl ? 21 : 19, rx = P.girl ? 15 : 14;
    if (ex === 'surprised' || ex === 'shocked') { ry *= 1.1; rx *= 1.05; }
    if (ex === 'angry' || ex === 'determined' || ex === 'smug') ry *= 0.78;
    // blink
    const bt = (t + (who === 'emma' ? 1.7 : 0)) % 3.9; if (bt < 0.12 && !o.noBlink) ry *= Math.abs(bt - 0.06) / 0.06 * 0.9 + 0.1;
    ellipse(ctx, cx, cy, rx, ry); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    if (ry > 5) {
      const ir = ex === 'shocked' ? 5 : (ex === 'surprised' ? 8 : 11);
      const ix = cx + lk[0] * 4, iy = cy + 2 + lk[1] * 3;
      ellipse(ctx, ix, iy, ir, Math.min(ry - 2, ir * 1.25)); ctx.fillStyle = P.iris; ctx.fill();
      circle(ctx, ix, iy + 2, ir * 0.45); ctx.fillStyle = '#1a0e08'; ctx.fill();
      circle(ctx, ix - ir * 0.35, iy - ir * 0.45, ir * 0.38); ctx.fillStyle = '#fff'; ctx.fill();
      circle(ctx, ix + ir * 0.3, iy + ir * 0.4, ir * 0.16); ctx.fill();
      if (ex === 'sparkle') { sparkle(ctx, ix, iy, 9, '#fff6a0', t * 3); }
    }
    // upper lid line (+ lashes for Emma)
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 1, ry + 1, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
    if (P.girl) { line(ctx, cx + sd * rx * 0.8, cy - ry * 0.6, cx + sd * (rx + 7), cy - ry * 0.9, 3.5, INK); line(ctx, cx + sd * rx * 0.95, cy - ry * 0.2, cx + sd * (rx + 8), cy - ry * 0.35, 3.5, INK); }
    if (ex === 'sad' || ex === 'worried') { line(ctx, cx - rx, cy - ry * 0.55 + sd * 0, cx + rx, cy - ry * 0.55, 0.1, INK); }
  });
  // mouth
  const m = o.mouth || { normal: 'smile', happy: 'grin', laugh: 'laugh', sad: 'frown', worried: 'wavy', angry: 'grit', surprised: 'o', shocked: 'O', shy: 'small', smug: 'smirk', determined: 'line', love: 'grin', sparkle: 'grin', closed: 'smile' }[ex] || 'smile';
  const my = 46, mx = lk[0] * 4;
  ctx.lineWidth = 4.5; ctx.strokeStyle = INK;
  if (m === 'smile') { ctx.beginPath(); ctx.arc(mx, my - 8, 12, 0.35, Math.PI - 0.35); ctx.stroke(); }
  else if (m === 'small') { ctx.beginPath(); ctx.arc(mx, my - 4, 6, 0.4, Math.PI - 0.4); ctx.stroke(); }
  else if (m === 'grin' || m === 'laugh') {
    ctx.beginPath(); ctx.moveTo(mx - 16, my - 6); ctx.quadraticCurveTo(mx, my + (m === 'laugh' ? 24 : 16), mx + 16, my - 6); ctx.closePath();
    ctx.fillStyle = '#7a2a2a'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 16, my - 8, 32, 6); ellipse(ctx, mx, my + 12, 8, 5); ctx.fillStyle = '#ff7f8a'; ctx.fill(); ctx.restore();
  }
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(mx, my + 6, 10, Math.PI + 0.5, -0.5); ctx.stroke(); }
  else if (m === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo(mx - 14 + i * 3.5, my - 2 + (i % 2 ? -3 : 3)); ctx.stroke(); }
  else if (m === 'grit') { rrect(ctx, mx - 14, my - 8, 28, 12, 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); line(ctx, mx - 14, my - 2, mx + 14, my - 2, 2.5, INK); }
  else if (m === 'o') { ellipse(ctx, mx, my - 2, 7, 9); ctx.fillStyle = '#7a2a2a'; ctx.fill(); ctx.stroke(); }
  else if (m === 'O') { ellipse(ctx, mx, my, 12, 16); ctx.fillStyle = '#7a2a2a'; ctx.fill(); ctx.stroke(); }
  else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - 10, my - 4); ctx.quadraticCurveTo(mx + 4, my + 2, mx + 14, my - 10); ctx.stroke(); }
  else if (m === 'line') { line(ctx, mx - 10, my - 2, mx + 10, my - 2, 4.5, INK); }
  else if (m === 'talk') { const op = 3 + Math.abs(Math.sin(t * 18)) * 9; ellipse(ctx, mx, my - 2, 10, op); ctx.fillStyle = '#7a2a2a'; ctx.fill(); ctx.stroke(); }
  if (P.girl && (m === 'smile' || m === 'small')) { ctx.save(); ctx.globalAlpha = 0.5; ellipse(ctx, mx, my - 2, 6, 2); ctx.fillStyle = '#ff7f9a'; ctx.fill(); ctx.restore(); }
  // nose
  ctx.beginPath(); ctx.arc(2 + lk[0] * 4, 30, 4, 0.2, Math.PI * 0.9); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(120,60,40,0.6)'; ctx.stroke();
  // hair on top
  if (P.girl) emmaHairFront(ctx, P, t);
  else kidHair(ctx, P, t);
  // brows
  const bw = KID_BROWS[o.brows || ex] || KID_BROWS.normal;
  [-1, 1].forEach(sd => {
    const cx = sd * eX + lk[0] * 5, by = eY - 32 + bw[0] + lk[1] * 2;
    ctx.beginPath(); ctx.moveTo(cx - sd * 14, by + bw[1] * 0.5 * (sd > 0 ? 1 : 1)); ctx.quadraticCurveTo(cx, by - 5, cx + sd * 14, by - bw[1] * 0.5);
    ctx.lineWidth = P.girl ? 6 : 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = P.girl ? 3 : 4.5; ctx.strokeStyle = P.hairD; ctx.stroke();
  });
  // extras
  if (ex === 'angry' && !P.girl) { const ph = (t * 1.5) % 1; [-1, 1].forEach(sd => { circle(ctx, sd * (90 + ph * 30), -60 - ph * 40, 12 + ph * 10); ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - ph)})`; ctx.fill(); }); }
  if (o.sweat) sweatDrop(ctx, 74, -30 + ((t * 30) % 20), 0.9);
}

function emmaHairFront(ctx, P, t) {
  // crown + side-swept bangs + side locks
  ctx.beginPath();
  ctx.moveTo(-72, 30);
  ctx.bezierCurveTo(-84, -60, -40, -92, 4, -90);
  ctx.bezierCurveTo(56, -90, 86, -56, 74, 30);
  ctx.lineTo(62, 40); ctx.quadraticCurveTo(64, -10, 50, -30);
  ctx.quadraticCurveTo(40, -6, 24, -10); ctx.quadraticCurveTo(14, -34, 2, -40);
  ctx.quadraticCurveTo(-8, -12, -26, -10); ctx.quadraticCurveTo(-36, -30, -46, -36);
  ctx.quadraticCurveTo(-58, -8, -60, 40); ctx.closePath();
  ctx.fillStyle = P.hair; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  ctx.strokeStyle = P.hairL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-40, -70); ctx.quadraticCurveTo(-6, -84, 30, -74); ctx.stroke();
  ctx.strokeStyle = P.hairD; ctx.lineWidth = 3.5; [[-30, -60, -30, -16], [12, -70, 8, -40], [40, -60, 42, -16]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a - 6, (b + d) / 2, c, d); ctx.stroke(); });
  // front side locks
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 62, 10); ctx.bezierCurveTo(sd * 72, 60, sd * 60, 100, sd * 66 + Math.sin(t * 1.5) * 3, 140); ctx.quadraticCurveTo(sd * 54, 110, sd * 50, 30); ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = INK; ctx.stroke(); });
  emmaBow(ctx, 44, -78, 0.35);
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
