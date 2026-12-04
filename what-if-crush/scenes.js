// ============================================================
// "WHAT IF… My Crush Likes Me Back?" — scenes (timed from TIMING)
// ============================================================
'use strict';
let CUR_WHO = null;

function shots(ctx, lt, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (lt >= list[i][0]) k = i;
  ctx.save(); list[k][1](ctx, lt - list[k][0], lt); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  if (k > 0) flash(ctx, 1 - seg(lt - list[k][0], 0, 0.2), '255,255,255');
}
function caption(ctx, lt, t0, t1, x, y, text, size = 56, col = '#fff', stroke = INK) {
  if (lt < t0 || lt > t1) return;
  const a = seg(lt, t0, t0 + 0.35) * (1 - seg(lt, t1 - 0.35, t1));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const sc = lerp(0.85, 1, easeOutBack(seg(lt, t0, t0 + 0.4))); ctx.scale(sc, sc);
  outlinedText(ctx, text, 0, 0, size, col, stroke, size * 0.18); ctx.restore();
}
// kid helper: adds time, talking mouth for the current speaker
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
function heartbeat(ctx, x, y, s, t) { const p = 1 + Math.pow(Math.abs(Math.sin(t * 7)), 8) * 0.35; heartShape(ctx, x, y, 34 * s * p, '#ff4f7a'); }
function speedWhoosh(ctx, x, y, dir, t) { for (let i = 0; i < 5; i++) line(ctx, x - dir * (30 + i * 4), y - 40 + i * 20, x - dir * (110 + i * 10), y - 40 + i * 20, 5, 'rgba(255,255,255,0.8)'); }

// classroom layout
const ROWS = { back: { y: 520, s: 0.66 }, mid: { y: 650, s: 0.82 }, front: { y: 830, s: 1.0 } };
function classroom(ctx, lt, o = {}) {
  bgClassroom(ctx, lt, { clock: o.clock || [8, 47] });
  // back row: the boy (third desk from the right)
  [520, 880].forEach((x, i) => { desk(ctx, x, ROWS.back.y + 10 * ROWS.back.s, ROWS.back.s, i + 1); backpack(ctx, x + 70, ROWS.back.y + 120, 0.6, ['#5ac8fa', '#ffd23f'][i]); });
  sitAt(ctx, 'boy', 1240, ROWS.back.y, ROWS.back.s, o.boy || {}, lt, 3);
  if (o.noteOnDesk) note(ctx, 1240 + 30, ROWS.back.y - 6, 0.18, '', -0.2, 0);
  // middle row: empty
  [420, 980, 1540].forEach((x, i) => { desk(ctx, x, ROWS.mid.y + 10 * ROWS.mid.s, ROWS.mid.s, (i % 3) + 1); });
  // front row: Emma (third seat from the window)
  desk(ctx, 160, ROWS.front.y + 10, 1.0, 1);
  sitAt(ctx, 'emma', 700, ROWS.front.y, ROWS.front.s, o.emma || {}, lt, 2);
  desk(ctx, 1300, ROWS.front.y + 10, 1.0, 2);
}

// ============================================================
const SCENE_DEFS = {};

SCENE_DEFS.classroom = {
  music: [[-1, 0, 'crush_pizz'], [3, 0, 'heartbeat_pad'], [4, 0, 'crush_pizz']],
  sfx: [[-1, 0.3, 'school_bell'], [2, 2.2, 'whoosh'], [2, 2.6, 'pencil_tap'], [3, 0.2, 'heartbeat'], [4, 2.6, 'pop'], [4, 4.6, 'pop']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, kf(l, [[0, 960], [E(0), 1000]]), kf(l, [[0, 560], [E(0), 520]]), kf(l, [[0, 1.0], [E(0), 1.12]]));
        classroom(c, lt, { boy: { expr: 'shy', look: [-1, 1], blush: 0.4 }, emma: { expr: 'normal', look: [0, 0] } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (l < 3.2) { const a = seg(l, 0.3, 0.8) * (1 - seg(l, 2.7, 3.2)); c.save(); c.globalAlpha = a; rrect(c, 1360, 70, 360, 110, 30); fillStroke(c, '#fff', 6, INK); outlinedText(c, '8:47 AM', 1540, 126, 62, '#2f4fc4', '#fff', 6); c.restore(); }
      }],
      [L(1), (c, l) => {
        camera(c, 970, 600, 1.05);
        classroom(c, lt, { boy: { expr: 'shy', look: [-1, 1], blush: 0.6 }, emma: { expr: 'normal' } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        // dotted "research" line from the boy to Emma
        const p = seg(l, 0.4, 1.6), [bx, by] = toScreen(1240, 420), [ex, ey] = toScreen(700, 640);
        c.save(); c.setLineDash([14, 12]); c.lineWidth = 6; c.strokeStyle = '#ff4f7a'; c.beginPath(); c.moveTo(bx, by); c.lineTo(lerp(bx, ex, p), lerp(by, ey, p)); c.stroke(); c.restore();
        if (p >= 1) heartShape(c, ex + 40, ey - 150, 24, '#ff4f7a');
        caption(c, l, 0.6, E(1) - L(1) + 0.4, 1440, 760, '2 ROWS AHEAD', 54, '#ff4f7a', '#fff');
        caption(c, l, 2.0, E(1) - L(1) + 0.4, 360, 330, '3RD SEAT FROM THE WINDOW', 40, '#2f4fc4', '#fff');
        caption(c, l, (E(1) - L(1)) * 0.75, E(1) - L(1) + 0.4, 1440, 860, '(RESEARCH)', 46, '#fff', INK);
      }],
      [L(2), (c, l) => {
        const turn = seg(l, 1.4, 1.9), panic = l > 2.0;
        camera(c, panic ? kf(l, [[2.0, 1180], [2.5, 1240]]) : 960, panic ? kf(l, [[2.0, 520], [2.5, 430]]) : 600, panic ? kf(l, [[2.0, 1.2], [2.5, 2.4]]) : 1.05);
        classroom(c, lt, { boy: panic ? { expr: 'shocked', look: [0, 1], sweat: true, headTilt: 0.12, blush: 0.6, armR: [1.3, 1.2], holdItem: (cc, hl, hr) => { cc.save(); cc.translate(hr[0], hr[1] - 10); cc.rotate(0.6); rrect(cc, -6, -50, 12, 70, 3); fillStroke(cc, '#ffd23f', 3, INK); cc.restore(); } } : { expr: 'shy', look: [-1, 1], blush: 0.5 },
          emma: { expr: turn > 0.5 ? 'normal' : 'normal', look: [turn * 1, -turn], headTilt: -turn * 0.18 } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (panic) caption(c, l, 2.4, E(2) - L(2) + 0.4, W / 2, 180, 'SO INTERESTING. WOW. A PENCIL.', 58, '#ffd23f', INK);
      }],
      [L(3), (c, l) => {
        c.fillStyle = vgrad(c, 0, H, [[0, '#ffd1e2'], [1, '#ffb3cf']]); c.fillRect(0, 0, W, H);
        speedLines(c, W / 2, H / 2, lt, 40, 'rgba(255,255,255,0.4)', 420);
        camera(c, 960, 700, kf(l, [[0, 1.6], [4, 1.8]]));
        K(c, 'boy', 960, 1080, 1.0, { expr: 'shy', blush: 1, look: [0, -0.2] }, lt);
        heartbeat(c, 960, 860, 1.6, lt);
      }],
      [L(4), (c, l) => {
        c.fillStyle = vgrad(c, 0, H, [[0, '#cfe0ff'], [1, '#e8d8ff']]); c.fillRect(0, 0, W, H);
        camera(c, 960, 540, 1.0);
        K(c, 'boy', 420, 1040, 1.4, { expr: l > 4.5 ? 'sad' : 'worried', armR: [2.4, 2.3] }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        rrect(c, 880, 200, 880, 640, 40); fillStroke(c, '#fff', 8, INK);
        outlinedText(c, 'WORDS SAID TO EMMA', 1320, 280, 56, '#2f4fc4', '#fff', 8);
        const n = Math.min(11, Math.floor(seg(l, 0.6, 2.2) * 11.99));
        outlinedText(c, String(n), 1320, 420, 150, '#ff4f7a', INK, 12);
        caption(c, l, 2.8, 99, 1320, 600, '"sorry" × 4', 62, '#3a2418', '#fff');
        caption(c, l, 4.6, 99, 1320, 700, '"here" × 3', 62, '#3a2418', '#fff');
      }]
    ]);
  }
};

SCENE_DEFS.title = {
  music: [[-1, 0, 'crush_theme']], sfx: [[-1, 0.2, 'sparkle'], [-1, 1.0, 'heartbeat']],
  draw(ctx, lt) {
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#ffd1e2'], [1, '#c9d8ff']]); ctx.fillRect(0, 0, W, H);
    floatingHearts(ctx, lt, 22, 80, W - 80, H + 60);
    const a = easeOutBack(seg(lt, 0.2, 0.9));
    ctx.save(); ctx.translate(W / 2, 330); ctx.scale(a, a);
    outlinedText(ctx, 'WHAT IF…', 0, -110, 76, '#ff4f7a', '#fff', 12);
    outlinedText(ctx, 'MY CRUSH', 0, 10, 140, '#2f4fc4', '#fff', 20);
    outlinedText(ctx, 'LIKES ME BACK?', 0, 150, 120, '#ff4f7a', '#fff', 18);
    ctx.restore();
    const up = easeOutBack(seg(lt, 0.8, 1.6));
    drawKid(ctx, 'boy', 330, 1300 - up * 200, 1.35, { t: lt, expr: 'shy', look: [1, 0], blush: 0.8 });
    drawKid(ctx, 'emma', 1590, 1300 - up * 200, 1.35, { t: lt, expr: 'happy', look: [-1, 0], blush: 0.5 });
  }
};

SCENE_DEFS.note = {
  music: [[-1, 0, 'mystery_soft'], [3, 0, 'crush_pizz']],
  sfx: [[0, 0.2, 'steps'], [1, 2.4, 'paper'], [2, 0.3, 'paper'], [4, 0, 'boing'], [5, 0.4, 'detective']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, kf(l, [[0, 1000], [E(1), 1180]]), kf(l, [[0, 560], [E(1), 470]]), kf(l, [[0, 1.0], [E(1) - 1, 1.35], [E(1), 1.8]]));
        bgClassroom(c, lt, { clock: [8, 40] });
        [520, 880].forEach((x, i) => desk(c, x, ROWS.back.y + 7, ROWS.back.s, i + 1));
        const arrive = seg(l, 0.3, L(1) + 0.8);
        const sitting = arrive >= 1;
        if (!sitting) K(c, 'boy', lerp(1700, 1240, arrive), ROWS.back.y + 150 * ROWS.back.s + 10, ROWS.back.s, Object.assign({ expr: 'normal', look: [-1, 0] }, walk(lt, 8)), lt);
        else sitAt(c, 'boy', 1240, ROWS.back.y, ROWS.back.s, { expr: l > L(1) + 1.6 ? 'surprised' : 'normal', look: [0, 1] }, lt, 3);
        if (!sitting) desk(c, 1240, ROWS.back.y + 7, ROWS.back.s, 3);
        note(c, 1240 + 34, ROWS.back.y - 6, 0.2, '', -0.2, 0);
        [420, 980, 1540].forEach((x, i) => desk(c, x, ROWS.mid.y + 8, ROWS.mid.s, (i % 3) + 1));
      }],
      [L(2), (c, l) => {
        c.fillStyle = '#d8a868'; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) line(c, 0, i * 100 + 30, W, i * 100 + 50, 4, 'rgba(120,70,30,0.2)');
        note(c, W / 2, 520, 2.2, 'Nice hoodie :)', -0.06, seg(l, 0.2, 1.2));
        c.save(); c.translate(W / 2 + 440, 760); c.rotate(-0.6); rrect(c, -10, -120, 20, 140, 6); fillStroke(c, '#ffd23f', 4, INK); c.restore();
      }],
      [L(3), (c, l) => {
        c.fillStyle = vgrad(c, 0, H, [[0, '#f7ecd6'], [1, '#efdcbc']]); c.fillRect(0, 0, W, H);
        camera(c, 960, 640, kf(l, [[0, 1.5], [8, 1.65]]));
        const look = l > 3.4 && l < 6.0;
        K(c, 'boy', 960, 1000, 1.0, { expr: l < 3.4 ? 'surprised' : (look ? 'shy' : (CUR_WHO === 'boy' ? 'surprised' : 'shy')), look: look ? [0, 1] : [0.3, 0.6], blush: look ? 0.9 : 0.4,
          armR: [0.75, 1.3], armL: [0.75, 1.3], holdItem: (cc, hl, hr) => note(cc, 0, -150, 0.38, 'Nice hoodie :)', 0.05, 1) }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (look) { caption(c, l, 3.4, 6.0, 1500, 260, 'NOBODY. EVER.', 60, '#2f4fc4', '#fff'); }
      }],
      [L(5), (c, l) => {
        const d = E(5) - L(5);
        const toEmma = l > d * 0.62;
        camera(c, toEmma ? kf(l, [[d * 0.62, 900], [d, 720]]) : 1100, toEmma ? kf(l, [[d * 0.62, 640], [d, 680]]) : 560, toEmma ? kf(l, [[d * 0.62, 1.3], [d, 1.9]]) : 1.1);
        classroom(c, lt, { boy: { expr: 'determined', look: [Math.sin(l * 2.4), 0], armR: [1.5, 1.0], holdItem: (cc, hl, hr) => { circle(cc, hr[0], hr[1] - 30, 26); cc.lineWidth = 8; cc.strokeStyle = INK; cc.stroke(); cc.fillStyle = 'rgba(200,230,255,0.4)'; cc.fill(); line(cc, hr[0], hr[1] - 4, hr[0], hr[1] + 20, 8, '#8a5a32'); } },
          emma: { expr: toEmma ? 'happy' : 'normal', blush: toEmma ? 0.7 : 0, look: [0.4, 0] } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (toEmma) caption(c, l, d * 0.66, d + 0.4, W / 2, 180, '...IMPOSSIBLE.', 70, '#ff4f7a', '#fff');
      }]
    ]);
  }
};

SCENE_DEFS.mystery = {
  music: [[-1, 0, 'crush_lofi']],
  sfx: [[0, 3.5, 'whoosh'], [0, 5.5, 'whoosh'], [2, 0.2, 'laugh_f'], [3, 0.6, 'sparkle'], [7, 3.2, 'whoosh'], [7, 3.5, 'whoosh'], [8, 1.4, 'paper'], [8, 2.8, 'paper'], [8, 4.2, 'paper']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, kf(l, [[0, 900], [E(0), 1060]]), 560, 1.1);
        bgHallway(c, lt);
        const ep = seg(l, 0.6, 4.0);
        K(c, 'emma', lerp(1700, 1200, ep), 930, 0.95, Object.assign({ expr: 'happy', blush: 0.4, look: [-1, 0], armR: l > 2.4 && l < 4.0 ? [2.6 + Math.sin(lt * 12) * 0.2, 0.3] : [0.2, 0.15] }, ep < 1 ? walk(lt, 6) : {}), lt);
        const check = (l > 3.5 && l < 4.6) || (l > 5.5 && l < 6.6);
        K(c, 'boy', 760, 930, 0.95, { expr: check ? 'surprised' : 'shy', look: check ? [-1, -0.2] : [1, 0], headTilt: check ? -0.2 : 0, blush: check ? 0 : 0.6 }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        caption(c, l, 3.8, 5.2, 520, 220, 'CHECK #1', 56, '#2f4fc4', '#fff');
        caption(c, l, 5.8, E(0) + 0.3, 520, 300, 'CHECK #2', 56, '#ff4f7a', '#fff');
      }],
      [L(1), (c, l, lt0) => {
        camera(c, 980, 600, kf(lt0, [[L(1), 1.25], [E(6), 1.45]]));
        bgHallway(c, lt);
        const laugh = lt0 > L(2) - 0.2 && lt0 < L(4);
        K(c, 'boy', 780, 930, 0.95, { expr: lt0 > L(5) && lt0 < L(6) + 1 ? 'shocked' : (laugh ? 'happy' : 'normal'), blush: lt0 > L(4) ? 0.9 : 0.3, look: [1, 0], armR: lt0 < L(2) ? [2.0, 0.5] : [0.2, 0.15] }, lt);
        K(c, 'emma', 1180, 930, 0.95, { expr: laugh ? 'laugh' : (lt0 > L(6) ? 'smug' : 'happy'), blush: 0.5, look: [-1, 0], armL: laugh ? [2.2, 2.2] : [0.2, 0.15], armR: lt0 > L(4) && lt0 < L(5) ? [1.6, 0.6] : [0.2, 0.15] }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (lt0 < L(3) + 1) { const a = easeOutBack(seg(lt0, L(1) + 1.2, L(1) + 1.6)); c.save(); c.translate(1500, 330); c.scale(a, a); rrect(c, -130, -150, 260, 280, 30); fillStroke(c, '#fff', 6, INK); flamingo(c, -10, 0, 1.3); outlinedText(c, 'FLAMBOYANCE!', 0, 170, 36, '#ff4f7a', '#fff', 6); c.restore(); }
        caption(c, lt0, L(3) + 1.0, E(3) + 0.3, W / 2, 160, 'NOBODY LAUGHS AT MY FLAMINGO FACTS.', 52, '#fff', INK);
      }],
      [L(7), (c, l) => {
        const d = E(7) - L(7);
        const meet = l > d * 0.28 && l < d * 0.42;
        const away = l >= d * 0.42;
        camera(c, kf(l, [[0, 960], [d * 0.28, 980]]), 600, kf(l, [[0, 1.0], [d * 0.28, 1.05]]));
        classroom(c, lt, { clock: [10, 15], boy: { expr: away ? 'shy' : (meet ? 'surprised' : 'normal'), look: away ? [1, 1] : [-1, 0.9], blush: away ? 1 : 0, headTilt: away ? 0.25 : 0 },
          emma: { expr: away ? 'shy' : 'normal', look: away ? [-1, 0.6] : [1, -1], headTilt: away ? 0.25 : -0.15, blush: away ? 1 : 0.4 } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (meet) { const [bx, by] = toScreen(1240, 340), [ex, ey] = toScreen(700, 520); c.save(); c.setLineDash([10, 10]); c.lineWidth = 5; c.strokeStyle = '#ff4f7a'; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); c.restore(); heartShape(c, (bx + ex) / 2, (by + ey) / 2 - 20, 30, '#ff4f7a'); }
        if (away) { const [bx, by] = toScreen(1240, 300), [ex, ey] = toScreen(700, 470); speedWhoosh(c, bx, by, 1, lt); speedWhoosh(c, ex, ey, -1, lt); caption(c, l, d * 0.45, d + 0.3, W / 2, 140, 'WHIPLASH', 80, '#ffd23f', INK); }
      }],
      [L(8), (c, l) => {
        c.fillStyle = '#d8a868'; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 12; i++) line(c, 0, i * 100 + 30, W, i * 100 + 50, 4, 'rgba(120,70,30,0.2)');
        [['Cool drawing!', 520, 420, -0.12, 1.2], ['Your laugh\nis funny :)', 1320, 400, 0.1, 2.6], ['See you\ntomorrow!', 920, 760, -0.04, 4.0]].forEach(([tx, x, y, r, t0]) => {
          if (l < t0) return;
          const p = easeOutBack(seg(l, t0, t0 + 0.5));
          note(c, lerp(x, x, p), lerp(-300, y, p), 1.1, tx, r, seg(l, t0 + 0.3, t0 + 0.9));
        });
        caption(c, l, 5.0, E(8) - L(8) + 0.3, W / 2, 120, 'ALWAYS PURPLE INK.', 64, PURPLE, '#fff');
      }]
    ]);
  }
};

SCENE_DEFS.jealousy = {
  music: [[-1, 0, 'none'], [1, 0, 'sad_piano'], [4, 0, 'crush_pizz']],
  sfx: [[0, 0.1, 'record_scratch'], [1, 0.3, 'laugh_f'], [2, 3.4, 'pop'], [2, 6.0, 'pop'], [4, 3.0, 'pop']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        camera(c, kf(lt0, [[0, 1000], [E(2), 1150]]), 560, kf(lt0, [[0, 1.0], [E(2), 1.15]]));
        bgHallway(c, lt);
        K(c, 'ryan', 1400, 930, 0.95, { expr: 'laugh', look: [-1, 0], armL: [1.3, 0.8], holdItem: (cc, hl) => note(cc, hl[0] - 10, hl[1] - 20, 0.16, '', 0.2, 0) }, lt);
        K(c, 'emma', 1150, 930, 0.95, { expr: 'laugh', look: [1, 0], blush: 0.4, armR: [2.2, 2.2] }, lt);
        // the boy peeking from the left
        K(c, 'boy', 420, 930, 0.95, { expr: lt0 > L(2) ? 'sad' : 'surprised', look: [1, 0], armR: [2.0, 1.4] }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (lt0 > L(2)) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(150,160,200,0.35)'; c.fillRect(0, 0, W, H); c.restore(); }
        const d = E(2) - L(2), l2 = lt0 - L(2);
        caption(c, l2, d * 0.35, d + 0.4, 1540, 200, 'TALL.', 70, '#2e7a4a', '#fff');
        caption(c, l2, d * 0.65, d + 0.4, 1460, 290, 'MORE THAN ONE HOODIE?!', 48, '#2e7a4a', '#fff');
      }],
      [L(3), (c, l) => {
        c.fillStyle = vgrad(c, 0, H, [[0, '#7a86a8'], [1, '#4a5578']]); c.fillRect(0, 0, W, H);
        camera(c, 960, 620, 1.5);
        K(c, 'boy', 960, 1000, 1.0, Object.assign({ expr: 'sad', look: [0, 1], headTilt: 0.1 }, walk(lt, 4), { walkAmp: 0.2 }), lt);
        cloud(c, 860, 440, 0.6, '#5a6688'); for (let i = 0; i < 10; i++) { const y = 480 + ((lt * 300 + i * 40) % 200); line(c, 880 + i * 14, y, 876 + i * 14, y + 16, 4, 'rgba(160,190,255,0.8)'); }
        c.setTransform(1, 0, 0, 1, 0, 0);
        ['A JOKE?', 'A MISTAKE?', 'FOR SOMEONE ELSE?'].forEach((s, i) => caption(c, l, 1.4 + i * 1.1, E(3) - L(3) + 0.4, [420, 1500, 960][i], [260, 300, 160][i], s, 54, '#fff', INK));
      }],
      [L(4), (c, l, lt0) => {
        camera(c, 900, 600, kf(lt0, [[L(4), 1.1], [E(6), 1.3]]));
        bgBedroom(c, lt);
        const unconv = lt0 > L(6);
        mirror(c, 1000, 520, 360, 560, cc => { K(cc, 'boy', 1000, 930, 0.95, { expr: unconv ? 'smug' : (lt0 > L(5) ? 'happy' : 'sad'), mouth: unconv ? 'line' : null, look: [0, 0], brows: unconv ? 'angry' : null }, lt); });
        K(c, 'boy', 560, 1100, 1.15, { expr: lt0 > L(5) && !unconv ? 'happy' : (unconv ? 'worried' : 'sad'), look: [1, 0], armR: lt0 > L(5) && lt0 < L(6) ? [2.4 + Math.sin(lt * 10) * 0.2, 0.3] : [0.3, 0.2] }, lt);
      }]
    ]);
  }
};

SCENE_DEFS.morning = {
  music: [[-1, 0, 'crush_lofi']],
  sfx: [[-1, 0.2, 'birds'], [3, 0.2, 'boing'], [5, 0.2, 'relief']],
  draw(ctx, lt, L, E) {
    const who = CUR_WHO;
    const close = lt > L(2) - 0.2;
    camera(ctx, who === 'emma' && close ? 1150 : (who === 'boy' && close ? 790 : 970), close ? 560 : 600, close ? 1.7 : 1.2);
    bgHallway(ctx, lt, { poster: true });
    const ep = seg(lt, 0, 1.6);
    K(ctx, 'emma', lerp(1500, 1170, ep), 930, 0.95, Object.assign({ expr: lt > L(4) ? 'happy' : (lt > L(2) ? 'smug' : 'happy'), blush: lt > L(4) ? 0.6 : 0.3, look: [-1, 0], armR: lt < L(1) ? [2.6, 0.3] : [0.2, 0.15], armL: lt > L(2) && lt < L(4) ? [1.3, 2.0] : [0.2, 0.15] }, ep < 1 ? walk(lt, 6) : {}), lt);
    K(ctx, 'boy', 780, 930, 0.95, { expr: lt > L(5) ? 'shy' : (lt > L(3) && lt < L(4) ? 'shocked' : (lt > L(2) ? 'worried' : 'sad')), sweat: lt > L(3) && lt < L(4), blush: lt > L(3) ? 1 : 0.2, look: [1, 0], armR: lt > L(3) && lt < L(4) ? [1.8 + Math.sin(lt * 14) * 0.4, 0.6] : [0.2, 0.15] }, lt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    caption(ctx, lt, L(4) + 0.4, E(4) + 1.0, W / 2, 150, 'COUSIN!', 90, '#2e7a4a', '#fff');
    if (lt > L(5)) { const [sx, sy] = toScreen(780, 460); floatingHearts(ctx, lt, 4, sx - 80, sx + 80, sy + 100); }
  }
};

SCENE_DEFS.confession = {
  music: [[-1, 0, 'mystery_soft'], [1, 0, 'build'], [4, 0, 'crush_theme_soft'], [8, 1.0, 'none']],
  sfx: [[2, 0.3, 'heartbeat'], [2, 5.0, 'heartbeat'], [4, 0.1, 'steps'], [8, 0.2, 'boing']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, 1000, 600, 1.15);
        classroom(c, lt, { clock: [14, 55], boy: { expr: 'worried', look: [0.5, -1], armR: [2.3, 2.3] }, emma: { expr: 'normal' } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        const a = easeOutBack(seg(l, 0.6, 1.1));
        c.save(); c.translate(1500, 300); c.scale(a, a); circle(c, -170, 190, 14); fillStroke(c, '#fff', 4, INK); circle(c, -140, 150, 22); fillStroke(c, '#fff', 4, INK);
        ellipse(c, 0, 0, 230, 140); fillStroke(c, '#fff', 6, INK);
        c.save(); ellipse(c, 0, 0, 220, 130); c.clip(); c.fillStyle = '#e9f1f7'; c.fillRect(-230, -140, 460, 280);
        drawKid(c, 'emma', -50, 300, 0.55, { t: lt, expr: 'laugh' }); drawKid(c, 'ryan', 70, 300, 0.5, { t: lt, expr: 'laugh' }); c.restore();
        outlinedText(c, '???', 170, -100, 60, '#2f4fc4', '#fff', 8); c.restore();
      }],
      [L(1), (c, l, lt0) => {
        const stage = lt0 > L(2) + 4;
        camera(c, kf(lt0, [[L(1), 700], [E(2), 1100]]), 600, kf(lt0, [[L(1), 1.0], [E(2), 1.3]]));
        bgCourtyard(c, lt, { gold: 0.4 });
        const p = seg(lt0, L(1), E(2) + 2.5);
        K(c, 'boy', lerp(300, 1180, p), 940, 0.95, Object.assign({ expr: lt0 > L(2) ? 'worried' : 'determined', look: [1, 0], sweat: lt0 > L(2), headX: lt0 > L(2) ? Math.sin(lt * 40) * 1.5 : 0 }, walk(lt, 5)), lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        petals(c, lt, 26);
        if (stage) { c.save(); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; const [sx] = toScreen(lerp(300, 1180, p), 0); c.fillStyle = radial(c, sx, 600, 360, [[0, 'rgba(255,240,200,0.5)'], [1, 'rgba(255,240,200,0)']]); c.fillRect(0, 0, W, H); c.restore(); }
        if (lt0 > L(2)) { const [sx, sy] = toScreen(lerp(300, 1180, p), 760); heartbeat(c, sx, sy, 0.8, lt); }
      }],
      [L(3), (c, l, lt0) => {
        const who = CUR_WHO;
        const z = lt0 < L(4) ? 1.15 : (who === 'boy' ? 1.65 : (who === 'emma' ? 1.65 : 1.35));
        camera(c, who === 'boy' && lt0 > L(4) ? 900 : (who === 'emma' && lt0 > L(4) ? 1150 : 1030), 580, z);
        bgCourtyard(c, lt, { gold: 0.5 });
        const ep = seg(lt0, L(3), L(3) + 1.6);
        K(c, 'emma', 1180, 940, 0.95, Object.assign({ expr: lt0 > L(7) && lt0 < L(8) ? 'surprised' : (lt0 > L(6) ? 'happy' : 'normal'), blush: lt0 > L(6) ? 0.8 : 0.3, look: [-1, 0], armL: [0.6, 2.2] }, ep < 1 && lt0 < L(4) ? {} : {}), lt);
        K(c, 'boy', 880, 940, 0.95, { expr: lt0 > L(8) ? 'worried' : (lt0 > L(6) ? 'shy' : 'worried'), blush: lt0 > L(6) ? 1 : 0.5, sweat: lt0 > L(8) || (lt0 > L(4) && lt0 < L(5)), look: [1, lt0 > L(6) + 3 && lt0 < E(6) - 2 ? 0.8 : 0], armR: lt0 < L(5) ? [2.3, 0.4] : [0.3, 1.5], armL: [0.3, 1.5] }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0);
        petals(c, lt, 20);
        if (lt0 > L(6) + 1 && lt0 < E(6)) floatingHearts(c, lt, 5, 700, 1200, 820);
      }]
    ]);
  }
};

SCENE_DEFS.twist = {
  music: [[-1, 0, 'crush_theme_soft'], [2, 0, 'reveal'], [5, 0, 'crush_theme']],
  sfx: [[0, 2.2, 'zipper'], [1, 1.6, 'paper'], [2, 0.3, 'paper'], [3, 0.6, 'sparkle'], [4, 1.0, 'ding'], [7, 0.2, 'heartbeat'], [10, 0.6, 'laugh_f']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l) => {
        camera(c, 1030, 600, 1.4);
        bgCourtyard(c, lt, { gold: 0.6 });
        const give = seg(l, L(1), L(1) + 1.0);
        K(c, 'emma', 1180, 940, 0.95, { expr: 'happy', blush: 0.6, look: [-1, 0.2], armR: l > 1.5 && l < L(1) ? [1.0, 0.9] : [lerp(0.3, 1.5, give), 0.2], holdItem: (cc, hl, hr) => { if (l > 2.0) note(cc, hr[0] - 30, hr[1] - 10, 0.22, '', 0.1, 0); } }, lt);
        K(c, 'boy', 880, 940, 0.95, { expr: give > 0.8 ? 'surprised' : 'shy', blush: 0.8, look: [1, 0.3], armR: give > 0.5 ? [1.4, 0.4] : [0.3, 1.5], armL: [0.3, 1.5] }, lt);
        // bag
        rrect(c, 1260, 760, 110, 90, 20); fillStroke(c, '#ff8fb5', 5, INK);
        c.setTransform(1, 0, 0, 1, 0, 0); petals(c, lt, 16);
      }],
      [L(2), (c, l, lt0) => {
        c.fillStyle = vgrad(c, 0, H, [[0, '#ffe0b8'], [1, '#ffc0d4']]); c.fillRect(0, 0, W, H);
        floatingHearts(c, lt, 8, 100, W - 100, H + 200);
        const ring = lt0 > L(4);
        note(c, W / 2, 520, 2.4, 'I hope you\nlike me too.', 0.03, seg(l, 0.2, 1.2), 'Sept. 4');
        if (ring) { const a = seg(lt0, L(4) + 0.6, L(4) + 1.2); c.save(); c.globalAlpha = a; c.lineWidth = 8; c.strokeStyle = '#ff4f7a'; ellipse(c, W / 2 + 330, 520 - 230, 120, 56); c.stroke(); c.restore(); caption(c, lt0, L(4) + 1.2, E(4) + 0.5, W / 2, 940 - 40, 'THE FIRST DAY OF SCHOOL', 60, '#ff4f7a', '#fff'); }
      }],
      [L(5), (c, l, lt0) => {
        const who = CUR_WHO;
        camera(c, who === 'boy' ? 900 : (who === 'emma' ? 1140 : 1030), 580, who ? 1.7 : 1.4);
        bgCourtyard(c, lt, { gold: 0.75 });
        K(c, 'emma', 1180, 940, 0.95, { expr: lt0 > L(8) - 0.2 && lt0 < L(9) ? 'smug' : (lt0 > L(10) ? 'happy' : 'shy'), blush: 0.9, look: [-1, lt0 < L(7) ? 0.5 : 0], armL: [0.6, 2.2] }, lt);
        K(c, 'boy', 880, 940, 0.95, { expr: lt0 > L(9) ? (lt0 > L(10) ? 'love' : 'shy') : (lt0 > L(7) ? 'shocked' : 'surprised'), blush: 1, look: [1, 0], armR: [1.3, 0.6], holdItem: (cc, hl, hr) => note(cc, hr[0] + 10, hr[1] - 20, 0.2, '', 0, 0) }, lt);
        c.setTransform(1, 0, 0, 1, 0, 0); petals(c, lt, 18);
        if (lt0 > L(10)) floatingHearts(c, lt, 8, 600, 1300, 900);
      }]
    ]);
  }
};

SCENE_DEFS.ending = {
  music: [[-1, 0, 'crush_finale']],
  sfx: [[1, 3.0, 'sparkle'], [3, 0.4, 'pen_write'], [5, 0.6, 'heartbeat']],
  draw(ctx, lt, L, E) {
    shots(ctx, lt, [
      [0, (c, l, lt0) => {
        const pan = lt0 * 70;
        camera(c, 960, 560, 1.1);
        bgSunsetStreet(c, lt, pan);
        const hold = lt0 > L(1) + 2.6;
        K(c, 'emma', hold ? 975 : 1020, 930, 0.95, Object.assign({ expr: hold ? 'shy' : 'happy', blush: hold ? 0.9 : 0.4, look: [-1, 0], armL: hold ? [1.0, -0.15] : [0.2, 0.15] }, walk(lt, 5)), lt);
        K(c, 'boy', hold ? 825 : 780, 930, 0.95, Object.assign({ expr: hold ? 'shy' : 'happy', blush: hold ? 1 : 0.5, look: [1, 0], armR: hold ? [1.0, -0.15] : [0.2, 0.15] }, walk(lt + 0.3, 5)), lt);
        if (hold) { const [hx, hy] = [900, 800]; heartShape(c, hx, hy - 200, 22 + Math.sin(lt * 6) * 3, '#ff4f7a'); }
        c.setTransform(1, 0, 0, 1, 0, 0);
      }],
      [L(2), (c, l) => {
        camera(c, 960, kf(l, [[0, 560], [4, 520]]), kf(l, [[0, 1.0], [4, 0.85]]));
        bgSunsetStreet(c, lt, 1900);
        c.save(); c.filter = 'brightness(0.35)';
        K(c, 'boy', 905, 760, 0.75, { expr: 'happy', armR: [1.0, -0.15] }, lt); K(c, 'emma', 1020, 760, 0.75, { expr: 'happy', armL: [1.0, -0.15] }, lt);
        c.restore();
        c.setTransform(1, 0, 0, 1, 0, 0);
        floatingHearts(c, lt, 10, 700, 1300, 700);
      }],
      [L(3), (c, l) => {
        camera(c, 700, 600, 1.3);
        bgBedroom(c, lt);
        rrect(c, 380, 760, 700, 34, 6); fillStroke(c, '#8a5a32', 6, INK);
        K(c, 'boy', 720, 960, 1.0, { expr: 'happy', blush: 0.6, look: [0, 1], armR: [1.2, 1.2 + Math.sin(lt * 10) * 0.1], holdItem: (cc, hl, hr) => { cc.save(); cc.translate(hr[0], hr[1]); cc.rotate(0.5); rrect(cc, -5, -50, 10, 60, 3); fillStroke(cc, PURPLE, 3, INK); cc.restore(); } }, lt);
        note(c, 760, 750, 0.5, 'Dear Emma,', 0.05, 1);
      }],
      [L(4), (c, l) => {
        // bookend: back in class — he looks up from his pencil, she turns and smiles
        const up = l > 1.6;
        camera(c, kf(l, [[0, 960], [5, 980]]), 600, kf(l, [[0, 1.05], [5, 1.25]]));
        classroom(c, lt, { boy: { expr: up ? 'love' : 'normal', look: up ? [-1, 1] : [0, 1], blush: up ? 1 : 0.3 }, emma: { expr: up ? 'happy' : 'normal', look: [1, -1], headTilt: -0.18, blush: up ? 0.9 : 0.3 } });
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (up) floatingHearts(c, lt, 10, 500, 1500, 900);
      }]
    ]);
  }
};

SCENE_DEFS.endcard = {
  music: [[-1, 0, 'crush_end']], sfx: [[-1, 2.3, 'chime']],
  draw(ctx, lt) { endCardCrush(ctx, lt); flash(ctx, seg(lt, 6.8, 7.4), '0,0,0'); }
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
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; noGlow(ctx);
  CUR_WHO = null; for (const l of TIMING.lines) if (l.who && l.who !== 'vo' && T >= l.start && T < l.start + l.dur) CUR_WHO = l.who;
  let sc = SCENES_RT[SCENES_RT.length - 1]; for (const s of SCENES_RT) if (T < s.end) { sc = s; break; }
  const lt = Math.min(T - sc.start, sc.dur - 1e-6);
  const L = k => (sc.lines[k] ? sc.lines[k].start - sc.start : sc.dur), E = k => (sc.lines[k] ? sc.lines[k].start + sc.lines[k].dur - sc.start : sc.dur);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); sc.def.draw(ctx, lt, L, E); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; noGlow(ctx);
  vignette(ctx, 0.22);
  flash(ctx, Math.max(1 - seg(lt, 0, 0.35), seg(lt, sc.dur - 0.3, sc.dur)), '0,0,0');
  if (subs) drawSubtitles(ctx, T);
  return sc;
}
function cueSheet() {
  const music = [], sfx = [];
  SCENES_RT.forEach(sc => { const at = (k, off) => +((k < 0 ? sc.start : sc.lines[k].start) + off).toFixed(3);
    (sc.def.music || []).forEach(([k, off, style]) => music.push({ t: at(k, off), style })); (sc.def.sfx || []).forEach(([k, off, name]) => sfx.push({ t: at(k, off), name })); });
  music.sort((a, b) => a.t - b.t); sfx.sort((a, b) => a.t - b.t);
  return { total: TOTAL, fps: FPS, music, sfx, speech: TIMING.lines.filter(l => l.sub).map(l => [l.start, l.start + l.dur]) };
}
