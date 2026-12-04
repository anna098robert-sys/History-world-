// ============================================================
// AMORIELLE — professional edit layer (no change to the 2D art)
// Each scene is rendered to an offscreen frame; this layer adds the "editor's" work on top:
// punch-ins / quick zooms / shakes / slow romantic pushes, whip-pan transitions, freeze-frames,
// colour grade, animated word-by-word subtitles with highlighted words, pop-up reactions, flashes,
// plus the extra sound cues (whooshes, impacts, record scratches, heartbeats, music drops).
// ============================================================
'use strict';
const ED = { cams: [], freezes: [], pops: [], flashes: [], sfx: [], drops: [], hearts: [] };
function L_(text, scene) { return TIMING.lines.find(l => l.sub && l.sub.startsWith(text) && (!scene || l.scene === scene)); }
const endOf = l => l.start + l.dur;

// ---------------- edit decision list ----------------
(function buildEDL() {
  const SIDE = { boy: 0.4, emma: 0.6 };
  const dialogScenes = ['hallway', 'classroom', 'mystery', 'cafeteria', 'gates', 'confession', 'walk'];
  // 1) speaker punch-ins: a hard cut to a tighter framing on whoever talks (fast conversation cutting)
  TIMING.lines.forEach((l, i) => {
    if (!l.sub || !dialogScenes.includes(l.scene)) return;
    if (l.who === 'boy' || l.who === 'emma') ED.cams.push({ t0: l.start - 0.05, t1: endOf(l) + 0.25, kind: 'punch', z: 1.1, fx: SIDE[l.who], fy: 0.42 });
    else ED.cams.push({ t0: l.start, t1: endOf(l), kind: 'drift', z: 1.035, dir: i % 2 ? 1 : -1 });
  });
  // 2) quick comedic zooms (+ impact sound)
  [['It\'s toothpaste', 'hallway', 0.4], ['What is so funny?', 'mystery', 0.4], ['Cotton candy?', 'cafeteria', 0.6], ['So... all of them.', 'gates', 0.4], ['...Can I?', 'confession', 0.5],
   ['Oh no. Oh no, no, no.', 'mystery', 0.4], ['Me? Talk? Sure.', 'gates', 0.4]].forEach(([txt, sc, fx]) => {
    const l = TIMING.lines.find(x => x.sub && x.sub.includes(txt) && x.scene === sc); if (!l) return;
    const t0 = txt === 'It\'s toothpaste' ? l.start + l.dur * 0.7 : l.start;
    ED.cams.push({ t0, t1: endOf(l) + 0.3, kind: 'quick', z: 1.3, fx, fy: 0.42, prio: 2 });
    ED.sfx.push({ t: t0, name: 'boing' });
  });
  // 3) dramatic shakes on shocked reactions
  [['...What?', 'hallway'], ['I didn\'t... say anything.', 'classroom'], ['...All of them?', 'gates'], ['...What?', 'walk']].forEach(([txt, sc]) => {
    const l = L_(txt, sc); if (!l) return; ED.cams.push({ t0: l.start, t1: l.start + 0.6, kind: 'shake', amp: 12, prio: 3 }); ED.sfx.push({ t: l.start, name: 'thud_soft' });
  });
  // 4) slow romantic pushes (slower editing) + heartbeat
  [['I think... because I like you.', 'confession'], ['That you want to hold my hand.', 'confession'], ['You already did.', 'confession'], ['We walked home together.', 'walk'],
   ['You were going to ask.', 'walk'], ['You know what? Having your thoughts read', 'walk']].forEach(([txt, sc]) => {
    const l = L_(txt, sc); if (!l) return; ED.cams.push({ t0: l.start - 0.2, t1: endOf(l) + 0.6, kind: 'push', z0: 1.0, z1: 1.12, fx: 0.5, fy: 0.42, prio: 2 });
    if (txt.startsWith('I think') || txt.startsWith('You were going')) ED.sfx.push({ t: l.start, name: 'heartbeat' });
  });
  // 5) freeze-frames on the big reveals (record scratch + reaction text)
  [['...All of them?', 'teaser', 'WAIT... WHAT?!', '#ffd23f'], ['It\'s not toothpaste.', 'hallway', 'BUSTED?!', '#ff5fa8'], ['I can hear your thoughts.', 'gates', 'SHE KNOWS.', '#ffd23f'], ['Boyfriend!', 'walk', 'BOYFRIEND?!', '#ff5fa8']].forEach(([txt, sc, pop, col]) => {
    const l = L_(txt, sc); if (!l) return;
    const t0 = endOf(l) + 0.08, dur = 1.0;
    ED.freezes.push({ t0, t1: t0 + dur });
    ED.pops.push({ t0, t1: t0 + dur + 0.1, text: pop, col, x: 0.5, y: 0.2, size: 120, style: 'freeze' });
    ED.flashes.push({ t: t0, dur: 0.18, col: '255,255,255' });
    ED.sfx.push({ t: t0, name: 'record_scratch' });
  });
  // 6) pop-up reactions (used sparingly)
  const pop = (txt, sc, text, col, x, y, at = 'end', size = 96, dur = 1.4, sfx = 'pop') => {
    const l = L_(txt, sc); if (!l) return; const t0 = at === 'end' ? endOf(l) + 0.05 : l.start + (at === 'mid' ? l.dur * 0.5 : 0);
    ED.pops.push({ t0, t1: t0 + dur, text, col, x, y, size }); ED.sfx.push({ t: t0, name: sfx });
  };
  pop('I didn\'t... say anything.', 'classroom', 'HOW?!', '#ffd23f', 0.24, 0.24, 'start');
  pop('...Coincidence. Totally', 'mystery', 'SUS 🤨', '#ffffff', 0.25, 0.22, 'start');
  pop('Nothing! Nothing. I just', 'mystery', '🐘🍕😎', '#ffffff', 0.72, 0.2, 'start', 110);
  pop('Cotton candy?', 'cafeteria', '😳', '#ffffff', 0.3, 0.26, 'end', 120);
  pop('...Popcorn sounds nice.', 'cafeteria', 'BUSTED 💗', '#ff5fa8', 0.5, 0.18, 'end', 100, 1.8);
  pop('I think... because I like you.', 'confession', '💗', '#ff5fa8', 0.5, 0.2, 'mid', 140, 1.6, 'sparkle');
  // 7) hearts bursts on romantic beats
  [['I think... because I like you.', 'confession'], ['You were going to ask.', 'walk']].forEach(([txt, sc]) => { const l = L_(txt, sc); if (l) ED.hearts.push({ t0: l.start + l.dur * 0.5, t1: endOf(l) + 1.5 }); });
  { const l = L_('I think... because I like you.', 'confession'); if (l) ED.flashes.push({ t: l.start + l.dur * 0.55, dur: 0.5, col: '255,170,210', max: 0.35 }); }
  // 8) music drops right before the surprising lines (dramatic pause)
  [['I can hear your thoughts.', 'gates', 0.9, 0.4], ['Boyfriend!', 'walk', 0.7, 1.3], ['I can hear your thoughts.', 'teaser', 0.0, 0.2]].forEach(([txt, sc, pre, post]) => { const l = L_(txt, sc); if (l) ED.drops.push([l.start - pre, endOf(l) + post]); });
  // 9) whoosh on every scene change
  TIMING.order.forEach((id, i) => { if (i > 0) ED.sfx.push({ t: TIMING.scenes[id][0] - 0.12, name: 'whoosh' }); });
})();

// ---------------- helpers ----------------
function freezeTime(T) { for (const f of ED.freezes) if (T >= f.t0 && T < f.t1) return f.t0; return T; }
function inFreeze(T) { return ED.freezes.find(f => T >= f.t0 && T < f.t1); }
function camAt(T) {
  let best = null;
  for (const c of ED.cams) if (T >= c.t0 && T < c.t1 && (!best || (c.prio || 1) >= (best.prio || 1))) best = c;
  if (!best) return { z: 1, fx: 0.5, fy: 0.45, sx: 0, sy: 0 };
  const p = seg(T, best.t0, best.t1);
  if (best.kind === 'punch') return { z: best.z, fx: best.fx, fy: best.fy, sx: 0, sy: 0 };
  if (best.kind === 'quick') { const z = 1 + (best.z - 1) * easeOutBack(seg(T, best.t0, best.t0 + 0.2)); return { z, fx: best.fx, fy: best.fy, sx: 0, sy: 0 }; }
  if (best.kind === 'push') return { z: lerp(best.z0, best.z1, easeInOut(p)), fx: best.fx, fy: best.fy, sx: 0, sy: 0 };
  if (best.kind === 'drift') return { z: lerp(1.0, best.z, p), fx: 0.5 + best.dir * 0.03 * p, fy: 0.45, sx: 0, sy: 0 };
  if (best.kind === 'shake') { const a = best.amp * (1 - p); return { z: 1.06, fx: 0.5, fy: 0.45, sx: noise1(T * 40) * a, sy: noise1(T * 40 + 9) * a }; }
  return { z: 1, fx: 0.5, fy: 0.45, sx: 0, sy: 0 };
}
const GRADE = { teaser: [255, 150, 120, 0.1], title: [0, 0, 0, 0], hallway: [255, 240, 220, 0.06], classroom: [255, 230, 190, 0.08], mystery: [140, 160, 255, 0.07], cafeteria: [255, 200, 230, 0.07], gates: [255, 140, 100, 0.1], confession: [255, 130, 160, 0.12], walk: [255, 150, 90, 0.12], endcard: [0, 0, 0, 0] };

// ---------------- animated subtitles ----------------
const KW_YELLOW = ['toothpaste', 'strawberries', 'strawberry', 'elephants', 'pizza', 'sunglasses', 'nose', 'cotton', 'candy', 'walls', 'test', 'nothing', 'weird', 'weather', 'freak', 'escape', 'science'];
const KW_PINK = ['like', 'love', 'boyfriend!', 'boyfriend', 'girlfriend', 'heart', 'hand', 'hands', 'popcorn', 'wow', 'wow.', 'thoughts', 'mind', 'emma', 'shoulder', 'movie', 'yes'];
function wordColor(w) {
  const k = w.toLowerCase().replace(/[^a-z!]/g, '');
  const kk = k.replace(/!/g, '');
  if (KW_PINK.includes(k) || KW_PINK.includes(kk)) return '#ff6fb5';
  if (KW_YELLOW.includes(kk)) return '#ffd84a';
  return '#ffffff';
}
function drawAnimatedSubs(ctx, T) {
  let line = null, chunk = null;
  for (const l of TIMING.lines) for (const c of l.chunks) if (T >= c.t0 - 0.05 && T < c.t1 + 0.2) { line = l; chunk = c; }
  if (!chunk) return;
  const words = chunk.text.split(' ');
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0; const times = words.map(w => { const t = chunk.t0 + (chunk.t1 - chunk.t0) * acc / total; acc += w.length + 1; return t; });
  const size = 60;
  ctx.save();
  ctx.font = `700 ${size}px ${FONT_BODY}`; ctx.textBaseline = 'middle';
  // lay out on up to two balanced lines
  const sp = ctx.measureText(' ').width;
  const widths = words.map(w => ctx.measureText(w).width);
  const full = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let rows = [words.map((w, i) => i)];
  if (full > 1500) { let best = null; for (let k = 1; k < words.length; k++) { const a = widths.slice(0, k).reduce((x, y) => x + y, 0) + sp * (k - 1), b = widths.slice(k).reduce((x, y) => x + y, 0) + sp * (words.length - k - 1); const m = Math.max(a, b); if (!best || m < best[0]) best = [m, k]; } rows = [words.slice(0, best[1]).map((w, i) => i), words.slice(best[1]).map((w, i) => i + best[1])]; }
  const lineH = size * 1.22, baseY = H - 120 - (rows.length - 1) * lineH;
  const thought = line.who === 'vo';
  rows.forEach((row, ri) => {
    const rw = row.reduce((a, i) => a + widths[i], 0) + sp * (row.length - 1);
    let x = W / 2 - rw / 2; const y = baseY + ri * lineH;
    row.forEach(i => {
      const w = words[i], t0 = times[i];
      if (T < t0 - 0.02) { x += widths[i] + sp; return; }
      const age = T - t0;
      const pop = easeOutBack(clamp(age / 0.16));
      const col = wordColor(w);
      const emph = col !== '#ffffff' || /!/.test(w);
      let sc = 0.6 + 0.4 * pop + (emph ? 0.12 * Math.max(0, 1 - age / 0.35) : 0);
      const shake = /!/.test(w) && age < 0.5 ? Math.sin(age * 60) * 3 * (1 - age / 0.5) : 0;
      ctx.save(); ctx.translate(x + widths[i] / 2 + shake, y - (1 - pop) * 16); ctx.scale(sc, sc);
      if (thought) ctx.transform(1, 0, -0.12, 1, 0, 0);
      ctx.lineJoin = 'round'; ctx.textAlign = 'center';
      ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(20,10,30,0.95)'; ctx.strokeText(w, 0, 4);
      ctx.fillStyle = col; ctx.fillText(w, 0, 0);
      ctx.restore();
      x += widths[i] + sp;
    });
  });
  // little speaker tag
  const tag = { vo: '💭', boy: '', emma: '' }[line.who];
  if (tag) { ctx.font = `48px ${FONT_BODY}`; ctx.textAlign = 'center'; ctx.globalAlpha = 0.9; ctx.fillText(tag, W / 2, baseY - lineH * 0.95); }
  ctx.restore();
}

// ---------------- pop-up reaction text ----------------
function drawPops(ctx, T) {
  ED.pops.forEach(p => {
    if (T < p.t0 || T > p.t1) return;
    const a = easeOutBack(seg(T, p.t0, p.t0 + 0.22)), out = seg(T, p.t1 - 0.2, p.t1);
    ctx.save(); ctx.globalAlpha = 1 - out;
    ctx.translate(p.x * W + Math.sin(T * 30) * (p.style === 'freeze' ? 2 : 0), p.y * H); ctx.rotate(-0.06 + Math.sin(T * 6) * 0.02); ctx.scale(a * (1 + out * 0.3), a * (1 + out * 0.3));
    outlinedText(ctx, p.text, 0, 8, p.size, '#140a1e', '#140a1e', p.size * 0.26);
    outlinedText(ctx, p.text, 0, 0, p.size, p.col, '#140a1e', p.size * 0.17);
    ctx.restore();
  });
}
function drawHeartBursts(ctx, T) {
  ED.hearts.forEach(h => {
    if (T < h.t0 || T > h.t1) return;
    const p = seg(T, h.t0, h.t1);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU, r = easeOut(seg(T, h.t0, h.t0 + 0.9)) * (260 + hash(i) * 200);
      ctx.save(); ctx.globalAlpha = 1 - p; glow(ctx, '#ff7fb0', 20);
      heartShape(ctx, W / 2 + Math.cos(a) * r * 1.3, H * 0.42 + Math.sin(a) * r * 0.7 - p * 60, 16 + hash(i * 3) * 14, ['#ff7fb0', '#ff4f7a', '#ffb3d1'][i % 3]);
      ctx.restore();
    }
  });
}

// ---------------- composition ----------------
let SC_CANVAS = null;
function sceneCanvas() { if (!SC_CANVAS) { SC_CANVAS = document.createElement('canvas'); SC_CANVAS.width = W; SC_CANVAS.height = H; } return SC_CANVAS; }
function composeFrame(ctx, T, sc, lt) {
  const src = sceneCanvas();
  const fr = inFreeze(T);
  // whip-pan transitions between scenes
  const toEnd = sc.dur - lt, wp = 0.22;
  let slide = 0;
  if (sc.id !== 'endcard' && toEnd < wp) slide = -easeIn(1 - toEnd / wp);
  if (sc.id !== 'teaser' && lt < wp) slide = 1 - easeOut(lt / wp);
  const cam = camAt(T);
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const fx = cam.fx * W, fy = cam.fy * H;
  ctx.translate(cam.sx + slide * W * 0.9, cam.sy);
  ctx.translate(fx, fy); ctx.scale(cam.z, cam.z); ctx.translate(-fx, -fy);
  ctx.filter = fr ? 'saturate(0.55) contrast(1.15) brightness(1.05)' : 'saturate(1.12) contrast(1.05)';
  ctx.drawImage(src, 0, 0);
  ctx.filter = 'none';
  if (slide !== 0) { ctx.globalAlpha = 0.35; for (let k = 1; k <= 3; k++) ctx.drawImage(src, -slide * 60 * k, 0); ctx.globalAlpha = 1; }
  ctx.restore();
  // colour grade per scene
  const g = GRADE[sc.id] || [0, 0, 0, 0];
  if (g[3] > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(${g[0]},${g[1]},${g[2]},${g[3] * 3})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  vignette(ctx, 0.28);
  // freeze-frame styling: comic speed lines + frame border
  if (fr) { speedLines(ctx, W / 2, H * 0.45, T * 0.2, 46, 'rgba(255,255,255,0.55)', 480); ctx.save(); ctx.lineWidth = 18; ctx.strokeStyle = '#140a1e'; ctx.strokeRect(9, 9, W - 18, H - 18); ctx.restore(); }
  drawHeartBursts(ctx, T);
  ED.flashes.forEach(f => { if (T >= f.t && T < f.t + f.dur) flash(ctx, (f.max || 0.85) * (1 - (T - f.t) / f.dur), f.col); });
  drawPops(ctx, T);
  if (sc.id !== 'title' && sc.id !== 'endcard') drawAnimatedSubs(ctx, T);
  // gentle fade only at the very start and the very end of the video
  flash(ctx, Math.max(1 - seg(T, 0, 0.25), seg(T, TOTAL - 0.8, TOTAL)), '0,0,0');
}
