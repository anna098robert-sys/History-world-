// ============================================================
// AMORIELLE — "What If Your Crush Could Read Your Mind?!" — scenes
// ============================================================
'use strict';
let CUR_WHO = null;

function shots(ctx, lt, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0]) k = i;
  ctx.save(); list[k][1](ctx, lt - list[k][0], lt); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  if (k > 0) flash(ctx, 1 - seg(lt - list[k][0], 0, 0.2), '255,255,255');
}
function K(ctx, who, x, y, s, o, lt) {
  const opts = Object.assign({ t: lt }, o);
  if (CUR_WHO === who && !o.mouth) opts.mouth = 'talk';
  drawKid(ctx, who, x, y, s, opts);
}
function sitAt(ctx, who, x, deskY, s, o, lt, items = 0) {
  K(ctx, who, x, deskY + 150 * s, s, Object.assign({ armL: [1.05, 1.55], armR: [1.05, 1.55] }, o), lt);
  desk(ctx, x, deskY + 10 * s, s, items);
}
function walk(lt, sp = 7) { return { walk: lt * sp, bob: -Math.abs(Math.sin(lt * sp)) * 6 }; }
function headTop(x, y, s, who = 'boy') { return [x, y - 410 * s * KIDS[who].h]; }
// a thought bubble for the boy at world position, with optional waves to Emma's head
function boyThought(ctx, lt, t0, t1, bx, by, s, drawFn, emmaHead, opts = {}) {
  if (lt < t0 || lt > t1 + 0.3) return;
  const a = lt > t1 ? 1 - seg(lt, t1, t1 + 0.3) : seg(lt, t0, t0 + 0.35);
  const [hx, hy] = headTop(bx, by, s);
  const cx = hx + (opts.dx == null ? 170 : opts.dx) * s, cy = hy - (opts.dy == null ? 150 : opts.dy) * s;
  const w = (opts.w || 360) * s, h = (opts.h || 250) * s;
  thoughtBubble(ctx, cx, cy, w, h, a, [hx - cx + 20 * s, hy - cy + 10 * s], (c, ww, hh) => { c.save(); c.scale(ww / 360, ww / 360); drawFn(c, lt); c.restore(); }, lt);
  if (emmaHead && lt > t0 + (opts.waveDelay || 0.6)) mindWaves(ctx, cx + (emmaHead[0] > cx ? w * 0.45 : -w * 0.45), cy, emmaHead[0], emmaHead[1], lt, a);
}
function classroomPair(ctx, lt, boyO, emmaO) {
  bgClassroom(ctx, lt, { clock: [9, 20] });
  [420, 980, 1540].forEach((x, i) => desk(ctx, x, 520 + 7, 0.66, i + 1));
  sitAt(ctx, 'boy', 760, 760, 1.0, boyO, lt, 3);
  sitAt(ctx, 'emma', 1160, 760, 1.0, emmaO, lt, 2);
}

// ============================================================
const SCENE_DEFS = {};

SCENE_DEFS.teaser = {
  music: [[-1, 0, 'mystery_soft']], sfx: [[-1, 0.05, 'heartbeat']],
  draw(ctx, lt, L, E) {
    const boyShot = lt > L(1) - 0.08;
    camera(ctx, boyShot ? 870 : 1090, boyShot ? 560 : 580, boyShot ? kf(lt, [[L(1), 1.9], [L(1) + 0.35, 2.25]]) : kf(lt, [[0, 1.75], [E(0), 1.9]]));
    bgGates(ctx, lt);
    K(ctx, 'boy', 880, 940, 0.95, { expr: boyShot ? 'shocked' : 'shy', blush: 1, look: [1, 0], sweat: boyShot }, lt);
    K(ctx, 'emma', 1090, 940, 0.95, { expr: 'normal', look: [-1, 0], blush: 0.4 }, lt);
  }
};

SCENE_DEFS.hallway = {
  music: [[-1, 0, 'crush_pizz'], [2, 0, 'heartbeat_pad'], [3, 0, 'crush_pizz']],
  sfx: [[-1, 0.2, 'school_bell'], [2, 0.1, 'sparkle'], [3, 0.3, 'boing'], [3, 4.0, 'pop'], [4, 0.0, 'laugh_f'], [5, 0.1, 'record_scratch'], [7, 0.6, 'pop']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        const bx = kf(lt0, [[0, 200], [E(0), 760], [E(1), 860]], t => t);
        camera(c, bx + 200, 560, 1.15);
        bgHallway(c, lt);
        K(c, 'emma', 1420, 930, 0.95, { expr: 'normal', look: [-0.6, 0] }, lt);
        const awk = lt0 < E(0);
        K(c, 'boy', bx, 930, 0.95, Object.assign({ expr: awk ? 'worried' : 'determined', look: lt0 > L(1) ? [-1, 0] : [1, 0], sweat: awk,
          armL: awk ? [0.7 * Math.sin(lt * 7), 0.3] : [0.2, 0.15], armR: awk ? [0.7 * Math.sin(lt * 7), 0.3] : [0.2, 0.15] }, lt0 < E(1) ? walk(lt, awk ? 9 : 6) : {}, { walkAmp: awk ? 0.5 : 0.35 }), lt);
      }],
      [L(2), (c, l) => {
        c.fillStyle = vgrad(c, 0, H, [[0, '#ffd1e2'], [1, '#e6cfff']]); c.fillRect(0, 0, W, H);
        camera(c, 960, 640, kf(l, [[0, 1.8], [2, 2.0]]));
        K(c, 'emma', 960, 1000, 1.0, { expr: 'happy', look: [0, 0], blush: 0.4 }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); comicMark(c, W / 2, 330, 'sparkles', lt, 2.0);
      }],
      [L(3), (c, l, lt0) => {
        const close = lt0 < L(4);
        camera(c, close ? 900 : 1050, close ? 560 : 560, close ? 1.45 : 1.25);
        bgHallway(c, lt);
        const leave = seg(lt0, E(6) - 0.4, E(6) + 2.2);
        K(c, 'emma', lerp(1280, 1900, easeIn(leave)), 930, 0.95, Object.assign({ expr: lt0 > L(4) && lt0 < L(5) ? 'laugh' : 'happy', blush: 0.4, look: [-1, 0], armL: lt0 > L(4) && lt0 < L(5) ? [2.2, 2.2] : [0.2, 0.15], armR: lt0 > L(6) && lt0 < E(6) + 0.4 ? [2.6 + Math.sin(lt * 12) * 0.2, 0.3] : [0.2, 0.15] }, leave > 0 ? walk(lt, 6) : {}), lt);
        K(c, 'boy', 860, 930, 0.95, { expr: lt0 > L(5) ? (lt0 > L(7) ? 'worried' : 'shocked') : 'shy', blush: lt0 < L(5) ? 1 : 0.6, look: [1, 0], sweat: lt0 > L(7) }, lt);
        const tp = L(3) + (E(3) - L(3)) * 0.55;
        boyThought(c, lt0, tp, E(3) + 0.2, 860, 930, 0.95, thToothpaste, [1280, 540], { dx: 150, dy: 70, w: 320, h: 220 });
        boyThought(c, lt0, L(7), E(7) + 0.4, 860, 930, 0.95, thToothpaste, null, { dx: -170, dy: 70, w: 320, h: 220 });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (lt0 < L(3) + 2.2) { const [sx, sy] = toScreen(860, 520); comicMark(c, sx + 120, sy - 40, '!?', lt, 1.0); comicMark(c, sx, sy + 40, 'burst', lt, 1.4); }
      }]
    ]);
  }
};

SCENE_DEFS.title = {
  music: [[-1, 0, 'crush_theme']], sfx: [[-1, 0.2, 'sparkle'], [-1, 1.2, 'heartbeat']],
  draw(ctx, lt) {
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#ffd1e2'], [0.5, '#e6cfff'], [1, '#c9d8ff']]); ctx.fillRect(0, 0, W, H);
    floatingHearts(ctx, lt, 22, 80, W - 80, H + 60);
    ctx.save(); ctx.globalAlpha = seg(lt, 0.1, 0.6); glow(ctx, '#ff7fb0', 20); outlinedText(ctx, 'AMORIELLE', W / 2, 110, 54, '#ff4f9a', '#fff', 8); ctx.restore();
    const a = easeOutBack(seg(lt, 0.2, 0.9));
    ctx.save(); ctx.translate(W / 2, 360); ctx.scale(a, a);
    outlinedText(ctx, 'WHAT IF YOUR CRUSH', 0, -40, 110, '#2f4fc4', '#fff', 18);
    outlinedText(ctx, 'COULD READ YOUR MIND?!', 0, 100, 110, '#ff4f7a', '#fff', 18);
    ctx.restore();
    const up = easeOutBack(seg(lt, 0.8, 1.6));
    drawKid(ctx, 'boy', 330, 1320 - up * 200, 1.35, { t: lt, expr: 'shocked', look: [1, 0] });
    drawKid(ctx, 'emma', 1590, 1320 - up * 200, 1.35, { t: lt, expr: 'smug', look: [-1, 0] });
    thoughtBubble(ctx, 560, 640, 260, 170, seg(lt, 1.6, 2.0), [-140, 140], (c) => { c.scale(0.7, 0.7); heartShape(c, 0, 0, 50, '#ff4f7a'); }, lt);
    if (lt > 2.2) mindWaves(ctx, 700, 640, 1400, 700, lt, seg(lt, 2.2, 2.6));
  }
};

SCENE_DEFS.classroom = {
  music: [[-1, 0, 'crush_lofi']], sfx: [[1, 0.5, 'sparkle'], [2, 0.0, 'whoosh'], [3, 0.0, 'boing'], [6, 0.3, 'pop']],
  draw(ctx, lt, L, E) {
    const who = CUR_WHO;
    const closeB = (lt > L(3) - 0.1 && lt < E(3) + 0.3), closeE = lt > L(2) - 0.1 && lt < E(2) + 0.2;
    camera(ctx, closeB ? 800 : (closeE ? 1120 : 960), closeB || closeE ? 560 : 600, closeB || closeE ? 1.75 : kf(lt, [[0, 1.05], [L(1), 1.2]]));
    const turned = lt > L(2) - 0.3 && lt < E(4);
    classroomPair(ctx, lt,
      { expr: lt > L(3) && lt < E(4) ? 'shocked' : (lt > L(1) && lt < L(2) ? 'love' : (lt > L(5) ? 'worried' : 'shy')), look: lt > L(5) ? [0.3, 0.8] : [1, 0], blush: 0.8, sweat: lt > L(3) && lt < E(4) },
      { expr: turned ? (lt > L(4) ? 'normal' : 'happy') : 'normal', look: turned ? [-1, 0] : [0, 1], headTilt: turned ? 0.06 : 0, blush: turned ? 0.4 : 0,
        armR: turned ? [1.05, 1.55] : [1.2, 1.1], holdItem: turned ? null : (c, hl, hr) => { c.save(); c.translate(hr[0], hr[1]); c.rotate(0.6); rrect(c, -5, -46, 10, 54, 3); fillStroke(c, '#ff7fb0', 3, INK); c.restore(); } });
    boyThought(ctx, lt, L(1) + 0.6, E(1) + 0.2, 760, 910, 1.0, thStrawberry, [1160, 560], { dx: -40, dy: 200 });
    boyThought(ctx, lt, L(6), E(6) + 0.4, 760, 910, 1.0, (c) => outlinedText(c, '???', 0, 6, 110, '#2f4fc4', INK, 14), null, { dx: -60, dy: 200 });
  }
};

SCENE_DEFS.mystery = {
  music: [[-1, 0, 'mystery_soft'], [3, 0, 'crush_pizz']],
  sfx: [[0, 1.0, 'detective'], [1, 3.4, 'sparkle'], [3, 0.5, 'pop'], [4, 0.0, 'laugh_f'], [4, 1.0, 'laugh_f'], [7, 0.2, 'record_scratch']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        const scratch = lt0 > E(1) + 0.2 && lt0 < E(1) + 1.6;
        camera(c, lt0 < L(1) ? 800 : 960, lt0 < L(1) ? 560 : 600, lt0 < L(1) ? kf(lt0, [[0, 1.3], [E(0), 1.8]]) : 1.2);
        classroomPair(c, lt, { expr: lt0 > L(2) ? 'smug' : 'determined', look: [1, 0], blush: 0.3 },
          { expr: scratch ? 'normal' : 'normal', look: [0, 1], armR: scratch ? [2.3, 2.35] : [1.05, 1.55] });
        boyThought(c, lt0, L(1) + 0.4, E(1) + 1.2, 760, 910, 1.0, (cc) => { ellipse(cc, 0, 10, 60, 70); fillStroke(cc, '#fbd9c2', 6, INK); cc.beginPath(); cc.arc(4, 20, 18, 0.2, Math.PI * 0.9); cc.lineWidth = 6; cc.strokeStyle = INK; cc.stroke(); for (let i = 0; i < 3; i++) line(cc, 70 + i * 16, -30 + i * 20, 96 + i * 16, -40 + i * 20, 6, '#ff4f7a'); }, [1160, 560], { dx: -40, dy: 200 });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (scratch) { const [sx, sy] = toScreen(1160, 520); comicMark(c, sx, sy - 120, '!?', lt, 0.9); }
      }],
      [L(3), (c, l, lt0) => {
        const laugh = lt0 > E(3) - 0.4 && lt0 < E(6);
        const zoomBoy = lt0 > L(7) - 0.1;
        camera(c, zoomBoy ? 780 : 960, zoomBoy ? 520 : 600, zoomBoy ? kf(lt0, [[L(7), 1.6], [E(7) + 1, 2.4]]) : 1.2, 0, laugh && lt0 < L(5) ? 5 : 0, lt);
        classroomPair(c, lt, { expr: zoomBoy ? 'shocked' : (lt0 > L(5) ? 'angry' : 'smug'), look: [1, 0], blush: 0.5, sweat: zoomBoy },
          { expr: laugh ? 'laugh' : 'happy', look: [-0.6, 0.3], blush: 0.6, armL: laugh ? [1.6, 2.2] : [1.05, 1.55], armR: laugh ? [1.6, 2.2] : [1.05, 1.55], headTilt: laugh ? Math.sin(lt * 16) * 0.06 : 0 });
        boyThought(c, lt0, L(3) + 0.2, L(5), 760, 910, 1.0, thElephant, [1160, 560], { dx: -40, dy: 210, w: 420, h: 280, waveDelay: 2.0 });
      }]
    ]);
  }
};

SCENE_DEFS.cafeteria = {
  music: [[-1, 0, 'crush_lofi'], [5, 0, 'crush_theme_soft'], [7, 0, 'crush_pizz']],
  sfx: [[2, 2.2, 'sparkle'], [3, 0.0, 'pop'], [5, 0.3, 'sparkle'], [5, 2.2, 'sparkle'], [5, 4.0, 'sparkle'], [7, 0.4, 'whoosh']],
  draw(ctx, lt, L, E) {
    const who = CUR_WHO;
    const cl = who === 'emma' && lt < L(5) ? [1150, 1.6] : (lt > L(7) ? [770, 1.7] : null);
    camera(ctx, cl ? cl[0] : 960, cl ? 600 : 620, cl ? cl[1] : (lt > L(5) ? 1.0 : 1.12));
    bgCafeteria(ctx, lt);
    const sit = seg(lt, L(1), L(1) + 1.4);
    const hide = lt > L(7) + 0.6;
    K(ctx, 'boy', 770, 1040, 1.0, { expr: hide ? 'shy' : (lt > L(4) - 0.3 && lt < L(5) ? 'shocked' : (lt > L(5) ? 'love' : (lt > L(2) ? 'shy' : 'determined'))), blush: lt > L(2) ? 1 : 0.4, look: [1, 0], sweat: lt > L(3) && lt < L(5),
      armL: hide ? [2.3, 2.45] : [1.05, 1.55], armR: hide ? [2.3, 2.45] : [1.05, 1.55] }, lt);
    if (sit > 0) K(ctx, 'emma', lerp(1700, 1150, easeOut(sit)), 1040, 1.0, Object.assign({ expr: lt > L(5) + 1 ? 'shy' : (lt > L(3) - 0.2 && lt < L(5) ? 'smug' : 'happy'), blush: lt > L(5) + 1 ? 1 : 0.4, look: [-1, 0], headTilt: lt > L(3) - 0.2 && lt < L(4) ? 0.15 : 0 }, sit < 1 ? walk(lt, 6) : {}), lt);
    lunchTable(ctx, 960, 900, 1.0);
    boyThought(ctx, lt, L(0) + 1.0, E(1), 770, 1040, 1.0, thBlank, null, { dx: -60, dy: 130, w: 320, h: 210 });
    boyThought(ctx, lt, L(2) + 1.6, E(2) + 0.2, 770, 1040, 1.0, (c, t) => { circle(c, 0, -10, 70); fillStroke(c, '#ffb3d1', 6, INK); circle(c, -30, -30, 40); c.fillStyle = '#ffd1e2'; c.fill(); line(c, 0, 50, 0, 120, 10, '#e8d8b8'); }, [1150, 640], { dx: -60, dy: 190 });
    // the fantasy: three dream bubbles
    const fs = [[thHands, -250, 210], [thMovie, 60, 300], [thPopcorn, 380, 190]];
    fs.forEach(([fn, dx, dy], i) => { const t0 = L(5) + i * 1.9; boyThought(ctx, lt, t0, E(6) + 0.2, 770, 1040, 0.85, fn, i === 2 ? [1150, 640] : null, { dx, dy, w: 340, h: 240 }); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (lt > L(5) + 1) glowHearts(ctx, lt, 6, W * 0.62, 360, 160);
  }
};

SCENE_DEFS.gates = {
  music: [[-1, 0, 'crush_theme_soft'], [5, 0, 'build']],
  sfx: [[-1, 0.3, 'steps'], [1, 0.0, 'pop'], [5, 0.2, 'heartbeat'], [6, 0.2, 'boing']],
  draw(ctx, lt, L, E) {
    const who = CUR_WHO;
    const close = lt > L(2) - 0.2;
    camera(ctx, close ? (who === 'emma' ? 1080 : (who === 'boy' ? 860 : 970)) : kf(lt, [[0, 760], [L(2), 960]]), close ? 590 : 600, close ? (who ? 1.6 : 1.35) : 1.05);
    bgGates(ctx, lt);
    const bp = seg(lt, 0, L(1) + 0.6);
    const stop = lt > L(1) + 0.3;
    K(ctx, 'boy', stop ? lerp(1300, 880, seg(lt, L(1) + 0.3, L(2))) : lerp(500, 1300, bp), 940, 0.95, Object.assign({ expr: lt > L(8) - 0.2 ? 'worried' : (lt > L(6) && lt < L(7) ? 'shocked' : (lt > L(5) ? 'shocked' : (stop ? 'shy' : 'worried'))), blush: stop ? 1 : 0.5,
      look: stop ? (lt > L(5) ? [1, 0] : [-1, 0.6]) : [1, 0], sweat: lt > L(2) && lt < L(4) }, !stop ? walk(lt, 9) : (lt < L(2) ? walk(lt, 6) : {})), lt);
    const ein = seg(lt, L(1) - 0.6, L(1) + 0.8);
    K(ctx, 'emma', lerp(1700, 1090, easeOut(ein)), 940, 0.95, { expr: lt > L(7) && lt < L(8) ? 'smug' : (lt > L(3) ? 'normal' : 'happy'), blush: lt > L(10) ? 0.7 : 0.4, look: [-1, 0], armR: lt > L(1) && lt < E(1) ? [2.4, 0.4] : [0.2, 0.15], armL: lt > L(3) && lt < E(5) ? [1.2, 2.0] : [0.2, 0.15] }, lt);
    boyThought(ctx, lt, L(4), E(4) + 0.3, 880, 940, 0.95, (c) => { outlinedText(c, 'TOO LATE', 0, 6, 70, '#e3262e', INK, 10); }, null, { dx: -130, dy: 150, w: 330, h: 200 });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (lt > L(5) && lt < L(6)) { const [sx, sy] = toScreen(880, 520); comicMark(ctx, sx, sy, '!?', lt, 1.0); }
  }
};

SCENE_DEFS.confession = {
  music: [[-1, 0, 'crush_theme']],
  sfx: [[2, 0.3, 'heartbeat'], [3, 2.5, 'sparkle'], [4, 0.0, 'laugh_f'], [8, 1.0, 'sparkle']],
  draw(ctx, lt, L, E) {
    const who = CUR_WHO;
    camera(ctx, who === 'emma' ? 1060 : (who === 'boy' ? 900 : 980), 590, who ? 1.65 : 1.45);
    bgGates(ctx, lt, 1.2);
    const hold = lt > L(8) + 1.2;
    K(ctx, 'boy', hold ? 925 : 900, 940, 0.95, { expr: lt > L(3) && lt < L(4) ? 'love' : (lt > L(2) && lt < L(3) ? 'surprised' : (lt > L(7) && lt < L(8) ? 'shy' : (lt > L(4) ? 'happy' : 'shy'))), blush: 1, look: [1, 0], armR: hold ? [1.0, -0.15] : [0.2, 0.15] }, lt);
    K(ctx, 'emma', hold ? 1045 : 1070, 940, 0.95, { expr: lt > L(2) && lt < L(3) ? 'shy' : (lt > L(4) - 0.1 && lt < L(5) ? 'laugh' : (lt > L(6) && lt < L(7) ? 'smug' : 'happy')), blush: lt > L(2) ? 1 : 0.6, look: [-1, 0], armL: hold ? [1.0, -0.15] : (lt < L(2) ? [1.2, 2.0] : [0.2, 0.15]) }, lt);
    boyThought(ctx, lt, L(3) + 2.2, E(3) + 0.3, 900, 940, 0.95, thWow, [1070, 560], { dx: -150, dy: 150, w: 320, h: 200 });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (lt > L(2) + 1) glowHearts(ctx, lt, 10, W / 2, 470, 380);
  }
};

SCENE_DEFS.walk = {
  music: [[-1, 0, 'crush_finale']], sfx: [[3, 0.0, 'pop'], [4, 0.0, 'record_scratch'], [5, 1.0, 'sparkle'], [7, 4.0, 'heartbeat']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        const frozen = lt0 > L(3) && lt0 < L(5) + 0.8;
        const pan = Math.min(lt0, L(3)) * 70 + (lt0 > L(5) + 0.8 ? (lt0 - L(5) - 0.8) * 70 : 0);
        const who = CUR_WHO;
        camera(c, who === 'emma' ? 1020 : (who === 'boy' ? 860 : 940), 580, who ? 1.6 : 1.15);
        bgSunsetStreet(c, lt, pan);
        const w = frozen ? {} : walk(lt, 5);
        K(c, 'boy', 825, 930, 0.95, Object.assign({ expr: lt0 > L(4) && lt0 < L(5) ? 'shocked' : (lt0 > L(5) + 0.6 ? 'love' : (lt0 > L(2) && lt0 < L(3) ? 'shy' : 'happy')), blush: 1, look: [1, 0], armR: [1.0, -0.15] }, w), lt);
        K(c, 'emma', 975, 930, 0.95, Object.assign({ expr: lt0 > L(3) && lt0 < L(4) ? 'happy' : (lt0 > L(5) ? 'happy' : 'shy'), blush: 0.9, look: [-1, 0], armL: [1.0, -0.15] }, w), lt);
        boyThought(c, lt0, L(2) + 1.0, L(3) + 0.1, 825, 930, 0.95, thRing, [975, 560], { dx: -170, dy: 160, w: 340, h: 230, waveDelay: 2.0 });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (lt0 > L(4) && lt0 < L(5)) { const [sx, sy] = toScreen(825, 520); comicMark(c, sx - 60, sy, '!?', lt, 1.0); }
        if (lt0 > L(5) + 1) floatingHearts(c, lt, 8, 700, 1300, 900);
      }],
      [L(6), (c, l) => {
        camera(c, 960, kf(l, [[0, 560], [8, 500]]), kf(l, [[0, 1.0], [8, 0.82]]));
        bgSunsetStreet(c, lt, 1900 + l * 30);
        c.save(); c.filter = 'brightness(0.4)';
        K(c, 'boy', 905, 760, 0.75, Object.assign({ expr: 'happy', armR: [1.0, -0.15] }, walk(lt, 4)), lt); K(c, 'emma', 1020, 760, 0.75, Object.assign({ expr: 'happy', armL: [1.0, -0.15] }, walk(lt, 4)), lt);
        c.restore();
        c.setTransform(1, 0, 0, 1, 0, 0);
        glowHearts(c, lt, 8, 960, 420, 260); floatingHearts(c, lt, 12, 500, 1400, 900);
      }]
    ]);
  }
};

SCENE_DEFS.endcard = {
  music: [[-1, 0, 'crush_end']], sfx: [[-1, 1.9, 'chime']],
  draw(ctx, lt) {
    if (lt < 4.0) {
      ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#2a1450'], [1, '#5a2a7a']]); ctx.fillRect(0, 0, W, H);
      floatingHearts(ctx, lt, 16, 80, W - 80, H + 80);
      const a = easeOutBack(seg(lt, 0.1, 0.6));
      ctx.save(); ctx.translate(W / 2, 420); ctx.scale(a, a);
      outlinedText(ctx, 'WOULD YOU WANT YOUR CRUSH', 0, -70, 96, '#ffffff', '#140a1e', 16);
      outlinedText(ctx, 'TO READ YOUR MIND? 💭', 0, 50, 104, '#ff6fb5', '#140a1e', 16);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = seg(lt, 0.9, 1.4); outlinedText(ctx, 'Tell us in the comments! 👇', W / 2, 700, 64, '#ffd84a', '#140a1e', 10); ctx.restore();
    } else endCardAmorielle(ctx, lt - 4.0);
  }
};

// ============================================================
const SCENES_RT = TIMING.order.map(id => { const [start, end] = TIMING.scenes[id]; return { id, start, end, dur: end - start, lines: TIMING.lines.filter(l => l.scene === id), def: SCENE_DEFS[id] }; });
const TOTAL = TIMING.total;
const SUB_COL = { vo: '#ffffff', boy: '#bcd2ff', emma: '#ffc6dd' };
function balance2(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return [text];
  const words = text.split(' '); let best = null;
  for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (!best || m < best[0]) best = [m, [a, b]]; }
  return best[1];
}
function drawSubtitles(ctx, T) {
  let chunk = null, who = 'vo';
  for (const l of TIMING.lines) for (const c of l.chunks) if (T >= c.t0 && T < c.t1 + 0.15) { chunk = c; who = l.who; }
  if (!chunk) return;
  ctx.save(); ctx.font = `${who === 'vo' ? 'italic ' : ''}700 46px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = balance2(ctx, chunk.text, 1400);
  const w = Math.max(...lines.map(s => ctx.measureText(s).width)) + 60, h = lines.length * 60 + 26, y = H - 70 - h / 2;
  rrect(ctx, W / 2 - w / 2, y - h / 2, w, h, 18); ctx.fillStyle = 'rgba(30,20,40,0.62)'; ctx.fill();
  lines.forEach((s, i) => { const ly = y + (i - (lines.length - 1) / 2) * 60; ctx.lineWidth = 7; ctx.strokeStyle = '#1a1020'; ctx.lineJoin = 'round'; ctx.strokeText(s, W / 2, ly); ctx.fillStyle = SUB_COL[who] || '#fff'; ctx.fillText(s, W / 2, ly); });
  ctx.restore();
}
function renderAt(ctx, T, subs = true) {
  // the scene is drawn offscreen at the (possibly frozen) story time, then the edit layer composes the frame
  const Ts = freezeTime(T);
  const sctx = sceneCanvas().getContext('2d');
  sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over'; sctx.filter = 'none'; noGlow(sctx);
  CUR_WHO = null; for (const l of TIMING.lines) if (l.who && l.who !== 'vo' && Ts >= l.start && Ts < l.start + l.dur) CUR_WHO = l.who;
  let sc = SCENES_RT[SCENES_RT.length - 1]; for (const s of SCENES_RT) if (Ts < s.end) { sc = s; break; }
  const lt = Math.min(Ts - sc.start, sc.dur - 1e-6);
  const L = k => (sc.lines[k] ? sc.lines[k].start - sc.start : sc.dur), E = k => (sc.lines[k] ? sc.lines[k].start + sc.lines[k].dur - sc.start : sc.dur);
  sctx.fillStyle = '#000'; sctx.fillRect(0, 0, W, H);
  sctx.save(); sc.def.draw(sctx, lt, L, E); sctx.restore();
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; noGlow(ctx);
  composeFrame(ctx, T, sc, lt);
  return sc;
}
function cueSheet() {
  const music = [], sfx = [];
  SCENES_RT.forEach(sc => { const at = (k, off) => +((k < 0 ? sc.start : sc.lines[k].start) + off).toFixed(3);
    (sc.def.music || []).forEach(([k, off, style]) => music.push({ t: at(k, off), style })); (sc.def.sfx || []).forEach(([k, off, name]) => sfx.push({ t: at(k, off), name })); });
  ED.sfx.forEach(e => sfx.push({ t: +e.t.toFixed(3), name: e.name }));
  music.sort((a, b) => a.t - b.t); sfx.sort((a, b) => a.t - b.t);
  return { total: TOTAL, fps: FPS, music, sfx, drops: ED.drops, speech: TIMING.lines.filter(l => l.sub).map(l => [l.start, l.start + l.dur]) };
}
