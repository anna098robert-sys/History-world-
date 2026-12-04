// ============================================================
// WHAT IF… You Met the Love of Your Life Twice?  — scenes
// Timed from TIMING (tools/tts.py). In a scene: L(k) = start of its k-th line, E(k) = end.
// ============================================================
'use strict';

let CUR_WHO = null;               // who is speaking right now (drives subtle "talking" motion)
const G = 905;                    // ground line for most shots

// ---------- helpers ----------
function shots(ctx, lt, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0]) k = i;
  ctx.save(); list[k][1](ctx, lt - list[k][0], lt); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  if (k > 0) flash(ctx, 1 - seg(lt - list[k][0], 0, 0.22), '0,0,0');
}
function caption(ctx, lt, t0, t1, x, y, text, size = 56, col = '#fff') {
  if (lt < t0 || lt > t1) return;
  const a = seg(lt, t0, t0 + 0.5) * (1 - seg(lt, t1 - 0.5, t1));
  ctx.save(); ctx.globalAlpha = a; outlinedText(ctx, text, x, y, size, col, '#111', size * 0.16); ctx.restore();
}
function talk(who, lt) {
  if (CUR_WHO !== who) return {};
  return { headY: -Math.abs(Math.sin(lt * 9)) * 3.5, headTilt: Math.sin(lt * 4.5) * 0.035 };
}
const THEO_SOFT = { lids: { normal: [0.68, 0.9] }, brows: { normal: [-0.26, -0.29, 0.06] } };
const TH = (ctx, x, y, s, o, lt) => drawHero(ctx, x, y, s, Object.assign({ t: lt, style: THEO_SOFT }, o, talk('theo', lt)));
const JU = (ctx, x, y, s, o, lt, style = JUNE) => drawHero(ctx, x, y, s, Object.assign({ t: lt, blinkSeed: 1.3, style }, o, talk('june', lt)));
const MX = (ctx, x, y, s, o, lt, style = MAX) => drawHero(ctx, x, y, s, Object.assign({ t: lt, blinkSeed: 2.1, style }, o, talk('max', lt)));
function heldSketch(c, hl, hr) { c.save(); c.translate((hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2 - 10); c.rotate(-0.15); rrect(c, -46, -34, 92, 64, 4); fillStroke(c, '#1b1b22', 5); rrect(c, -40, -28, 80, 52, 2); fillStroke(c, '#fbf6ea', 2); c.restore(); }
function heldUmbrella(scale = 0.75, rot = 0) { return (c, hl, hr) => umbrella(c, hr[0], hr[1] - 170 * scale, scale, rot); }
function rainLayer(ctx, t, n = 170, col = 'rgba(190,210,255,0.55)') { rain(ctx, t, n, col); }
function grade(ctx, col, a) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = col; ctx.globalAlpha = a; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function bars(ctx, a = 1) { letterbox(ctx, a); }
function phoneMsg(ctx, lt, from, text, x = W / 2, y = 560, s = 1) {
  const a = easeOutBack(seg(lt, 0, 0.4));
  ctx.save(); ctx.translate(x, y + (1 - a) * 700); ctx.scale(s, s);
  drawPhone(ctx, 0, 0, 360, 680, 0, { mode: 'home', battery: 64, signal: true, wifi: true, clock: '7:42' });
  rrect(ctx, -250, -150, 500, 230, 30); fillStroke(ctx, 'rgba(255,255,255,0.97)', 6, '#111');
  circle(ctx, -200, -100, 26); ctx.fillStyle = '#2d4a7a'; ctx.fill();
  ctx.fillStyle = '#111'; ctx.font = `700 40px ${FONT_BODY}`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(from, -160, -124);
  ctx.font = `400 36px ${FONT_BODY}`; wrapLines(ctx, text, 440).forEach((l, i) => ctx.fillText(l, -220, -60 + i * 44));
  ctx.restore();
}
function walk(lt, sp = 8) { return { walk: lt * sp, bob: -Math.abs(Math.sin(lt * sp)) * 8 }; }
function cake(c, hl, hr, t) {
  const x = (hl[0] + hr[0]) / 2, y = Math.min(hl[1], hr[1]) - 10;
  rrect(c, x - 60, y - 60, 120, 60, 10); fillStroke(c, '#fbe3ec', 5); rrect(c, x - 60, y - 66, 120, 14, 6); fillStroke(c, '#ff8fb5', 4);
  [-30, 0, 30].forEach(dx => { line(c, x + dx, y - 66, x + dx, y - 110, 4, '#ddd'); for (let i = 0; i < 6; i++) { const a = t * 20 + i; line(c, x + dx, y - 112, x + dx + Math.cos(a) * 20, y - 112 + Math.sin(a) * 20, 3, '#fff2a0'); } });
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = radial(c, x, y - 110, 200, [[0, 'rgba(255,220,140,0.45)'], [1, 'rgba(255,220,140,0)']]); circle(c, x, y - 110, 200); c.fill(); c.restore();
}
function guests(ctx, t, n, y, seed, run = 0) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * 1500 + 100 + run * (1400 - r() * 200), s = 0.55 + r() * 0.15;
    const st = { hair: [['M', -1.0, -0.1], ['Q', -1.05, -1.1, 0, -1.25], ['Q', 1.05, -1.1, 1.0, -0.1], ['Q', 0.6, -0.6, -0.6, -0.6]], hairCol: ['#2a1a1a', '#5a3a2a', '#1a1a2a', '#7a4a3a'][i % 4], rimRB: false,
      torso: (c, sh, hp, f, OL) => { rrect(c, -56, sh, 112, hp - sh + 10, 24); fillStroke(c, ['#7a5ab8', '#3a8a7a', '#c86a4a', '#4a6ab8'][i % 4], OL); },
      sleeve: ['#7a5ab8', '#3a8a7a', '#c86a4a', '#4a6ab8'][i % 4], sleeveFull: true, eyeFill: '#fff', lids: { normal: [0.8, 0.85] } };
    drawHero(ctx, x, y + (i % 2) * 20, s, { t: t + i, style: st, walk: run ? t * 12 + i : 0, eyes: { type: run ? 'happy' : 'normal', lx: Math.sin(i) } });
  }
}

// ============================================================
const SCENE_DEFS = {};

// ---------------- OPEN: the ring ----------------
SCENE_DEFS.open = {
  music: [[-1, 0, 'quartet']], sfx: [[-1, 0.2, 'thunder_far'], [0, 0, 'heartbeat'], [1, 2.6, 'heartbeat']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        const p = easeInOut(seg(l, 0.3, E(0) + 0.2));
        camera(c, lerp(905, 960, p), lerp(735, 560, p), lerp(4.2, 1.0, p));
        bgWedding(c, lt, 0.3);
        MX(c, 1180, 905, 0.95, { eyes: { type: 'happy', lx: -1 } }, lt, MAX_SUIT);
        const shake = Math.sin(lt * 31) * 1.2;
        TH(c, 780, 905, 0.95, { blazer: true, eyes: { type: 'normal', lx: 0.6, ly: 0.4 }, armR: [1.0, 1.2], headX: 0,
          holdItem: (cc, hl, hr) => ringBox(cc, hr[0] + 12 + shake, hr[1] - 26, 0.55, 0) }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.55); bars(c, 1);
      }],
      [L(1) - 0.3, (c, l) => {
        const d = E(1) - L(1) + 0.3;
        if (l < d * 0.45) {
          // the bride, backlit at the end of the aisle
          camera(c, 960, 640, 1.6);
          bgWedding(c, lt, 0.35);
          c.save(); c.filter = 'brightness(0.55)'; JU(c, 960, 1020, 0.8, { eyes: { type: 'normal' }, armL: [0.9, 1.3], armR: [0.9, 1.3],
            holdItem: (cc, hl, hr) => { circle(cc, (hl[0] + hr[0]) / 2, hl[1] - 10, 28); fillStroke(cc, '#ffb3c6', 4); line(cc, (hl[0] + hr[0]) / 2 - 10, hl[1] + 14, (hl[0] + hr[0]) / 2 + 14, hl[1] + 46, 6, '#ffcf3a'); } }, lt, JUNE_BRIDE); c.restore();
          c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.7); bars(c, 1);
        } else {
          camera(c, 780, 660, kf(l, [[d * 0.45, 2.4], [d, 2.8]]));
          bgWedding(c, lt, 0.4);
          TH(c, 780, 905, 0.95, { blazer: true, eyes: { type: 'sad', lx: 0.8 }, glowMul: lerp(1, 0.45, seg(l, d * 0.5, d)) }, lt);
          c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.7); bars(c, 1);
        }
      }]
    ]);
  }
};

// ---------------- TITLE ----------------
SCENE_DEFS.title = {
  music: [[-1, 0, 'title_piano']], sfx: [[-1, 0.0, 'whoosh_rev']],
  draw(ctx, lt) {
    ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, H);
    rainLayer(ctx, lt, 90, 'rgba(160,180,255,0.25)');
    const a = seg(lt, 0.3, 1.0);
    ctx.save(); ctx.globalAlpha = a;
    outlinedText(ctx, 'WHAT IF…', W / 2, 330, 80, '#ffd27a', '#111', 10);
    outlinedText(ctx, 'YOU MET THE LOVE', W / 2, 480, 118, '#fff', '#111', 18);
    outlinedText(ctx, 'OF YOUR LIFE TWICE?', W / 2, 620, 118, '#fff', '#111', 18);
    ctx.restore();
    const b = seg(lt, 1.4, 2.2);
    ctx.save(); ctx.globalAlpha = b; ctx.font = `90px ${FONT_TITLE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    glow(ctx, '#fff', 30); ctx.fillStyle = '#fff'; ctx.fillText('?', W / 2 - 40, 800); glow(ctx, '#ffc266', 30); ctx.fillStyle = '#ffd27a'; ctx.fillText('!', W / 2 + 40, 800); ctx.restore();
    flash(ctx, 1 - seg(lt, 0, 0.3), '0,0,0');
  }
};

// ---------------- BRIDGE: the meeting ----------------
SCENE_DEFS.bridge = {
  music: [[-1, 0, 'piano_curious']], sfx: [[-1, 0, 'rain'], [0, 6.0, 'wind'], [0, 7.2, 'umbrella'], [4, 1.6, 'laugh_f'], [7, 1.0, 'laugh_f']],
  draw(ctx, lt, L, E) {
    const gust = E(0) - 2.2;
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, kf(l, [[0, 900], [gust, 1000]]), 540, kf(l, [[0, 1.0], [gust, 1.15], [E(0), 1.2]]));
        bgBridge(c, lt, 'night');
        const catchT = gust + 1.1;
        const caught = l > catchT;
        TH(c, 1000, G, 1.0, { rim: 'rgba(255,190,110,0.5)', eyes: { type: l > gust ? 'wide' : 'normal', lx: l > gust ? -1 : 0.4, ly: l > gust ? -0.5 : 0.6 }, armL: caught ? [0.5, 0.6] : [0.9, 1.2], armR: caught ? [2.6, 0.2] : [0.9, 1.2],
          holdItem: caught ? (cc, hl, hr) => umbrella(cc, hr[0], hr[1] - 130, 0.75, 0.2 + Math.sin(lt * 6) * 0.05, 1, 1) : heldSketch }, lt);
        if (l > gust && !caught) { const f = seg(l, gust, catchT); umbrella(c, lerp(200, 1080, f), lerp(520, 640, f) - Math.sin(f * Math.PI) * 160, 0.75, f * 9, 1, 1); }
        if (l > gust + 0.6) JU(c, lerp(-200, 420, easeOut(seg(l, gust + 0.6, E(0) + 0.4))), G, 1.0, Object.assign({ eyes: { type: 'wide', lx: 1 }, armR: [2.2, 0.6] }, l < E(0) + 0.4 ? walk(lt, 10) : {}), lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt); rainSplashes(c, lt, 880, 1080, 30);
        caption(c, l, 0.4, 4.8, W / 2, 140, 'ONE YEAR EARLIER', 64, '#ffd27a');
        vignette(c, 0.5);
      }],
      [L(1), (c, l, lt0) => {
        const push = lt0 > L(5) ? 1.45 : 1.25;
        camera(c, 865, 640, kf(lt0, [[L(1), 1.45], [L(5) - 0.1, 1.55], [L(5), 1.7], [E(7), 1.8]]));
        bgBridge(c, lt, 'night');
        const laugh = (lt0 > E(4) - 0.2 && lt0 < L(5) + 0.4) || lt0 > E(7);
        JU(c, 720, G, 1.0, { rim: 'rgba(255,190,110,0.45)', eyes: { type: laugh ? 'happy' : (lt0 > L(5) ? 'smile' : 'normal'), lx: 1 }, armL: [0.4, 0.3], armR: lt0 > L(5) && lt0 < L(6) ? [2.0, 1.2] : [0.6, 0.9] }, lt);
        TH(c, 1010, G, 1.0, { rim: 'rgba(255,190,110,0.45)', eyes: { type: lt0 > L(6) ? 'half' : 'normal', lx: -1 }, armR: [2.6, 0.2], holdItem: (cc, hl, hr) => umbrella(cc, hr[0], hr[1] - 150, 0.85, -0.25 * seg(lt0, L(4), L(4) + 1)) }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt); rainSplashes(c, lt, 880, 1080, 30); vignette(c, 0.45);
      }]
    ]);
  }
};

// ---------------- NIGHT: one perfect night ----------------
SCENE_DEFS.night = {
  music: [[-1, 0, 'lofi_love'], [5, 0.1, 'none'], [6, 0, 'lofi_love'], [7, 0, 'piano_soft'], [11, 0, 'june_theme']],
  sfx: [[0, 0.3, 'sizzle_soft'], [0, 4.6, 'tram'], [6, 0, 'dryers'], [10, 0.4, 'heartbeat_soft'], [11, 0.3, 'pencil']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        const d = E(0);
        if (l < d * 0.55) {
          camera(c, 960, 600, kf(l, [[0, 1.1], [d * 0.55, 1.2]]));
          bgNoodle(c, lt);
          JU(c, 820, G, 1.0, { eyes: { type: 'happy' }, armR: [1.4, 1.4], armL: [0.4, 0.3] }, lt);
          TH(c, 1060, G, 1.0, { eyes: { type: 'smile', lx: -0.8 }, armL: [1.4, 1.4] }, lt);
          bowl(c, 940, 712, 0.75, '#d8b06a', lt);
          [[900, -0.4], [980, 0.4]].forEach(([x, r]) => { c.save(); c.translate(x, 660); c.rotate(r); line(c, 0, 0, 0, -70, 5, '#8a5a32'); c.restore(); });
          c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.45);
        } else {
          const p = seg(l, d * 0.55, d);
          camera(c, 960, 560, 1.0);
          bgTram(c, lt, easeIn(p) * 0.9);
          [[0, JU], [1, TH]].forEach(([i, fn]) => fn(c, 560 + i * 180 + p * 200, G, 0.9, Object.assign({ eyes: { type: 'happy' }, armL: [2.4, 0.4], armR: [0.8, 0.4] }, walk(lt + i, 12), { walkAmp: 0.8 }), lt));
          c.setTransform(1, 0, 0, 1, 0, 0); rainLayer(c, lt, 80); hSpeedLines(c, lt, -1, 'rgba(255,255,255,0.12)');
        }
      }],
      [L(1), (c, l, lt0) => {
        const close = lt0 > L(5) - 0.1;
        camera(c, close ? 1440 : 1460, close ? 580 : 560, close ? kf(lt0, [[L(5), 2.0], [E(5) + 2, 2.2]]) : kf(lt0, [[L(1), 1.25], [L(5), 1.35]]));
        bgLaundromat(c, lt);
        JU(c, 1420, 800, 0.95, { sit: 1, eyes: { type: close ? 'smile' : (lt0 > L(3) ? 'normal' : 'happy'), lx: 1 }, armR: lt0 < L(2) ? [2.7, 0.3] : [0.6, 1.4], armL: [0.6, 1.4] }, lt);
        TH(c, 1640, 800, 0.95, { sit: 1, eyes: { type: lt0 > L(2) && lt0 < L(3) ? 'half' : 'normal', lx: -1 }, armL: [0.6, 1.4], armR: [0.6, 1.4], glowMul: close ? 1.2 : 1 }, lt);
        if (lt0 < L(2)) { c.setTransform(1, 0, 0, 1, 0, 0); const n = Math.min(3, 1 + Math.floor(seg(lt0, L(1), E(1)) * 3.2)); caption(c, lt0, L(1) + 0.3, L(2), W / 2, 150, ['NO NAMES', 'NO NAMES · NO NUMBERS', 'NO NAMES · NO NUMBERS · NO SOCIAL MEDIA'][n - 1], 52, '#ffd27a'); }
        if (close) { c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.6); }
      }],
      [L(6), (c, l) => {
        camera(c, 960, 560, kf(l, [[0, 1.05], [8, 1.15]]));
        bgLaundromat(c, lt);
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,120,180,${0.08 + 0.05 * Math.sin(lt * 3)})`; c.fillRect(-500, -300, W + 1000, 1500); c.restore();
        const d = Math.sin(lt * 4.2);
        JU(c, 860 + Math.sin(lt * 1.4) * 40, G, 1.0, { eyes: { type: 'happy' }, armL: [1.8 + d * 0.6, 0.6], armR: [2.2 - d * 0.5, 0.4], legL: d * 0.3, legR: -d * 0.3, bob: -Math.abs(d) * 10, lean: d * 0.06 }, lt);
        TH(c, 1080 - Math.sin(lt * 1.4) * 40, G, 1.0, { eyes: { type: l > 4 ? 'happy' : 'worried', lx: -0.6 }, armL: [1.3 - d * 0.9, 1.2], armR: [0.6 + d * 0.9, -0.4], legL: -d * 0.5, legR: d * 0.2, bob: -Math.abs(d) * 6, lean: -d * 0.12 }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        for (let i = 0; i < 6; i++) musicNote(c, 760 + i * 80 + Math.sin(lt + i) * 30, 360 - ((lt * 60 + i * 50) % 220), 0.6, ['#ffd27a', '#ff8fb5', '#9fe8ff'][i % 3], Math.sin(lt * 2 + i) * 0.3);
      }],
      [L(7), (c, l, lt0) => {
        const near = lt0 > L(9) - 0.2;
        camera(c, 1530, near ? 520 : 560, near ? kf(lt0, [[L(9), 1.7], [E(10) + 1, 1.95]]) : 1.35);
        bgLaundromat(c, lt);
        JU(c, 1420, 800, 0.95, { sit: 1, eyes: { type: lt0 > L(10) ? 'smile' : 'normal', lx: 1 }, glowMul: near ? 1.25 : 1, headTilt: near ? 0.08 : 0 }, lt);
        TH(c, 1640, 800, 0.95, { sit: 1, eyes: { type: 'normal', lx: lt0 > L(9) ? -1 : -0.3, ly: lt0 < L(8) ? 0.6 : 0 }, armL: [0.9, 1.5], armR: [0.9, 1.5], holdItem: lt0 < L(9) ? heldSketch : null, glowMul: near ? 1.3 : 1 }, lt);
        if (lt0 > L(10)) for (let i = 0; i < 6; i++) sparkle(c, 1530 + Math.cos(lt + i) * 180, 420 + Math.sin(lt * 1.3 + i) * 60, 10, '#fff3c0', lt * 2);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, near ? 0.65 : 0.4);
      }],
      [L(11), (c, l) => {
        c.fillStyle = '#2b3a4a'; c.fillRect(0, 0, W, H);
        c.fillStyle = radial(c, W / 2, H / 2, 900, [[0, 'rgba(255,220,160,0.35)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, W, H);
        camera(c, 1060, 560, kf(l, [[0, 1.4], [6, 1.6]]));
        sketchbook(c, 960, 560, 1.6, -0.05, cc => juneSketch(cc, seg(l, 0, 1.2) * 0.4 + 0.6, seg(l, (E(11) - L(11)) * 0.55, (E(11) - L(11)) * 0.55 + 0.6)));
        // June's hand drawing the "!"
        const hp = seg(l, (E(11) - L(11)) * 0.45, (E(11) - L(11)) * 0.9);
        if (hp > 0 && hp < 1) { c.save(); c.translate(960 + (184 * 1.6) + 30, 560 + 118 * 1.6 - 20 - Math.sin(hp * 20) * 6); c.rotate(-0.6); line(c, 0, 0, 0, -120, 10, '#2a4aa0'); circle(c, 10, -60, 34); c.fillStyle = '#0b0b0d'; c.fill(); rrect(c, -10, -40, 50, 120, 20); c.fillStyle = JUNE_YEL; c.fill(); c.restore(); }
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.55);
      }]
    ]);
  }
};

// ---------------- SUNRISE: she leaves ----------------
SCENE_DEFS.sunrise = {
  music: [[-1, 0, 'june_theme']], sfx: [[-1, 0.2, 'birds'], [0, 1.6, 'pencil'], [0, 3.0, 'steps_soft']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        const d = L(1);
        camera(c, 920, 640, kf(l, [[0, 1.6], [d, 1.4]]));
        bgRooftopDawn(c, lt, seg(lt, 0, 12));
        const awake = l > 0.8, gone = seg(l, d * 0.72, d);
        TH(c, 820, 790, 1.0, { sit: 1, eyes: { type: 'closed' }, headTilt: 0.14, armL: [0.5, 1.2], armR: [0.5, 1.2] }, lt);
        umbrella(c, 640, 640, 0.6, -0.4);
        if (gone < 1) JU(c, lerp(1040, 1900, easeIn(gone)), lerp(790, G - 120, gone > 0 ? 1 : 0), 1.0, Object.assign({ sit: gone > 0 ? 0 : 1, eyes: { type: awake ? 'smile' : 'closed', lx: -1, ly: 0.4 }, headTilt: awake ? 0 : -0.25,
          armR: l > 1.4 && l < d * 0.6 ? [1.3, 1.6] : [0.5, 1.2], armL: [0.5, 1.2],
          holdItem: l > 1.4 && l < d * 0.6 ? (cc, hl, hr) => { cc.save(); cc.translate(hr[0], hr[1] - 10); rrect(cc, -24, -16, 48, 32, 3); fillStroke(cc, '#fbf9f2', 3, '#999'); cc.restore(); } : null }, gone > 0 ? walk(lt, 7) : {}), lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.4);
      }],
      [L(1), (c, l) => {
        camera(c, 820, 620, kf(l, [[0, 1.6], [8, 1.85]]));
        bgRooftopDawn(c, lt, 1);
        TH(c, 820, 790, 1.0, { sit: 1, eyes: { type: l < 1 ? 'half' : 'sad', lx: Math.sin(l * 1.5) }, armL: [0.5, 1.2], armR: [0.5, 1.2] }, lt);
        umbrella(c, 640, 640, 0.6, -0.4);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.45);
      }]
    ]);
  }
};

// ---------------- LAUNDRY: the clue ----------------
SCENE_DEFS.laundry = {
  music: [[-1, 0, 'pizzicato'], [2, 0, 'mystery_hit']], sfx: [[0, 0.4, 'zipper'], [0, 5.5, 'whoosh'], [1, 1.6, 'door'], [2, 0.3, 'washer'], [2, 1.0, 'paper'], [2, 2.0, 'sting_soft']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        camera(c, 960, 540, 1.05);
        bgApartment(c, lt);
        const d = E(0);
        const tx = kf(lt0, [[0, 500], [d * 0.6, 900], [L(1) + 0.4, 900], [E(1) + 0.4, 2300]], t => t);
        MX(c, 1560, G, 1.0, { eyes: { type: 'happy', lx: -1 }, armR: lt0 > L(1) ? [2.6 + Math.sin(lt * 10) * 0.3, 0.3] : [1.1, 1.6], holdItem: (cc, hl, hr) => { if (!(lt0 > L(1))) { cc.save(); cc.translate(hr[0], hr[1] - 26); iconCoffee(cc); cc.restore(); } } }, lt);
        TH(c, tx, G, 1.0, Object.assign({ eyes: { type: 'wide', lx: 1 }, armL: [0.5, 0.3], armR: [0.3, 0.1], holdItem: (cc, hl, hr) => { rrect(cc, hr[0] - 10, hr[1] - 10, 110, 150, 14); fillStroke(cc, '#3a6ab8', 6); } }, walk(lt, 13), { walkAmp: 0.7 }), lt);
        const th = seg(l, d * 0.62, d * 0.8);
        if (th > 0) { c.save(); c.translate(lerp(900, 1300, th), lerp(560, 840, th) - Math.sin(th * Math.PI) * 220); c.rotate(th * 6); rrect(c, -60, -40, 120, 80, 18); fillStroke(c, RED, 6); c.restore(); }
        rrect(c, 1230, 820, 180, 100, 20); fillStroke(c, '#d9b878', 6);
        c.setTransform(1, 0, 0, 1, 0, 0);
        caption(c, l, d * 0.75, d + 0.2, 560, 180, "I OWN SEVEN.", 64, '#fff');
      }],
      [L(2), (c, l) => {
        camera(c, kf(l, [[0, 1040], [1.6, 1080], [3.4, 1270]]), kf(l, [[0, 580], [1.6, 600], [3.4, 650]]), kf(l, [[0, 1.2], [1.6, 1.25], [3.4, 2.3]]));
        bgLaundryRoom(c, lt);
        const fall = seg(l, 0.7, 1.4);
        MX(c, 1300, G, 1.0, { eyes: { type: l > 1.6 ? 'wide' : 'normal', lx: l > 1.4 ? -0.2 : -1, ly: l > 1.4 ? 0.6 : 0.4 }, armL: l > 1.5 ? [1.4, 1.2] : [1.3, 0.4], armR: l > 1.5 ? [1.4, 1.2] : [1.2, 0.5],
          holdItem: (cc, hl, hr) => { if (l < 0.9) { rrect(cc, hl[0] - 20, hl[1] - 30, 100, 60, 16); fillStroke(cc, RED, 5); } if (l > 1.5) { cc.save(); cc.translate((hl[0] + hr[0]) / 2, hl[1] - 30); rrect(cc, -40, -28, 80, 56, 3); fillStroke(cc, '#fbf9f2', 3, '#999'); line(cc, -26, -8, 22, -8, 3, '#2a4aa0'); line(cc, -26, 6, 14, 6, 3, '#2a4aa0'); cc.restore(); } } }, lt);
        if (fall > 0 && l < 1.5) { c.save(); c.translate(1180 + Math.sin(fall * 9) * 30, lerp(760, 890, fall)); c.rotate(Math.sin(fall * 7) * 0.6); rrect(c, -22, -15, 44, 30, 2); fillStroke(c, '#fbf9f2', 3, '#999'); c.restore(); }
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, seg(l, 1.6, 2.4) * 0.6);
      }]
    ]);
  }
};

// ---------------- SEARCH ----------------
SCENE_DEFS.search = {
  music: [[-1, 0, 'cello_lonely']], sfx: [[-1, 0.2, 'plane'], [2, 0.1, 'buzz']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        // split screen: abroad / the bridge through the seasons
        c.save(); c.beginPath(); c.rect(0, 0, W / 2 - 6, H); c.clip();
        c.setTransform(1.15, 0, 0, 1.15, 480 - 1100 * 1.15, 540 - 600 * 1.15); bgHotel(c, lt);
        TH(c, 1020, 840, 1.0, { sit: 1, eyes: { type: 'normal', lx: 0.6, ly: 0.8 }, armR: [1.3 + Math.abs(Math.sin(lt * 8)) * 0.15, 1.2], armL: [1.2, 1.3] }, lt);
        c.restore();
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(W / 2 + 6, 0, W / 2, H); c.clip();
        const modes = ['autumn', 'night', 'snow'], d = E(0) + 1;
        const m = modes[Math.min(2, Math.floor(seg(l, 0, d) * 3))];
        c.setTransform(1.05, 0, 0, 1.05, W * 0.75 - 980 * 1.05, 540 - 600 * 1.05);
        bgBridge(c, lt, m);
        TH(c, 980, G, 1.0, { eyes: { type: 'sad', lx: Math.sin(lt * 0.8) }, armR: [0.3, 0.3], holdItem: (cc, hl, hr) => umbrella(cc, hr[0], hr[1] - 20, 0.45, 2.6) }, lt);
        if (m === 'night') { c.setTransform(1, 0, 0, 1, 0, 0); rainLayer(c, lt, 60); }
        c.restore();
        c.setTransform(1, 0, 0, 1, 0, 0); rrect(c, W / 2 - 6, 0, 12, H, 0); c.fillStyle = '#000'; c.fill();
        vignette(c, 0.4);
      }],
      [L(1), (c, l) => {
        camera(c, 960, kf(l, [[0, 560], [6, 600]]), kf(l, [[0, 1.0], [6, 1.15]]));
        bgBridge(c, lt, 'sunset');
        TH(c, 960, G, 1.0, { eyes: { type: 'sad', lx: 0.3, ly: -0.3 }, armR: [0.3, 0.3], holdItem: (cc, hl, hr) => umbrella(cc, hr[0], hr[1] - 20, 0.5, 2.6) }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.45);
        if (l > E(1) - L(1) + 0.9) { c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, W, H); phoneMsg(c, l - (E(1) - L(1) + 0.9), 'Max', 'Dinner tomorrow? I want you to meet someone. 😊', W / 2, 600, 1.0); }
      }]
    ]);
  }
};

// ---------------- DINNER: the reveal ----------------
SCENE_DEFS.dinner = {
  music: [[-1, 0, 'jazz_cafe'], [0, 3.0, 'none'], [1, 0, 'reveal_drone'], [3, 0, 'piano_sad']],
  sfx: [[-1, 0, 'restaurant'], [0, 3.4, 'heartbeat'], [1, 0.4, 'glass']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        const d = E(0);
        const turn = seg(lt0, d - 1.0, d + 0.6);
        camera(c, kf(lt0, [[0, 960], [d - 1, 960], [d + 1.2, 1180]]), 560, kf(lt0, [[0, 1.0], [d - 1, 1.05], [d + 1.2, 1.5]]));
        bgRestaurant(c, lt);
        TH(c, 760, 830, 0.95, { sit: 1, eyes: { type: turn > 0.5 ? 'wide' : 'happy', lx: 1 }, armL: [1.0, 1.4], armR: [1.0, 1.4] }, lt);
        MX(c, 1000, G, 1.0, { eyes: { type: 'happy', lx: turn > 0 ? 1 : -1 }, armR: [1.6, 0.4], armL: [0.4, 0.3] }, lt);
        if (turn > 0) JU(c, lerp(1500, 1260, easeOut(turn)), G, 1.0, { eyes: { type: turn > 0.8 ? 'wide' : 'normal', lx: -1 } }, lt);
        dinnerTable(c, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.4 + turn * 0.3);
      }],
      [L(1), (c, l, lt0) => {
        // close-ups: June / Theo
        const onJune = lt0 < L(2);
        bgRestaurant(c, lt); c.save(); c.filter = 'blur(6px)'; c.drawImage(c.canvas, 0, 0); c.restore();
        camera(c, onJune ? 1260 : 760, onJune ? 640 : 600, onJune ? kf(lt0, [[L(1), 2.6], [L(2), 2.8]]) : kf(lt0, [[L(2), 2.6], [E(2) + 0.9, 2.8]]));
        if (onJune) JU(c, 1260, G, 1.0, { eyes: { type: 'half', lx: -0.8 }, brows: 'half' }, lt);
        else {
          const slip = seg(lt0, L(2) - 0.2, L(2) + 0.4);
          TH(c, 760, 830, 0.95, { sit: 1, eyes: { type: lt0 < L(2) + 0.5 ? 'wide' : 'normal', lx: 1 }, glowMul: 0.8, armR: [1.2, 1.2],
            holdItem: (cc, hl, hr) => { cc.save(); cc.translate(hr[0] + 8, hr[1] - 20); cc.rotate(slip * 0.8); rrect(cc, -14, -36, 28, 50, 6); fillStroke(cc, 'rgba(220,240,255,0.6)', 4); cc.restore(); } }, lt);
        }
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.7); bars(c, 1);
      }],
      [L(3), (c, l) => {
        const d = E(3) - L(3);
        camera(c, l > d * 0.7 ? 1000 : 1000, l > d * 0.7 ? 520 : 600, l > d * 0.7 ? 2.4 : 1.15);
        bgRestaurant(c, lt);
        TH(c, 760, 830, 0.95, { sit: 1, eyes: { type: 'sad', lx: 0.3, ly: 0.8 }, glowMul: 0.6, armL: [1.0, 1.4], armR: [1.0, 1.4] }, lt);
        JU(c, 1260, 830, 0.95, { sit: 1, eyes: { type: 'half', lx: -0.2, ly: 0.8 } }, lt);
        MX(c, 1000, 830, 0.95, { sit: 1, eyes: { type: l > d * 0.7 ? 'normal' : 'happy', lx: l > d * 0.7 ? Math.sin(l * 2.5) : 0.5 }, armR: l > d * 0.7 ? [0.6, 1.4] : [1.9 + Math.sin(lt * 6) * 0.2, 0.4] }, lt);
        dinnerTable(c, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.5); bars(c, l > d * 0.7 ? 1 : 0);
      }]
    ]);
  }
};

// ---------------- MONTHS: jealousy ----------------
SCENE_DEFS.months = {
  music: [[-1, 0, 'indie_uneasy']], sfx: [[0, 0.5, 'laugh_group'], [1, 0, 'fridge']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, 950, 560, kf(l, [[0, 1.0], [6, 1.1]]));
        bgLivingRoom(c, lt); c.fillStyle = 'rgba(40,20,60,0.35)'; c.fillRect(-500, -300, W + 1000, 1500);
        sofaBack(c);
        MX(c, 760, 728, 1.0, { sit: 1, eyes: { type: 'happy' }, armL: [2.4, 0.4], armR: [0.8, 1.3] }, lt);
        JU(c, 960, 728, 1.0, { sit: 1, eyes: { type: Math.sin(l * 1.3) > 0.4 ? 'normal' : 'happy', lx: Math.sin(l * 1.3) > 0.4 ? 1 : -0.6 } }, lt);
        TH(c, 1170, 728, 1.0, { sit: 1, eyes: { type: 'half', lx: -0.4 }, glowMul: 0.7, armL: [0.8, 1.3], armR: [0.8, 1.3], holdItem: (cc, hl, hr) => { for (let i = 0; i < 3; i++) { cc.save(); cc.translate(hr[0] - 10 + i * 10, hr[1] - 30); cc.rotate(-0.3 + i * 0.2); rrect(cc, -16, -24, 32, 48, 4); fillStroke(cc, '#fff', 3); cc.restore(); } } }, lt);
        sofaFront(c);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.45);
      }],
      [L(1), (c, l, lt0) => {
        camera(c, 960, 520, kf(lt0, [[L(1), 1.3], [E(3), 1.5]]));
        bgLaundryRoom(c, lt); c.fillStyle = 'rgba(30,20,50,0.45)'; c.fillRect(-500, -300, W + 1000, 1500);
        // fridge with the "!" note
        rrect(c, 820, 260, 300, 640, 20); fillStroke(c, '#eef0f2', 7); line(c, 820, 520, 1120, 520, 6); line(c, 1090, 320, 1090, 460, 8, '#9aa1ad'); line(c, 1090, 560, 1090, 700, 8, '#9aa1ad');
        c.save(); c.translate(900, 380); c.rotate(-0.08); rrect(c, -40, -40, 80, 80, 4); fillStroke(c, '#ffd23f', 3); outlinedText(c, '!', 0, 4, 54, '#d4880f', '#ffd23f', 2); c.restore();
        MX(c, 620, G, 1.0, { eyes: { type: lt0 > L(3) ? 'half' : 'normal', lx: 1 }, brows: lt0 > L(3) ? 'angry' : 'normal', armL: [1.1, 1.6], armR: [0.3, 0.2] }, lt);
        TH(c, 1330, G, 1.0, { eyes: { type: 'normal', lx: -1, ly: lt0 > L(2) ? 0.6 : 0 }, armL: [0.3, 0.2], armR: [0.3, 0.2] }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.5);
      }],
      [L(4), (c, l) => {
        c.fillStyle = '#0b0a14'; c.fillRect(0, 0, W, H);
        c.fillStyle = radial(c, 1300, 420, 800, [[0, 'rgba(255,180,110,0.45)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, W, H);
        camera(c, 1000, 640, kf(l, [[0, 2.0], [5, 2.3]]));
        MX(c, 1000, G, 1.0, { eyes: { type: 'half', lx: 1, ly: 0.2 }, brows: 'determined', rimRB: false, rim: 'rgba(255,170,90,0.6)' }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.save(); c.fillStyle = vgrad(c, 0, H, [[0, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0.3)']]); c.beginPath(); c.rect(0, 0, W * 0.45, H); c.fill(); c.restore();
        vignette(c, 0.8); bars(c, 1);
      }]
    ]);
  }
};

// ---------------- ROOFTOP: the proposal ----------------
SCENE_DEFS.rooftop = {
  music: [[-1, 0, 'party_muffled'], [1, 0, 'rain_strings'], [8, 0, 'proposal_swell'], [9, 0.8, 'none']],
  sfx: [[-1, 0, 'thunder_far'], [-1, 0.6, 'rain'], [-1, 0.6, 'crowd_run'], [7, 1.0, 'door'], [8, 0.2, 'sparkler'], [8, 4.0, 'ringbox']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, 960, 520, 1.0);
        bgPartyRooftop(c, lt);
        guests(c, lt, 7, G, 5, seg(l, 0.4, L(1)));
        JU(c, 980 + seg(l, 0.6, 2) * 60, G, 0.95, { eyes: { type: 'normal', lx: 0.5 } }, lt);
        TH(c, 1260, G, 0.95, { eyes: { type: 'normal', lx: -1 } }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); rainLayer(c, lt, Math.floor(seg(l, 0.3, 1.5) * 170)); vignette(c, 0.4);
      }],
      [L(1), (c, l, lt0) => {
        const z = 1.35 + seg(lt0, L(1), L(8)) * 0.35;
        const cx = 1080, focusJ = CUR_WHO === 'june';
        camera(c, cx + (focusJ ? -40 : 40), 560, z);
        bgPartyRooftop(c, lt);
        const hurt = lt0 > L(5);
        JU(c, 980, G, 1.0, { eyes: { type: hurt ? 'sad' : (lt0 > L(3) ? 'worried' : 'half'), lx: 1 }, brows: hurt ? 'sad' : null, glowMul: hurt ? 0.8 : 1, armL: hurt ? [1.2, 1.9] : [0.4, 0.3], armR: [0.4, 0.3] }, lt);
        TH(c, 1200, G, 1.0, { eyes: { type: lt0 > L(6) ? 'sad' : (lt0 > L(4) ? 'worried' : 'normal'), lx: -1 }, armL: lt0 > L(4) && lt0 < L(5) ? [1.7 + Math.sin(lt * 8) * 0.2, 0.8] : [0.4, 0.3], armR: [0.4, 0.3] }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt, 120, 'rgba(190,210,255,0.35)'); grade(c, '#3a5aa8', 0.25); vignette(c, 0.55);
      }],
      [L(7) + 1.0, (c, l, lt0) => {
        // the door opens — Max with the cake, then the proposal
        const kneel = seg(lt0, L(8) - 0.2, L(8) + 0.8);
        camera(c, kf(lt0, [[L(7) + 1, 1240], [L(8), 1240], [E(8), 1120]]), 580, kf(lt0, [[L(7) + 1, 1.05], [L(8), 1.1], [E(8), 1.35]]));
        bgPartyRooftop(c, lt);
        c.save(); c.fillStyle = radial(c, 1610, 560, 420, [[0, 'rgba(255,220,150,0.6)'], [1, 'rgba(255,220,150,0)']]); c.fillRect(1100, 200, 1000, 800); c.restore();
        JU(c, 980, G, 1.0, { eyes: { type: lt0 > L(9) ? 'sad' : 'wide', lx: lt0 > L(9) - 1.6 && lt0 < L(9) ? -1 : 1 }, glowMul: lt0 > L(9) ? 0.7 : 1, armL: [1.4, 2.0], armR: [1.4, 2.0] }, lt);
        TH(c, 820, G, 1.0, { eyes: { type: 'sad', lx: lt0 > L(9) ? 0.4 : 1, ly: lt0 > L(9) ? 0.9 : 0 }, glowMul: 0.6 }, lt);
        MX(c, lerp(1610, 1260, seg(lt0, L(7) + 1, L(8))), G + 34 * kneel, 1.0, { sit: kneel, kneel: kneel > 0.5, lean: -0.08 * kneel, eyes: { type: kneel > 0 ? 'normal' : 'wide', lx: -1 }, glowMul: 1.1,
          armR: kneel > 0.5 ? [2.0, 0.1] : [1.2, 1.2], armL: kneel > 0.5 ? [0.4, 0.3] : [1.2, 1.2],
          holdItem: (cc, hl, hr) => { if (kneel < 0.3) cake(cc, hl, hr, lt); else ringBox(cc, hr[0] + 24, hr[1] - 14, 0.95, seg(lt0, L(8) + 3.6, L(8) + 4.2), 'ring', lt); } }, lt);
        if (kneel > 0.3) cake(c, [1420, G + 4], [1480, G + 4], lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt, 120, 'rgba(190,210,255,0.35)'); vignette(c, 0.5); bars(c, seg(lt0, L(9) - 0.5, L(9)));
      }]
    ]);
  }
};

// ---------------- CHOICE ----------------
SCENE_DEFS.choice = {
  music: [[-1, 0, 'piano_sparse']], sfx: [[-1, 0, 'rain_window'], [0, 4.0, 'buzz'], [1, 2.2, 'book_close']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, 700, 600, kf(l, [[0, 1.2], [9, 1.35]]));
        bgBedroomNight(c, lt);
        TH(c, 600, 800, 1.0, { sit: 1, eyes: { type: 'sad', lx: 0.3, ly: 0.9 }, glowMul: 0.7, armL: [0.9, 1.3], armR: [0.9, 1.3], holdItem: heldSketch, rim: 'rgba(120,140,255,0.4)' }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.6);
        if (l > 4.0) phoneMsg(c, l - 4.0, 'MAX', 'Be my best man? 🙏', 1450, 560, 0.85);
      }],
      [L(1), (c, l) => {
        c.fillStyle = '#1c1a34'; c.fillRect(0, 0, W, H);
        camera(c, 960, 560, 1.0);
        const close = easeInOut(seg(l, 2.2, 3.0));
        sketchbook(c, 960, 560, 1.6, 0, cc => { juneSketch(cc, 1, 1); });
        if (close > 0) { c.save(); c.translate(960 + 230 * 1.6, 560); c.scale(1.6, 1.6); const w = 460 * close; rrect(c, -w, -160, w, 320, 10); fillStroke(c, '#1b1b22', 7); c.restore(); }
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.6);
      }]
    ]);
  }
};

// ---------------- WEDDING: the twist ----------------
SCENE_DEFS.wedding = {
  music: [[-1, 0, 'quartet'], [1, 1.6, 'none'], [2, 0, 'reveal_drone'], [3, 0, 'confession'], [6, 0, 'walkout_swell']],
  sfx: [[-1, 0.2, 'thunder_far'], [1, 1.2, 'ringbox'], [2, 0.3, 'heartbeat'], [3, 0.2, 'gasp_crowd'], [6, 0.6, 'veil'], [6, 2.2, 'thunder_far'], [6, 2.4, 'rain']],
  draw(ctx, lt, L, E) {
    const arch = (c, juneStyle = JUNE_BRIDE, o = {}) => {
      bgWedding(c, lt, 0.6);
      JU(c, 1010, G, 0.95, Object.assign({ eyes: { type: 'normal', lx: 1 } }, o.june || {}), lt, juneStyle);
      drawHero(c, 1120, 840, 0.85, { t: lt, style: OFFICIANT, eyes: { type: 'normal', lx: -0.3 } });
      MX(c, 1230, G, 0.95, Object.assign({ eyes: { type: 'normal', lx: -1 } }, o.max || {}), lt, MAX_SUIT);
      TH(c, 780, G, 0.95, Object.assign({ blazer: true, eyes: { type: 'sad', lx: 1 }, glowMul: 0.7 }, o.theo || {}), lt);
    };
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, 1000, 600, kf(l, [[0, 1.0], [5, 1.15]]));
        arch(c);
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.5); bars(c, 1);
      }],
      [L(1), (c, l, lt0) => {
        // hands & the box
        const open = seg(lt0, L(1) + 1.2, L(1) + 2.0);
        const zoom = seg(lt0, L(2), L(2) + 0.8);
        camera(c, lerp(1010, 1150, zoom), lerp(700, 660, zoom), lerp(2.2, 5.2, easeInOut(zoom)));
        arch(c, JUNE_BRIDE, { theo: { armR: [1.5, 0.3] }, max: { armL: [1.4, 0.8], armR: [1.4, 0.8], holdItem: (cc, hl, hr) => ringBox(cc, (hl[0] + hr[0]) / 2, hl[1] - 30, 0.75, open, 'napkin', lt) } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (lt0 > L(2) + 0.6) { const a = seg(lt0, L(2) + 0.6, L(2) + 1.1); c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, W, H); napkin(c, W / 2, 520, 2.2, -0.04, true, 0.35); c.restore(); }
        vignette(c, 0.6); bars(c, 1);
      }],
      [L(3), (c, l, lt0) => {
        const toJune = lt0 > L(4) - 0.2;
        camera(c, toJune ? 1120 : 1230, 560, toJune ? kf(lt0, [[L(4), 1.9], [E(4), 2.1]]) : kf(lt0, [[L(3), 2.3], [E(3), 2.6]]));
        arch(c, JUNE_BRIDE, { max: { eyes: { type: 'sad', lx: toJune ? -1 : -0.6, ly: toJune ? 0 : 0.7 }, glowMul: 0.8, armR: toJune ? [1.3, 0.4] : [0.5, 0.8], armL: [0.5, 0.8],
          holdItem: toJune && lt0 > E(4) - 1 ? (cc, hl, hr) => napkin(cc, hr[0] - 30, hr[1] - 10, 0.22, 0.1, false) : null }, june: { eyes: { type: toJune ? 'worried' : 'wide', lx: 1 } } });
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.6); bars(c, 1);
      }],
      [L(5), (c, l) => {
        camera(c, 780, 640, kf(l, [[0, 2.6], [6, 2.9]]));
        arch(c, JUNE_BRIDE, { theo: { eyes: { type: 'wide', lx: 1 }, glowMul: 1.0 } });
        c.setTransform(1, 0, 0, 1, 0, 0); vignette(c, 0.6); bars(c, 1);
      }],
      [L(6), (c, l) => {
        // June lifts the veil and walks out alone
        const walkP = seg(l, 1.6, 5.2);
        camera(c, kf(l, [[0, 1010], [1.6, 1010], [5.2, 960]]), kf(l, [[0, 620], [5.2, 640]]), kf(l, [[0, 2.0], [1.6, 2.0], [5.2, 1.0]]));
        bgWedding(c, lt, 0.85);
        drawHero(c, 1120, 840, 0.85, { t: lt, style: OFFICIANT, eyes: { type: 'wide', lx: -0.5 } });
        MX(c, 1230, G, 0.95, { eyes: { type: 'sad', lx: -1, ly: 0.6 }, glowMul: 0.7 }, lt, MAX_SUIT);
        TH(c, 780, G, 0.95, { blazer: true, eyes: { type: 'wide', lx: 1 } }, lt);
        if (l > 1.0) { c.save(); c.globalAlpha = 0.7; ellipse(c, 1060, 640, 70, 26); c.fillStyle = '#fff'; c.fill(); c.restore(); }
        JU(c, lerp(1010, 960, walkP), lerp(G, 1250, easeIn(walkP)), lerp(0.95, 1.6, easeIn(walkP)), Object.assign({ eyes: { type: 'determined', lx: 0 }, armL: l < 1.4 ? [2.6, 0.6] : [0.4, 0.3], armR: l < 1.4 ? [2.6, 0.6] : [0.4, 0.3] }, walkP > 0 ? walk(lt, 6) : {}), lt, l > 1.0 ? JUNE_BRIDE_NOVEIL : JUNE_BRIDE);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt, Math.floor(seg(l, 2.0, 4.5) * 140)); vignette(c, 0.55); bars(c, 1);
      }]
    ]);
  }
};

// ---------------- FRIDAY: second first meeting ----------------
SCENE_DEFS.friday = {
  music: [[-1, 0, 'piano_waiting'], [2, 0, 'june_theme'], [9, 0, 'finale']],
  sfx: [[-1, 0.4, 'birds_evening'], [1, 4.0, 'rain'], [2, 0.0, 'umbrella'], [3, 1.4, 'laugh_f'], [4, 0.4, 'pen'], [6, 0.4, 'laugh_f'], [9, 2.0, 'umbrella_far']],
  draw(ctx, lt, L, E) {
    const dusk = c => { const a = seg(lt, L(1) - 1, L(2)); if (a > 0) { c.save(); c.globalAlpha = a * 0.75; c.fillStyle = vgrad(c, -300, 1100, [[0, '#1a1840'], [1, '#2a2050']]); c.fillRect(-500, -300, W + 1000, 1500); c.restore(); } };
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        camera(c, 960, kf(lt0, [[0, 560], [E(1), 600]]), kf(lt0, [[0, 1.0], [E(1), 1.25]]));
        bgBridge(c, lt, 'golden'); dusk(c);
        TH(c, 960, G, 1.0, { eyes: { type: lt0 > L(1) + 3 ? 'sad' : 'normal', lx: Math.sin(lt * 0.7) * 0.8 }, armL: [0.9, 1.2], armR: [0.9, 1.2], holdItem: heldSketch, rim: 'rgba(255,190,120,0.5)' }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        caption(c, lt0, 0.5, 4.5, W / 2, 140, 'ONE MONTH LATER', 64, '#ffd27a');
        caption(c, lt0, 1.5, 5.5, W / 2, 220, 'FRIDAY. SUNSET.', 52, '#fff');
        if (lt0 > L(1) + 4) rainLayer(c, lt, Math.floor(seg(lt0, L(1) + 4, E(1)) * 140));
        vignette(c, 0.45);
      }],
      [E(1) + 0.2, (c, l, lt0) => {
        const z = lt0 > L(4) && lt0 < L(5) + 0.4 ? 1.9 : (lt0 > L(7) ? 1.6 : 1.35);
        camera(c, lt0 > L(4) && lt0 < L(5) + 0.4 ? 1010 : 940, 560, z);
        bgBridge(c, lt, 'night');
        const handshake = lt0 > L(7) && lt0 < E(8) + 0.6;
        const write = lt0 > L(4) && lt0 < E(4) + 0.4;
        JU(c, 820, G, 1.0, { eyes: { type: lt0 > E(2) && lt0 < L(4) || lt0 > L(6) && lt0 < L(7) ? 'happy' : 'smile', lx: 1 }, glowMul: 1.2,
          armR: handshake ? [1.5, 0.2] : write ? [1.6, 0.7] : [2.7, 0.2], armL: [0.4, 0.3], holdItem: handshake || write ? null : (cc, hl, hr) => umbrella(cc, hr[0] + 60, hr[1] - 150, 0.9, 0.12) }, lt);
        TH(c, 1060, G, 1.0, { eyes: { type: lt0 > L(5) && lt0 < L(6) ? 'happy' : (lt0 > E(8) ? 'happy' : 'wide'), lx: -1 }, glowMul: 1.25,
          armL: handshake ? [1.5, 0.2] : write ? [1.4, 0.4] : [0.4, 0.3], armR: [0.4, 0.3] }, lt);
        if (write || handshake) umbrella(c, 940, 470, 0.95, 0.05);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt, 130, 'rgba(200,215,255,0.4)'); rainSplashes(c, lt, 880, 1080, 24);
        if (lt0 > L(4) + 0.6 && lt0 < E(4) + 1.6) { const a = seg(lt0, L(4) + 0.6, L(4) + 1.0) * (1 - seg(lt0, E(4) + 1.2, E(4) + 1.6)); c.save(); c.globalAlpha = a; rrect(c, 1180, 600, 560, 200, 30); fillStroke(c, 'rgba(0,0,0,0.6)', 5, '#fff');
          outlinedText(c, 'June · 555-0142', 1460, 700, 54, '#9fc2ff', '#111', 8); c.restore(); }
        vignette(c, 0.45);
      }],
      [L(9), (c, l) => {
        const d = E(9) - L(9) + 2;
        camera(c, kf(l, [[0, 900], [d, 960]]), kf(l, [[0, 620], [d, 520]]), kf(l, [[0, 1.5], [d, 0.85]]));
        bgBridge(c, lt, 'night');
        JU(c, 860, G, 1.0, { eyes: { type: 'happy' }, glowMul: 1.2, headTilt: 0.12, armR: [2.7, 0.2], holdItem: (cc, hl, hr) => umbrella(cc, hr[0] + 80, hr[1] - 150, 0.95, 0.15) }, lt);
        TH(c, 1020, G, 1.0, { eyes: { type: 'happy' }, glowMul: 1.2, headTilt: -0.1, armL: [1.2, 0.6] }, lt);
        // Max, far away, opens his umbrella and walks off
        const mx = 1560 + seg(l, 3.0, d) * 260;
        c.save(); c.globalAlpha = 0.85; MX(c, mx, G - 40, 0.55, Object.assign({ eyes: { type: l < 2.0 ? 'sad' : 'happy', lx: -1 }, glowMul: 0.8, armR: l > 2.0 ? [2.6, 0.2] : [0.3, 0.2],
          holdItem: l > 2.0 ? (cc, hl, hr) => { line(cc, hr[0], hr[1], hr[0], hr[1] - 160, 6, '#111'); cc.beginPath(); cc.arc(hr[0], hr[1] - 160, 130, Math.PI, 0); cc.closePath(); fillStroke(cc, '#2d4a7a', 6); } : null }, l > 3.0 ? walk(lt, 6) : {}), lt); c.restore();
        // city lights blink on
        c.setTransform(1, 0, 0, 1, 0, 0);
        rainLayer(c, lt, 110, 'rgba(200,215,255,0.35)');
        bokeh(c, Math.floor(seg(l, 0.5, 4) * 30), 77, ['rgba(255,210,140,A)', 'rgba(255,150,190,A)'], lt, 0, 640, 30, 0.3);
        vignette(c, 0.45);
      }]
    ]);
  }
};

// ---------------- END CARD ----------------
SCENE_DEFS.endcard = {
  music: [[-1, 0, 'end_piano']], sfx: [[-1, 2.0, 'chime']],
  draw(ctx, lt) { endCard(ctx, lt); flash(ctx, seg(lt, 7.6, 8.5), '0,0,0'); }
};

// ============================================================
// master timeline
const SCENES_RT = TIMING.order.map(id => {
  const [start, end] = TIMING.scenes[id];
  return { id, start, end, dur: end - start, lines: TIMING.lines.filter(l => l.scene === id), def: SCENE_DEFS[id] };
});
const TOTAL = TIMING.total;
const SUB_COL = { vo: '#ffffff', theo: '#ffffff', june: '#ffe08a', max: '#a8d4ff', officiant: '#e6e6e6' };
function balance2(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return [text];
  const words = text.split(' '); let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
    if (!best || m < best[0]) best = [m, [a, b]];
  }
  return best[1];
}
function drawSubtitles(ctx, T) {
  let chunk = null, who = 'vo';
  for (const l of TIMING.lines) for (const c of l.chunks) if (T >= c.t0 && T < c.t1 + 0.15) { chunk = c; who = l.who; }
  if (!chunk) return;
  ctx.save();
  ctx.font = `${who === 'vo' ? 'italic ' : ''}700 46px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = balance2(ctx, chunk.text, 1400);
  const w = Math.max(...lines.map(s => ctx.measureText(s).width)) + 60, h = lines.length * 60 + 26;
  const y = H - 70 - h / 2;
  rrect(ctx, W / 2 - w / 2, y - h / 2, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill();
  lines.forEach((s, i) => {
    const ly = y + (i - (lines.length - 1) / 2) * 60;
    ctx.lineWidth = 7; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, W / 2, ly);
    ctx.fillStyle = SUB_COL[who] || '#fff'; ctx.fillText(s, W / 2, ly);
  });
  ctx.restore();
}
function renderAt(ctx, T, subs = true) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; noGlow(ctx);
  CUR_WHO = null;
  for (const l of TIMING.lines) if (l.who && T >= l.start && T < l.start + l.dur) CUR_WHO = l.who;
  let sc = SCENES_RT[SCENES_RT.length - 1];
  for (const s of SCENES_RT) if (T < s.end) { sc = s; break; }
  const lt = Math.min(T - sc.start, sc.dur - 1e-6);
  const L = k => (sc.lines[k] ? sc.lines[k].start - sc.start : sc.dur), E = k => (sc.lines[k] ? sc.lines[k].start + sc.lines[k].dur - sc.start : sc.dur);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); sc.def.draw(ctx, lt, L, E); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; noGlow(ctx);
  flash(ctx, Math.max(1 - seg(lt, 0, 0.45), seg(lt, sc.dur - 0.4, sc.dur)), '0,0,0');
  if (subs) drawSubtitles(ctx, T);
  return sc;
}
function cueSheet() {
  const music = [], sfx = [];
  SCENES_RT.forEach(sc => {
    const at = (k, off) => +((k < 0 ? sc.start : sc.lines[k].start) + off).toFixed(3);
    (sc.def.music || []).forEach(([k, off, style]) => music.push({ t: at(k, off), style }));
    (sc.def.sfx || []).forEach(([k, off, name]) => sfx.push({ t: at(k, off), name }));
  });
  music.sort((a, b) => a.t - b.t); sfx.sort((a, b) => a.t - b.t);
  return { total: TOTAL, fps: FPS, music, sfx, speech: TIMING.lines.filter(l => l.sub).map(l => [l.start, l.start + l.dur]) };
}
