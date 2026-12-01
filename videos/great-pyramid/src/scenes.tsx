// The six scenes of "I Was Trapped Inside the Great Pyramid!" (no on-screen text, no subtitles).
// A shot gets local time t, duration D, cue(text) = start of the narration sentence containing `text`.
import React from 'react';
import {C, W, H, clamp, ease, easeIn, easeOut, lerp, prog, rng} from './lib';
import {DoodleProps, handPos} from './Hero';
import {Cam, Glow, Sweat, Star, Vignette} from './fx';
import {ShotProps, camAt} from './common';
import {
  BlockWall, Chest, Dark, DesertSky, Donkey, DustBurst, Fill, Grit, Hero, Jar, Motes, Mouse, Nile, Palm, Pyramid, Relief, Sand, Sarcophagus, Sledge, Slab, Statue, Torch, Worker, feet, runArms,
} from './pyr';

/** the hero holding a burning torch; returns the hero plus the flame position (for the light) */
const torchHero = (p: DoodleProps & {lit?: number; t: number}) => {
  const {lit = 1, t, ...rest} = p;
  const s = rest.s ?? 0.6;
  const props: DoodleProps = {rarm: [-2.1, 0.7], ...rest, hold: <Torch t={t} lit={lit} />};
  const [hx, hy] = handPos(props, 'r');
  return {el: <Hero {...props} />, fx: hx, fy: hy - 120 * s};
};

/** treasure room / hall with a doorway on the left (x≈300) */
const TreasureHall: React.FC<{t: number; drop: number}> = ({t, drop}) => (
  <g>
    <BlockWall x0={-800} x1={2800} y0={-300} y1={900} seed={2} />
    <Relief x={600} y={180} w={900} h={140} />
    <Relief x={1560} y={180} w={720} h={140} />
    <Slab x={260} y={900} w={300} h={420} drop={drop} />
    <rect x={-800} y={900} width={3600} height={600} fill="#8a7458" stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 24}).map((_, i) => <line key={i} x1={-800 + i * 160} y1={900} x2={-860 + i * 160} y2={1400} stroke={C.ink} strokeWidth={3} opacity={0.25} />)}
    <Chest x={760} y={930} s={0.9} t={t} />
    <Jar x={560} y={930} s={0.9} gold />
    <Jar x={1000} y={930} s={0.75} />
    <Statue x={1650} y={930} s={1.1} />
    <Chest x={1950} y={930} s={0.8} t={t + 1} />
    <Jar x={2200} y={930} s={0.9} gold />
    <Statue x={2400} y={930} s={1.1} />
  </g>
);

// ================================================================== 1 — TRAPPED (hook)
export const Hook: React.FC<ShotProps> = ({t, D, cue}) => {
  const tGold = cue('Gold.');
  const tSil = cue('Silence.');
  const tStand = cue("I'm standing deep");
  const tHear = cue('And then...');
  const tGrind = cue('A grinding sound');
  const tClose = cue('The door is closing');
  const tNo = cue('No, no, no');
  const tSlam = cue('And just like that') - 0.35;
  const tTrap = cue('And just like that');
  const drop = t < tGrind ? 0 : t < tSlam ? lerp(0, 0.8, prog(t, tGrind, tSlam - 0.4)) + 0.2 * easeIn(prog(t, tSlam - 0.4, tSlam)) : 1;
  const turned = t > tHear + 0.8;
  const run = prog(t, tClose + 0.3, tSlam - 0.2);
  const hx = t < tClose ? 1200 : lerp(1200, 520, easeOut(run));
  const hero = torchHero({t, x: hx, y: feet(1000, 0.6), s: 0.6, expr: t > tClose ? 'scared' : turned ? 'shock' : t > tStand ? 'o' : 'smile', face: turned ? -0.8 : Math.sin(t * 0.8) * 0.5,
    look: turned ? [-1, 0] : [Math.sin(t * 0.8), -0.3], brows: turned ? 'up' : undefined, walk: t > tClose && t < tSlam ? t * 3 : undefined,
    larm: t > tNo && t < tSlam ? [-1.6, 0.2] : [0.3, 0.2], capOff: t > tSlam && t < tSlam + 0.6 ? 0.3 : 0});
  let cam = camAt(t, [[0, hero.fx, hero.fy + 60, 3.2], [tGold, 760, 760, 2.2], [tSil, 1200, 640, 1.5], [tStand, 1300, 600, 1.15], [tHear, 1100, 580, 1.4],
    [tGrind, 330, 620, 1.5], [tClose, 800, 560, 1.05], [tTrap, hero.fx, feet(1000, 0.6) + 20, 2.6]], 0.8);
  if (t < tGold) cam = {cx: hero.fx, cy: hero.fy + 80, z: lerp(3.6, 3.0, prog(t, 0, tGold))};
  const lightA = t < 0.35 ? 1 : 0.95;
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={t > tSlam && t < tSlam + 1 ? 22 * (1 - (t - tSlam)) : t > tGrind && t < tSlam ? 3 : 0} t={t}>
        <TreasureHall t={t} drop={drop} />
        {hero.el}
        <DustBurst x={260} y={900} u={prog(t, tSlam, tSlam + 2.2)} s={1.3} />
        <Dark x={hero.fx} y={hero.fy} r={t < 0.35 ? 10 : lerp(160, 620, easeOut(prog(t, 0.35, 1.4)))} a={lightA} t={t} id="dk1" />
      </Cam>
      <Grit t={t} a={t > tGrind && t < tSlam + 1 ? 0.8 : 0} />
      {t > tSlam && <Fill c="#fff2c0" a={(1 - prog(t, tSlam, tSlam + 0.25)) * 0.6} />}
      {t > tTrap && <Sweat x={W / 2 + 120} y={H / 2 - 200} s={1.2} t={t} />}
      <Vignette strength={0.6} />
      <Fill c="#fff" a={prog(t, D - 0.3, D)} />
    </g>
  );
};

// ================================================================== 2 — EGYPT, AROUND 2500 BC
const Giza: React.FC<{t: number; casing?: number}> = ({t, casing = 0.9}) => (
  <g>
    <DesertSky id="gz" />
    <Pyramid x={500} y={760} w={420} casing={0.35} />
    <Pyramid x={1950} y={760} w={260} casing={0.2} />
    <Nile y={800} t={t} />
    <Sand y={860} />
    <Pyramid x={1220} y={880} w={620} casing={casing} entrance />
    {/* construction ramp on the right */}
    <path d="M1560,880 L2600,880 L2600,700 Z" fill="#d8b878" stroke={C.ink} strokeWidth={6} />
  </g>
);

export const Egypt: React.FC<ShotProps> = ({t, D, cue}) => {
  const tKhufu = cue('The Great Pyramid was built');
  const tWork = cue('Thousands of skilled');
  const tMe = cue('And me?');
  const tSlip = cue('So when nobody');
  if (t < tWork) {
    const k = ease(prog(t, 0, tKhufu + 2));
    return (
      <g>
        <Cam cx={lerp(1000, 1220, k)} cy={lerp(300, 520, k)} z={t < tKhufu ? lerp(0.62, 0.8, k) : lerp(0.8, 1.25, ease(prog(t, tKhufu, tWork)))}>
          <Giza t={t} />
          {Array.from({length: 4}).map((_, i) => <Donkey key={i} x={((i * 700 + t * 60) % 3200) - 800} y={980 + (i % 2) * 60} s={0.5} t={t} />)}
          <Palm x={-200} y={880} s={1.2} /><Palm x={2500} y={890} s={1.1} />
          {[0, 1, 2].map((k2) => <path key={k2} d={`M${-400 + k2 * 900 + ((t * 20) % 900)},${200 + k2 * 60} q40,-20 80,0 q40,-20 80,0`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.5} />)}
        </Cam>
        <Fill c="#fff" a={1 - prog(t, 0, 0.5)} />
        <Vignette strength={0.25} />
      </g>
    );
  }
  if (t < tMe) {
    const tt = t - tWork;
    const pull = tt * 50;
    return (
      <g>
        <Cam cx={lerp(800, 1000, prog(tt, 0, tMe - tWork))} cy={600} z={1.15}>
          <DesertSky id="gz2" />
          <Pyramid x={1500} y={760} w={760} casing={0.6} />
          <Sand y={760} />
          <path d="M-600,1000 L2600,1000" stroke="#c8a060" strokeWidth={80} />
          <g transform={`translate(${pull},0)`}>
            <Sledge x={200} y={990} s={1.0} />
            <line x1={380} y1={930} x2={1300} y2={900} stroke="#c8a060" strokeWidth={8} />
            {Array.from({length: 6}).map((_, i) => <Worker key={i} seed={i} x={520 + i * 140} y={feet(1000, 0.5)} s={0.5} face={0.8} look={[1, 0]} expr="worried" brows="worried" tilt={0.18}
              walk={tt * 1.0 + i * 0.2} larm={[-1.6, 0.2]} rarm={[-1.6, 0.2]} />)}
            <Worker seed={7} x={420} y={feet(1000, 0.5)} s={0.5} face={-0.6} look={[-1, 0.6]} expr="flat" larm={[0.3, 0.2]} rarm={[-1.4, 0.8]}
              hold={<g transform="rotate(40)"><path d="M-30,-40 L30,-40 L22,20 L-22,20 Z" fill="#c8864a" stroke={C.ink} strokeWidth={4} />
                {[0, 1, 2].map((k) => { const ph = (t * 2 + k / 3) % 1; return <circle key={k} cx={20 + ph * 30} cy={20 + ph * 60} r={6} fill="#6ab0e0" opacity={1 - ph} />; })}</g>} />
          </g>
          <Donkey x={1500 + Math.sin(t) * 10} y={1040} s={0.55} t={t} flip />
        </Cam>
        <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
        <Vignette strength={0.25} />
      </g>
    );
  }
  const tt = t - tMe;
  const sneak = prog(t, tSlip, D - 0.8);
  const ex = 1220;
  const ey = 880 - 620 * 0.95 * 0.2;
  const hx = t < tSlip ? 860 : lerp(860, ex, ease(sneak));
  const hy = t < tSlip ? feet(1000, 0.4) : lerp(feet(1000, 0.4), feet(ey + 56, 0.4), ease(sneak));
  return (
    <g>
      <Cam cx={t < tSlip ? 900 : lerp(900, ex, ease(sneak))} cy={t < tSlip ? 800 : lerp(800, ey, ease(sneak))} z={t < tSlip ? 1.6 : lerp(1.6, 2.4, ease(sneak))}>
        <Giza t={t} />
        <path d={`M${ex - 40},${ey + 56} L${ex - 200},880 L${ex + 120},880 L${ex + 40},${ey + 56} Z`} fill="#d8c090" opacity={0.6} />
        <Sledge x={760} y={1000} s={0.6} />
        <g opacity={1 - prog(sneak, 0.85, 1)}>
          <Hero x={hx} y={hy} s={0.4} expr={t < tSlip ? 'sly' : 'grin'} face={t < tSlip ? Math.sin(t * 3) * 0.9 : 0.6} look={[t < tSlip ? Math.sin(t * 3) : 1, -0.4]}
            walk={t > tSlip ? t * 1.6 : undefined} tilt={t > tSlip ? -0.2 : 0} larm={[1.0, -0.8]} rarm={[-1.0, 0.8]} />
        </g>
      </Cam>
      <Fill c="#000" a={1 - prog(tt, 0, 0.15) + prog(t, D - 0.6, D)} />
      <Vignette strength={0.3} />
    </g>
  );
};

// ================================================================== 3 — THE CORRIDORS AND THE DOOR
/** an ascending passage drawn in side view; returns floor y at x */
const SLOPE = 0.42;
const floorY = (x: number) => 1000 - (x - 200) * SLOPE;
const Passage: React.FC<{gallery?: boolean}> = ({gallery}) => (
  <g>
    <rect x={-1500} y={-1500} width={6000} height={4000} fill="#3a2e22" />
    <BlockWall x0={-1500} x1={4000} y0={-1500} y1={2400} seed={4} />
    <path d={`M-1500,${floorY(-1500) - (gallery ? 900 : 300)} L4000,${floorY(4000) - (gallery ? 900 : 300)} L4000,${floorY(4000)} L-1500,${floorY(-1500)} Z`} fill="#2a2018" opacity={0.25} />
    {gallery && Array.from({length: 7}).map((_, k) => (
      <path key={k} d={`M-1500,${floorY(-1500) - 300 - k * 90} L4000,${floorY(4000) - 300 - k * 90}`} stroke={C.ink} strokeWidth={8} opacity={0.6} />
    ))}
    <path d={`M-1500,${floorY(-1500)} L4000,${floorY(4000)} L4000,3000 L-1500,3000 Z`} fill="#8a7458" stroke={C.ink} strokeWidth={8} />
    <path d={`M-1500,${floorY(-1500) - (gallery ? 1000 : 340)} L4000,${floorY(4000) - (gallery ? 1000 : 340)} L4000,-3000 L-1500,-3000 Z`} fill="#6a5640" stroke={C.ink} strokeWidth={8} />
  </g>
);

export const Corridor: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTorch = cue('My torch threw');
  const tMaze = cue('The passages were narrow');
  const gallery = t > tMaze + 0.5;
  const hx = lerp(100, 1700, prog(t, 0, D));
  const hy = feet(floorY(hx), 0.55);
  const hero = torchHero({t, x: hx, y: hy, s: 0.55, expr: gallery ? 'o' : 'smile', face: 0.8, look: [1, gallery ? -1 : -0.2], walk: t * 1.1, tilt: -0.12, larm: [0.6, -0.4]});
  return (
    <g>
      <Cam cx={hx + 120} cy={hy + (gallery ? -120 : 60)} z={gallery ? lerp(1.4, 0.95, ease(prog(t, tMaze + 0.5, tMaze + 3))) : t < tTorch ? 1.7 : 1.4}>
        <Passage gallery={gallery} />
        {hero.el}
        <Dark x={hero.fx} y={hero.fy} r={gallery ? 700 : 560} t={t} id="dk2" />
      </Cam>
      <Fill c="#000" a={1 - prog(t, 0, 0.8)} />
      <Vignette strength={0.55} />
    </g>
  );
};

export const Door: React.FC<ShotProps> = ({t, D, cue}) => {
  const tBoom = cue('Boom!');
  const tPush = cue('I pushed it.');
  const tN1 = cue('Nothing.');
  const tHard = cue('I pushed harder');
  const tKick = cue('I kicked it');
  const tOw = cue('Ow!');
  const tStill = cue('Still nothing');
  const tEle = cue('That block weighed');
  const drop = t < tBoom ? 0 : clamp(easeIn(prog(t, tBoom - 0.25, tBoom + 0.05)));
  const sx = 700;
  let p: DoodleProps & {lit?: number; t: number} = {t, x: 1100, y: feet(1000, 0.6), s: 0.6, expr: 'smile', face: 0.8, look: [1, 0], larm: [0.3, 0.2]};
  if (t > tBoom - 0.4) p = {...p, expr: 'shock', face: -0.8, look: [-1, 0], brows: 'up', capOff: t < tBoom + 0.5 && t > tBoom ? 0.3 : 0};
  if (t > tPush) p = {...p, x: 900, expr: 'grin', face: -0.9, look: [-1, 0], brows: 'angry', tilt: -0.25, larm: [-1.8, 0.2], rarm: [-1.6, 0.4]};
  if (t > tN1 && t < tHard) p = {...p, expr: 'flat', brows: undefined, tilt: -0.1};
  if (t > tHard) p = {...p, expr: 'grin', brows: 'angry', tilt: -0.35, squash: -0.08 * Math.abs(Math.sin(t * 10))};
  if (t > tHard + 1.6) p = {...p, expr: 'flat', brows: undefined, tilt: -0.1, squash: 0};
  if (t > tKick) p = {...p, x: 960, expr: 'grin', brows: 'angry', tilt: 0.1, legs: [-1.3, 0], larm: [0.9, -0.4]};
  if (t > tOw) p = {...p, x: 1000 + Math.sin(t * 8) * 20, y: feet(1000, 0.6) - Math.abs(Math.sin(t * 8)) * 40, expr: 'scared', brows: 'worried', legs: [0, -1.6], tilt: 0, larm: [-0.6, 1.4]};
  if (t > tStill) p = {...p, x: 1000, y: feet(1000, 0.6), expr: 'flat', brows: undefined, legs: [0, 0], larm: [0.3, 0.2], face: -0.6, look: [-1, -0.6]};
  if (t > tEle) p = {...p, look: [-0.6, -1], face: -0.4};
  const hero = torchHero(p);
  const cam = camAt(t, [[0, 1000, 640, 1.5], [tBoom, 860, 620, 1.2], [tPush, 860, 680, 1.7], [tKick, 900, 720, 1.5], [tOw, 1000, 620, 1.9], [tEle, 820, 560, 0.95]], 0.6);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={t > tBoom && t < tBoom + 1 ? 24 * (1 - (t - tBoom)) : 0} t={t}>
        <BlockWall x0={-800} x1={2800} y0={-400} y1={1000} seed={5} />
        <Slab x={sx} y={1000} w={300} h={460} drop={drop} />
        <rect x={-800} y={1000} width={3600} height={600} fill="#8a7458" stroke={C.ink} strokeWidth={6} />
        {hero.el}
        {t > tHard && t < tKick && <Sweat x={hero.fx - 60} y={p.y - 40} t={t} />}
        {t > tOw && t < tStill && [0, 1, 2].map((k) => <Star key={k} x={p.x - 80 + Math.cos(t * 6 + k * 2) * 50} y={feet(1000, 0.6) + 280 + Math.sin(t * 6 + k * 2) * 16} r={12} />)}
        <DustBurst x={sx} y={1000} u={prog(t, tBoom, tBoom + 2)} s={1.2} />
        <Dark x={hero.fx} y={hero.fy} r={t > tEle ? 820 : 600} t={t} id="dk3" />
      </Cam>
      <Grit t={t} a={t > tBoom && t < tBoom + 1.5 ? 1 - (t - tBoom) / 1.5 : 0} />
      {t > tBoom && t < tBoom + 0.3 && <Fill c="#fff2c0" a={(0.3 - (t - tBoom)) * 2} />}
      <Vignette strength={0.55} />
    </g>
  );
};

// ================================================================== 4 — THE CHAMBER AND THE SARCOPHAGUS
const Chamber: React.FC<{t: number}> = ({t}) => (
  <g>
    <BlockWall x0={-800} x1={2800} y0={-600} y1={1000} granite seed={6} />
    <rect x={-800} y={1000} width={3600} height={600} fill="#7a3a2e" stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 18}).map((_, i) => <line key={i} x1={-800 + i * 220} y1={1000} x2={-900 + i * 220} y2={1500} stroke={C.ink} strokeWidth={3} opacity={0.25} />)}
    {void t}
  </g>
);

export const ChamberShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tFwd = cue('Forward.');
  const tOpen = cue('The passage opened');
  const tSar = cue('And in the middle');
  const tHeart = cue('My heart');
  const tGold = cue('Gold?');
  const tStep = cue('I stepped closer');
  const tReach = cue('and slowly reached');
  if (t < tOpen) {
    const hx = lerp(200, 1400, prog(t, 0, tOpen));
    const hy = feet(1000, 0.55);
    const hero = torchHero({t, x: hx, y: hy, s: 0.55, expr: t > tFwd ? 'flat' : 'worried', brows: t > tFwd ? 'angry' : 'worried', face: t < 2.5 ? -0.8 : 0.8,
      look: [t < 2.5 ? -1 : 1, 0], walk: t > 2.5 ? t * 1.0 : undefined, larm: [0.4, 0.2]});
    return (
      <g>
        <Cam cx={hx + 100} cy={hy + 60} z={1.6}>
          <BlockWall x0={-800} x1={2800} y0={-400} y1={1000} seed={7} />
          <rect x={-800} y={1000} width={3600} height={600} fill="#8a7458" stroke={C.ink} strokeWidth={6} />
          <rect x={-800} y={580} width={3600} height={20} fill="#6a5640" />
          {hero.el}
          <Dark x={hero.fx} y={hero.fy} r={520} t={t} id="dk4" />
        </Cam>
        <Vignette strength={0.55} />
      </g>
    );
  }
  const step = prog(t, tStep, D - 1);
  const hx = t < tStep ? 1650 : lerp(1650, 1240, ease(step));
  const reach = prog(t, tReach, D - 1);
  const beat = t > tHeart && t < tGold ? Math.max(0, Math.sin(t * 9)) ** 4 : 0;
  const hero = torchHero({t, x: hx, y: feet(1000, 0.6), s: 0.6, expr: t > tGold && t < tStep ? 'grin' : t > tSar ? 'o' : 'shock', face: -0.6, look: [-1, 0.2],
    brows: t > tStep ? 'worried' : undefined, squash: beat * 0.06, walk: t > tStep && step < 1 ? t * 0.7 : undefined,
    larm: t > tReach ? [lerp(0.3, -1.4, ease(reach)), 0.2] : [0.3, 0.2]});
  const cam = camAt(t, [[tOpen, 960, 520, 0.85], [tSar, 900, 620, 1.1], [tHeart, hx, feet(1000, 0.6) + 40, 2.4], [tGold, 1250, 560, 1.2], [tStep, 1150, 680, 1.5], [tReach, 1080, 700, 2.0]], 0.9);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z + (t > tReach ? 0.25 * prog(t, tReach, D) : 0)}>
        <Chamber t={t} />
        <Sarcophagus x={800} y={1000} s={0.95} />
        {hero.el}
        {t > tGold && t < tStep && <g>
          <ellipse cx={hx - 260} cy={feet(1000, 0.6) - 260} rx={240} ry={150} fill="#fff" stroke={C.ink} strokeWidth={6} />
          {[16, 10, 6].map((r, i) => <circle key={i} cx={hx - 120 + i * 30} cy={feet(1000, 0.6) - 110 + i * 36} r={r} fill="#fff" stroke={C.ink} strokeWidth={4} />)}
          {t > tGold && <Chest x={hx - 380} y={feet(1000, 0.6) - 190} s={0.5} t={t} />}
          {t > tGold + 1.2 && [0, 1, 2].map((k) => <path key={k} transform={`translate(${hx - 230 + k * 50},${feet(1000, 0.6) - 290 + (k % 2) * 30})`} d="M0,-22 L16,0 L0,22 L-16,0 Z" fill={['#3ac86a', '#c83a6a', '#3a8ac8'][k]} stroke={C.ink} strokeWidth={4} />)}
          {t > tGold + 2.5 && <g transform={`translate(${hx - 160},${feet(1000, 0.6) - 230}) scale(0.35)`}><Statue x={0} y={0} /></g>}
        </g>}
        <Dark x={lerp(hero.fx, 800, 0.4 * prog(t, tOpen, tSar))} y={hero.fy + 60} r={t < tSar ? lerp(300, 1150, prog(t, tOpen, tSar)) : 1150} a={0.93} t={t} id="dk5" />
      </Cam>
      <Vignette strength={0.55 + 0.15 * prog(t, tReach, D)} />
    </g>
  );
};

// ================================================================== 5 — KNOCK, KNOCK… A MOUSE!
export const Knock: React.FC<ShotProps> = ({t, D, cue}) => {
  const tK2 = cue('Knock, knock');
  const tSound = cue('The sound was coming');
  const tFroze = cue('I froze');
  const tCurse = cue('Every ancient curse');
  const tLid = cue('The lid moved');
  const tOut = cue('Something was coming');
  const knocks = [0.5, cue('Knock.'), tK2, tK2 + 0.45];
  const lastK = knocks.filter((k) => k <= t).pop() ?? -9;
  const kU = t - lastK;
  const lid = t > tLid ? 0.18 * easeOut(prog(t, tLid, tLid + 0.6)) + 0.04 * prog(t, tOut, D) : 0;
  const shiver = t > tFroze ? Math.sin(t * 40) * 0.03 : 0;
  const hero = torchHero({t, x: 1240, y: feet(1000, 0.6), s: 0.6, expr: t > tFroze ? 'scared' : t > tSound ? 'shock' : 'o', face: -0.6, look: [-1, 0.4], brows: t > tSound ? 'worried' : 'up', tilt: shiver,
    larm: t > tFroze ? [0.9, 1.4] : [-1.2, 0.2]});
  const curse = t > tCurse && t < tLid;
  const cam = camAt(t, [[0, 800, 820, 2.0], [tSound, 1000, 700, 1.4], [tFroze, 1240, feet(1000, 0.6) + 40, 2.6], [tCurse, 1100, 560, 1.15], [tLid, 800, 780, 1.9], [tOut, 820, 780, 2.4]], 0.7);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={kU >= 0 && kU < 0.25 ? 6 : 0} t={t}>
        <Chamber t={t} />
        <Sarcophagus x={800} y={1000} s={0.95} lid={lid} shake={kU >= 0 && kU < 0.3 ? 1 : 0} t={t} />
        {t > tOut && <g>{[-1, 1].map((k) => <circle key={k} cx={560 + k * 14} cy={790} r={5} fill="#fff6a0" opacity={Math.sin(t * 3) > -0.6 ? 1 : 0} />)}</g>}
        {hero.el}
        {t > tFroze && <Sweat x={hero.fx - 160} y={feet(1000, 0.6) - 40} t={t} />}
        <Dark x={lerp(hero.fx, 800, 0.4)} y={hero.fy + 60} r={1150} a={0.93} t={t} id="dk6" />
        {curse && <g opacity={prog(t, tCurse, tCurse + 0.5) * (1 - prog(t, tLid - 0.4, tLid))}>
          <ellipse cx={900} cy={360} rx={420} ry={220} fill="#2a1a2a" stroke={C.ink} strokeWidth={6} opacity={0.92} />
          {[16, 10, 6].map((r, i) => <circle key={i} cx={1100 + i * 40} cy={570 + i * 40} r={r} fill="#2a1a2a" stroke={C.ink} strokeWidth={4} />)}
          {t > cue('Mummies') && <g transform={`translate(720,${430 + Math.sin(t * 3) * 6})`}>
            <path d="M-50,120 L-50,-40 C-50,-110 50,-110 50,-40 L50,120 Z" fill="#d8cfb8" stroke={C.ink} strokeWidth={5} />
            {[-20, 10, 40, 70, 100].map((y) => <path key={y} d={`M-50,${y} L50,${y - 16}`} stroke="#a89c80" strokeWidth={4} />)}
            {[-18, 18].map((dx) => <circle key={dx} cx={dx} cy={-50} r={7} fill="#ff6a3a" />)}
          </g>}
          {t > cue('Curses.') && <g transform="translate(900,330)"><ellipse rx={60} ry={30} fill="none" stroke="#7aff9a" strokeWidth={6} /><circle r={14} fill="#7aff9a" /></g>}
          {t > cue('Angry pharaohs') && <g transform={`translate(1080,${400 + Math.sin(t * 4) * 6})`}>
            <path d="M-70,-10 L-90,90 L90,90 L70,-10 Z" fill="#3a6ab8" stroke={C.ink} strokeWidth={5} />
            <path d="M-60,0 C-60,-90 60,-90 60,0 Z" fill="#d8aa3a" stroke={C.ink} strokeWidth={5} />
            {[-20, 20].map((dx) => <line key={dx} x1={dx - 12} y1={-40 - (dx < 0 ? 6 : -6)} x2={dx + 12} y2={-40 + (dx < 0 ? 6 : -6)} stroke="#ff4a4a" strokeWidth={6} />)}
          </g>}
        </g>}
      </Cam>
      <Grit t={t} a={t > tLid && t < tLid + 0.8 ? 0.6 : 0} x0={600} x1={1300} />
      <Vignette strength={0.65} />
    </g>
  );
};

export const MouseShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tMouse = cue('a tiny mouse');
  const tScream = cue('I screamed');
  const tSpin = cue('I jumped');
  const tHit = cue('It hit the floor');
  const tOut = cue('and went out');
  const tDark = cue('Complete darkness');
  const pop = prog(t, tMouse, tMouse + 0.4);
  const runU = prog(t, tMouse + 1.4, tMouse + 3.0);
  const mx = t < tMouse + 1.4 ? 560 : lerp(560, 2200, runU);
  const my = t < tMouse + 1.4 ? lerp(800, 744, easeOut(pop)) - Math.sin(pop * Math.PI) * 80 : lerp(744, 1000, prog(runU, 0, 0.15));
  const jump = prog(t, tSpin, tSpin + 1.0);
  const fly = prog(t, tSpin + 0.4, tHit);
  const thrown = t > tSpin + 0.4;
  const lit = t < tHit ? 1 : 1 - prog(t, tHit, tOut + 0.4);
  const hy = feet(1000, 0.6) - Math.sin(jump * Math.PI) * 180;
  const p: DoodleProps & {lit?: number; t: number} = {t, x: 1240, y: hy, s: 0.6, lit: thrown ? 0 : 1, face: t > tSpin && jump < 1 ? Math.cos(jump * Math.PI * 4) : -0.6, look: [-1, 0],
    expr: t > tMouse + 0.3 ? 'scared' : 'shock', brows: 'up', capOff: t > tScream && t < tScream + 1.5 ? 0.35 * Math.sin(prog(t, tScream, tScream + 1.5) * Math.PI) : 0,
    larm: t > tScream ? [2.6, 0.2] : [0.6, 0.2], rarm: t > tScream && !thrown ? [-2.6, -0.2] : thrown ? [-2.6, -0.2] : undefined, legs: jump > 0 && jump < 1 ? [0.8, -0.6] : undefined};
  const hero = torchHero(p);
  const [hx0, hy0] = [hero.fx, hero.fy];
  const tx = thrown ? lerp(1240 - 60, 1700, fly) : hx0;
  const ty = thrown ? lerp(hy0, 990, fly) - Math.sin(fly * Math.PI) * 300 : hy0;
  const lightX = thrown ? tx : lerp(hx0, 800, 0.4);
  const lightY = thrown ? ty - 40 : hy0;
  const darkR = lerp(1100, 40, easeIn(1 - lit));
  const cam = camAt(t, [[0, 800, 760, 1.9], [tMouse, 640, 760, 2.6], [tScream, 1240, feet(1000, 0.6) + 20, 2.2], [tSpin, 1300, 640, 1.2], [tHit, 1500, 800, 1.5], [tDark, 1240, 700, 1.3]], 0.5);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={t > tScream && t < tScream + 1.6 ? 10 : 0} t={t}>
        <Chamber t={t} />
        <Sarcophagus x={800} y={1000} s={0.95} lid={0.22 + 0.06 * pop} />
        {t > tMouse && <Mouse x={mx} y={my} s={0.5} t={t} run={t > tMouse + 1.4} flip={false} />}
        {t > tMouse + 0.6 && t < tMouse + 1.4 && <path d={`M${mx + 60},${my - 70} l30,-30 m-10,40 l40,-10`} stroke={C.ink} strokeWidth={4} />}
        {(() => { const {lit: _l, t: _t, ...hp2} = p; void _l; void _t; return <Hero {...hp2} hold={thrown ? undefined : <Torch t={t} lit={1} />} />; })()}
        {thrown && <g transform={`translate(${tx},${ty}) rotate(${fly * 720})`}><Torch t={t} lit={lit} /></g>}
        {t > tScream && t < tSpin + 1 && [0, 1, 2].map((k) => <path key={k} d={`M${1240 + Math.cos(k * 2.1) * 200},${feet(1000, 0.6) - 40 + Math.sin(k * 2.1) * 120} l${Math.cos(k * 2.1) * 60},${Math.sin(k * 2.1) * 40}`} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />)}
        <Dark x={lit > 0.02 ? lightX : 1240} y={lit > 0.02 ? lightY : feet(1000, 0.6)} r={lit > 0.02 ? darkR : lerp(40, 340, prog(t, tOut + 0.4, tOut + 3))} a={lit > 0.02 ? 0.96 : 0.92} t={0} id="dk7" />
      </Cam>
      <Vignette strength={0.6} />
    </g>
  );
};

// ================================================================== 6 — DARKNESS, A RAY OF LIGHT, THE DESERT
export const DarkShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tFelt = cue('I felt my way');
  const tNotice = cue('Then I noticed');
  const tRay = cue('A tiny ray');
  const ray = prog(t, tNotice + 0.3, tRay + 1.5);
  const hx = t < tNotice ? lerp(900, 1300, prog(t, tFelt, tNotice)) : 1300;
  const hero: DoodleProps = {x: hx, y: feet(1000, 0.6), s: 0.6, expr: ray > 0.3 ? 'o' : 'worried', brows: ray > 0.3 ? 'up' : 'worried', face: ray > 0.3 ? 0.4 : 0.8, look: ray > 0.3 ? [0.6, -1] : [1, 0],
    walk: t > tFelt && t < tNotice ? t * 0.5 : undefined, larm: ray > 0.6 ? [0.3, 0.2] : [-1.5 + 0.2 * Math.sin(t * 3), 0.3], rarm: ray > 0.6 ? [-2.4, 0.1] : [-1.5 + 0.2 * Math.sin(t * 3 + 1), 0.3]};
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#030206" />
      <Cam cx={1300} cy={lerp(720, 560, ray)} z={lerp(1.6, 1.15, ray)}>
        <BlockWall x0={-400} x1={2800} y0={-400} y1={1000} granite seed={8} />
        <rect x={-400} y={1000} width={3200} height={600} fill="#7a3a2e" stroke={C.ink} strokeWidth={6} />
        <rect x={1640} y={300} width={70} height={70} fill="#fff6d0" opacity={ray} stroke={C.ink} strokeWidth={4} />
        {ray > 0 && <g opacity={ray}>
          <path d="M1640,300 L1710,370 L1420,1000 L1200,1000 Z" fill="#fff2c0" opacity={0.25} />
          <Motes t={t} x={1250} y={380} w={400} h={600} n={40} />
          <ellipse cx={1310} cy={1000} rx={120} ry={20} fill="#fff2c0" opacity={0.4} />
        </g>}
        <Hero {...hero} />
        <Dark x={hx} y={feet(1000, 0.6)} r={lerp(260, 1100, ray)} a={lerp(0.93, 0.85, ray)} t={0} id="dk8" />
      </Cam>
      <Vignette strength={0.7} />
    </g>
  );
};

export const Escape: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCrawl = cue('I crawled');
  const tOut = cue('and suddenly, I was out');
  const tSand = cue('Hot sand');
  const tCollapse = cue('I collapsed');
  const tNever = cue('And I am never');
  if (t < tOut) {
    const k = prog(t, tCrawl, tOut);
    const glow = lerp(0.2, 1, easeIn(k));
    const sw = Math.sin(t * 6);
    return (
      <g>
        <rect x={0} y={0} width={W} height={H} fill="#1a120c" />
        <Cam cx={960} cy={560} z={lerp(1.0, 1.5, k)}>
          {Array.from({length: 8}).map((_, i) => {
            const sc = 1 - i * 0.11;
            return <rect key={i} x={960 - 700 * sc} y={560 - 380 * sc} width={1400 * sc} height={760 * sc} fill="none" stroke="#5a4636" strokeWidth={14 * sc} opacity={0.8} />;
          })}
          <rect x={960 - 90 - 200 * k} y={500 - 60 - 120 * k} width={180 + 400 * k} height={120 + 240 * k} fill="#fff6d0" opacity={glow} />
          <Glow id="exg" x={960} y={500} r={lerp(200, 900, k)} color="#fff2c0" a={glow} />
          <Hero x={960} y={lerp(640, 600, k)} s={lerp(0.75, 0.5, k)} expr="grin" face={0} look={[0, -0.3]} showLegs={false} tilt={sw * 0.08} larm={[2.2 + sw * 0.4, 0.4]} rarm={[-2.2 + sw * 0.4, -0.4]} />
        </Cam>
        <Fill c="#fff" a={prog(t, tOut - 0.6, tOut)} />
      </g>
    );
  }
  const tt = t - tOut;
  const tumble = easeOut(prog(tt, 0, 0.8));
  const lie = t > tCollapse;
  const hp: DoodleProps = lie ? {x: 1000, y: 960, s: 0.6, tilt: -1.45, expr: t > tCollapse + 1.2 ? 'laugh' : 'happy', face: 0, look: [0, -1], larm: [2.6, 0.3], rarm: [-2.6, -0.3], legs: [0.3, -0.2]}
    : {x: lerp(760, 1000, tumble), y: lerp(feet(720, 0.6), feet(1000, 0.6), tumble), s: 0.6, tilt: (1 - tumble) * 3, expr: t > tSand ? 'happy' : 'shock', face: 0.2, look: [0.4, -0.8], brows: t > tSand ? undefined : 'up',
      larm: t > tSand ? [2.4, 0.3] : [1.2, -0.6], rarm: t > tSand ? [-2.4, -0.3] : [-1.2, 0.6]};
  const cam = camAt(t, [[tOut, 900, 640, 1.6], [tSand, 960, 600, 1.2], [tCollapse, 1000, 780, 1.8], [tNever, 1100, 520, 0.75]], 1.2);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <DesertSky id="ex" warm={prog(t, tNever, D) * 0.6} />
        <Pyramid x={1500} y={1000} w={900} casing={0.9} />
        <path d="M680,720 L720,700 L800,700 L840,720 L840,820 L680,820 Z" fill="#1a1410" stroke={C.ink} strokeWidth={5} />
        <path d="M600,820 C700,780 860,780 900,1000 L500,1000 Z" fill="#e8c88a" stroke={C.ink} strokeWidth={5} />
        <Sand y={1000} warm={prog(t, tNever, D) * 0.6} />
        <Palm x={200} y={1010} s={1.1} />
        <Hero {...hp} />
        {lie && t < tNever && <Sweat x={1100} y={900} s={0.8} t={t} />}
      </Cam>
      <Fill c="#fff" a={1 - prog(tt, 0, 0.6)} />
      <Fill c="#000" a={prog(t, D - 1.4, D)} />
      <Vignette strength={0.25} />
    </g>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  hook: Hook, egypt: Egypt, corridor: Corridor, door: Door, chamber: ChamberShot, knock: Knock, mouse: MouseShot, dark: DarkShot, escape: Escape,
};
void [rng, Worker, Jar, Statue];
