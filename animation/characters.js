// ============================================================
// Characters
// HERO (strict design): large round matte-black head, messy thick
// spiky black hair, two big glowing white eyes, no nose/mouth,
// bright red hoodie with glowing white "?", black body & limbs,
// bold black outlines. No cap.
// ============================================================
'use strict';
const RED = '#e3262e', RED_D = '#a8141b', RED_L = '#ff5a5f';

// limb: two segment arm. a = shoulder angle (0 = down, +PI/2 = sideways outward), b = elbow bend
function limbPts(x, y, a, b, l1, l2, side) {
  const ex = x + Math.sin(a) * l1 * side, ey = y + Math.cos(a) * l1;
  const hx = ex + Math.sin(a + b) * l2 * side, hy = ey + Math.cos(a + b) * l2;
  return [ex, ey, hx, hy];
}

// Hair spikes are generated once (fixed so they never change between frames/scenes)
const HAIR = (() => {
  const r = rng(42); const pts = [];
  const n = 15;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const a = lerp(Math.PI * 1.02, Math.PI * 1.98, f);
    pts.push({ a, r: 0.92 });
    if (i < n) {
      const am = a + (Math.PI * 0.96 / n) / 2 + (r() - 0.5) * 0.08;
      const top = Math.abs(f - 0.5) < 0.35;
      pts.push({ a: am, r: (top ? 1.42 : 1.28) + r() * 0.22, tip: true });
    }
  }
  return pts;
})();

function drawHero(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  const f = o.facing || 1;
  ctx.save();
  ctx.translate(x, y + (o.bob || 0) * s);
  ctx.rotate(o.lean || 0);
  ctx.scale(s * (o.sqx || 1), s * (o.sqy || 1));
  const rim = o.rim; // rim light colour for dark scenes
  const OL = 7;
  const cs = o.style || {};           // costume / character style (June, Max…); default = Theo
  const LEG = cs.legCol || '#0b0b0d', SHOE = cs.shoeCol || '#141417';

  const sit = o.sit || 0;
  const hipY = -78, shY = -158;
  // ---- legs ----
  const legLen = 78;
  const drawLeg = (side, ang) => {
    let kx, ky, fx, fy;
    if (sit > 0) {
      kx = side * 18 + 62 * f * sit; ky = hipY + lerp(legLen * 0.5, 4, sit);
      fx = kx + 6 * f * sit; fy = ky + lerp(legLen * 0.5, 70, sit);
      if (o.kneel) { kx = side * 18 + 30 * f; ky = hipY + 60; fx = side * 18 - 40 * f; fy = -6; }
    } else {
      kx = side * 18 + Math.sin(ang) * legLen * 0.5; ky = hipY + Math.cos(ang) * legLen * 0.5;
      const knee = o.run ? Math.max(0, -Math.sin(ang * 1.0 + 1)) * 0.9 : Math.max(0, ang * side * 0) ;
      fx = kx + Math.sin(ang - knee * f) * legLen * 0.5; fy = ky + Math.cos(ang - knee * f) * legLen * 0.5;
    }
    ctx.beginPath(); ctx.moveTo(side * 18, hipY); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy);
    if (rim) { ctx.lineWidth = 34; ctx.strokeStyle = rim; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.lineWidth = 26; ctx.strokeStyle = LEG; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    if (LEG !== '#0b0b0d') { ctx.lineWidth = 32; ctx.globalCompositeOperation = 'destination-over'; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    // shoe
    ellipse(ctx, fx + 10 * f, fy + 2, 24, 13); fillStroke(ctx, SHOE, rim ? 4 : OL, rim || '#000');
    ellipse(ctx, fx + 4 * f, fy - 3, 8, 3); ctx.fillStyle = '#3a3a42'; ctx.fill();
  };
  const wp = o.walk || 0, amp = o.walkAmp == null ? (o.run ? 0.8 : 0.45) : o.walkAmp;
  drawLeg(-1, Math.sin(wp) * amp * (wp ? 1 : 0) + (o.legL || 0));
  drawLeg(1, -Math.sin(wp) * amp * (wp ? 1 : 0) + (o.legR || 0));

  // ---- arms (behind arm drawn first) ----
  const armA = o.armL || [0.25, 0.2], armB = o.armR || [0.25, 0.2];
  const drawArm = (side, ab) => {
    const sx = side * 50, sy = shY + 10;
    const [ex, ey, hx, hy] = limbPts(sx, sy, ab[0], ab[1], 50, 48, side);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    if (rim) { ctx.lineWidth = 30; ctx.strokeStyle = rim; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.lineWidth = 22; ctx.strokeStyle = '#0b0b0d'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    // sleeve (upper arm by default; full length for coats / blazer)
    const full = cs.sleeveFull || o.blazer;
    const mx = full ? sx + (hx - sx) * 0.0 : sx + (ex - sx) * 0.7, my = full ? sy : sy + (ey - sy) * 0.7;
    ctx.beginPath(); ctx.moveTo(sx, sy);
    if (full) { ctx.lineTo(ex, ey); ctx.lineTo(ex + (hx - ex) * 0.78, ey + (hy - ey) * 0.78); } else ctx.lineTo(mx, my);
    ctx.lineWidth = 34; ctx.strokeStyle = '#111'; ctx.stroke();
    const sc = o.blazer ? '#24242c' : (cs.sleeve || (side === f ? RED : RED_D));
    ctx.lineWidth = 22; ctx.strokeStyle = sc; ctx.stroke();
    // hand
    circle(ctx, hx, hy, 15); fillStroke(ctx, '#0b0b0d', rim ? 4 : 0, rim || '#000');
    return [hx, hy];
  };
  const handL = drawArm(-1, armA);

  if (cs.torso) cs.torso(ctx, shY, hipY, f, OL, o);
  else {
  // ---- hoodie body ----
  ctx.beginPath();
  ctx.moveTo(-50, shY); ctx.quadraticCurveTo(0, shY - 14, 50, shY);
  ctx.quadraticCurveTo(66, -112, 60, hipY + 6);
  ctx.quadraticCurveTo(0, hipY + 18, -60, hipY + 6);
  ctx.quadraticCurveTo(-66, -112, -50, shY);
  ctx.closePath();
  fillStroke(ctx, RED, OL);
  // shading side
  ctx.save(); ctx.clip();
  ctx.fillStyle = RED_D; ctx.globalAlpha = 0.55;
  ctx.fillRect(f > 0 ? -70 : 34, shY - 20, 36, 120);
  ctx.globalAlpha = 1;
  // waistband
  ctx.fillStyle = RED_D; ctx.fillRect(-70, hipY - 8, 140, 20);
  ctx.restore();
  // white question mark on the chest (as in the reference image)
  ctx.save();
  ctx.font = `700 54px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  glow(ctx, 'rgba(255,255,255,0.8)', 14); ctx.fillStyle = '#ffffff';
  ctx.fillText('?', 0, -99); noGlow(ctx); ctx.fillText('?', 0, -99);
  ctx.restore();

  // ---- hood bunched around the neck ----
  ellipse(ctx, 0, shY + 2, 72, 24); fillStroke(ctx, RED, OL);
  ctx.beginPath(); ctx.ellipse(0, shY + 2, 58, 15, 0, 0.15, Math.PI - 0.15); ctx.lineWidth = 4; ctx.strokeStyle = RED_D; ctx.stroke();
  ellipse(ctx, 0, shY - 2, 40, 14); fillStroke(ctx, '#0b0b0d', 5);
  if (o.blazer) { // black blazer worn over the hoodie, "?" stays visible
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(sd * 52, shY + 4); ctx.quadraticCurveTo(sd * 68, -112, sd * 62, hipY + 8); ctx.lineTo(sd * 30, hipY + 12); ctx.lineTo(sd * 34, -118); ctx.lineTo(sd * 22, shY + 20); ctx.closePath(); fillStroke(ctx, '#24242c', 6);
      line(ctx, sd * 34, -118, sd * 26, shY + 22, 3, 'rgba(255,255,255,0.15)'); });
    circle(ctx, 0, -76, 0.1); ellipse(ctx, -44, -128, 8, 5); ctx.fillStyle = '#e8e8f0'; ctx.fill();
  }
  }

  // ---- long hair behind the head (June) ----
  const hx0 = (o.headX || 0), hy0 = -238 + (o.headY || 0);
  if (cs.hairBack) { ctx.save(); ctx.translate(hx0, hy0); ctx.rotate(o.headTilt || 0); cs.hairBack(ctx, 74, t); ctx.restore(); }

  // ---- head ----
  const hx = (o.headX || 0), hy = -238 + (o.headY || 0);
  ctx.save();
  ctx.translate(hx, hy); ctx.rotate(o.headTilt || 0);
  const R = 74;
  const hu = 1 + (o.hairUp || 0) * 0.12;
  const hairPath = () => {
    ctx.beginPath();
    (cs.hair || HAIR2).forEach(c => {
      const P = (x, y) => [x * R, (y < -1.0 ? y * hu : y) * R];
      if (c[0] === 'M') ctx.moveTo(...P(c[1], c[2]));
      else if (c[0] === 'L') ctx.lineTo(...P(c[1], c[2]));
      else if (c[0] === 'Q') { const [x1, y1] = P(c[1], c[2]), [x2, y2] = P(c[3], c[4]); ctx.quadraticCurveTo(x1, y1, x2, y2); }
    });
    ctx.closePath();
  };
  // red -> blue rim glow around the head silhouette (reference look)
  if (o.rimRB !== false && cs.rimRB !== false) {
    const g = ctx.createLinearGradient(-R * 1.3, 0, R * 1.3, 0);
    const rc = cs.rimCols || ['rgba(255,45,85,0.95)', 'rgba(180,70,230,0.55)', 'rgba(50,165,255,0.95)'];
    g.addColorStop(0, rc[0]); g.addColorStop(0.5, rc[1]); g.addColorStop(1, rc[2]);
    ctx.save(); glow(ctx, 'rgba(150,90,255,0.8)', 22); ctx.strokeStyle = g; ctx.lineWidth = 15; ctx.lineJoin = 'round';
    circle(ctx, 0, 0, R); ctx.stroke(); hairPath(); ctx.stroke(); ctx.restore();
  }
  if (rim) { ctx.save(); ctx.strokeStyle = rim; ctx.lineWidth = 14; ctx.lineJoin = 'round'; circle(ctx, 0, 0, R); ctx.stroke(); hairPath(); ctx.stroke(); ctx.restore(); }
  // face (dark matte black)
  circle(ctx, 0, 0, R);
  ctx.fillStyle = radial(ctx, -24, -28, R * 1.35, [[0, '#38383f'], [0.5, '#232327'], [1, '#121215']]);
  ctx.fill(); ctx.lineWidth = OL; ctx.strokeStyle = '#000'; ctx.stroke();
  // hair
  hairPath(); fillStroke(ctx, cs.hairCol || '#1d1d22', OL, '#000');
  ctx.strokeStyle = cs.strandCol || '#0a0a0c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  (cs.strands || [[-0.5, -1.1, -0.36, -0.72], [-0.05, -1.25, 0.04, -0.74], [0.4, -1.2, 0.46, -0.74], [0.8, -1.0, 0.78, -0.72], [-0.85, -0.85, -0.8, -0.5], [0.97, -0.75, 1.0, -0.5]]).forEach(([a, b, c, d]) => {
    ctx.beginPath(); ctx.moveTo(a * R, b * R * hu); ctx.lineTo(c * R, d * R); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(-0.62 * R, -0.98 * R); ctx.quadraticCurveTo(-0.25 * R, -1.22 * R, 0.25 * R, -1.16 * R);
  ctx.strokeStyle = 'rgba(110,110,125,0.45)'; ctx.lineWidth = 4; ctx.stroke();

  if (cs.hairFront) cs.hairFront(ctx, R, t);
  // ---- eyes & eyebrows ----
  drawHeroEyes(ctx, o, R, t);
  if (cs.glasses) {
    [-1, 1].forEach(sd => { const gx = sd * 0.43 * R + (o.eyes && o.eyes.lx || 0) * 5; rrect(ctx, gx - 27, 0.14 * R - 22, 54, 46, 10); ctx.lineWidth = 6; ctx.strokeStyle = '#0a0a0a'; ctx.stroke();
      ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#cfe6ff'; ctx.fill(); ctx.restore(); line(ctx, gx - 16, 0.14 * R - 14, gx - 4, 0.14 * R - 18, 3, 'rgba(255,255,255,0.35)'); });
    line(ctx, -0.43 * R + 27, 0.14 * R - 6, 0.43 * R - 27, 0.14 * R - 6, 5, '#0a0a0a');
  }
  ctx.restore();

  // ---- front arm ----
  const handR = drawArm(1, armB);
  // phone in hand
  if (o.phone) {
    const ph = o.phone; const [px, py] = ph.hand === 'L' ? handL : handR;
    drawPhone(ctx, px + (ph.dx || 0), py + (ph.dy || -18), ph.w || 34, ph.h || 62, ph.rot || 0, ph.scr || {});
    // thumb over phone
    circle(ctx, px + (ph.dx || 0) - 12, py + (ph.dy || -18) + 22, 10); ctx.fillStyle = '#0b0b0d'; ctx.fill();
  }
  if (o.holdItem) o.holdItem(ctx, handL, handR);
  ctx.restore();
}

// hair silhouette in head-radius units (matches the reference: swept crown, pointed bangs, side tufts)
const HAIR2 = [
  ['M', -1.12, -0.12], ['Q', -1.02, -0.45, -1.0, -0.7], ['L', -1.14, -0.88], ['Q', -0.95, -1.1, -0.68, -1.16],
  ['L', -0.66, -1.38], ['Q', -0.5, -1.3, -0.36, -1.3], ['L', -0.26, -1.52], ['Q', 0.0, -1.48, 0.25, -1.42],
  ['Q', 0.7, -1.36, 1.14, -1.1], ['Q', 0.98, -0.92, 1.02, -0.72], ['L', 1.16, -0.64], ['Q', 1.08, -0.42, 1.3, -0.28],
  ['L', 0.98, -0.4], ['Q', 0.9, -0.62, 0.78, -0.66], ['Q', 0.78, -0.48, 0.66, -0.3], ['Q', 0.6, -0.5, 0.46, -0.68],
  ['Q', 0.42, -0.46, 0.26, -0.26], ['Q', 0.2, -0.52, 0.04, -0.68], ['Q', -0.02, -0.45, -0.18, -0.24], ['Q', -0.22, -0.5, -0.36, -0.66],
  ['Q', -0.42, -0.46, -0.58, -0.3], ['Q', -0.62, -0.5, -0.74, -0.6], ['Q', -0.9, -0.42, -0.95, -0.1]
];
// lid cut [inner, outer] as a fraction of eye half-height measured from the centre (1 = top of eye)
const LIDS = { normal: [0.45, 0.88], determined: [0.3, 0.85], angry: [0.05, 0.75], worried: [0.9, 0.35], sad: [0.85, 0.3], half: [0.1, 0.12], unamused: [0.05, 0.08] };
// brows [innerY, outerY, arch] in head-radius units
const BROWS = { normal: [-0.17, -0.28, 0.05], determined: [-0.1, -0.3, 0.03], angry: [-0.06, -0.32, 0.0], worried: [-0.36, -0.2, 0.04], sad: [-0.34, -0.2, 0.03],
  wide: [-0.42, -0.42, 0.08], tiny: [-0.44, -0.44, 0.08], happy: [-0.32, -0.32, 0.1], smile: [-0.28, -0.3, 0.07], half: [-0.18, -0.19, 0.02], unamused: [-0.16, -0.16, 0.0],
  closed: [-0.2, -0.24, 0.04], x: [-0.3, -0.3, 0.05], spiral: [-0.36, -0.3, 0.06] };
function drawHeroEyes(ctx, o, R, t) {
  const e = o.eyes || {};
  const type = e.type || 'normal';
  const lx = (e.lx || 0) * 13, ly = (e.ly || 0) * 9;
  const sz = e.size || 1;
  let open = e.open == null ? 1 : e.open;
  if (e.blink !== false && o.blink !== false && !['happy', 'closed', 'x', 'spiral', 'tiny'].includes(type)) {
    const bt = (t + (o.blinkSeed || 0)) % 3.7;
    if (bt < 0.12) open *= Math.abs(bt - 0.06) / 0.06;
  }
  const ex = 0.43 * R, ey = 0.14 * R;
  const rx = 18 * sz * (type === 'wide' ? 1.15 : 1), ry = 21 * sz * (type === 'wide' ? 1.15 : 1);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  [-1, 1].forEach(side => {
    const cx = side * ex + lx, cy = ey + ly;
    ctx.save();
    const ST = o.style || {};
    glow(ctx, ST.eyeGlow || 'rgba(200,235,255,0.95)', 24 * (o.glowMul || 1));
    ctx.fillStyle = ST.eyeFill || '#ffffff'; ctx.strokeStyle = ST.eyeFill || '#ffffff';
    if (o.glowMul != null) ctx.globalAlpha = clamp(0.55 + 0.45 * o.glowMul, 0.3, 1);
    if (type === 'happy') {
      ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy + 8, 15 * sz, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (type === 'closed') {
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - 15, cy + 2); ctx.quadraticCurveTo(cx, cy + 10, cx + 15, cy + 2); ctx.stroke();
    } else if (type === 'tiny') {
      circle(ctx, cx, cy, 7 * sz); ctx.fill();
    } else if (type === 'x') {
      ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx - 11, cy - 11); ctx.lineTo(cx + 11, cy + 11); ctx.moveTo(cx + 11, cy - 11); ctx.lineTo(cx - 11, cy + 11); ctx.stroke();
    } else if (type === 'spiral') {
      ctx.lineWidth = 4; ctx.beginPath();
      for (let i = 0; i < 40; i++) { const a = i * 0.5 + t * 8 * side; const r = i * 0.5; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
      ctx.stroke();
    } else {
      const lid = ((o.style || {}).lids || {})[type] || LIDS[type];
      const RY = ry * open;
      if (lid && open > 0.3) {
        // clip everything above the slanted lid line
        const inX = cx - side * rx * 1.4, outX = cx + side * rx * 1.4;
        const inY = cy - RY * lid[0], outY = cy - RY * lid[1];
        ctx.beginPath(); ctx.moveTo(inX, inY); ctx.lineTo(outX, outY); ctx.lineTo(outX, cy + RY * 2); ctx.lineTo(inX, cy + RY * 2); ctx.closePath(); ctx.clip();
      }
      if (type === 'smile') { ctx.beginPath(); ctx.rect(cx - rx * 2, cy - RY * 2, rx * 4, RY * 2.3); ctx.clip(); }
      ellipse(ctx, cx, cy, rx, Math.max(1.5, RY)); ctx.fill();
    }
    ctx.restore();
    if ((o.style || {}).lashes && !['tiny', 'x', 'spiral'].includes(type)) {
      const ty = type === 'happy' || type === 'closed' ? cy + 2 : cy - ry * 0.75 * open;
      [[0.55, -0.35], [0.85, -0.15]].forEach(([fx, a]) => line(ctx, cx + side * rx * fx, ty, cx + side * (rx * fx + 9), ty - 9 + a * 6, 4, '#050506'));
    }
    // eyebrow
    const SB = (o.style || {}).brows || {};
    const bw = SB[e.brows || type] || BROWS[e.brows || type] || BROWS.normal;
    const bix = side * 0.17 * R + lx * 0.6, box = side * 0.66 * R + lx * 0.6;
    const biy = (bw[0] + 0.04) * R + ly * 0.5, boy = (bw[1] + 0.04) * R + ly * 0.5;
    ctx.beginPath(); ctx.moveTo(bix, biy);
    ctx.quadraticCurveTo((bix + box) / 2, (biy + boy) / 2 - bw[2] * R - 3, box, boy);
    ctx.lineWidth = (o.style || {}).browW || 8; ctx.strokeStyle = '#050506'; ctx.stroke();
  });
  ctx.restore();
}

// ============================================================
// Medieval peasants
// ============================================================
const SKINS = ['#f2c9a0', '#e0ac7e', '#c68a5a', '#9c6440', '#f7d6b5', '#d99c6a'];
const TUNICS = ['#7a5a3a', '#4f6d3a', '#8a3b2e', '#3c5a7a', '#9a7b3d', '#6b4a6e', '#5d7d6b', '#a0522d'];
function peasantStyle(seed) {
  const r = rng(seed * 97 + 13);
  return {
    skin: SKINS[Math.floor(r() * SKINS.length)],
    tunic: TUNICS[Math.floor(r() * TUNICS.length)],
    hose: ['#5a4632', '#3d3d3d', '#6b5b45', '#4a3b2a'][Math.floor(r() * 4)],
    hair: ['#3b2414', '#6b3e1e', '#1c1410', '#c48a3a', '#8a8a8a'][Math.floor(r() * 5)],
    hat: Math.floor(r() * 4), // 0 none, 1 hood, 2 coif/kerchief, 3 straw hat
    beard: r() < 0.4, female: r() < 0.45, big: 0.88 + r() * 0.24, wide: 0.9 + r() * 0.25
  };
}
// p: {kneel 0..1, arms:'down'|'up'|'worship'|'point'|'dance'|'cheer'|'scared', mouth:'o'|'smile'|'open'|'line', eyes:'normal'|'wide'|'happy'|'closed', look}
function drawPeasant(ctx, x, y, s, st, p = {}) {
  const t = p.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * st.big * (p.flip ? -1 : 1), s * st.big);
  const k = p.kneel || 0;
  const dance = p.arms === 'dance';
  const bob = dance ? Math.abs(Math.sin(t * 7 + (p.ph || 0))) * -18 : 0;
  ctx.translate(0, bob);
  const torsoY = -150 + k * 55;
  // legs
  ctx.lineCap = 'round';
  if (k > 0.5) {
    line(ctx, -16, torsoY + 95, -40, -10, 22, '#111'); line(ctx, -16, torsoY + 95, -40, -10, 15, st.hose);
    line(ctx, 16, torsoY + 95, 30, -8, 22, '#111'); line(ctx, 16, torsoY + 95, 30, -8, 15, st.hose);
    line(ctx, -40, -10, -70, -6, 22, '#111'); line(ctx, 30, -8, -2, -4, 22, '#111');
  } else {
    const lp = dance ? Math.sin(t * 7 + (p.ph || 0)) * 0.5 : (p.walk ? Math.sin(p.walk) * 0.4 : 0);
    [-1, 1].forEach(sd => {
      const a = lp * sd; const fx = sd * 16 + Math.sin(a) * 70, fy = torsoY + 95 + Math.cos(a) * 70;
      line(ctx, sd * 16, torsoY + 90, fx, fy, 24, '#111'); line(ctx, sd * 16, torsoY + 90, fx, fy, 16, st.hose);
      ellipse(ctx, fx + 8, fy + 2, 18, 9); fillStroke(ctx, '#3b2a1c', 5);
    });
  }
  ctx.save();
  // bow forward when kneeling/worshipping
  const bow = p.arms === 'worship' ? (0.22 + Math.sin(t * 5 + (p.ph || 0)) * 0.18) * k : 0;
  ctx.translate(0, torsoY + 90); ctx.rotate(bow); ctx.translate(0, -(torsoY + 90));
  // arms
  const armPose = () => {
    switch (p.arms) {
      case 'up': return [[2.6, 0.2], [2.6, 0.2]];
      case 'cheer': { const w = Math.sin(t * 10 + (p.ph || 0)) * 0.3; return [[2.7 + w, 0.1], [2.7 - w, 0.1]]; }
      case 'worship': return [[2.0 + Math.sin(t * 5 + (p.ph || 0)) * 0.5, 0.3], [2.0 + Math.sin(t * 5 + (p.ph || 0)) * 0.5, 0.3]];
      case 'point': return [[0.2, 0.1], [1.6, 0]];
      case 'dance': { const w = Math.sin(t * 7 + (p.ph || 0)); return [[1.6 + w * 1.0, 0.8 * w], [1.6 - w * 1.0, -0.8 * w]]; }
      case 'scared': return [[2.4, 1.5], [2.4, 1.5]];
      case 'cheeks': return [[2.4, 2.0], [2.4, 2.0]];
      case 'hold': return [[0.9, 0.9], [0.9, 0.9]];
      default: return [[0.15, 0.1], [0.15, 0.1]];
    }
  };
  const [aL, aR] = armPose();
  const arm = (side, ab) => {
    const sx = side * 40 * st.wide, sy = torsoY + 14;
    const [ex, ey, hx, hy] = limbPts(sx, sy, ab[0], ab[1], 44, 40, side);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    ctx.lineWidth = 24; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineWidth = 16; ctx.strokeStyle = st.tunic; ctx.stroke();
    circle(ctx, hx, hy, 11); fillStroke(ctx, st.skin, 5);
  };
  arm(-1, aL);
  // tunic
  ctx.beginPath();
  ctx.moveTo(-40 * st.wide, torsoY); ctx.lineTo(40 * st.wide, torsoY);
  ctx.lineTo(54 * st.wide, torsoY + (st.female ? 120 : 98)); ctx.lineTo(-54 * st.wide, torsoY + (st.female ? 120 : 98)); ctx.closePath();
  fillStroke(ctx, st.tunic, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-54 * st.wide, torsoY + 52, 108 * st.wide, 6);
  line(ctx, -46 * st.wide, torsoY + 50, 46 * st.wide, torsoY + 50, 8, '#3b2a1c');
  // neckline lacing
  line(ctx, 0, torsoY + 2, 0, torsoY + 26, 3, 'rgba(0,0,0,0.45)');
  // head
  const hy = torsoY - 44;
  ctx.save(); ctx.translate(0, hy); ctx.rotate(p.headTilt || 0);
  if (st.female && st.hat !== 2) { ellipse(ctx, 0, 14, 46, 52); fillStroke(ctx, st.hair, 6); }
  circle(ctx, 0, 0, 42); fillStroke(ctx, st.skin, 6);
  // ears
  // hair / hats
  if (st.hat === 1) { // hood
    ctx.beginPath(); ctx.arc(0, 2, 50, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(44, 34); ctx.arc(0, 2, 40, Math.PI * 0.1, Math.PI * 0.9, true); ctx.closePath();
    ctx.beginPath(); ctx.arc(0, 0, 50, Math.PI * 0.95, Math.PI * 2.05); ctx.quadraticCurveTo(0, -10, -50, 4); ctx.closePath(); fillStroke(ctx, st.tunic, 6);
    ctx.beginPath(); ctx.moveTo(30, -40); ctx.quadraticCurveTo(70, -60, 62, -10); ctx.lineTo(44, -24); fillStroke(ctx, st.tunic, 6);
  } else if (st.hat === 2) { // kerchief
    ctx.beginPath(); ctx.arc(0, -2, 45, Math.PI * 1.0, Math.PI * 2.0); ctx.quadraticCurveTo(0, -18, -45, -2); ctx.closePath(); fillStroke(ctx, '#efe6d0', 6);
  } else if (st.hat === 3) { // straw hat
    ellipse(ctx, 0, -28, 70, 16); fillStroke(ctx, '#e3c46a', 6);
    ctx.beginPath(); ctx.arc(0, -30, 36, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#e3c46a', 6);
    line(ctx, -34, -34, 34, -34, 6, '#a0522d');
  } else if (st.hat === 4) { // conical straw hat
    poly(ctx, [[-78, -18], [0, -78], [78, -18]]); fillStroke(ctx, '#d9b25a', 6);
    line(ctx, -40, -40, 40, -40, 3, 'rgba(120,80,20,0.5)');
  } else if (st.hat === 5) { // turban
    ellipse(ctx, 0, -30, 50, 30); fillStroke(ctx, st.turban || '#f4efe2', 6);
    ctx.beginPath(); ctx.moveTo(-44, -26); ctx.quadraticCurveTo(0, -48, 44, -30); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();
    circle(ctx, 0, -44, 7); fillStroke(ctx, '#2a7fff', 3);
  } else {
    ctx.beginPath(); ctx.arc(0, -4, 43, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(10, -24, -42, -10); ctx.closePath(); fillStroke(ctx, st.hair, 6);
  }
  if (st.beard && !st.female) { ctx.beginPath(); ctx.arc(0, 12, 38, Math.PI * 0.05, Math.PI * 0.95); ctx.quadraticCurveTo(0, 70, 36, 24); ctx.closePath(); fillStroke(ctx, st.hair, 5); }
  // face
  const lk = (p.look || 0) * 8;
  const eyes = p.eyes || 'normal';
  [-1, 1].forEach(sd => {
    const ex = sd * 15 + lk, ey = -2;
    if (eyes === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 4, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke(); }
    else if (eyes === 'closed') { line(ctx, ex - 7, ey + 2, ex + 7, ey + 2, 4); }
    else if (eyes === 'suspicious') { ellipse(ctx, ex, ey + 2, 7, 5); fillStroke(ctx, '#fff', 2); circle(ctx, ex + lk * 0.4, ey + 3, 3.5); ctx.fillStyle = '#111'; ctx.fill(); line(ctx, ex - 10, ey - 4 + sd * 2, ex + 10, ey - 4 - sd * 2, 4); }
    else {
      const big = eyes === 'wide' ? 12 : 8;
      ellipse(ctx, ex, ey, big * 0.75, big); fillStroke(ctx, '#fff', 2);
      circle(ctx, ex + lk * 0.3, ey + 1, big * 0.45); ctx.fillStyle = '#111'; ctx.fill();
      if (eyes === 'wide') { line(ctx, ex - 9, ey - 18, ex + 7, ey - 22, 4); }
    }
  });
  // nose
  ctx.beginPath(); ctx.arc(lk * 0.8 + 2, 10, 7, -0.3, Math.PI * 0.9); ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke();
  // cheeks
  circle(ctx, -26, 14, 6); ctx.fillStyle = 'rgba(230,90,90,0.25)'; ctx.fill(); circle(ctx, 26, 14, 6); ctx.fill();
  const m = p.mouth || 'line';
  ctx.lineWidth = 4; ctx.strokeStyle = '#111';
  if (m === 'o') { ellipse(ctx, lk * 0.6, 26, 7, 10); fillStroke(ctx, '#5a1a1a', 4); }
  else if (m === 'open' || m === 'scream') { ellipse(ctx, lk * 0.6, 27, m === 'scream' ? 14 : 12, m === 'scream' ? 16 : 9); fillStroke(ctx, '#5a1a1a', 4); }
  else if (m === 'smile') { ctx.beginPath(); ctx.arc(lk * 0.6, 18, 12, 0.2, Math.PI - 0.2); ctx.fillStyle = '#5a1a1a'; ctx.fill(); ctx.stroke(); }
  else { line(ctx, -8 + lk * 0.6, 26, 8 + lk * 0.6, 26, 4); }
  ctx.restore();
  arm(1, aR);
  if (p.holdItem) p.holdItem(ctx);
  ctx.restore();
  ctx.restore();
}

// ============================================================
// Prince
// ============================================================
// o: {expr:'smug'|'demand'|'curious'|'horror'|'angry', point, sit, t}
function drawPrince(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const expr = o.expr || 'smug';
  const shake = expr === 'horror' ? Math.sin(t * 50) * 2 : 0;
  ctx.translate(shake, 0);
  const sit = o.sit;
  const baseY = sit ? -90 : -150;
  // legs
  if (sit) {
    [-1, 1].forEach(sd => { line(ctx, sd * 22, baseY + 80, sd * 26 + 50, baseY + 90, 28, '#111'); line(ctx, sd * 22, baseY + 80, sd * 26 + 50, baseY + 90, 20, '#2b2340');
      line(ctx, sd * 26 + 50, baseY + 90, sd * 26 + 54, -6, 28, '#111'); line(ctx, sd * 26 + 50, baseY + 90, sd * 26 + 54, -6, 20, '#2b2340');
      ellipse(ctx, sd * 26 + 66, -2, 24, 11); fillStroke(ctx, '#5a2a12', 5); });
  } else {
    const lp = o.walk ? Math.sin(o.walk) * 0.6 : 0;
    [-1, 1].forEach(sd => { const a = lp * sd; const fx = sd * 20 + Math.sin(a) * 80, fy = baseY + 150 + Math.cos(a) * 0 - 6;
      line(ctx, sd * 20, baseY + 80, fx, fy, 28, '#111'); line(ctx, sd * 20, baseY + 80, fx, fy, 20, '#2b2340');
      ellipse(ctx, fx + 12, fy + 2, 24, 11); fillStroke(ctx, '#5a2a12', 5); });
  }
  // cape
  ctx.beginPath(); ctx.moveTo(-56, baseY - 40); ctx.quadraticCurveTo(-100, baseY + 60, -90 + Math.sin(t * 2) * 6, baseY + (sit ? 110 : 150));
  ctx.lineTo(90 + Math.sin(t * 2 + 1) * 6, baseY + (sit ? 110 : 150)); ctx.quadraticCurveTo(100, baseY + 60, 56, baseY - 40); ctx.closePath();
  fillStroke(ctx, o.cape || '#8b1020', 7);
  // arms
  const armP = (() => {
    if (expr === 'horror') return [[2.5, 2.2], [2.5, 2.2]];
    if (o.point) return [[0.3, 0.2], [1.55, -0.1]];
    if (expr === 'demand') return [[0.5, 1.2], [2.2 + Math.sin(t * 6) * 0.15, 0.4]];
    if (expr === 'angry') return [[1.0, 1.4], [1.0, 1.4]];
    return [[0.5, 1.3], [0.5, 1.3]];
  })();
  const arm = (side, ab) => {
    const sx = side * 52, sy = baseY - 26;
    const [ex, ey, hx, hy] = limbPts(sx, sy, ab[0], ab[1], 52, 48, side);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    ctx.lineWidth = 32; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 24; ctx.strokeStyle = (o.robe || '#5b2a86'); ctx.stroke();
    circle(ctx, hx, hy, 14); fillStroke(ctx, '#f0c39a', 5);
    if (o.point && side === 1) { line(ctx, hx, hy, hx + 26, hy - 4, 9, '#111'); line(ctx, hx, hy, hx + 26, hy - 4, 5, '#f0c39a'); }
    // ring
    circle(ctx, hx - 4, hy + 6, 4); ctx.fillStyle = '#ffd400'; ctx.fill();
  };
  arm(-1, armP[0]);
  // robe body
  ctx.beginPath(); ctx.moveTo(-56, baseY - 44); ctx.lineTo(56, baseY - 44);
  ctx.quadraticCurveTo(78, baseY + 40, 64, baseY + 90); ctx.lineTo(-64, baseY + 90); ctx.quadraticCurveTo(-78, baseY + 40, -56, baseY - 44); ctx.closePath();
  fillStroke(ctx, (o.robe || '#5b2a86'), 7);
  // gold trim & belt
  ctx.fillStyle = '#ffcf3a'; ctx.fillRect(-8, baseY - 44, 16, 134);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.strokeRect(-8, baseY - 44, 16, 134);
  line(ctx, -66, baseY + 40, 66, baseY + 40, 12, '#111'); line(ctx, -66, baseY + 40, 66, baseY + 40, 7, '#d4a017');
  // ermine collar
  ellipse(ctx, 0, baseY - 44, 74, 24); fillStroke(ctx, '#fbfbf5', 6);
  for (let i = -3; i <= 3; i++) { ellipse(ctx, i * 18, baseY - 44 + (i % 2) * 6, 3, 6); ctx.fillStyle = '#111'; ctx.fill(); }
  // head
  ctx.save(); ctx.translate(0, baseY - 100); ctx.rotate(o.headTilt || 0);
  circle(ctx, 0, 0, 50); fillStroke(ctx, '#f0c39a', 6);
  // hair sides
  ctx.beginPath(); ctx.arc(0, -4, 52, Math.PI * 0.95, Math.PI * 1.25); ctx.lineTo(-30, -20); ctx.closePath(); fillStroke(ctx, (o.hair || '#6b3a1a'), 5);
  ctx.beginPath(); ctx.arc(0, -4, 52, Math.PI * 1.75, Math.PI * 2.05); ctx.lineTo(30, -20); ctx.closePath(); fillStroke(ctx, (o.hair || '#6b3a1a'), 5);
  // beard (pointy)
  ctx.beginPath(); ctx.moveTo(-44, 10); ctx.quadraticCurveTo(-40, 50, 0, expr === 'horror' ? 92 : 78); ctx.quadraticCurveTo(40, 50, 44, 10); ctx.quadraticCurveTo(0, 30, -44, 10); fillStroke(ctx, (o.hair || '#6b3a1a'), 5);
  // mustache
  ctx.beginPath(); ctx.moveTo(0, 20); ctx.quadraticCurveTo(-20, 12, -36, 26); ctx.quadraticCurveTo(-18, 18, 0, 26); ctx.quadraticCurveTo(18, 18, 36, 26); ctx.quadraticCurveTo(20, 12, 0, 20); fillStroke(ctx, (o.mus || '#4e2a12'), 4);
  // eyes
  const ey = -6;
  if (expr === 'horror') {
    [-1, 1].forEach(sd => { ellipse(ctx, sd * 18, ey - 2, 14, 18); fillStroke(ctx, '#fff', 4); circle(ctx, sd * 18, ey, 4); ctx.fillStyle = '#111'; ctx.fill(); });
    line(ctx, -32, ey - 28, -8, ey - 34, 5); line(ctx, 32, ey - 28, 8, ey - 34, 5);
    ellipse(ctx, 0, 42, 16, 22); fillStroke(ctx, '#5a1a1a', 5);
    ellipse(ctx, 0, 52, 9, 7); ctx.fillStyle = '#e06070'; ctx.fill();
  } else {
    const lid = expr === 'smug' ? 0.45 : expr === 'angry' ? 0.5 : 0.1;
    [-1, 1].forEach(sd => {
      ellipse(ctx, sd * 18, ey, 11, 13); fillStroke(ctx, '#fff', 4);
      circle(ctx, sd * 18 + (o.look || 0) * 4, ey + 2, 5); ctx.fillStyle = '#111'; ctx.fill();
      ctx.fillStyle = '#f0c39a'; ctx.fillRect(sd * 18 - 13, ey - 15, 26, 26 * lid);
      line(ctx, sd * 18 - 13, ey - 15 + 26 * lid, sd * 18 + 13, ey - 15 + 26 * lid, 4);
    });
    if (expr === 'angry' || expr === 'demand') { line(ctx, -34, ey - 24, -6, ey - 14, 6); line(ctx, 34, ey - 24, 6, ey - 14, 6); }
    else { line(ctx, -32, ey - 22, -6, ey - 24, 5); line(ctx, 32, ey - 30, 6, ey - 24, 5); }
    if (expr === 'demand' || expr === 'angry') { ellipse(ctx, 0, 36, 12, 7 + Math.abs(Math.sin(t * 9)) * 6); fillStroke(ctx, '#5a1a1a', 4); }
    else if (expr === 'curious') { ellipse(ctx, 0, 36, 6, 7); fillStroke(ctx, '#5a1a1a', 4); }
    else { ctx.beginPath(); ctx.arc(0, 26, 12, 0.3, Math.PI - 0.3); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke(); }
  }
  // nose
  ctx.beginPath(); ctx.moveTo(2, -2); ctx.quadraticCurveTo(14, 12, 2, 16); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.stroke();
  // crown
  ctx.beginPath(); ctx.moveTo(-40, -36); ctx.lineTo(-44, -84); ctx.lineTo(-22, -62); ctx.lineTo(0, -96); ctx.lineTo(22, -62); ctx.lineTo(44, -84); ctx.lineTo(40, -36); ctx.closePath();
  fillStroke(ctx, '#ffcf3a', 6);
  [-30, 0, 30].forEach((cx, i) => { circle(ctx, cx, -48, 6); fillStroke(ctx, ['#e3262e', '#2a7fff', '#2bd16b'][i], 3); });
  ctx.restore();
  arm(1, armP[1]);
  if (expr === 'horror') { sweatDrop(ctx, 60, baseY - 140, 1); }
  ctx.restore();
}

// ============================================================
// Guards
// ============================================================
function drawGuard(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const lp = o.walk ? Math.sin(o.walk) * (o.run ? 0.8 : 0.4) : 0;
  [-1, 1].forEach(sd => { const a = lp * sd; const fx = sd * 18 + Math.sin(a) * 72, fy = -8 + (1 - Math.cos(a)) * -10;
    line(ctx, sd * 18, -78, fx, fy, 26, '#111'); line(ctx, sd * 18, -78, fx, fy, 18, '#6d6d78');
    ellipse(ctx, fx + 10, fy + 4, 22, 10); fillStroke(ctx, '#3b2a1c', 5); });
  // spear behind
  const sa = o.spearAngle || 0;
  ctx.save(); ctx.translate(48, -120); ctx.rotate(sa);
  line(ctx, 0, 120, 0, -170, 14, '#111'); line(ctx, 0, 120, 0, -170, 8, '#8a5a2a');
  poly(ctx, [[0, -230], [14, -176], [-14, -176]]); fillStroke(ctx, '#d6dbe3', 5);
  ctx.restore();
  // body tabard
  ctx.beginPath(); ctx.moveTo(-44, -176); ctx.lineTo(44, -176); ctx.lineTo(50, -70); ctx.lineTo(-50, -70); ctx.closePath(); fillStroke(ctx, '#9aa1ad', 6);
  ctx.beginPath(); ctx.moveTo(-28, -170); ctx.lineTo(28, -170); ctx.lineTo(30, -66); ctx.lineTo(-30, -66); ctx.closePath(); fillStroke(ctx, o.color || '#8b1020', 5);
  // tabard emblem (lion-ish shape -> simple cross)
  line(ctx, 0, -150, 0, -100, 8, '#ffcf3a'); line(ctx, -16, -132, 16, -132, 8, '#ffcf3a');
  // arms
  const armW = o.run ? Math.sin(o.walk || 0) * 0.9 : 0;
  [[-1, 0.3 - armW], [1, 0.9 + armW * 0.2]].forEach(([sd, a]) => {
    const [ex, ey, hx, hy] = limbPts(sd * 44, -166, a, 0.6, 40, 38, sd);
    ctx.beginPath(); ctx.moveTo(sd * 44, -166); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy);
    ctx.lineWidth = 24; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#9aa1ad'; ctx.stroke();
    circle(ctx, hx, hy, 11); fillStroke(ctx, '#e9b98f', 5);
  });
  // head + helmet
  ctx.save(); ctx.translate(0, -212);
  circle(ctx, 0, 0, 38); fillStroke(ctx, '#e9b98f', 6);
  ctx.beginPath(); ctx.arc(0, -4, 42, Math.PI, 0); ctx.lineTo(44, 4); ctx.lineTo(-44, 4); ctx.closePath(); fillStroke(ctx, '#b8bfca', 6);
  line(ctx, 0, -4, 0, 26, 9, '#111'); line(ctx, 0, -4, 0, 26, 5, '#b8bfca');
  const angry = o.expr === 'angry';
  [-1, 1].forEach(sd => { circle(ctx, sd * 16, 12, 5); ctx.fillStyle = '#111'; ctx.fill(); if (angry) line(ctx, sd * 26, 0, sd * 8, 6, 5); });
  if (angry) { ellipse(ctx, 0, 28, 10, 6 + Math.abs(Math.sin(t * 12)) * 4); fillStroke(ctx, '#5a1a1a', 4); }
  else line(ctx, -8, 28, 8, 28, 4);
  ctx.restore();
  ctx.restore();
}

// ============================================================
// Merchant
// ============================================================
function drawMerchant(ctx, x, y, s, o = {}) {
  const st = { skin: '#f0c090', tunic: '#2f7a4a', hose: '#4a3b2a', hair: '#7a4a22', hat: 0, beard: true, female: false, big: 1.1, wide: 1.35 };
  drawPeasant(ctx, x, y, s, st, Object.assign({}, o, {
    holdItem: o.holdItem
  }));
  // merchant hat (drawn on top)
  ctx.save(); ctx.translate(x, y); ctx.scale(s * 1.1, s * 1.1);
  const k = o.kneel || 0;
  const bob = o.arms === 'dance' ? Math.abs(Math.sin((o.t || 0) * 7 + (o.ph || 0))) * -18 : 0;
  ctx.translate(0, -150 + k * 55 - 44 + bob);
  ctx.rotate(o.headTilt || 0);
  ellipse(ctx, 0, -32, 58, 14); fillStroke(ctx, '#7a1f3d', 6);
  ctx.beginPath(); ctx.moveTo(-36, -36); ctx.quadraticCurveTo(-30, -82, 10, -84); ctx.quadraticCurveTo(50, -80, 36, -36); ctx.closePath(); fillStroke(ctx, '#7a1f3d', 6);
  ctx.beginPath(); ctx.moveTo(20, -80); ctx.quadraticCurveTo(70, -110, 84, -60); ctx.lineWidth = 7; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffcf3a'; ctx.stroke();
  ctx.restore();
}

// ============================================================
// Animals
// ============================================================
function drawCow(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  // legs
  [[-90, 0], [-60, 0.3], [60, 0.1], [90, 0.4]].forEach(([lx]) => { rrect(ctx, lx - 12, -80, 24, 80, 8); fillStroke(ctx, '#f5f5f0', 6); rrect(ctx, lx - 13, -16, 26, 18, 5); fillStroke(ctx, '#3b2a1c', 5); });
  // tail
  ctx.beginPath(); ctx.moveTo(-120, -150); ctx.quadraticCurveTo(-150, -110 + Math.sin(t * 3) * 20, -140 + Math.sin(t * 3) * 14, -70);
  ctx.lineWidth = 6; ctx.strokeStyle = '#111'; ctx.stroke();
  ellipse(ctx, -140 + Math.sin(t * 3) * 14, -66, 9, 14); ctx.fillStyle = '#111'; ctx.fill();
  // body
  rrect(ctx, -130, -190, 260, 120, 60); fillStroke(ctx, '#f5f5f0', 7);
  ctx.save(); rrect(ctx, -130, -190, 260, 120, 60); ctx.clip();
  [[-70, -150, 40, 30], [20, -120, 50, 28], [80, -170, 30, 24], [-20, -185, 26, 18]].forEach(([a, b, c, d]) => { ellipse(ctx, a, b, c, d, 0.3); ctx.fillStyle = '#1b1b1b'; ctx.fill(); });
  ctx.restore();
  // udder
  ellipse(ctx, 30, -70, 26, 14); fillStroke(ctx, '#f7a6b4', 5);
  // head
  const chew = Math.sin(t * 6) * (o.chew === false ? 0 : 1);
  ctx.save(); ctx.translate(140, -190 + (o.headY || 0)); ctx.rotate((o.headTilt || 0));
  // horns
  [[-28, -46], [28, -46]].forEach(([hx, hy], i) => { ctx.beginPath(); ctx.moveTo(hx * 0.6, hy * 0.7); ctx.quadraticCurveTo(hx * 1.6, hy * 1.1, hx * 1.5, hy * 1.6); ctx.quadraticCurveTo(hx * 1.1, hy * 1.0, hx * 0.3, hy * 0.5); fillStroke(ctx, '#efe2b8', 5); });
  // ears
  ellipse(ctx, -50, -18, 26, 12, -0.4); fillStroke(ctx, '#f5f5f0', 5); ellipse(ctx, 50, -18, 26, 12, 0.4); fillStroke(ctx, '#f5f5f0', 5);
  rrect(ctx, -44, -50, 88, 110, 40); fillStroke(ctx, '#f5f5f0', 7);
  ellipse(ctx, -20, -38, 18, 14); ctx.fillStyle = '#1b1b1b'; ctx.fill();
  // eyes
  const half = o.eyes === 'wide' ? 0 : 0.45;
  [-1, 1].forEach(sd => {
    ellipse(ctx, sd * 18, -10, 10, 12); fillStroke(ctx, '#fff', 4);
    circle(ctx, sd * 18 + (o.look || 0) * 4, -8, 5); ctx.fillStyle = '#111'; ctx.fill();
    if (half) { ctx.fillStyle = '#f5f5f0'; ctx.fillRect(sd * 18 - 12, -24, 24, 24 * half); line(ctx, sd * 18 - 11, -24 + 24 * half, sd * 18 + 11, -24 + 24 * half, 4); }
  });
  // muzzle (chewing)
  ctx.save(); ctx.translate(chew * 4, 0);
  ellipse(ctx, 0, 40 + Math.abs(chew) * 3, 44, 30); fillStroke(ctx, '#f7a6b4', 6);
  ellipse(ctx, -16, 36, 6, 8); ctx.fillStyle = '#7a3a4a'; ctx.fill(); ellipse(ctx, 16, 36, 6, 8); ctx.fill();
  if (o.grass) { ctx.strokeStyle = '#4caf50'; ctx.lineWidth = 5; [[-8, 66, -30, 86], [4, 66, 6, 92], [12, 66, 34, 84]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c + chew * 3, d); ctx.stroke(); }); }
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawHorse(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const wp = o.walk || 0;
  [[-80, 0], [-55, Math.PI], [60, Math.PI], [85, 0]].forEach(([lx, ph]) => {
    const a = Math.sin(wp + ph) * 0.3;
    ctx.save(); ctx.translate(lx, -90); ctx.rotate(a);
    rrect(ctx, -10, 0, 20, 92, 8); fillStroke(ctx, '#8a5a32', 6); rrect(ctx, -12, 78, 24, 16, 4); fillStroke(ctx, '#2b1d12', 5);
    ctx.restore();
  });
  ctx.beginPath(); ctx.moveTo(-110, -150); ctx.quadraticCurveTo(-150, -110, -140, -60); ctx.lineWidth = 16; ctx.strokeStyle = '#111'; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = '#3b2414'; ctx.stroke();
  rrect(ctx, -115, -180, 230, 100, 50); fillStroke(ctx, '#8a5a32', 7);
  ctx.save(); ctx.translate(100, -170); ctx.rotate(-0.5 + Math.sin(t * 1.5) * 0.05);
  rrect(ctx, -20, -110, 50, 130, 22); fillStroke(ctx, '#8a5a32', 7);
  ctx.save(); ctx.translate(10, -110); ctx.rotate(1.1);
  rrect(ctx, -26, -24, 100, 52, 24); fillStroke(ctx, '#8a5a32', 7);
  circle(ctx, 66, 10, 4); ctx.fillStyle = '#111'; ctx.fill();
  circle(ctx, 18, -4, 6); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-18, -100); for (let i = 0; i < 6; i++) ctx.lineTo(-34 - (i % 2) * 10, -100 + i * 20); ctx.lineTo(-18, 10); ctx.closePath(); fillStroke(ctx, '#3b2414', 5);
  ctx.restore();
  ctx.restore();
}

function drawCat(ctx, x, y, s, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const puff = o.puff || 0; // hiss / static puff
  // tail
  ctx.beginPath(); ctx.moveTo(40, -20);
  const tw = Math.sin(t * 2.5) * 20;
  ctx.quadraticCurveTo(110, -10, 100 + tw * 0.3, -90 - puff * 30 + tw);
  ctx.lineWidth = 24 + puff * 14; ctx.strokeStyle = '#111'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 16 + puff * 14; ctx.strokeStyle = '#f08a2c'; ctx.stroke();
  // body
  ctx.beginPath(); ctx.moveTo(-50, 0); ctx.quadraticCurveTo(-60, -110 - puff * 20, 0, -120 - puff * 20); ctx.quadraticCurveTo(60, -110 - puff * 20, 54, 0); ctx.closePath();
  fillStroke(ctx, '#f08a2c', 7);
  if (puff > 0.2) { for (let i = 0; i < 14; i++) { const a = Math.PI + i / 13 * Math.PI; line(ctx, Math.cos(a) * 56, -60 + Math.sin(a) * 70, Math.cos(a) * (70 + puff * 18), -60 + Math.sin(a) * (84 + puff * 18), 5, '#111'); } }
  [[-20, -90], [0, -100], [20, -90]].forEach(([a, b]) => line(ctx, a, b, a, b + 22, 6, '#c25e10'));
  ellipse(ctx, 0, -10, 30, 34); ctx.fillStyle = '#ffe1c2'; ctx.fill();
  // paws
  ellipse(ctx, -20, -4, 14, 9); fillStroke(ctx, '#ffe1c2', 5); ellipse(ctx, 20, -4, 14, 9); fillStroke(ctx, '#ffe1c2', 5);
  // head
  ctx.save(); ctx.translate(0, -150 - puff * 26);
  poly(ctx, [[-44, -14], [-38, -66], [-8, -36]]); fillStroke(ctx, '#f08a2c', 6);
  poly(ctx, [[44, -14], [38, -66], [8, -36]]); fillStroke(ctx, '#f08a2c', 6);
  poly(ctx, [[-36, -24], [-34, -54], [-16, -36]]); ctx.fillStyle = '#ffb3c1'; ctx.fill();
  poly(ctx, [[36, -24], [34, -54], [16, -36]]); ctx.fill();
  ellipse(ctx, 0, 0, 54, 44); fillStroke(ctx, '#f08a2c', 7);
  line(ctx, -10, -40, -6, -24, 5, '#c25e10'); line(ctx, 10, -40, 6, -24, 5, '#c25e10');
  const ex = o.expr || 'bored';
  [-1, 1].forEach(sd => {
    if (ex === 'angry') { poly(ctx, [[sd * 30, -8], [sd * 10, -2], [sd * 28, 6]]); fillStroke(ctx, '#d6f04a', 3); circle(ctx, sd * 22, -1, 3); ctx.fillStyle = '#111'; ctx.fill(); }
    else { ellipse(ctx, sd * 20, -2, 11, 12); fillStroke(ctx, '#d6f04a', 3); ellipse(ctx, sd * 20, -2, 2.5, 9); ctx.fillStyle = '#111'; ctx.fill();
      ctx.fillStyle = '#f08a2c'; ctx.fillRect(sd * 20 - 12, -15, 24, ex === 'bored' ? 11 : 4); line(ctx, sd * 20 - 12, ex === 'bored' ? -4 : -11, sd * 20 + 12, ex === 'bored' ? -4 : -11, 4); }
  });
  poly(ctx, [[-6, 12], [6, 12], [0, 18]]); ctx.fillStyle = '#ff7f9f'; ctx.fill();
  if (ex === 'angry') { ellipse(ctx, 0, 26, 12, 9); fillStroke(ctx, '#5a1a1a', 4); poly(ctx, [[-7, 19], [-4, 27], [-1, 19]]); ctx.fillStyle = '#fff'; ctx.fill(); poly(ctx, [[7, 19], [4, 27], [1, 19]]); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-10, 22); ctx.quadraticCurveTo(-4, 28, 0, 20); ctx.quadraticCurveTo(4, 28, 10, 22); ctx.lineWidth = 3.5; ctx.strokeStyle = '#111'; ctx.stroke(); }
  [[-1, 0], [-1, 8], [1, 0], [1, 8]].forEach(([sd, dy]) => line(ctx, sd * 24, 14 + dy, sd * 58, 8 + dy * 1.5, 2.5, '#111'));
  ctx.restore();
  ctx.restore();
}

function drawChicken(ctx, x, y, s, t = 0, flip = false) {
  ctx.save(); ctx.translate(x, y + Math.abs(Math.sin(t * 6)) * -4); ctx.scale(s * (flip ? -1 : 1), s);
  line(ctx, -8, -16, -10, 0, 4, '#e3a21a'); line(ctx, 8, -16, 10, 0, 4, '#e3a21a');
  ellipse(ctx, 0, -36, 30, 24); fillStroke(ctx, '#fbfbf5', 5);
  ctx.save(); ctx.translate(22, -58); ctx.rotate(Math.sin(t * 5) * 0.3);
  circle(ctx, 0, 0, 14); fillStroke(ctx, '#fbfbf5', 5);
  poly(ctx, [[12, -2], [24, 3], [12, 7]]); fillStroke(ctx, '#ffb400', 3);
  ctx.beginPath(); ctx.arc(-2, -14, 6, Math.PI, 0); ctx.fillStyle = '#e3262e'; ctx.fill();
  circle(ctx, 4, -2, 2.5); ctx.fillStyle = '#111'; ctx.fill();
  ctx.restore();
  ctx.restore();
}
