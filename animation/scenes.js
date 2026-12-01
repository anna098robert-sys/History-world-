// ============================================================
// SCENES — "WHAT IF YOU TRAVELLED 1000 YEARS INTO THE PAST WITH A SMARTPHONE?"
// Each scene: { id, dur, music: [[t, style]], sfx: [[t, name]], draw(ctx, lt) }
// ============================================================
'use strict';

const NIGHT_RIM = 'rgba(120,150,255,0.55)';

// small label chip in the top-left
function chip(ctx, lt, t0, t1, text, col = '#ffd400') {
  if (lt < t0 || lt > t1) return;
  const a = seg(lt, t0, t0 + 0.35) * (1 - seg(lt, t1 - 0.3, t1));
  ctx.save(); ctx.globalAlpha = a;
  ctx.translate(lerp(-300, 0, easeOutBack(seg(lt, t0, t0 + 0.4))), 0);
  ctx.font = `48px ${FONT_TITLE}`;
  const w = ctx.measureText(text).width + 70;
  rrect(ctx, 50, 50, w, 84, 24); fillStroke(ctx, '#111', 0);
  rrect(ctx, 44, 44, w, 84, 24); fillStroke(ctx, col, 7);
  ctx.fillStyle = '#111'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 79, 90);
  ctx.restore();
}
// big phone insert in screen space (close-up shot of the phone in a black hand)
function phoneInsert(ctx, lt, t0, t1, scr, o = {}) {
  if (lt < t0 || lt > t1) return;
  const a = easeOutBack(seg(lt, t0, t0 + 0.35)), out = easeIn(seg(lt, t1 - 0.3, t1));
  const x = o.x || W / 2, y = (o.y || H / 2 + 20) + out * 900 + (1 - a) * 900;
  const s = o.s || 1;
  ctx.save();
  if (o.dim !== false) { ctx.fillStyle = `rgba(0,0,10,${0.55 * a * (1 - out)})`; ctx.fillRect(0, 0, W, H); }
  ctx.translate(x + (o.shake ? noise1(lt * 40) * o.shake : 0), y); ctx.rotate((o.rot || 0) + Math.sin(lt * 1.3) * 0.02); ctx.scale(s, s);
  // hand
  ellipse(ctx, 0, 330, 210, 130); fillStroke(ctx, '#0b0b0d', 0);
  ctx.beginPath(); ctx.moveTo(-200, 380); ctx.lineTo(-170, 700); ctx.lineTo(170, 700); ctx.lineTo(200, 380); ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.stroke();
  drawPhone(ctx, 0, 0, 340, 640, 0, Object.assign({ t: lt }, scr));
  // fingers
  [[-190, 120], [-196, 200], [-190, 280]].forEach(([fx, fy]) => { ellipse(ctx, fx, fy, 34, 28); fillStroke(ctx, '#0b0b0d', 0); });
  ellipse(ctx, 170, 220, 30, 60, -0.3); fillStroke(ctx, '#0b0b0d', 0);
  ctx.restore();
}
// photo of the selfie (hero + horrified prince), used in Scene 5 & the twist
function drawSelfie(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = '#8a879c'; ctx.fillRect(x, y, w, h);
  // stone blocks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = w * 0.01;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) ctx.strokeRect(x + c * w / 4 - (r % 2) * w / 8, y + r * h / 8, w / 4, h / 8);
  // banner
  ctx.fillStyle = '#8b1020'; ctx.fillRect(x + w * 0.42, y, w * 0.16, h * 0.35);
  const sh = w * 0.0027, sp = w * 0.0031;
  // prince (right) - terrified by the flash
  drawPrince(ctx, x + w * 0.70, y + h * 0.44 + 250 * sp, sp, { expr: 'horror', t: 0.37 });
  // hero (left) - happy, peace sign
  drawHero(ctx, x + w * 0.29, y + h * 0.50 + 232 * sh, sh, {
    eyes: { type: 'happy' }, armR: [2.75, 0.35], armL: [0.3, 0.2], blink: false,
    holdItem: (c, hl, hr) => { line(c, hr[0], hr[1], hr[0] - 10, hr[1] - 36, 10, '#0b0b0d'); line(c, hr[0], hr[1], hr[0] + 10, hr[1] - 34, 10, '#0b0b0d'); }
  });
  // flash-lit look
  ctx.fillStyle = radial(ctx, x + w / 2, y + h * 0.45, w * 0.9, [[0, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]);
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
function walkOpts(lt, speed = 8) { return { walk: lt * speed, bob: -Math.abs(Math.sin(lt * speed)) * 8 }; }

// ------------------------------------------------------------
const SCENES = [];

// ===== 0. TITLE =====
SCENES.push({
  id: 'title', dur: 6, music: [[0, 'intro']], sfx: [[0.2, 'whoosh'], [1.0, 'sparkle'], [3.2, 'portal_small']],
  draw(ctx, lt) {
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#0d1a5c'], [1, '#2a0d4a']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = hash(i) * W, y = hash(i * 2) * H; circle(ctx, x, y, 1 + hash(i * 3) * 2.5); ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * Math.abs(Math.sin(lt * 2 + i))})`; ctx.fill(); }
    // swirling clock / portal in the background
    portal(ctx, W / 2, H / 2 + 40, 420, lt * 0.6, 0.85 * easeOut(seg(lt, 0, 1.2)));
    ctx.save(); ctx.translate(W / 2, H / 2 + 40); ctx.rotate(-lt * 0.8);
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); line(ctx, 0, -380, 0, -340, 8, 'rgba(255,255,255,0.6)'); }
    ctx.restore();
    // hero peeking from bottom with glowing phone
    const up = easeOutBack(seg(lt, 1.6, 2.4));
    camera(ctx, W / 2, H / 2, 1);
    drawHero(ctx, 1700, 1260 - up * 260, 1.5, { t: lt, eyes: { type: lt > 3.5 ? 'happy' : 'normal', lx: -0.6, ly: -0.4 }, armR: [2.2, 1.0], phone: { scr: { mode: 'home', battery: 87 } }, rim: NIGHT_RIM });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // title lines
    const lines = ['WHAT IF YOU TRAVELLED', '1000 YEARS INTO THE PAST', 'WITH A SMARTPHONE?'];
    lines.forEach((l, i) => {
      const a = seg(lt, 0.3 + i * 0.35, 0.8 + i * 0.35);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2 - 230, 300 + i * 150); ctx.scale(easeOutBack(a), easeOutBack(a)); ctx.rotate(Math.sin(lt * 2 + i) * 0.01);
      outlinedText(ctx, l, 0, 8, i === 1 ? 118 : 100, '#111', '#111', 34);
      outlinedText(ctx, l, 0, 0, i === 1 ? 118 : 100, i === 1 ? '#ffd400' : '#fff', '#111', 22);
      ctx.restore();
    });
    flash(ctx, 1 - seg(lt, 0, 0.4), '0,0,0');
  }
});

// ===== 1A. SOFA HOOK =====
SCENES.push({
  id: 'sofa', dur: 14, music: [[0, 'chill'], [6, 'tension'], [10.4, 'none']],
  sfx: [[2.0, 'blip'], [6.0, 'glitch'], [6.6, 'blip'], [7.6, 'glitch'], [8.2, 'portal_open'], [8.4, 'rumble'], [10.4, 'whoosh_long'], [11.0, 'scream'], [13.5, 'flash']],
  draw(ctx, lt) {
    const shake = lt > 8 ? (lt < 13.5 ? 6 + seg(lt, 8, 12) * 14 : 0) : 0;
    const z = kf(lt, [[0, 1.0], [6, 1.18], [8, 1.08], [10, 1.0]]);
    const cy = kf(lt, [[0, 540], [6, 560], [9, 500]]);
    camera(ctx, 950, cy, z, 0, shake, lt);
    bgLivingRoom(ctx, lt);
    // portal opens on the wall behind the sofa
    const pOpen = easeOutBack(seg(lt, 8.2, 9.4)) * (1 - easeIn(seg(lt, 13.0, 13.5)));
    portal(ctx, 950, 300, 260, lt, pOpen);
    if (pOpen > 0.1) energyBolts(ctx, 950, 300, 330 * pOpen, lt, 8);
    sofaBack(ctx);
    // hero
    const suck = easeIn(seg(lt, 10.4, 12.8));
    const glowing = seg(lt, 6, 8);
    let hx = 940, hy = 728;
    let o = {
      t: lt, sit: 1 - seg(lt, 9.6, 10.2), facing: 1,
      eyes: { type: 'normal', lx: 0.7, ly: 0.7 },
      armR: [0.55, 1.75], armL: [0.3, 1.2],
      phone: { scr: { mode: lt < 6 ? 'feed' : (Math.floor(lt * 14) % 3 === 0 ? 'black' : 'home'), t: lt, battery: 87, glow: 1 + glowing * 2, signal: true, wifi: true } },
      legL: Math.sin(lt * 3) * 0.15, legR: -Math.sin(lt * 3 + 1) * 0.15
    };
    if (lt < 2) o.eyes.type = 'normal';
    else if (lt < 6) o.eyes = { type: 'smile', lx: 0.7, ly: 0.7 };
    if (lt > 6) o.eyes = { type: 'normal', lx: 0.6, ly: 0.6, size: 1 + glowing * 0.15 };
    if (lt > 7.2) o.eyes = { type: 'wide', lx: 0.3, ly: 0.2 };
    if (lt > 8.4) { o.eyes = { type: 'wide', lx: 0, ly: -0.8 }; o.hairUp = 1; o.armL = [2.4, 0.4]; }
    if (lt > 9.6) {
      // pulled up by the phone
      const pull = seg(lt, 9.6, 10.4);
      hy = lerp(728, 690, pull) - Math.sin(lt * 30) * 4 * pull;
      o.armR = [lerp(0.55, 2.9, pull), lerp(1.75, 0.05, pull)];
      o.phone.dy = -10; o.legL = -0.3; o.legR = 0.4;
    }
    if (suck > 0) {
      hx = lerp(940, 950, suck); hy = lerp(690, 420, suck);
      o.sqx = lerp(1, 0.35, suck); o.sqy = lerp(1, 1.6, suck);
      o.lean = suck * 6;
      o.eyes = { type: 'wide' };
    }
    const s = 1.15 * (1 - suck * 0.9);
    if (s > 0.06) drawHero(ctx, hx, hy, s, o);
    if (suck <= 0) sofaFront(ctx);
    else { ctx.save(); sofaFront(ctx); ctx.restore(); }
    // phone energy
    if (glowing > 0 && suck <= 0) {
      const ph = toWorldHand(hx, hy, 1.15, o.armR);
      energyBolts(ctx, ph[0], ph[1] - 20, 120 * glowing, lt, 5);
    }
    // debris & papers flying toward portal
    if (lt > 8.4 && lt < 13.4) for (let i = 0; i < 14; i++) {
      const ph = ((lt - 8.4) * 0.6 + hash(i)) % 1;
      const sx = lerp(hash(i * 3) * 1900, 950, easeIn(ph)), sy = lerp(400 + hash(i * 5) * 500, 300, easeIn(ph));
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(lt * 6 + i); ctx.scale(1 - ph, 1 - ph);
      rrect(ctx, -20, -14, 40, 28, 4); fillStroke(ctx, ['#fff', '#ffcf3a', '#5ac8fa', '#ff8a3d'][i % 4], 4); ctx.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    sayAt(ctx, lt, 1.8, 4.8, 940, 450, 'Ahh... just one more video...', { dx: -260, dy: -120 });
    if (lt > 6.5 && lt < 8) { const [ex, ey] = toScreen(1000, 400); emote(ctx, ex, ey - 40 + Math.sin(lt * 10) * 5, '?', 1); }
    sayAt(ctx, lt, 7.4, 8.6, 940, 450, 'Huh?!', { dx: -230, dy: -60 });
    popText(ctx, lt, 10.4, 13.0, W / 2, 900, 'WHOOOOSH!', 150, '#7fe8ff', 0.05);
    flash(ctx, seg(lt, 13.3, 13.5) * (1 - 0), '210,250,255');
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
  }
});
function toWorldHand(x, y, s, arm) {
  const [, , hx, hy] = limbPts(50, -148, arm[0], arm[1], 50, 48, 1);
  return [x + hx * s, y + hy * s];
}

// ===== 1B. TIME VORTEX =====
SCENES.push({
  id: 'vortex', dur: 4.5, music: [[0, 'vortex']], sfx: [[0, 'vortex'], [3.6, 'portal_open']],
  draw(ctx, lt) {
    ctx.fillStyle = '#020a2e'; ctx.fillRect(0, 0, W, H);
    // tunnel rings
    for (let i = 0; i < 18; i++) {
      const ph = (i / 18 + lt * 0.6) % 1;
      const r = Math.pow(ph, 2.2) * 1400;
      ctx.beginPath(); ctx.ellipse(W / 2 + Math.sin(lt * 2 + ph * 4) * 60 * ph, H / 2 + Math.cos(lt * 1.6 + ph * 3) * 40 * ph, r, r * 0.8, lt + ph * 2, 0, TAU);
      ctx.lineWidth = 6 + ph * 40; ctx.strokeStyle = `hsla(${190 + i * 6},100%,${50 + ph * 20}%,${ph * 0.8})`; ctx.stroke();
    }
    speedLines(ctx, W / 2, H / 2, lt, 60, 'rgba(180,240,255,0.5)', 200);
    // clocks & calendar pages flying
    for (let i = 0; i < 10; i++) {
      const ph = (lt * 0.5 + hash(i)) % 1, a = hash(i * 4) * TAU;
      const r = ph * 900; ctx.save(); ctx.translate(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); ctx.rotate(lt * 3 + i); ctx.scale(ph * 1.5, ph * 1.5);
      if (i % 2) { circle(ctx, 0, 0, 40); fillStroke(ctx, '#fff', 6); line(ctx, 0, 0, 0, -28, 5); line(ctx, 0, 0, 20, 0, 5); }
      else { rrect(ctx, -36, -44, 72, 88, 6); fillStroke(ctx, '#fff', 6); ctx.fillStyle = '#e3262e'; ctx.fillRect(-36, -44, 72, 22); }
      ctx.restore();
    }
    // tumbling hero
    camera(ctx, W / 2, H / 2, 1);
    drawHero(ctx, W / 2 + Math.sin(lt * 3) * 80, H / 2 + 230 + Math.cos(lt * 2) * 40, 1.05, {
      t: lt, lean: lt * 5, eyes: { type: lt % 1.2 < 0.6 ? 'wide' : 'spiral' }, hairUp: 1,
      armL: [2.6 + Math.sin(lt * 9) * 0.3, 0.3], armR: [2.4 + Math.cos(lt * 9) * 0.3, 0.4], legL: Math.sin(lt * 12) * 0.6, legR: -Math.sin(lt * 12) * 0.6,
      rim: 'rgba(120,220,255,0.7)'
    });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // year counter
    const year = Math.round(lerp(2026, 1026, easeInOut(seg(lt, 0.3, 3.6))));
    rrect(ctx, W / 2 - 300, 60, 600, 150, 30); fillStroke(ctx, 'rgba(0,0,0,0.6)', 7, '#7fe8ff');
    outlinedText(ctx, 'YEAR', W / 2 - 160, 135, 60, '#7fe8ff', '#111', 10);
    outlinedText(ctx, String(year), W / 2 + 90, 135, 110, '#fff', '#111', 16);
    flash(ctx, 1 - seg(lt, 0, 0.4), '210,250,255');
    flash(ctx, seg(lt, 4.1, 4.5), '255,255,255');
  }
});

// ===== 1C. FIELD — NO WI-FI =====
SCENES.push({
  id: 'field', dur: 15, music: [[0, 'pastoral'], [11.3, 'dramatic'], [13.6, 'pastoral']],
  sfx: [[0.1, 'portal_small'], [0.9, 'fall'], [1.35, 'thud'], [2.0, 'tweet'], [5.6, 'moo'], [6.1, 'boing'], [8.0, 'blip'], [8.6, 'error'], [9.8, 'error'], [11.3, 'scream_long'], [13.8, 'moo']],
  draw(ctx, lt) {
    const dramatic = lt > 11.3 && lt < 13.6;
    let z = kf(lt, [[0, 1], [5, 1], [7, 1.25], [9, 1.25], [11.2, 1.25], [11.4, 1.9], [13.5, 2.1], [13.7, 1.0]]);
    let cx = kf(lt, [[0, 960], [5, 960], [7, 900], [11.2, 900], [11.4, 800], [13.6, 800], [13.7, 960]]);
    let cy = kf(lt, [[0, 540], [5, 540], [7, 600], [11.2, 600], [11.4, 640], [13.6, 640], [13.7, 540]]);
    camera(ctx, cx, cy, z, dramatic ? Math.sin(lt * 3) * 0.03 : 0, lt > 1.35 && lt < 1.7 ? 16 : (dramatic ? 5 : 0), lt);
    bgField(ctx, lt);
    // portal in the sky
    const pOpen = easeOutBack(seg(lt, 0, 0.5)) * (1 - easeIn(seg(lt, 1.4, 1.9)));
    portal(ctx, 700, 160, 120, lt, pOpen);
    // cow
    const cowLook = lt > 5 ? -1 : 0;
    drawCow(ctx, 1260, 900, 0.95, { t: lt, flip: true, grass: true, look: cowLook, chew: true, eyes: lt > 13.8 ? 'wide' : 'half' });
    // hero states
    let hx = 760, hy = 900, o = { t: lt, eyes: { type: 'normal' } };
    if (lt < 1.35) {
      const f = seg(lt, 0.3, 1.35);
      hx = lerp(700, 760, f); hy = lerp(150, 900, easeIn(f));
      o.lean = f * 7; o.eyes = { type: 'wide' }; o.armL = [2.8, 0.2]; o.armR = [2.8, 0.2]; o.hairUp = 1;
      if (lt < 0.3) hy = -400;
    } else if (lt < 3.0) {
      // face-plant, lying down
      hy = 840; o.lean = -Math.PI / 2 + 0.1; o.eyes = { type: 'spiral' }; o.armL = [2.9, 0]; o.armR = [2.9, 0];
      o.sqy = lt < 1.6 ? 0.8 : 1;
    } else if (lt < 5.0) {
      const f = easeOutBack(seg(lt, 3.0, 3.7));
      hy = lerp(840, 900, f); o.lean = lerp(-Math.PI / 2 + 0.1, 0, f);
      o.headTilt = Math.sin(lt * 14) * 0.25 * (1 - seg(lt, 4.0, 5.0));
      o.eyes = { type: lt < 4.2 ? 'x' : 'half' };
    } else if (lt < 7.6) {
      o.eyes = { type: 'normal', lx: Math.sin((lt - 5) * 2.5) * (lt < 5.6 ? 1 : 0) + (lt > 5.6 ? 1 : 0), ly: 0 };
      if (lt > 5.9 && lt < 7.0) { const j = easeOutBounce(seg(lt, 5.9, 6.7)); hy = 900 - Math.sin(seg(lt, 5.9, 6.4) * Math.PI) * 120; o.eyes = { type: 'wide', lx: 1 }; o.hairUp = 1; o.armL = [2.6, 0.3]; o.armR = [2.6, 0.3]; }
      if (lt > 7.0) o.eyes = { type: 'half', lx: 1 };
    } else if (lt < 11.3) {
      // checks the phone, waves it around for signal
      const up = seg(lt, 9.2, 9.6);
      o.armR = [lerp(0.6, 2.9, up) + (lt > 9.6 ? Math.sin(lt * 9) * 0.25 : 0), lerp(1.7, 0.1, up)];
      o.phone = { scr: { mode: lt > 8.4 ? 'nowifi' : 'home', battery: 87 } };
      o.eyes = { type: lt > 9.6 ? 'worried' : 'normal', lx: lt > 9.6 ? 0.6 : 0.6, ly: lt > 9.6 ? -1 : 0.6 };
      if (lt > 9.6) { hx = 760 + Math.sin(lt * 4) * 30; Object.assign(o, walkOpts(lt, 6)); o.walkAmp = 0.3; }
    } else if (lt < 13.6) {
      // NO WI-FI?! — knees, arms up
      hy = 900; o.sit = 1; o.kneel = true; o.armL = [2.8 + Math.sin(lt * 20) * 0.08, 0.1]; o.armR = [2.8 - Math.sin(lt * 20) * 0.08, 0.1];
      o.eyes = { type: 'wide', ly: -1 }; o.hairUp = 1; o.phone = { hand: 'R', scr: { mode: 'nowifi' } };
    } else {
      o.eyes = { type: 'unamused', lx: 1 }; o.armR = [0.6, 1.7]; o.phone = { scr: { mode: 'nowifi' } };
    }
    if (lt > 1.35 && lt < 2.2) dustPuff(ctx, 660, 900, seg(lt, 1.35, 2.2), 1.6);
    if (hy > -300) drawHero(ctx, hx, hy, 1.0, o);
    if (lt > 1.6 && lt < 4.4) { const [sx, sy] = toScreen(hx - 240, hy - 120); emote(ctx, sx, sy, 'stars', 1, lt); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (dramatic) {
      vignette(ctx, 0.75, '170,0,20');
      speedLines(ctx, W / 2, H * 0.45, lt, 50, 'rgba(255,255,255,0.7)', 500);
    }
    if (lt > 0.9 && lt < 1.35) { /* falling */ }
    popText(ctx, lt, 1.35, 2.3, 640, 760, 'THUD!', 120, '#ffd400', -0.15);
    if (lt > 6.0 && lt < 6.8) { const [sx, sy] = toScreen(760, 560); emote(ctx, sx, sy, '!', 1.1); }
    sayAt(ctx, lt, 5.2, 6.4, 1450, 650, 'Moo.', { dx: 60, dy: -120, size: 50 });
    sayAt(ctx, lt, 7.2, 8.4, 760, 560, 'Okay... where am I? Let me check...', { dx: -80, dy: -110 });
    phoneInsert(ctx, lt, 8.5, 9.9, { mode: 'nowifi', battery: 87 }, { x: 1440, y: 560, s: 0.8, dim: false, rot: 0.08 });
    sayAt(ctx, lt, 9.9, 11.2, 760, 560, 'Hello? Wi-Fi? Anyone?!', { dx: -60, dy: -120 });
    popText(ctx, lt, 11.4, 13.6, W / 2, 170, 'NO WI-FI?!', 190, '#ff4a4a', -0.04);
    sayAt(ctx, lt, 13.9, 14.9, 1450, 650, '...Moo.', { dx: 60, dy: -120, size: 50 });
    flash(ctx, 1 - seg(lt, 0, 0.4), '255,255,255');
    flash(ctx, seg(lt, 14.6, 15), '0,0,0');
  }
});

// ===== 2. VILLAGE 1026 =====
const VILLAGERS = [
  { x: 1160, seed: 1 }, { x: 1360, seed: 2 }, { x: 1560, seed: 3 }, { x: 1760, seed: 4 }, { x: 1260, seed: 5, y: 1000 }, { x: 1470, seed: 6, y: 1010 }, { x: 1680, seed: 7, y: 1000 }
];
SCENES.push({
  id: 'village', dur: 23, music: [[0, 'medieval'], [9.0, 'tension'], [12.2, 'medieval_slow'], [15.2, 'medieval']],
  sfx: [[0.3, 'stamp'], [3.0, 'steps'], [6.2, 'blip'], [9.0, 'gasp'], [10.0, 'blip'], [12.2, 'crowd_ooh'], [12.5, 'kneel'], [15.4, 'blip'], [18.4, 'blip'], [20.4, 'blip'], [21.6, 'facepalm']],
  draw(ctx, lt) {
    const cx = kf(lt, [[0, 1400], [3, 960], [9, 1100], [12, 1200], [15, 1000], [23, 1000]]);
    const z = kf(lt, [[0, 1.0], [3, 1.0], [9, 1.05], [12, 0.95], [15, 1.1], [18, 1.25], [21, 1.35], [23, 1.4]]);
    const cy = kf(lt, [[0, 540], [12, 560], [18, 600], [23, 620]]);
    camera(ctx, cx, cy, z);
    bgVillage(ctx, lt);
    // background walkers (before they notice)
    const noticed = lt > 9;
    if (lt < 10) {
      drawHorse(ctx, 300 + lt * 40, 820, 0.7, { t: lt, walk: lt * 4 });
      drawPeasant(ctx, 360 + lt * 40, 830, 0.75, peasantStyle(11), { walk: lt * 5, t: lt, arms: 'down' });
    }
    // hero walking in
    let hx = kf(lt, [[0, -300], [3, -300], [7, 820], [23, 820]], t => t);
    const walking = lt > 3 && lt < 7;
    let o = Object.assign({ t: lt, eyes: { type: 'normal', lx: 0.6 }, armR: [0.6, 1.7], phone: { scr: { mode: 'home', battery: 87 } } }, walking ? walkOpts(lt, 8) : {});
    if (walking) o.eyes = { type: 'wide', lx: Math.sin(lt * 1.5), ly: -0.3 };
    if (lt > 7 && lt < 9) o.eyes = { type: 'normal', lx: 0.6, ly: 0.7 };
    if (lt > 9) o.eyes = { type: 'normal', lx: 1 };
    if (lt > 12.2) o.eyes = { type: 'wide', lx: 0.8 };
    if (lt > 15) { // desperately explaining
      const w = Math.sin(lt * 9);
      o.armL = [1.6 + w * 0.5, 0.6]; o.armR = [1.9 - w * 0.4, 1.2]; o.eyes = { type: 'worried', lx: 0.8 };
      o.phone = { scr: { mode: 'home', battery: 87 }, dy: -24 };
      o.bob = Math.abs(Math.sin(lt * 9)) * -6;
    }
    if (lt > 21.4) { o.armL = [2.3, 2.4]; o.eyes = { type: 'unamused', lx: 0 }; o.headTilt = -0.1; } // facepalm
    o.phone.scr.glow = noticed ? 1.6 + Math.sin(lt * 6) * 0.3 : 1;
    // villagers
    VILLAGERS.forEach((v, i) => {
      const st = peasantStyle(v.seed);
      const kneel = easeOut(seg(lt, 12.3 + i * 0.12, 12.8 + i * 0.12));
      let p = { t: lt, ph: i, look: -1, mouth: 'line', eyes: 'normal', arms: 'down' };
      let vx = v.x;
      if (lt < 9) { p.walk = lt * 4 + i; vx = v.x + Math.sin(lt * 0.5 + i) * 40; p.flip = Math.cos(lt * 0.5 + i) < 0; p.look = p.flip ? 1 : -1; p.mouth = i % 2 ? 'smile' : 'line'; }
      else if (lt < 12.3) { p.eyes = 'wide'; p.mouth = i % 2 ? 'o' : 'open'; p.arms = i % 3 === 0 ? 'point' : 'scared'; p.flip = true; p.look = 1; }
      else { p.kneel = kneel; p.arms = 'worship'; p.eyes = lt > 15.2 && lt < 21 ? 'normal' : 'closed'; p.mouth = 'open'; p.flip = true; p.look = 1; if (kneel < 0.5) p.arms = 'scared'; }
      if (lt > 19.8 && lt < 21.4) { p.eyes = 'wide'; p.mouth = 'o'; }
      drawPeasant(ctx, vx, v.y || 900, 1.0, st, p);
    });
    if (hx > -200) drawHero(ctx, hx, 910, 0.95, o);
    // glow sparkles around phone when noticed
    if (noticed) for (let i = 0; i < 6; i++) { const a = lt * 2 + i; const [px, py] = toWorldHand(hx, 910, 0.95, o.armR); sparkle(ctx, px + Math.cos(a) * 60, py - 20 + Math.sin(a) * 60, 10 + 6 * Math.sin(lt * 5 + i), '#bfe8ff', lt); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // title stamp YEAR 1026
    if (lt < 3.2) {
      const a = seg(lt, 0.2, 0.5), out = seg(lt, 2.8, 3.2);
      ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W / 2, H / 2 - 120); ctx.rotate(-0.08); ctx.scale(lerp(2.5, 1, easeOut(a)), lerp(2.5, 1, easeOut(a)));
      rrect(ctx, -380, -110, 760, 220, 20); ctx.lineWidth = 14; ctx.strokeStyle = '#8b1020'; ctx.fillStyle = 'rgba(255,240,210,0.92)'; ctx.fill(); ctx.stroke();
      outlinedText(ctx, 'YEAR 1026', 0, 0, 150, '#8b1020', '#fff4e0', 6);
      ctx.restore();
    }
    phoneInsert(ctx, lt, 6.6, 9.0, { mode: 'home', battery: 87 }, { x: 1480, y: 560, s: 0.75, dim: false, rot: 0.06 });
    if (lt > 6.8 && lt < 9.0) {
      const a = seg(lt, 6.9, 7.2);
      ctx.save(); ctx.globalAlpha = a;
      rrect(ctx, 140, 380, 820, 230, 30); fillStroke(ctx, 'rgba(0,0,0,0.65)', 6, '#fff');
      outlinedText(ctx, 'BATTERY: 87%', 550, 450, 80, '#4cd964', '#111', 12);
      outlinedText(ctx, 'SIGNAL: NONE', 550, 545, 80, '#ff4a4a', '#111', 12);
      ctx.restore();
    }
    if (lt > 9.1 && lt < 10.4) VILLAGERS.slice(0, 4).forEach((v, i) => { const [sx, sy] = toScreen(v.x, 640); emote(ctx, sx, sy - Math.sin(seg(lt, 9.1, 9.5) * Math.PI) * 30, '!', 0.7); });
    sayAt(ctx, lt, 10.0, 12.0, 1340, 700, 'A GLOWING STONE?!\nWITCHCRAFT!', { dy: -200, shout: true, size: 46 });
    sayAt(ctx, lt, 12.6, 15.0, 1500, 760, 'ALL HAIL THE MIGHTY WIZARD!', { dy: -230, size: 46 });
    sayAt(ctx, lt, 15.4, 18.2, 820, 600, "No, no, no! I'm not a wizard! It's just a Samsung smartphone!", { dx: 120, dy: -200, maxW: 640 });
    sayAt(ctx, lt, 18.4, 20.2, 1340, 760, '...a SAM-SUNG?!', { dy: -220, size: 50 });
    sayAt(ctx, lt, 20.3, 21.6, 1580, 800, 'He speaks in SPELLS!', { dy: -240, size: 46 });
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
    flash(ctx, seg(lt, 22.6, 23), '0,0,0');
  }
});

// ===== 3A. NIGHT FLASHLIGHT =====
let darkCanvas = null;
function getDark() { if (!darkCanvas) { darkCanvas = document.createElement('canvas'); darkCanvas.width = W; darkCanvas.height = H; } return darkCanvas; }
SCENES.push({
  id: 'flashlight', dur: 13, music: [[0, 'night'], [3.2, 'wonder']],
  sfx: [[0.2, 'crickets'], [2.0, 'blip'], [3.2, 'click'], [3.3, 'light_on'], [4.4, 'crowd_ooh'], [7.2, 'blip'], [9.4, 'crowd_cheer'], [10.0, 'blip']],
  draw(ctx, lt) {
    const z = kf(lt, [[0, 1.0], [3, 1.05], [13, 1.15]]);
    camera(ctx, 960, 560, z);
    bgVillage(ctx, lt, { night: true, noProps: false });
    const on = lt > 3.2;
    const beamA = on ? kf(lt, [[3.2, -0.25], [4.5, 0.12], [6, 0.32], [7.5, -0.7], [9, -1.05], [10, 0.15], [13, 0.12]]) : 0;
    // villagers huddled right
    VILLAGERS.slice(0, 6).forEach((v, i) => {
      const st = peasantStyle(v.seed + 20);
      let p = { t: lt, ph: i, flip: true, look: 1, eyes: on ? 'wide' : 'normal', mouth: on ? 'o' : 'line', arms: on ? (i % 2 ? 'up' : 'cheeks') : 'scared' };
      if (lt > 9.4) { p.kneel = easeOut(seg(lt, 9.4 + i * 0.1, 9.9 + i * 0.1)); p.arms = 'worship'; p.eyes = 'happy'; p.mouth = 'smile'; }
      drawPeasant(ctx, v.x + 60, (v.y || 900), 0.82, st, p);
    });
    const hx = 640, hy = 910;
    let o = { t: lt, rim: NIGHT_RIM, eyes: { type: 'normal', lx: 0.5 }, armR: [1.0, 1.4], phone: { scr: { mode: 'flashlight', on, battery: 72 }, rot: 0 } };
    if (lt < 3.2) { o.eyes = { type: 'normal', lx: Math.sin(lt * 1.2), ly: 0 }; o.armR = [0.6, 1.7]; }
    if (on) { o.armR = [1.55 + beamA * 0.6, 0.15]; o.eyes = { type: lt > 9.4 ? 'happy' : 'smile', lx: 1 }; o.phone.rot = -Math.PI / 2 + beamA * 0.6; }
    if (lt > 9.4) { o.armL = [2.8, 0.1]; }
    drawHero(ctx, hx, hy, 0.95, o);
    const hand = toWorldHand(hx, hy, 0.95, o.armR);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // darkness with flashlight cone cut out
    const dc = getDark(), d = dc.getContext('2d');
    d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
    d.fillStyle = on ? 'rgba(2,4,18,0.78)' : 'rgba(2,4,18,0.88)'; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    const [sx, sy] = toScreen(hand[0], hand[1] - 18);
    // the hero's own glowing eyes and hoodie always visible
    const [ex, ey] = toScreen(hx, hy - 220 * 0.95);
    d.fillStyle = radial(d, ex, ey, 260, [[0, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']]); d.fillRect(0, 0, W, H);
    d.fillStyle = radial(d, sx, sy, 140, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); d.fillRect(0, 0, W, H);
    if (on) {
      const ang = -0.12 + beamA * 0.6 - 0.0;
      const len = 1900, spread = 0.28;
      d.save();
      const g = d.createRadialGradient(sx, sy, 0, sx, sy, len);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
      d.fillStyle = g;
      d.beginPath(); d.moveTo(sx, sy); d.lineTo(sx + Math.cos(ang - spread) * len, sy + Math.sin(ang - spread) * len); d.lineTo(sx + Math.cos(ang + spread) * len, sy + Math.sin(ang + spread) * len); d.closePath(); d.fill();
      d.restore();
      ctx.drawImage(dc, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g2 = ctx.createRadialGradient(sx, sy, 0, sx, sy, len * 0.8);
      g2.addColorStop(0, 'rgba(255,250,220,0.35)'); g2.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(ang - spread) * len, sy + Math.sin(ang - spread) * len); ctx.lineTo(sx + Math.cos(ang + spread) * len, sy + Math.sin(ang + spread) * len); ctx.closePath(); ctx.fill();
      circle(ctx, sx, sy, 40); ctx.fillStyle = 'rgba(255,255,255,0.8)'; glow(ctx, '#fff', 40); ctx.fill();
      ctx.restore();
    } else ctx.drawImage(dc, 0, 0);
    // redraw glowing eyes on top so they shine in the dark
    if (!on) { ctx.save(); camera(ctx, 960, 560, z); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.translate(hx, hy - 232 * 0.95); ctx.scale(0.95, 0.95); drawHeroEyes(ctx, o, 74, lt); ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    chip(ctx, lt, 0.3, 12.6, 'PHONE MAGIC #1: LIGHT');
    sayAt(ctx, lt, 1.4, 3.0, 640, 640, "It's so dark... wait. I have a flashlight!", { dx: 120, dy: -170 });
    sayAt(ctx, lt, 4.4, 7.0, 1400, 700, 'OOOOOH!', { dy: -230, shout: true, size: 60 });
    sayAt(ctx, lt, 7.2, 9.4, 1550, 720, 'He COMMANDS the LIGHT itself!', { dy: -240, size: 46 });
    sayAt(ctx, lt, 10.0, 12.4, 640, 640, 'Heh... yeah. Totally. Light wizard. That\'s me.', { dx: 160, dy: -170 });
    flash(ctx, seg(lt, 3.2, 3.25) * (1 - seg(lt, 3.25, 3.6)) * 0.8, '255,255,240');
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
    flash(ctx, seg(lt, 12.6, 13), '0,0,0');
  }
});

// ===== 3B. MUSIC PARTY =====
SCENES.push({
  id: 'party', dur: 15, music: [[0, 'medieval_slow'], [2.4, 'party']],
  sfx: [[1.0, 'blip'], [2.3, 'tap'], [2.4, 'record'], [5.0, 'crowd_cheer'], [9.5, 'crowd_cheer'], [11.0, 'chant']],
  draw(ctx, lt) {
    const beat = lt > 2.4 ? Math.pow(1 - ((lt - 2.4) * 2.133) % 1, 3) : 0; // 128 bpm pulse
    const z = kf(lt, [[0, 1.05], [2.4, 1.0], [8, 1.0], [10, 1.12], [15, 1.2]]) + beat * 0.012;
    camera(ctx, 960, kf(lt, [[0, 560], [10, 520], [15, 500]]), z);
    bgVillage(ctx, lt, { dusk: true, noProps: true, houses: [[150, 640, 300, 210, 1], [560, 620, 260, 190, 2], [1380, 630, 300, 200, 3], [1780, 640, 280, 210, 4], [-200, 640, 260, 200, 9], [2100, 640, 260, 200, 8]] });
    // bunting
    for (let k = 0; k < 2; k++) {
      ctx.beginPath(); for (let x = -200; x <= W + 200; x += 40) ctx.lineTo(x, 300 + k * 80 + Math.sin(x / (W + 400) * Math.PI) * 120); ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.stroke();
      for (let x = -160, i = 0; x <= W + 200; x += 90, i++) { const y = 300 + k * 80 + Math.sin(x / (W + 400) * Math.PI) * 120; poly(ctx, [[x - 26, y], [x + 26, y], [x, y + 50]]); fillStroke(ctx, ['#e3262e', '#ffcf3a', '#2a7fff', '#2bd16b'][(i + k) % 4], 4); }
    }
    // barrel stage
    rrect(ctx, 860, 740, 200, 150, 30); fillStroke(ctx, '#8a5a32', 7); line(ctx, 860, 780, 1060, 780, 8); line(ctx, 860, 850, 1060, 850, 8);
    const party = lt > 2.4;
    // dancing crowd (back row and front row)
    const crowd = [[300, 860, 21], [480, 900, 22], [640, 870, 23], [1280, 870, 24], [1450, 900, 25], [1620, 860, 26], [180, 980, 27], [400, 1010, 28], [1520, 1010, 29], [1740, 980, 30]];
    crowd.forEach(([x, y, sd], i) => {
      const st = peasantStyle(sd);
      let p = { t: lt, ph: i * 0.9, flip: x > 960, look: x > 960 ? 1 : -1, eyes: 'wide', mouth: 'o', arms: 'scared' };
      if (party && lt > 3.4 + (i % 4) * 0.3) { p.arms = lt > 10.5 ? 'cheer' : 'dance'; p.eyes = 'happy'; p.mouth = 'smile'; }
      else if (!party) { p.eyes = 'normal'; p.mouth = 'line'; p.arms = 'down'; }
      drawPeasant(ctx, x + (p.arms === 'dance' ? Math.sin(lt * 3.5 + i) * 20 : 0), y, 0.8, st, p);
    });
    // a dancing cow joins in, of course
    if (lt > 6) drawCow(ctx, lerp(2300, 1820, easeOut(seg(lt, 6, 8))), 860 - Math.abs(Math.sin(lt * 6.7)) * 30, 0.6, { t: lt, flip: true, eyes: 'wide', headTilt: Math.sin(lt * 6.7) * 0.2 });
    // hero on the barrel
    let o = { t: lt, eyes: { type: 'normal', lx: 0.6, ly: 0.7 }, armR: [0.6, 1.7], phone: { scr: { mode: party ? 'music' : 'home', t: lt, battery: 61 } } };
    let hy = 745;
    if (party) {
      const d = Math.sin(lt * 6.7);
      o.eyes = { type: 'happy' }; o.armR = [2.6 + d * 0.25, 0.2]; o.armL = [1.6 - d * 0.8, 0.9 * d];
      o.legL = d * 0.35; o.legR = -d * 0.35; o.bob = -Math.abs(d) * 16; o.lean = d * 0.08;
    }
    if (lt > 10.5) { o.armL = [2.7, 0.2]; o.eyes = { type: 'happy' }; }
    drawHero(ctx, 960, hy, 0.95, o);
    // music notes from phone
    if (party) {
      const hand = toWorldHand(960, hy, 0.95, o.armR);
      for (let i = 0; i < 12; i++) {
        const ph = ((lt - 2.4) * 0.45 + hash(i)) % 1;
        const a = -Math.PI / 2 + (hash(i * 3) - 0.5) * 2.4;
        musicNote(ctx, hand[0] + Math.cos(a) * ph * 700, hand[1] + Math.sin(a) * ph * 500 + Math.sin(ph * 12) * 20, 0.9 * (1 - ph * 0.5), `hsl(${i * 40},90%,60%)`, Math.sin(lt * 4 + i) * 0.3);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (party) {
      // disco light beams
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const a = Math.sin(lt * (1 + i * 0.3) + i) * 0.8 + Math.PI / 2;
        const ox = 960, oy = 300;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 1300);
        const col = [[255, 60, 160], [60, 200, 255], [255, 220, 60], [120, 255, 120], [180, 90, 255]][i];
        g.addColorStop(0, `rgba(${col},${0.35 + beat * 0.2})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a - 0.08) * 1400, oy + Math.sin(a - 0.08) * 1400); ctx.lineTo(ox + Math.cos(a + 0.08) * 1400, oy + Math.sin(a + 0.08) * 1400); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = `rgba(255,255,255,${beat * 0.06})`; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    chip(ctx, lt, 0.3, 14.5, 'PHONE MAGIC #2: MUSIC');
    sayAt(ctx, lt, 0.6, 2.3, 960, 450, 'Let\'s see if they like THIS...', { dy: -160 });
    sayAt(ctx, lt, 5.2, 7.2, 400, 600, 'WHAT IS THIS SORCERY?!', { dy: -200, size: 44 });
    sayAt(ctx, lt, 7.4, 9.4, 1450, 620, 'I CAN\'T STOP MY FEET!', { dy: -220, size: 44 });
    if (lt > 11) {
      const a = seg(lt, 11, 11.2);
      ['WI-ZARD!', 'WI-ZARD!'].forEach((s, i) => { if (Math.floor(lt * 2.13) % 2 === i) outlinedText(ctx, s, i ? 1500 : 420, 260 + Math.sin(lt * 10) * 6, 80 * a, '#fff', '#111', 14); });
    }
    popText(ctx, lt, 12.2, 15, W / 2, 150, 'LOCAL CELEBRITY!', 120, '#ffd400', -0.05);
    if (lt > 12.2) for (let i = 0; i < 8; i++) sparkle(ctx, W / 2 + Math.cos(lt + i) * 520, 150 + Math.sin(lt * 2 + i) * 80, 14, '#fff6a0', lt * 2);
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
    flash(ctx, seg(lt, 14.6, 15), '0,0,0');
  }
});

// ===== 3C. CALCULATOR =====
SCENES.push({
  id: 'calculator', dur: 15, music: [[0, 'medieval'], [9.4, 'chase_light']],
  sfx: [[0.6, 'blip'], [2.8, 'groan'], [4.0, 'blip'], [5.6, 'key'], [5.9, 'key'], [6.2, 'key'], [6.5, 'key'], [6.8, 'key'], [7.1, 'key'], [7.4, 'key'], [7.8, 'ding'], [8.4, 'scroll'], [8.6, 'gasp'], [9.4, 'blip'], [10.4, 'whoosh'], [10.6, 'steps_fast']],
  draw(ctx, lt) {
    const z = kf(lt, [[0, 1.1], [4, 1.15], [8, 1.2], [10, 1.0], [15, 1.0]]);
    const cx = kf(lt, [[0, 1100], [4, 1000], [10.2, 1000], [15, 1700]]);
    camera(ctx, cx, 560, z);
    bgVillage(ctx, lt, { noProps: true });
    marketStall(ctx, 1150, 880, lt);
    const drag = seg(lt, 10.2, 15);
    // merchant behind counter
    const mx = lt < 10.2 ? 1150 : 1150 + easeIn(drag) * 1700;
    let mp = { t: lt, arms: 'hold', eyes: 'normal', mouth: 'line', flip: true, look: 1 };
    if (lt < 4) { mp.eyes = 'wide'; mp.mouth = lt > 2.8 ? 'scream' : 'open'; mp.headTilt = Math.sin(lt * 8) * 0.1; }
    else if (lt < 8.4) { mp.eyes = 'normal'; mp.look = -1; mp.flip = true; }
    else if (lt < 10.2) { mp.eyes = 'wide'; mp.mouth = 'scream'; mp.arms = 'cheeks'; }
    else { mp.walk = lt * 14; mp.arms = 'point'; mp.flip = false; mp.eyes = 'wide'; mp.mouth = 'open'; }
    drawMerchant(ctx, mx, lt < 10.2 ? 760 : 900, 0.95, mp);
    if (lt < 10.2) marketStall(ctx, 1150, 880, lt);
    if (lt < 10.2) {
      // giant scroll of numbers
      ctx.save(); ctx.translate(1000, 700);
      const fall = easeIn(seg(lt, 8.4, 9.2));
      ctx.translate(0, fall * 200); ctx.rotate(fall * 0.8);
      rrect(ctx, -110, -60, 220, 280 - fall * 100, 8); fillStroke(ctx, '#f5e6c0', 6);
      ctx.fillStyle = '#5a3a1a'; ctx.font = `700 22px ${FONT_BODY}`; ctx.textAlign = 'left';
      ['347 sheep', 'x 12 coins', '= ????', 'IV + XII...', 'carry the I?'].forEach((l, i) => ctx.fillText(l, -90, -24 + i * 40));
      ctx.restore();
    }
    // hero
    let hx = kf(lt, [[0, 300], [3.4, 300], [4.6, 760], [10.2, 760]], t => t);
    let o = Object.assign({ t: lt, eyes: { type: 'normal', lx: 1 }, armR: [0.6, 1.7] }, (lt > 3.4 && lt < 4.6) ? walkOpts(lt, 9) : {});
    if (lt > 4.6 && lt < 8.4) { o.eyes = { type: 'smile', lx: 0.6, ly: 0.7 }; o.phone = { scr: { mode: 'calc', display: '347' } }; }
    if (lt > 8.4 && lt < 10.2) { o.eyes = { type: 'happy' }; o.armL = [1.2, 1.6]; }
    if (lt >= 10.2) {
      // dragged by the arm, legs flying
      hx = mx - 190; o = { t: lt, eyes: { type: 'wide', lx: 1 }, armR: [1.7, 0], armL: [2.6, 0.4], lean: 0.25 + Math.sin(lt * 20) * 0.05, legL: 0.9 + Math.sin(lt * 25) * 0.6, legR: 0.5 - Math.sin(lt * 25) * 0.6, hairUp: 1 };
    }
    drawHero(ctx, hx, lt >= 10.2 ? 880 + Math.sin(lt * 25) * 10 : 900, 0.95, o);
    if (lt >= 10.2) for (let i = 0; i < 4; i++) dustPuff(ctx, hx - 120 - i * 120, 900, ((lt * 3 + i * 0.25) % 1), 0.7);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    chip(ctx, lt, 0.3, 14.5, 'PHONE MAGIC #3: CALCULATOR');
    sayAt(ctx, lt, 0.5, 2.8, 1150, 520, 'Taxes for 347 sheep at 12 coins... carry the... uhh...', { dx: -200, dy: -150, maxW: 560 });
    sayAt(ctx, lt, 2.8, 3.8, 1150, 520, 'AAARGH!', { dx: -60, dy: -150, shout: true, size: 60 });
    sayAt(ctx, lt, 4.0, 5.4, 760, 600, 'Allow me.', { dx: -140, dy: -160 });
    const keys = ['3', '4', '7', '×', '1', '2', '='];
    const ki = Math.floor(seg(lt, 5.6, 7.8) * 7.99);
    const disp = lt < 5.6 ? '0' : lt < 7.8 ? ['3', '34', '347', '347', '12', '12', '12'][ki] : '4,164';
    phoneInsert(ctx, lt, 5.3, 8.4, { mode: 'calc', display: disp, press: lt < 7.8 ? keys[ki] : '' }, { x: 560, y: 560, s: 0.8, dim: false, rot: -0.06 });
    if (lt > 7.8 && lt < 8.4) popText(ctx, lt, 7.8, 8.4, 560, 170, '4,164!', 110, '#4cd964');
    sayAt(ctx, lt, 8.6, 10.2, 1150, 520, '4,164?! IN ONE SECOND?!', { dx: 0, dy: -170, shout: true, size: 48 });
    sayAt(ctx, lt, 10.6, 13.6, mx, 600, 'YOU MUST MEET THE PRINCE!', { bx: 1300, by: 260, size: 50 });
    if (lt > 10.2) hSpeedLines(ctx, lt, -1, 'rgba(255,255,255,0.35)');
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
    flash(ctx, seg(lt, 14.6, 15), '0,0,0');
  }
});

// ===== 4. BATTERY DISASTER =====
SCENES.push({
  id: 'battery', dur: 26, music: [[0, 'alarm'], [4.0, 'panic']],
  sfx: [[0.3, 'beep'], [1.0, 'beep'], [1.7, 'beep'], [2.4, 'beep'], [3.0, 'alarm'], [4.2, 'scream'], [6.0, 'stamp'], [6.4, 'fire'], [8.4, 'sizzle'], [9.2, 'ouch'], [12.0, 'stamp'], [12.4, 'thunder_far'], [14.4, 'zap'], [14.5, 'thunder'], [17.6, 'stamp'], [18.6, 'purr'], [20.4, 'hiss'], [20.8, 'scratch'], [23.2, 'sad_trombone']],
  draw(ctx, lt) {
    // --- 0-4: battery drop close-up
    if (lt < 4) {
      ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#2a0a12'], [1, '#5a0f1c']]); ctx.fillRect(0, 0, W, H);
      const pulse = Math.sin(lt * 14) > 0;
      ctx.fillStyle = pulse && lt > 2.4 ? 'rgba(255,40,40,0.2)' : 'rgba(0,0,0,0)'; ctx.fillRect(0, 0, W, H);
      speedLines(ctx, W / 2, H / 2, lt, 40, 'rgba(255,120,120,0.35)', 420);
      const bat = Math.round(lerp(87, 12, easeIn(seg(lt, 0.3, 3.0))));
      phoneInsert(ctx, lt, -1, 4.4, { mode: 'battery', battery: bat }, { x: W / 2, y: 600, s: 1.05, dim: false, shake: lt > 2.4 ? 14 : 3 });
      popText(ctx, lt, 3.0, 4.0, W / 2, 140, 'BATTERY 12%!!', 140, '#ff4a4a', -0.04);
      flash(ctx, 1 - seg(lt, 0, 0.4), '0,0,0');
      return;
    }
    // --- 4-6: running in circles panic in the village
    if (lt < 6) {
      const l = lt - 4;
      camera(ctx, 960, 560, 1.1, 0, 4, lt);
      bgVillage(ctx, lt, { noProps: true });
      const a = l * 7;
      const hx = 960 + Math.cos(a) * 340, hy = 900 + Math.sin(a) * 60;
      drawHero(ctx, hx, hy, 0.95 - Math.sin(a) * 0.05, Object.assign({ t: lt, eyes: { type: 'tiny' }, hairUp: 1, armL: [2.7, 0.2], armR: [2.6, 0.2], phone: { scr: { mode: 'battery', battery: 12, t: lt } } }, walkOpts(lt, 20), { walkAmp: 0.8 }));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const [sx, sy] = toScreen(hx, hy - 330); sweatDrop(ctx, sx + 60, sy, 1.2); sweatDrop(ctx, sx - 70, sy + 30, 0.9);
      sayAt(ctx, lt, 4.2, 6, hx, hy - 330, 'NO NO NO NO NO!', { bx: W / 2, by: 160, shout: true, size: 54 });
      return;
    }
    // --- 6-12: fireplace
    if (lt < 12) {
      const l = lt - 6;
      camera(ctx, 960, 560, kf(l, [[0, 1.0], [2.2, 1.2], [3.6, 1.2], [4, 1.05]]), 0, l > 3.2 && l < 3.6 ? 10 : 0, lt);
      bgCottage(ctx, lt);
      fireplace(ctx, 1200, 760, lt);
      const hot = seg(l, 0.8, 3.0);
      let o = { t: lt, eyes: { type: 'smile', lx: 1 }, armR: [1.55, 0.05], armL: [0.6, 0.6], lean: 0.12, phone: { scr: { mode: 'battery', battery: 11, t: lt, glow: 1 }, rot: -Math.PI / 2 } };
      let hx = 820;
      if (l < 0.8) { hx = lerp(560, 820, easeOut(l / 0.8)); Object.assign(o, walkOpts(lt, 9)); }
      if (l > 3.2) {
        // ouch! juggling a red-hot phone
        o.lean = -0.1; o.eyes = { type: 'x' }; o.hairUp = 1;
        o.armR = [2.4 + Math.sin(lt * 18) * 0.4, 0.3]; o.armL = [2.4 - Math.sin(lt * 18) * 0.4, 0.3]; o.phone = null;
      }
      drawHero(ctx, hx, 900, 1.0, o);
      if (l <= 3.2) {
        const hand = toWorldHand(hx, 900, 1.0, o.armR);
        // red hot tint & smoke
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; circle(ctx, hand[0], hand[1] - 18, 50 * hot); ctx.fillStyle = `rgba(255,80,0,${0.6 * hot})`; ctx.fill(); ctx.restore();
        for (let i = 0; i < 6; i++) { const ph = (lt * 0.8 + i / 6) % 1; circle(ctx, hand[0] + Math.sin(ph * 6 + i) * 20, hand[1] - 40 - ph * 200, 14 + ph * 26); ctx.fillStyle = `rgba(200,200,200,${0.5 * hot * (1 - ph)})`; ctx.fill(); }
      } else {
        // phone flying up and down between hands
        const ph = (lt * 2.2) % 1, side = Math.floor(lt * 2.2) % 2 ? 1 : -1;
        const px = hx + side * lerp(-60, 60, ph), py = 900 - 380 - Math.sin(ph * Math.PI) * 200;
        drawPhone(ctx, px, py, 34, 62, lt * 9, { mode: 'battery', battery: 10, t: lt });
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; circle(ctx, px, py, 50); ctx.fillStyle = 'rgba(255,80,0,0.4)'; ctx.fill(); ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      chip(ctx, lt, 6.0, 11.8, 'CHARGING METHOD #1: FIRE', '#ff8a3d');
      sayAt(ctx, lt, 6.9, 8.6, 820, 560, 'Fire = energy, right?', { dx: -220, dy: -130 });
      popText(ctx, lt, 9.2, 10.4, 760, 300, 'HOT HOT HOT!', 110, '#ff8a3d', 0.08);
      phoneInsert(ctx, lt, 10.3, 11.9, { mode: 'battery', battery: 10 }, { x: 1500, y: 560, s: 0.6, dim: false });
      return;
    }
    // --- 12-17.6: lightning
    if (lt < 17.6) {
      const l = lt - 12;
      const strike = l > 2.4 && l < 2.9;
      camera(ctx, 960, 560, kf(l, [[0, 1.0], [2.3, 1.15], [2.5, 1.3], [5.6, 1.35]]), 0, strike ? 24 : 0, lt);
      bgStorm(ctx, lt);
      if (l > 0.3 && l < 0.5) { flash(ctx, 0.25, '200,220,255'); }
      // hero on hill holding phone on a pitchfork
      const crispy = l > 2.6;
      const o = { t: lt, rim: 'rgba(140,170,255,0.5)', eyes: { type: crispy ? 'half' : 'determined', lx: 0, ly: -1 }, armR: [2.9, 0.05], armL: [2.7, 0.2], hairUp: crispy ? 1.4 : 0.3,
        holdItem: (c, hl, hr) => {
          c.save(); c.translate(hr[0], hr[1]);
          line(c, 0, 80, 0, -260, 14, '#111'); line(c, 0, 80, 0, -260, 8, '#8a5a32');
          [-24, 0, 24].forEach(dx => line(c, dx, -260, dx, -330, 7, '#c9ced8')); line(c, -24, -260, 24, -260, 7, '#c9ced8');
          drawPhone(c, 0, -330, 34, 62, 0, { mode: 'battery', battery: crispy ? 10 : 10, t: lt });
          c.restore();
        } };
      drawHero(ctx, 900, 820, 1.0, o);
      if (crispy) {
        // smoke from hair
        for (let i = 0; i < 8; i++) { const ph = (lt * 0.7 + i / 8) % 1; circle(ctx, 900 + Math.sin(ph * 5 + i) * 40 + (i - 4) * 14, 820 - 360 - ph * 260, 16 + ph * 30); ctx.fillStyle = `rgba(80,80,90,${0.6 * (1 - ph)})`; ctx.fill(); }
        // hoodie scorch
        ctx.save(); ctx.globalAlpha = 0.5; ellipse(ctx, 900, 820 - 120, 70, 50); ctx.fillStyle = '#222'; ctx.fill(); ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      rain(ctx, lt);
      if (strike) {
        const [tx, ty] = toScreen(900, 820 - 630);
        lightningBolt(ctx, tx + 200, -50, tx, ty, Math.floor(lt * 20), 14);
        flash(ctx, l < 2.55 ? 0.95 : 0.4, '230,240,255');
        if (l < 2.7) { // x-ray skeleton gag
          ctx.save(); const [bx, by] = toScreen(900, 820); ctx.translate(bx, by); const sc = CAM.z;
          rrect(ctx, -200 * sc, -420 * sc, 400 * sc, 440 * sc, 40 * sc); ctx.fillStyle = '#111'; ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 10 * sc; ctx.lineCap = 'round';
          circle(ctx, 0, -232 * sc, 60 * sc); ctx.stroke(); line(ctx, 0, -170 * sc, 0, -80 * sc, 10 * sc, '#fff');
          for (let i = 0; i < 4; i++) line(ctx, -40 * sc, (-155 + i * 20) * sc, 40 * sc, (-155 + i * 20) * sc, 6 * sc, '#fff');
          line(ctx, -18 * sc, -78 * sc, -24 * sc, 0, 10 * sc, '#fff'); line(ctx, 18 * sc, -78 * sc, 24 * sc, 0, 10 * sc, '#fff');
          line(ctx, -50 * sc, -150 * sc, -60 * sc, -320 * sc, 10 * sc, '#fff'); line(ctx, 50 * sc, -150 * sc, 60 * sc, -330 * sc, 10 * sc, '#fff');
          circle(ctx, -22 * sc, -228 * sc, 12 * sc); ctx.fillStyle = '#fff'; ctx.fill(); circle(ctx, 22 * sc, -228 * sc, 12 * sc); ctx.fill();
          ctx.restore();
        }
      }
      chip(ctx, lt, 12.0, 17.4, 'CHARGING METHOD #2: LIGHTNING', '#7fe8ff');
      sayAt(ctx, lt, 12.5, 14.2, 900, 480, 'Come on... just ONE bolt!', { dx: -260, dy: -60 });
      popText(ctx, lt, 14.5, 15.6, W / 2, 160, 'ZZZAP!', 160, '#fff36b', -0.08);
      sayAt(ctx, lt, 15.8, 17.4, 900, 480, '...still 10%.', { dx: -260, dy: -40 });
      return;
    }
    // --- 17.6-23: the cat
    if (lt < 23) {
      const l = lt - 17.6;
      camera(ctx, 960, 580, kf(l, [[0, 1.0], [2.6, 1.15], [3.2, 1.25], [5.4, 1.25]]), 0, l > 2.8 && l < 3.6 ? 8 : 0, lt);
      bgCottage(ctx, lt);
      // table
      rrect(ctx, 980, 700, 560, 40, 8); fillStroke(ctx, '#7a5030', 7); line(ctx, 1020, 740, 1020, 900, 18); line(ctx, 1500, 740, 1500, 900, 18);
      ctx.fillStyle = '#6b4a2e'; ctx.fillRect(-1000, 900, W + 2000, 300); line(ctx, -1000, 900, W + 1000, 900, 8);
      const angry = l > 2.8;
      drawCat(ctx, 1300, 700, 1.0, { t: lt, expr: angry ? 'angry' : (l > 1.0 ? 'content' : 'bored'), puff: angry ? 1 : (l > 1.0 ? seg(l, 1.0, 2.8) * 0.4 : 0) });
      if (!angry) drawPhone(ctx, 1150, 690, 34, 62, Math.PI / 2, { mode: 'battery', battery: 9, t: lt });
      let o = { t: lt, eyes: { type: 'smile', lx: 1, ly: 0.3 }, armR: [1.6, 0.4 + Math.sin(lt * 10) * 0.3], armL: [0.4, 0.4], lean: 0.08 };
      if (angry) {
        o = { t: lt, eyes: { type: 'tiny' }, hairUp: 1, lean: -0.2, armL: [2.4, 0.6], armR: [2.6, 0.3], phone: { scr: { mode: 'battery', battery: 9, t: lt } } };
      }
      drawHero(ctx, angry ? 780 - seg(l, 2.8, 3.2) * 80 : 900, 900, 1.0, o);
      if (l > 1.0 && !angry) for (let i = 0; i < 5; i++) { const ph = (lt * 2 + i * 0.2) % 1; sparkle(ctx, 1250 + hash(i) * 100, 600 - ph * 80, 10, '#fff36b', lt * 4); }
      if (angry) { // scratch marks on the hero
        ctx.save(); ctx.globalAlpha = seg(l, 3.0, 3.2);
        [[-20, 0], [0, 6], [20, 12]].forEach(([dx, dy]) => line(ctx, 700 + dx - 30, 640 + dy - 40, 700 + dx + 30, 640 + dy + 40, 6, '#fff'));
        ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      chip(ctx, lt, 17.6, 22.8, 'CHARGING METHOD #3: CAT POWER', '#ffb3c1');
      sayAt(ctx, lt, 18.0, 20.2, 900, 560, 'Static electricity! Science!', { dx: -230, dy: -150 });
      popText(ctx, lt, 20.4, 21.6, 1300, 300, 'HSSSSS!', 120, '#ff8a3d', 0.1);
      popText(ctx, lt, 20.8, 21.8, 700, 420, 'SCRATCH!', 90, '#fff', -0.12);
      sayAt(ctx, lt, 21.8, 22.9, 780, 560, 'Ow. 9%.', { dx: -200, dy: -120 });
      return;
    }
    // --- 23-26: defeated, nothing works
    {
      const l = lt - 23;
      ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#1a1a2e'], [1, '#2c2c44']]); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = radial(ctx, W / 2, 860, 600, [[0, 'rgba(255,255,220,0.35)'], [1, 'rgba(255,255,220,0)']]); ctx.fillRect(0, 0, W, H);
      ellipse(ctx, W / 2, 930, 360, 40); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
      camera(ctx, W / 2, 560, 1.0 + l * 0.04);
      drawHero(ctx, W / 2, 930, 1.05, { t: lt, sit: 1, eyes: { type: 'sad', ly: 0.8, lx: 0.4 }, armR: [0.6, 1.7], armL: [0.4, 1.1], headTilt: 0.15, headY: 10, rim: NIGHT_RIM,
        phone: { scr: { mode: 'battery', battery: 8, t: lt } } });
      // rain cloud above head
      ctx.save(); ctx.translate(W / 2, 400); cloud(ctx, -90, 0, 0.6, '#6a6f86'); ctx.restore();
      for (let i = 0; i < 10; i++) { const y = 440 + ((lt * 500 + i * 60) % 220); line(ctx, W / 2 - 80 + i * 18, y, W / 2 - 84 + i * 18, y + 20, 4, 'rgba(150,180,255,0.7)'); }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      popText(ctx, lt, 23.4, 26, W / 2, 170, 'NOTHING WORKS!', 140, '#7fe8ff', -0.03);
      flash(ctx, seg(lt, 25.6, 26), '0,0,0');
    }
  }
});

// ===== 5. THE PRINCE'S DEMAND =====
SCENES.push({
  id: 'throne', dur: 32, music: [[0, 'royal'], [8.6, 'tension'], [16.4, 'suspense'], [20.0, 'none'], [21.5, 'horror'], [27.0, 'none'], [29.6, 'sting']],
  sfx: [[0.2, 'trumpet'], [2.8, 'kneel'], [4.4, 'blip'], [8.6, 'blip'], [11.4, 'spears'], [12.8, 'gulp'], [13.4, 'beep'], [14.1, 'beep'], [14.8, 'beep'], [16.6, 'blip'], [18.4, 'blip'], [19.6, 'shutter'], [19.62, 'flash'], [20.2, 'scream_prince'], [22.0, 'gasp'], [23.4, 'blip'], [26.6, 'powerdown'], [28.4, 'blip'], [29.6, 'blip']],
  draw(ctx, lt) {
    // camera beats
    let z, cx, cy;
    if (lt < 4) { z = kf(lt, [[0, 0.85], [4, 0.95]]); cx = kf(lt, [[0, 960], [4, 1100]]); cy = 560; }
    else if (lt < 8.6) { z = 1.35; cx = 1440; cy = 520; }
    else if (lt < 12.8) { z = kf(lt, [[8.6, 1.3], [12.8, 1.45]]); cx = 1380; cy = 500; }
    else if (lt < 16.4) { z = 1.4; cx = 900; cy = 560; }
    else if (lt < 21.5) { z = kf(lt, [[16.4, 1.1], [19.5, 1.25]]); cx = 1300; cy = 560; }
    else if (lt < 27) { z = kf(lt, [[21.5, 1.3], [27, 1.45]]); cx = 1380; cy = 520; }
    else { z = 1.0; cx = 1150; cy = 560; }
    const shake = (lt > 19.6 && lt < 20.6) ? 12 : (lt > 29.6 ? 10 : 0);
    camera(ctx, cx, cy, z, 0, shake, lt);
    bgThroneRoom(ctx, lt, { carpetX: 1440 });
    throne(ctx, 1540, 800, 1.0);
    // guards
    const crossed = lt > 11.3 && lt < 16;
    [[1200, 1], [1880, -1], [2100, -1], [980, 1]].forEach(([gx, f], i) => {
      let charge = lt > 29.6 ? seg(lt, 29.6, 31) : 0;
      drawGuard(ctx, gx - f * charge * 200, 830, 0.95, { t: lt, flip: f < 0, spearAngle: crossed && i < 2 ? -f * 0.6 : (lt > 29.6 ? -f * 1.2 : 0), expr: lt > 29.6 ? 'angry' : 'calm', walk: charge > 0 ? lt * 12 : 0, run: charge > 0 });
    });
    // prince
    let pe = { t: lt, sit: true, expr: 'smug', look: -1 };
    let px = 1540, py = 770, psit = true;
    if (lt > 8.6 && lt < 12.8) { pe.expr = 'demand'; pe.point = lt > 9.4; }
    if (lt > 12.8 && lt < 16.4) pe.expr = 'smug';
    if (lt > 16.4 && lt < 19.6) {
      // hero walks up beside the throne; prince leans in curiously
      pe.expr = 'curious'; pe.headTilt = -0.15 * seg(lt, 17, 18);
    }
    if (lt > 19.6) {
      pe = { t: lt, expr: 'horror' };
      const jump = seg(lt, 19.65, 20.4);
      psit = false; py = 830 - Math.sin(jump * Math.PI) * 160; px = 1540 + jump * 80;
      if (lt > 21.5) { pe.expr = 'horror'; }
      if (lt > 27) { pe = { t: lt, expr: 'angry', point: true }; px = 1620; py = 830; }
    }
    pe.sit = psit && lt <= 19.6;
    drawPrince(ctx, px, py + (pe.sit ? 0 : 0), 1.0, pe);
    // merchant bowing at the start
    if (lt < 8) drawMerchant(ctx, kf(lt, [[0, 700], [3, 760], [6, 760], [8, 300]]), 900, 0.85, { t: lt, kneel: lt > 2.8 && lt < 6 ? 1 : 0, arms: lt > 2.8 && lt < 6 ? 'worship' : 'point', look: 1, eyes: 'closed', mouth: 'smile', walk: lt > 6 ? lt * 10 : 0, flip: lt > 6 });
    // hero
    let hx = 1040, hy = 900;
    let o = { t: lt, eyes: { type: 'normal', lx: 1 }, armR: [0.6, 1.7], phone: { scr: { mode: 'home', battery: 1, t: lt } } };
    if (lt < 3) { hx = kf(lt, [[0, 820], [3, 1040]]); Object.assign(o, walkOpts(lt, 8)); o.eyes = { type: 'wide', lx: 1, ly: -0.4 }; }
    if (lt > 8.6 && lt < 12.8) o.eyes = { type: 'worried', lx: 1 };
    if (lt > 11.3 && lt < 12.8) { o.eyes = { type: 'tiny' }; o.hairUp = 1; }
    if (lt > 12.8 && lt < 16.4) { o.eyes = { type: 'worried', lx: 0.6, ly: 0.8 }; }
    if (lt > 16.4) {
      hx = kf(lt, [[16.4, 1040], [17.6, 1290], [21.5, 1290]]);
      if (lt < 17.6) Object.assign(o, walkOpts(lt, 8));
      o.eyes = { type: 'smile', lx: -0.2, ly: -0.4 };
      o.armR = [2.4, 0.5]; o.armL = [0.8, 1.6]; // selfie arm up
      o.phone = { scr: { mode: 'camera', battery: 1, t: lt }, rot: Math.PI, dy: -10 };
      if (lt > 18.6 && lt < 19.6) o.eyes = { type: 'happy' };
    }
    if (lt > 19.6 && lt < 21.5) { o.eyes = { type: 'wide', lx: 1 }; o.hairUp = 1; o.lean = -0.1; }
    if (lt > 21.5) { hx = 1300; o.eyes = { type: 'normal', lx: 1 }; o.armR = [1.5, 0.3]; o.armL = [0.3, 0.3]; o.phone = { scr: { mode: 'selfie', battery: 1, t: lt, drawPhoto: drawSelfie }, rot: -0.1, dy: -24, w: 44, h: 80 }; }
    if (lt > 26.6) { o.phone.scr = { mode: 'black' }; o.eyes = { type: lt > 28 ? 'tiny' : 'normal', lx: 0.6, ly: 0.6 }; }
    if (lt > 29.6) { o.eyes = { type: 'tiny' }; o.hairUp = 1; o.armL = [2.6, 0.3]; o.armR = [2.4, 0.4]; o.phone = null; o.lean = -0.1; }
    drawHero(ctx, hx, hy, 0.95, o);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    letterbox(ctx, lt > 8.6 && lt < 27 ? 1 : 0);
    sayAt(ctx, lt, 3.0, 4.4, 760, 640, 'Your Highness... THE WIZARD!', { bx: 520, by: 260 });
    sayAt(ctx, lt, 4.6, 8.4, 1540, 560, 'So... YOU are the wizard of light and music.', { dy: -240, maxW: 560 });
    sayAt(ctx, lt, 8.8, 11.2, 1540, 560, 'Show me ONE FINAL MIRACLE...', { dy: -230, size: 50 });
    sayAt(ctx, lt, 11.4, 12.8, 1540, 560, '...or it\'s THE DUNGEON!', { dy: -230, shout: true, size: 54 });
    if (lt > 12.8 && lt < 13.6) { const [sx, sy] = toScreen(1040, 640); sweatDrop(ctx, sx + 90, sy - 30 + (lt - 12.8) * 60, 1.4); }
    phoneInsert(ctx, lt, 13.2, 16.2, { mode: 'battery', battery: 1, t: lt }, { x: W / 2, y: 600, s: 0.9 });
    popText(ctx, lt, 14.0, 16.2, W / 2, 140, '1%', 200, '#ff3b3b');
    sayAt(ctx, lt, 16.6, 18.4, 1380, 640, 'Okay, Your Highness... look here!', { dx: -300, dy: -140 });
    sayAt(ctx, lt, 18.5, 19.6, 1380, 640, 'Say CHEESE!', { dx: -260, dy: -140, size: 54 });
    // FLASH
    if (lt > 19.6 && lt < 20.4) flash(ctx, 1 - seg(lt, 19.62, 20.4), '255,255,255');
    sayAt(ctx, lt, 20.3, 21.5, 1620, 560, 'AAAAAHHH!', { dy: -260, shout: true, size: 60 });
    // the selfie close-up
    if (lt > 22.0 && lt < 26.4) {
      phoneInsert(ctx, lt, 22.0, 26.4, { mode: 'selfie', battery: 1, t: lt, drawPhoto: drawSelfie }, { x: 640, y: 600, s: 0.95, dim: true, rot: -0.04 });
      sayAt(ctx, lt, 23.2, 26.2, 1540, 500, 'MY FACE! You TRAPPED MY SOUL inside the glowing stone!', { bx: 1360, by: 300, maxW: 620, shout: false, size: 44 });
    }
    if (lt > 26.4 && lt < 28.4) phoneInsert(ctx, lt, 26.4, 28.4, { mode: lt > 26.7 ? 'black' : 'selfie', drawPhoto: drawSelfie, battery: 0 }, { x: W / 2, y: 600, s: 0.85, dim: true });
    sayAt(ctx, lt, 28.4, 29.6, 1300, 650, '...uh oh.', { dx: -200, dy: -120 });
    sayAt(ctx, lt, 29.6, 32, 1620, 560, 'SEIZE HIM!!!', { dy: -250, shout: true, size: 64 });
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
    flash(ctx, seg(lt, 31.6, 32), '0,0,0');
  }
});

// ===== 6. ESCAPE =====
SCENES.push({
  id: 'escape', dur: 23, music: [[0, 'chase'], [13.4, 'suspense'], [16.6, 'tension'], [18.4, 'none']],
  sfx: [[0.1, 'steps_fast'], [2.4, 'blip'], [3.6, 'whoosh'], [3.9, 'thunk'], [6.0, 'blip'], [8.2, 'steps_fast'], [10.4, 'hay'], [12.2, 'door'], [12.4, 'steps'], [14.6, 'blip'], [16.6, 'portal_open'], [17.2, 'blip'], [18.4, 'whoosh_long'], [19.2, 'flash']],
  draw(ctx, lt) {
    if (lt < 8.2) {
      // corridor chase, side-scrolling
      const scroll = lt * 1100;
      camera(ctx, 960, 560, 1.0, 0, 3, lt);
      bgCorridor(ctx, lt, scroll);
      const hx = 1300 + Math.sin(lt * 1.3) * 60;
      drawHero(ctx, hx, 940, 0.9, Object.assign({ t: lt, eyes: { type: lt % 3 < 1.4 ? 'tiny' : 'wide', lx: -1 }, hairUp: 1, lean: 0.18, armL: [Math.sin(lt * 18) * 1.2 + 0.6, 1.2], armR: [-Math.sin(lt * 18) * 1.2 + 0.6, 1.2], run: true }, walkOpts(lt, 18), { walkAmp: 0.9 }));
      // guards
      [[420, 0], [180, 0.4], [640, 0.8]].forEach(([gx, ph], i) => drawGuard(ctx, gx + Math.sin(lt * 2 + i) * 40, 940, 0.9, { t: lt, walk: lt * 16 + ph * 3, run: true, expr: 'angry', spearAngle: 0.9 }));
      drawPrince(ctx, -60 + Math.sin(lt) * 40 + seg(lt, 0, 2) * 120, 940, 0.9, { t: lt, expr: 'angry', point: true, walk: lt * 14 });
      // thrown spear
      if (lt > 3.6 && lt < 8.2) {
        const f = seg(lt, 3.6, 3.9);
        const sx = lerp(600, hx + 190, f) - (lt > 3.9 ? (lt - 3.9) * 1100 : 0), sy = lerp(620, 600, f);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.05 + (lt > 3.9 ? Math.sin((lt - 3.9) * 40) * 0.08 * Math.max(0, 1 - (lt - 3.9)) : 0));
        line(ctx, -300, 0, 0, 0, 14, '#111'); line(ctx, -300, 0, 0, 0, 8, '#8a5a32'); poly(ctx, [[40, 0], [-10, -14], [-10, 14]]); fillStroke(ctx, '#d6dbe3', 5);
        ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      hSpeedLines(ctx, lt, 1, 'rgba(255,255,255,0.25)');
      sayAt(ctx, lt, 0.4, 2.4, 0, 560, 'AFTER HIM!', { bx: 360, by: 220, shout: true, size: 54 });
      if (lt > 3.9 && lt < 4.6) popText(ctx, lt, 3.9, 4.6, hx + 120, 380, 'THUNK!', 90, '#fff');
      sayAt(ctx, lt, 4.6, 6.0, hx, 640, 'NOPE NOPE NOPE NOPE!', { dx: 120, dy: -140, size: 44 });
      sayAt(ctx, lt, 6.2, 8.0, 0, 560, 'Bring back my SOUL!', { bx: 420, by: 220, size: 48 });
      flash(ctx, 1 - seg(lt, 0, 0.4), '0,0,0');
      return;
    }
    if (lt < 10.2) {
      // exterior: running downhill from the castle toward a barn
      const l = lt - 8.2;
      camera(ctx, 960, 540, 1.0);
      sky(ctx, '#ff9d6b', '#ffd9a6', -300, 700);
      castleSilhouette(ctx, 360, 480, 0.9, '#7a5a7a');
      hill(ctx, 520, 30, 0.004, 4, '#88b86a');
      // barn
      ctx.save(); ctx.translate(1560, 760);
      poly(ctx, [[-170, 0], [-170, -200], [0, -330], [170, -200], [170, 0]]); fillStroke(ctx, '#b33a2a', 8);
      rrect(ctx, -70, -150, 140, 150, 6); fillStroke(ctx, '#5a2a18', 7); line(ctx, -70, -150, 70, 0, 6, '#fff'); line(ctx, 70, -150, -70, 0, 6, '#fff');
      ctx.restore();
      hill(ctx, 760, 10, 0.003, 1, '#6aa84f');
      const f = seg(l, 0, 2);
      const hx = lerp(500, 1540, f), hy = lerp(700, 760, f);
      drawHero(ctx, hx, hy, 0.38, Object.assign({ t: lt, eyes: { type: 'tiny' }, hairUp: 1, lean: 0.2 }, walkOpts(lt, 18), { walkAmp: 0.9 }));
      for (let i = 0; i < 3; i++) drawGuard(ctx, lerp(300, 1300, seg(l, 0.5 + i * 0.15, 2.3)) - i * 60, lerp(690, 760, f), 0.36, { t: lt, walk: lt * 16 + i, run: true, expr: 'angry', spearAngle: 0.9 });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      return;
    }
    // barn interior
    const l = lt - 10.2;
    const pOpen = easeOutBack(seg(l, 6.4, 7.4)) * (1 - easeIn(seg(l, 8.6, 9.2)));
    camera(ctx, 960, 560, kf(l, [[0, 1.0], [4, 1.0], [6, 1.12], [8, 1.2], [12.8, 1.2]]), 0, pOpen > 0.2 ? 8 : 0, lt);
    bgBarn(ctx, lt);
    // hero dives into the hay
    const dive = seg(l, 0, 0.6);
    if (l < 0.6) {
      drawHero(ctx, lerp(300, 900, dive), 900 - Math.sin(dive * Math.PI) * 260, 0.95, { t: lt, lean: dive * 1.6, eyes: { type: 'wide', lx: 1 }, armL: [2.9, 0], armR: [2.9, 0], hairUp: 1 });
    }
    hayBale(ctx, 700, 900, 260, 150); hayBale(ctx, 1150, 900, 260, 150);
    hayBale(ctx, 930, 760, 260, 140);
    // hay pile hiding spot
    ctx.beginPath(); ctx.moveTo(760, 920); ctx.quadraticCurveTo(930, 560, 1100, 920); ctx.closePath(); fillStroke(ctx, '#e8c35a', 7);
    ctx.strokeStyle = 'rgba(150,100,20,0.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const a = hash(i) * Math.PI, r = 60 + hash(i * 2) * 120; ctx.beginPath(); ctx.moveTo(930 + Math.cos(a) * r * 0.8, 900 - Math.sin(a) * r); ctx.lineTo(930 + Math.cos(a) * r * 0.8 + 16, 900 - Math.sin(a) * r - 10); ctx.stroke(); }
    // glowing eyes peeking from the hay (blinking)
    const vanish = seg(l, 8.0, 8.8);
    if (l > 1.2 && vanish < 1) {
      ctx.save(); ctx.translate(930 + Math.sin(lt * 0.8) * 4, 760); ctx.globalAlpha = 1 - vanish;
      const look = l > 2.6 && l < 6 ? Math.sin((l - 2.6) * 1.8) : 0;
      drawHeroEyes(ctx, { t: lt, eyes: { type: l > 6.4 ? 'wide' : 'normal', lx: look, size: 0.75 } }, 74, lt);
      ctx.restore();
    }
    // hay explosion on landing
    if (l > 0.5 && l < 2) for (let i = 0; i < 20; i++) { const p = seg(l, 0.5, 2); const a = Math.PI + hash(i) * Math.PI; const r = easeOut(p) * (200 + hash(i * 3) * 200);
      ctx.save(); ctx.translate(930 + Math.cos(a) * r, 760 + Math.sin(a) * r + p * p * 300); ctx.rotate(i + l * 5); line(ctx, -14, 0, 14, 0, 4, '#e8c35a'); ctx.restore(); }
    // guards burst in
    if (l > 2) {
      const gin = seg(l, 2, 3.2);
      [[lerp(-200, 260, gin), 0], [lerp(-400, 1540, gin), 1]].forEach(([gx, i]) => drawGuard(ctx, gx, 900, 0.9, { t: lt, walk: gin < 1 ? lt * 12 : 0, expr: l > 6.4 ? 'calm' : 'angry', flip: i === 1 && gin >= 1, spearAngle: 0.2 }));
    }
    // portal swallowing the hay pile
    portal(ctx, 930, 760, 230, lt, pOpen);
    if (pOpen > 0.1) energyBolts(ctx, 930, 760, 300 * pOpen, lt, 8);
    // floating hay afterward
    if (l > 8.6) for (let i = 0; i < 16; i++) { const p = seg(l, 8.6, 12.8); ctx.save(); ctx.translate(800 + hash(i) * 260 + Math.sin(l * 2 + i) * 30, 500 + hash(i * 2) * 200 + p * 300); ctx.rotate(Math.sin(l * 3 + i)); line(ctx, -14, 0, 14, 0, 4, '#e8c35a'); ctx.restore(); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (l < 1.2) popText(ctx, l, 0.5, 1.4, W / 2, 300, 'FWOOMP!', 110, '#ffd400');
    sayAt(ctx, lt, 14.6, 16.4, 1540, 680, 'Where did he go?!', { dy: -200 });
    sayAt(ctx, lt, 17.2, 18.4, 260, 680, 'WITCHCRAFT!!', { dy: -200, shout: true, size: 52 });
    flash(ctx, seg(lt, 18.9, 19.2) * (1 - seg(lt, 19.2, 19.8)), '160,230,255');
    sayAt(ctx, lt, 20.0, 22.4, 1540, 680, '...We tell NO ONE about this.', { dy: -200 });
    flash(ctx, seg(lt, 22.4, 23), '255,255,255');
  }
});

// ===== 7. THE TWIST =====
SCENES.push({
  id: 'twist', dur: 27, music: [[0, 'chill'], [10.0, 'none'], [10.2, 'heartbeat'], [19.4, 'mystery']],
  sfx: [[0.5, 'yawn'], [3.0, 'blip'], [5.2, 'blip'], [6.4, 'sparkle'], [10.0, 'record_scratch'], [12.0, 'sting_soft'], [19.4, 'sting'], [24.4, 'boom']],
  draw(ctx, lt) {
    if (lt < 15.6) {
      let z = kf(lt, [[0, 1.0], [7, 1.1], [10, 1.15], [10.1, 1.5], [15.6, 1.9]]);
      let cx = kf(lt, [[0, 950], [10, 950], [10.1, 980], [15.6, 1010]]);
      let cy = kf(lt, [[0, 540], [10, 560], [10.1, 470], [15.6, 470]]);
      camera(ctx, cx, cy, z);
      bgLivingRoom(ctx, lt);
      sofaBack(ctx);
      const wake = seg(lt, 0.4, 1.6), sitUp = easeOutBack(seg(lt, 1.6, 2.4));
      let o = { t: lt, sit: 1, eyes: { type: 'closed' } };
      if (lt < 2.4) {
        // lying on the sofa, waking up
        o.lean = lerp(-1.35, 0, sitUp); o.eyes = { type: lt < 1.0 ? 'closed' : 'half', lx: 0 }; o.armL = [2.6, 0.4]; o.armR = [2.4, 0.6];
      } else if (lt < 5.2) {
        o.eyes = { type: 'normal', lx: Math.sin((lt - 2.4) * 2.2), ly: 0 }; o.armR = [0.5, 0.8];
      } else if (lt < 10.0) {
        o.armR = [0.55, 1.75]; o.eyes = { type: 'happy' }; o.phone = { scr: { mode: 'home', battery: 87, signal: true, wifi: true } };
        if (lt > 8) { o.eyes = { type: 'smile', lx: 0.7, ly: 0.7 }; o.phone.scr = { mode: 'feed', t: lt, battery: 87 }; }
      } else {
        // freeze
        o.armR = [0.55, 1.75]; o.phone = { scr: { mode: 'selfie', battery: 87, signal: true, wifi: true, drawPhoto: drawSelfie }, w: 40, h: 72 };
        o.eyes = { type: lt < 11 ? 'normal' : 'tiny', lx: 0.7, ly: 0.7 }; o.hairUp = seg(lt, 11, 12);
        o.legL = 0; o.legR = 0;
      }
      drawHero(ctx, 940, lt < 2.4 ? lerp(700, 728, sitUp) : 728, 1.15, o);
      sofaFront(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (lt > 0.4 && lt < 1.6) { const [sx, sy] = toScreen(760, 600); emote(ctx, sx, sy, 'zz', 1 - wake); }
      sayAt(ctx, lt, 3.0, 5.0, 940, 450, 'Huh? I\'m... home? It was all just a DREAM?!', { dx: -300, dy: -120 });
      phoneInsert(ctx, lt, 5.4, 7.6, { mode: 'home', battery: 87, signal: true, wifi: true }, { x: 1470, y: 560, s: 0.75, dim: false, rot: 0.05 });
      if (lt > 6.2 && lt < 7.6) { outlinedText(ctx, '87%  +  WI-FI!', 1470, 160, 80, '#4cd964', '#111', 14); }
      if (lt > 6.4 && lt < 9) for (let i = 0; i < 4; i++) { const [sx, sy] = toScreen(940 + Math.cos(lt * 2 + i * 1.6) * 200, 330 + Math.sin(lt * 2 + i) * 40); emote(ctx, sx, sy - (lt - 6.4) * 40, 'heart', 0.8); }
      sayAt(ctx, lt, 7.8, 9.8, 940, 450, 'Ahhh... sweet, sweet Wi-Fi.', { dx: -300, dy: -120 });
      if (lt > 10 && lt < 15.6) { const [sx, sy] = toScreen(1050, 420); sweatDrop(ctx, sx, sy + (lt - 11) * 12, 1.3 * seg(lt, 11, 11.5)); }
      if (lt > 10.0) { letterbox(ctx, seg(lt, 10, 11)); vignette(ctx, 0.6 * seg(lt, 10, 12)); }
      flash(ctx, 1 - seg(lt, 0, 1.0), '255,255,255');
      return;
    }
    if (lt < 21.4) {
      // FINAL SHOT part 1: close-up of the smartphone showing the prince's terrified face
      const l = lt - 15.6;
      ctx.fillStyle = '#0a0a12'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = radial(ctx, W / 2, H / 2, 900, [[0, 'rgba(90,110,200,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, H);
      ctx.save();
      const zz = lerp(1.0, 2.1, easeInOut(seg(l, 0, 5.8)));
      ctx.translate(W / 2, H / 2); ctx.scale(zz, zz); ctx.translate(-W / 2, -H / 2);
      // zoom targets the prince in the photo
      ctx.translate(lerp(0, -73, easeInOut(seg(l, 0, 5.8))), lerp(0, 24, easeInOut(seg(l, 0, 5.8))));
      phoneInsert(ctx, 10, 0, 20, { mode: 'selfie', battery: 87, signal: true, wifi: true, drawPhoto: drawSelfie }, { x: W / 2, y: 560, s: 1.25, dim: false });
      ctx.restore();
      letterbox(ctx, 1); vignette(ctx, 0.7);
      if (l > 3.8) { const a = seg(l, 3.8, 4.2); ctx.save(); ctx.globalAlpha = a; outlinedText(ctx, 'Photos · 1026 AD', W / 2, H - 150, 54, '#fff', '#111', 10); ctx.restore(); }
      flash(ctx, 1 - seg(l, 0, 0.3), '0,0,0');
      return;
    }
    // FINAL SHOT part 2: hero slowly turns toward the camera, mysterious zoom
    const l = lt - 21.4;
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#0b0f2a'], [1, '#1c0d2e']]); ctx.fillRect(0, 0, W, H);
    const zz = lerp(1.0, 2.6, easeIn(seg(l, 1.8, 5.0)));
    camera(ctx, 960, lerp(560, 330, easeIn(seg(l, 1.8, 5.0))), zz);
    ctx.fillStyle = radial(ctx, 960, 400, 700, [[0, 'rgba(80,120,255,0.35)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, -200, W, H + 400);
    const turn = easeInOut(seg(l, 0.3, 1.8));
    drawHero(ctx, 960, 1010, 1.55, { t: 0.5, rim: 'rgba(120,150,255,0.6)', eyes: { type: l > 2.2 ? 'half' : 'wide', lx: lerp(1, 0, turn), ly: lerp(0.6, 0, turn), blink: false }, headTilt: lerp(0.18, 0, turn), headX: lerp(14, 0, turn),
      armR: [0.55, 1.75], phone: { scr: { mode: 'selfie', battery: 87, drawPhoto: drawSelfie }, w: 40, h: 72 } });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    letterbox(ctx, 1); vignette(ctx, 0.75);
    // fade to black, "THE END...?"
    const end = seg(l, 3.4, 4.4);
    flash(ctx, end, '0,0,0');
    if (l > 4.0) {
      const a = seg(l, 4.0, 4.6);
      ctx.save(); ctx.globalAlpha = a;
      ctx.translate(W / 2, H / 2); ctx.scale(lerp(1.3, 1, easeOut(a)), lerp(1.3, 1, easeOut(a)));
      outlinedText(ctx, 'THE END', -60, 0, 160, '#fff', '#111', 20);
      ctx.save(); glow(ctx, '#ffffff', 40); outlinedText(ctx, '...?', 340, 0, 160, '#ffffff', '#111', 10); ctx.restore();
      ctx.restore();
    }
  }
});

// ===== END CARD =====
SCENES.push({
  id: 'endcard', dur: 7, music: [[0, 'outro']], sfx: [[0.3, 'sparkle'], [1.2, 'blip']],
  draw(ctx, lt) {
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#1b2a6b'], [1, '#3a1d6e']]); ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { circle(ctx, hash(i) * W, hash(i * 2) * H, 1 + hash(i * 3) * 2); ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * Math.abs(Math.sin(lt + i))})`; ctx.fill(); }
    camera(ctx, W / 2, H / 2, 1);
    const wave = Math.sin(lt * 7);
    drawHero(ctx, 420, 960, 1.4, { t: lt, eyes: { type: 'happy' }, armR: [2.6 + wave * 0.3, 0.3 + wave * 0.2], armL: [0.6, 1.6], phone: { hand: 'L', scr: { mode: 'home', battery: 87, signal: true, wifi: true } }, rim: NIGHT_RIM });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const a = easeOutBack(seg(lt, 0.2, 0.8));
    ctx.save(); ctx.translate(1180, 380); ctx.scale(a, a);
    outlinedText(ctx, 'WHAT WOULD YOU DO', 0, -60, 84, '#fff', '#111', 16);
    outlinedText(ctx, 'WITH A SMARTPHONE', 0, 40, 84, '#ffd400', '#111', 16);
    outlinedText(ctx, 'IN THE YEAR 1026?', 0, 140, 84, '#fff', '#111', 16);
    ctx.restore();
    if (lt > 1.2) bubble(ctx, 1180, 740, 'Tell me in the comments! 👇', { appear: seg(lt, 1.2, 1.5), size: 50 });
    flash(ctx, 1 - seg(lt, 0, 0.5), '0,0,0');
    flash(ctx, seg(lt, 6.2, 7), '0,0,0');
  }
});

// ------------------------------------------------------------
// timeline
let _acc = 0;
SCENES.forEach(s => { s.start = _acc; _acc += s.dur; });
const TOTAL = _acc;
function renderAt(ctx, T) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; noGlow(ctx);
  let sc = SCENES[SCENES.length - 1];
  for (const s of SCENES) if (T < s.start + s.dur) { sc = s; break; }
  const lt = Math.min(T - sc.start, sc.dur - 1e-6);
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  sc.draw(ctx, lt);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return sc;
}
function cueSheet() {
  const music = [], sfx = [];
  SCENES.forEach(s => {
    s.music.forEach(([t, style]) => music.push({ t: +(s.start + t).toFixed(3), style }));
    s.sfx.forEach(([t, name]) => sfx.push({ t: +(s.start + t).toFixed(3), name }));
  });
  return { total: TOTAL, fps: FPS, music, sfx, scenes: SCENES.map(s => ({ id: s.id, start: s.start, dur: s.dur })) };
}
