// Scenes 1–2: the shocking hook, the title, and the city that seemed impossible to conquer.
import React from 'react';
import {C, W, H, clamp, ease, easeIn, easeOut, lerp, prog, rng, backOut} from './lib';
import {Doodle} from './Hero';
import {Burst, Cam, Glow, HAND, Pop, Sparkle, Sweat, Txt, Vignette} from './fx';
import {TimeMachine} from './props';
import {Vortex} from './bg';
import {Bubble, LocCard, ShotProps, YearStamp, camAt, fadeWin} from './common';
import {
  Ball, Bombard, ByzHouse, Church, Citizen, Defender, Dust, Fill, Galley, HagiaSophia, Hero, HOUSES, Impact, Ottoman, RedCapLogo, Sea, Skyline, Sky, SmokeBank, Walls, feet, Banner, Tent,
} from './byz';

/** a street inside the city: houses, a church, Hagia Sophia behind */
export const CityStreet: React.FC<{t: number; kind?: 'day' | 'gold' | 'dusk' | 'night' | 'dawn' | 'smoke'; dark?: number; seed?: number; hs?: number; x0?: number; minarets?: number; mosque?: boolean}> = ({
  t, kind = 'gold', dark = 0, seed = 1, hs = 1100, x0 = -400, minarets = 0, mosque,
}) => {
  const R = rng(seed);
  let x = x0;
  const houses: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const w = 240 + Math.round(R() * 80);
    const h = 260 + Math.round(R() * 120);
    houses.push(<ByzHouse key={i} x={x} y={880} w={w} h={h} c={HOUSES[(i + seed) % 6]} dark={dark} balcony={i % 3 === 1} />);
    x += w;
  }
  return (
    <g>
      <Sky id={`cs${seed}${kind}`} kind={kind} stars={kind === 'night'} t={t} sun={kind === 'gold' ? [1650, 220] : null} />
      <HagiaSophia x={hs} y={560} s={0.7} dark={dark} minarets={minarets} mosque={mosque} />
      {houses}
      <rect x={-1500} y={880} width={5000} height={700} fill="#b8a07a" stroke={C.ink} strokeWidth={6} />
      {Array.from({length: 60}).map((_, i) => <path key={i} d={`M${-1400 + (i % 30) * 170 + (Math.floor(i / 30) % 2) * 85},${910 + Math.floor(i / 30) * 60} l140,0`} stroke={C.ink} strokeWidth={3} opacity={0.25} />)}
    </g>
  );
};

/** the land walls seen from the Ottoman side with the camp in front */
export const SiegeView: React.FC<{t: number; kind?: 'day' | 'gold' | 'dusk' | 'night' | 'dawn' | 'smoke'; breaches?: {x: number; d: number; r?: number}[]; dark?: number; flags?: number; smoke?: number; seed?: number}> = ({
  t, kind = 'day', breaches = [], dark = 0, flags = 0, smoke = 0, seed = 1,
}) => (
  <g>
    <Sky id={`sv${seed}${kind}`} kind={kind} stars={kind === 'night'} t={t} />
    <Skyline y={520} dark={dark} hs={1200} s={0.9} />
    <Walls y={860} breaches={breaches} dark={dark} flags={flags} t={t} />
    <rect x={-1500} y={960} width={5000} height={700} fill={dark > 0.5 ? '#3a3428' : '#a89060'} stroke={C.ink} strokeWidth={6} />
    {smoke > 0 && <SmokeBank y={880} t={t} a={smoke} />}
  </g>
);

// ================================================================== 1 — THE SHOCKING HOOK
export const Hook: React.FC<ShotProps> = ({t, D, cue}) => {
  const tPoint = cue("And it's pointed");
  const tBoom = cue('Boom!');
  const tBall = cue('A stone ball');
  const tShake = cue('The ground is shaking');
  const fly = prog(t, tBoom, tBoom + 0.55);
  const hit = tBoom + 0.55;
  const u = prog(t, hit, hit + 2.4);
  if (t < tPoint) {
    // extreme close-up on the muzzle, slow push, fuse burning
    return (
      <g>
        <Cam cx={lerp(1080, 1200, prog(t, 0, tPoint))} cy={720} z={lerp(2.6, 2.2, prog(t, 0, tPoint))} shake={2} t={t}>
          <Sky id="hk0" kind="dawn" />
          <rect x={-400} y={900} width={2800} height={500} fill="#8a7450" />
          <Bombard x={760} y={980} s={1.1} t={t} />
          <Ottoman seed={1} x={430} y={feet(980, 0.55)} s={0.55} face={0.7} look={[1, 0]} expr="flat" larm={[0.3, 0.2]} rarm={[-1.4, 0.4]}
            hold={<g transform="rotate(-60)"><line x1={0} y1={0} x2={0} y2={-120} stroke="#6a3a1a" strokeWidth={8} /><circle cx={0} cy={-124} r={10} fill="#ffb03a" /></g>} />
        </Cam>
        <Txt x={960} y={160} size={56} font={HAND} outline={6} opacity={prog(t, 0.6, 1)}>*fsssss...*</Txt>
        <Vignette strength={0.55} />
      </g>
    );
  }
  if (t < hit) {
    return (
      <g>
        <Cam cx={t < tBoom ? 860 : lerp(860, 1300, fly)} cy={600} z={1.0} shake={t > tBoom ? 26 * (1 - fly) : 2} t={t}>
          <Sky id="hk1" kind="dawn" />
          <Skyline y={520} hs={1500} s={0.9} />
          <Walls x0={900} x1={3000} y={860} />
          <rect x={-800} y={960} width={4000} height={600} fill="#8a7450" stroke={C.ink} strokeWidth={6} />
          <Bombard x={260} y={1000} s={0.8} t={t} fire={t > tBoom ? (t - tBoom) / 1.2 : -1} />
          <Hero x={650} y={feet(1040, 0.55)} s={0.55} expr={t > tBoom ? 'scared' : 'shock'} face={-0.6} look={[-1, -0.2]} brows="up" larm={[2.5, 0.2]} rarm={[-2.5, -0.2]} capOff={t > tBoom ? 0.3 : 0} />
          {t > tBoom && <Ball x={lerp(560, 1500, fly)} y={lerp(860, 520, fly) - Math.sin(fly * Math.PI) * 120} r={46} rot={fly * 400} />}
        </Cam>
        <Fill c="#fff2c0" a={t > tBoom ? (1 - prog(t, tBoom, tBoom + 0.3)) * 0.9 : 0} />
        {t > tBoom && <Burst t={t - tBoom} x={420} y={220} r={180} label="BOOM!" size={90} color="#ff8a2a" tcolor="#fff" />}
        <Vignette strength={0.5} />
      </g>
    );
  }
  // impact on the wall, then the hero's terrified close-up
  const close = t > tShake;
  return (
    <g>
      <Cam cx={close ? 600 : 1150} cy={close ? feet(1040, 0.55) + 20 : 560} z={close ? lerp(2.6, 2.9, prog(t, tShake, D)) : lerp(1.3, 1.1, prog(t, hit, tShake))} shake={lerp(30, 6, u)} t={t}>
        <SiegeView t={t} kind="dawn" breaches={[{x: 1200, d: easeOut(prog(t, hit, hit + 0.3)) * 0.8}]} smoke={0.3 * u} />
        <Impact x={1200} y={500} u={u} s={1.4} seed={3} />
        <Hero x={600} y={feet(1040, 0.55)} s={0.55} expr="scared" face={0.4} look={[close ? 0 : 1, 0]} brows="worried" larm={[2.5, 0.2]} rarm={[-2.5, -0.2]} tilt={0.04 * Math.sin(t * 30)} />
        <Sweat x={680} y={feet(1040, 0.55) - 50} t={t} />
      </Cam>
      <Dust t={t} n={90} a={0.8} />
      <Fill c="#fff2c0" a={(1 - prog(t, hit, hit + 0.25)) * 0.9} />
      <Burst t={t - hit} x={1500} y={220} r={170} label="CRASH!" size={70} color="#c8b48a" tcolor={C.ink} hold={2.2} />
      {t > tBall + 1.6 && t < tShake && <Pop t={t - tBall - 1.6} x={700} y={160} size={56} color="#fff">1,000 YEARS OLD!</Pop>}
      {close && <Pop t={t - tShake - 0.6} x={1400} y={200} size={60} font={HAND} outline={6} rot={4}>*eeeeeeee*</Pop>}
      <Vignette strength={0.55} />
    </g>
  );
};

export const Title: React.FC<ShotProps> = ({t}) => {
  const rows: [string, string, number][] = [['I ACCIDENTALLY WITNESSED', '#fff', 88], ['THE FALL OF', C.gold, 120], ['CONSTANTINOPLE!', C.gold, 150]];
  return (
    <g>
      <Sky id="tt" kind="dusk" />
      <Skyline y={760} hs={1450} s={1.2} dark={0.5} />
      <rect x={0} y={760} width={W} height={400} fill="#2a2430" />
      <SmokeBank y={760} t={t} a={0.4} />
      {rows.map(([w, c, size], ri) => {
        const tt = t - 0.15 - ri * 0.4;
        if (tt < 0) return null;
        const k = tt < 0.45 ? backOut(tt / 0.45, 2.4) : 1;
        return <g key={ri} transform={`translate(720,${200 + ri * 150}) scale(${k})`}><Txt x={0} y={0} size={size} color={c} outline={14} rot={-2 + Math.sin(t * 3 + ri)}>{w}</Txt></g>;
      })}
      {t > 1.3 && <Hero x={lerp(2200, 1500, easeOut(prog(t, 1.3, 1.9)))} y={feet(980, 0.52)} s={0.52} expr="scared" brows="worried" face={-0.4} larm={[2.4, 0.3]} rarm={[-2.4, -0.3]} />}
      <g opacity={ease(prog(t, 1.6, 2.2))}>
        <RedCapLogo x={340} y={760} s={0.42} t={t} />
        <Txt x={480} y={760} size={52} anchor="start" color="#fff" outline={7}>RED CAP HISTORY</Txt>
      </g>
      <Txt x={720} y={680} size={48} font={HAND} outline={6} opacity={ease(prog(t, 1.2, 1.7))}>1453</Txt>
      <Vignette strength={0.45} />
    </g>
  );
};

export const Hook2: React.FC<ShotProps> = ({t, D, cue}) => {
  const tArmy = cue('In front of me');
  const tMid = cue("And I'm standing right");
  const tHow = cue('How did I');
  const tBtn = cue('it started with a button');
  if (t < tArmy) {
    // inside: bells, people running
    return (
      <g>
        <Cam cx={lerp(800, 1100, prog(t, 0, tArmy))} cy={520} z={1.1} shake={3} t={t}>
          <CityStreet t={t} kind="dawn" dark={0.35} seed={2} />
          {Array.from({length: 5}).map((_, i) => <Citizen key={i} seed={i + 2} x={1800 - ((t * 280 + i * 360) % 2200)} y={feet(960 + (i % 2) * 20, 0.48)} s={0.48} face={-0.85} expr="scared" brows="worried" walk={t * 3 + i} larm={[2.4, 0.3]} rarm={[-0.9, -0.9]} />)}
        </Cam>
        {[0, 1].map((k) => <Pop key={k} t={t - 0.3 - k * 1.1} x={600 + k * 700} y={160 + k * 40} size={64} color={C.gold} rot={-6 + k * 10}>DONG!</Pop>)}
        <Vignette strength={0.5} />
      </g>
    );
  }
  if (t < tHow) {
    const tt = t - tArmy;
    return (
      <g>
        <Cam cx={lerp(700, 1200, prog(tt, 0, tHow - tArmy))} cy={lerp(540, 480, prog(tt, 0, 4))} z={lerp(1.2, 0.95, ease(prog(tt, 0, 4)))} shake={2} t={t}>
          <Sky id="h2" kind="dawn" />
          <Skyline y={420} hs={1600} s={0.8} dark={0.2} />
          <Walls x0={1100} x1={3200} y={700} dark={0.2} breaches={[{x: 1500, d: 0.7}]} />
          <rect x={-1000} y={800} width={4500} height={900} fill="#8a7450" stroke={C.ink} strokeWidth={6} />
          {Array.from({length: 7}).map((_, i) => <Tent key={i} x={-600 + i * 260} y={840 - (i % 2) * 20} s={0.55} c={i % 3 ? '#f2ead8' : '#c8a06a'} />)}
          {Array.from({length: 3}).map((_, r) => Array.from({length: 14}).map((_, i) => {
            const x = -700 + i * 130 + (r % 2) * 60;
            const y = 940 + r * 70;
            const j = Math.abs(Math.sin(t * 5 + i + r)) * 10;
            return <Ottoman key={`${r}${i}`} seed={i + r * 3} jan={(i + r) % 4 === 0} x={x} y={feet(y, 0.4) - j} s={0.4} face={0.7} look={[1, -0.3]} expr="grin" showLegs={r > 0 ? false : true}
              larm={[0.3, 0.2]} rarm={i % 2 ? [-2.5 + 0.3 * Math.sin(t * 7 + i), 0.3] : [-0.3, -0.2]} />;
          }))}
          {[200, 700, 1100].map((x) => <Banner key={x} x={x} y={900} t={t} h={300} c={x === 700 ? '#2a7a4a' : '#c8202a'} />)}
          <Hero x={1220} y={feet(1000, 0.5)} s={0.5} expr="scared" face={-0.6} look={[-1, 0]} brows="worried" larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />
        </Cam>
        <Pop t={tt - 0.6} x={500} y={160} size={64} color="#fff" hold={tMid - tArmy - 0.8}>TENS OF THOUSANDS</Pop>
        {t > tMid && <Pop t={t - tMid} x={960} y={150} size={60} color={C.gold}>29 MAY 1453</Pop>}
        <Vignette strength={0.45} />
      </g>
    );
  }
  const tt = t - tHow;
  return (
    <g>
      <Cam cx={960} cy={feet(1000, 0.6) + 40} z={lerp(1.9, 2.1, prog(tt, 0, 4))}>
        <CityStreet t={tHow} kind="dawn" dark={0.35} seed={2} />
        <Hero x={960} y={feet(1000, 0.6)} s={0.6} expr={t > tBtn ? 'sly' : 'flat'} face={0} look={[0, 0]} brows={t > tBtn ? undefined : 'up'}
          larm={[0.3, 0.2]} rarm={t > tBtn ? [-1.6, 0.6] : [-0.3, -0.2]} hold={t > tBtn ? <g transform="translate(0,-10)"><circle r={22} fill="#3ac86a" stroke={C.ink} strokeWidth={5} /></g> : undefined} />
      </Cam>
      <rect x={0} y={0} width={W} height={H} fill="#5a3a1a" opacity={0.35} />
      <Pop t={tt} x={1450} y={180} size={56} font={HAND} outline={6} hold={2}>*record scratch*</Pop>
      {t > tBtn && <Pop t={t - tBtn} x={1400} y={210} size={64} color="#7dffb0" rot={-3}>...A BUTTON.</Pop>}
      <Vignette strength={0.5} />
      <Fill c="#fff" a={prog(t, D - 0.25, D)} />
    </g>
  );
};

// ================================================================== 2 — THE CITY THAT SEEMED IMPOSSIBLE TO CONQUER
export const Arrive: React.FC<ShotProps> = ({t, D, cue}) => {
  const tPress = cue('I pressed it');
  const tCough = cue('The machine coughed');
  if (t < tCough) {
    const pressed = t > tPress + 0.4;
    return (
      <g>
        <Cam cx={1080} cy={lerp(640, 700, prog(t, 0, tCough))} z={lerp(1.6, 2.0, prog(t, 0, tCough))}>
          <Sky id="ar" kind="day" />
          <rect x={-400} y={880} width={2800} height={600} fill="#c9925a" stroke={C.ink} strokeWidth={6} />
          <TimeMachine x={1180} y={900} s={0.5} t={t} screen="HOME" glow={pressed ? 1 : 0} shake={pressed ? 0.6 : 0} />
          <circle cx={1180 - 0.5 * 30} cy={900 - 0.5 * 35} r={16} fill="#3ac86a" stroke={C.ink} strokeWidth={4} />
          <Hero x={900} y={feet(900, 0.62)} s={0.62} expr={pressed ? 'grin' : 'happy'} face={0.7} look={[1, 0.7]} larm={[0.3, 0.2]} rarm={t > tPress ? [-1.3, 0.2] : [-0.3, -0.2]} />
        </Cam>
        {t > tPress + 0.3 && <Pop t={t - tPress - 0.3} x={1500} y={200} size={70} color="#7dffb0" rot={4}>*BOOP*</Pop>}
        <Fill c="#fff" a={prog(t, tCough - 0.2, tCough)} />
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tCough;
  if (tt < 2.2) {
    return (
      <g>
        <Vortex t={t} hue1="#a83a2a" hue2="#ffd84d" />
        <g transform={`translate(${W / 2 + 240 * Math.sin(t * 1.4)},${H / 2 - 60}) rotate(${t * 200})`}>
          <Doodle x={0} y={-150} s={0.6} expr="scared" face={0} larm={[2.4, 0.5]} rarm={[-2.4, -0.5]} legs={[0.5, -0.5]} />
        </g>
        <Burst t={tt - 0.1} x={1500} y={200} r={130} label="COUGH! SPARK!" size={36} color="#c8c0b8" tcolor={C.ink} />
        <Fill c="#fff" a={1 - prog(tt, 0, 0.25) + prog(tt, 1.9, 2.2)} />
      </g>
    );
  }
  const t2 = tt - 2.2;
  const land = easeOut(prog(t2, 0, 0.4));
  return (
    <g>
      <Cam cx={960} cy={560} z={1.25}>
        <CityStreet t={t} kind="gold" seed={3} />
        {[[400, 4], [1500, 7], [1700, 9]].map(([x, seed], i) => <Citizen key={i} seed={seed} x={x} y={feet(980, 0.5)} s={0.5} face={i ? -0.6 : 0.6} look={[i ? -1 : 1, 0]} expr="o" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />)}
        <Hero x={960} y={lerp(-200, feet(1000, 0.58), land)} s={0.58} expr={t2 > 0.8 ? 'o' : 'shock'} face={0} look={[Math.sin(t * 2), 0]} squash={t2 > 0.4 ? -0.15 * Math.exp(-(t2 - 0.4) * 6) : 0} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        {t2 > 1 && [0, 1, 2].map((k) => { const ph = (t * 0.6 + k / 3) % 1; return <path key={k} d={`M${1100 + k * 30},700 q15,-30 0,-60 q-15,-30 0,-60`} fill="none" stroke="#fff" strokeWidth={6} opacity={0.7 * (1 - ph)} transform={`translate(0,${-ph * 50})`} />; })}
      </Cam>
      <Fill c="#fff" a={1 - prog(t2, 0, 0.3)} />
      {t2 > 1 && <Pop t={t2 - 1} x={960} y={160} size={56} color="#fff">SPICES · FISH · FRESH BREAD</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const City: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCap = cue('The capital');
  const tFound = cue('Founded by');
  const k = ease(prog(t, 0, D));
  return (
    <g>
      <Cam cx={lerp(800, 1150, k)} cy={lerp(560, 500, k)} z={lerp(1.25, 0.95, k)}>
        <Sky id="cty" kind="gold" sun={[1700, 200]} />
        <Sea y={620} t={t} color="#4a8ac8" />
        {Array.from({length: 5}).map((_, i) => <Galley key={i} x={((i * 520 + t * 30) % 2600) - 300} y={700 + (i % 2) * 40} s={0.28} t={t} rowing={false} crew={0} sail={i % 2 ? '#e8dcc0' : '#d8b890'} flag="#d8b04a" />)}
        <path d="M-400,760 C200,700 800,690 1300,720 C1700,740 2100,760 2400,760 L2400,1400 L-400,1400 Z" fill="#c8b48a" stroke={C.ink} strokeWidth={6} />
        <g transform="translate(0,140)"><Skyline y={760} hs={1100} s={1.15} seed={5} /></g>
        <rect x={-400} y={900} width={2800} height={500} fill="#b8a07a" stroke={C.ink} strokeWidth={6} />
        <Hero x={lerp(500, 900, k)} y={feet(1020, 0.5)} s={0.5} expr="happy" face={0.5} look={[1, -0.6]} blush larm={[0.3, 0.2]} rarm={[-2.4, 0.3]} walk={t * 1.0} />
      </Cam>
      <LocCard t={t - 0.4} place="CONSTANTINOPLE" date="SPRING 1453" dur={tCap + 1.2} />
      {t > tCap && t < tFound && <Pop t={t - tCap} x={960} y={150} size={60} color={C.gold}>CAPITAL OF THE BYZANTINE EMPIRE</Pop>}
      <YearStamp t={t - tFound - 0.6} year="330 AD" />
      {t > tFound + 2.6 && <Pop t={t - tFound - 2.6} x={760} y={160} size={56} color="#fff">ONCE THE RICHEST CITY IN THE WORLD</Pop>}
      <Vignette strength={0.25} />
    </g>
  );
};

const Stall: React.FC<{x: number; y: number; goods: 'silk' | 'spice' | 'silver'; t: number}> = ({x, y, goods, t}) => (
  <g>
    <rect x={x - 150} y={y - 140} width={300} height={140} fill="#a87a4a" stroke={C.ink} strokeWidth={5} />
    <path d={`M${x - 180},${y - 250} L${x + 180},${y - 250} L${x + 160},${y - 200} L${x - 160},${y - 200} Z`} fill={goods === 'silk' ? '#c8302a' : goods === 'spice' ? '#e8a03a' : '#3a6ab8'} stroke={C.ink} strokeWidth={5} />
    {[-1, 1].map((k) => <line key={k} x1={x + k * 160} y1={y - 210} x2={x + k * 160} y2={y - 140} stroke="#6a3a1a" strokeWidth={8} />)}
    {goods === 'silk' && ['#c8302a', '#8a3ab8', '#e8c040', '#3a8ab8'].map((c, i) => <path key={c} d={`M${x - 120 + i * 60},${y - 200} q20,${30 + 6 * Math.sin(t * 3 + i)} 0,${70}`} stroke={c} strokeWidth={26} fill="none" />)}
    {goods === 'spice' && ['#e85a2a', '#e8c040', '#8a5a2a', '#5a8a3a'].map((c, i) => <path key={c} d={`M${x - 120 + i * 70},${y - 140} a28,24 0 0,1 56,0 Z`} fill={c} stroke={C.ink} strokeWidth={4} />)}
    {goods === 'silver' && [0, 1, 2].map((i) => <ellipse key={i} cx={x - 80 + i * 80} cy={y - 150} rx={30} ry={12} fill="#d8dce4" stroke={C.ink} strokeWidth={4} />)}
  </g>
);

export const Market: React.FC<ShotProps> = ({t, D, cue}) => {
  const tShips = cue('Ships crowded');
  const tHS = cue('And above everything');
  if (t < tShips) {
    return (
      <g>
        <Cam cx={lerp(700, 1200, prog(t, 0, tShips))} cy={560} z={1.2}>
          <CityStreet t={t} kind="gold" seed={4} />
          <Stall x={420} y={900} goods="silk" t={t} />
          <Stall x={960} y={900} goods="spice" t={t} />
          <Stall x={1500} y={900} goods="silver" t={t} />
          {[[420, 3, 0.6], [960, 9, -0.6], [1500, 5, 0.6]].map(([x, seed, f], i) => <Citizen key={i} seed={seed} x={x + 40} y={feet(880, 0.42)} s={0.42} face={f} expr="happy" showLegs={false} larm={[0.3, 0.2]} rarm={[-1.8 + 0.3 * Math.sin(t * 4 + i), 0.5]} />)}
          {Array.from({length: 5}).map((_, i) => <Citizen key={'w' + i} seed={i + 10} x={((i * 470 + t * 70 * (i % 2 ? 1 : -1)) % 2200 + 2200) % 2200 - 200} y={feet(1010, 0.48)} s={0.48} face={i % 2 ? 0.85 : -0.85} walk={t * 1.4 + i} expr="smile" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />)}
          <Hero x={lerp(600, 1300, prog(t, 0, tShips))} y={feet(1030, 0.55)} s={0.55} expr="happy" face={Math.sin(t * 1.5) * 0.8} look={[Math.sin(t * 1.5), -0.4]} walk={t * 1.2} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        {['SILK', 'SPICES', 'SILVER'].map((w, i) => <Pop key={w} t={t - 0.4 - i * 0.7} x={420 + i * 540} y={160} size={60} color={C.gold} rot={-3 + i * 3} hold={tShips - 0.6 - i * 0.7}>{w}</Pop>)}
        <Vignette strength={0.3} />
      </g>
    );
  }
  if (t < tHS) {
    const tt = t - tShips;
    return (
      <g>
        <Cam cx={lerp(800, 1100, prog(tt, 0, tHS - tShips))} cy={540} z={1.05}>
          <Sky id="gh" kind="gold" sun={[1600, 200]} />
          <rect x={-400} y={300} width={2800} height={260} fill="#d8c8a0" />
          <Skyline y={520} hs={1600} s={0.6} seed={8} />
          <Sea y={540} t={t} color="#3a8ac8" />
          {Array.from({length: 7}).map((_, i) => <Galley key={i} x={-200 + i * 360 + Math.sin(t * 0.3 + i) * 20} y={760 + (i % 2) * 90} s={0.4} t={t} rowing={i % 2 === 0} crew={2} sail={['#e8dcc0', '#d8b890', '#c8a070'][i % 3]} flag={i % 2 ? '#d8b04a' : '#a82a2a'} />)}
          <rect x={-400} y={940} width={2800} height={400} fill="#a8906a" stroke={C.ink} strokeWidth={6} />
          <Hero x={1500} y={feet(1040, 0.5)} s={0.5} expr="happy" face={-0.6} look={[-1, -0.4]} larm={[0.3, 0.2]} rarm={[-2.0, -0.1]} />
        </Cam>
        <Pop t={tt - 0.3} x={600} y={150} size={70} color={C.gold}>THE GOLDEN HORN</Pop>
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tHS;
  return (
    <g>
      <Cam cx={960} cy={lerp(700, 480, ease(prog(tt, 0, 3)))} z={lerp(1.8, 1.05, ease(prog(tt, 0, 3)))}>
        <Sky id="hs" kind="gold" sun={[1650, 180]} />
        <HagiaSophia x={960} y={900} s={1.25} glow={0.5} />
        <rect x={-400} y={900} width={2800} height={400} fill="#b8a07a" stroke={C.ink} strokeWidth={6} />
        {[0, 1, 2, 3].map((k) => <Sparkle key={k} x={700 + k * 180} y={260 + (k % 2) * 60} r={24} t={t + k} />)}
        <Hero x={1500} y={feet(1040, 0.5)} s={0.5} expr="o" face={-0.6} look={[-0.8, -1]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <Pop t={tt - 0.4} x={960} y={120} size={84} color="#fff">HAGIA SOPHIA</Pop>
      <Vignette strength={0.3} />
    </g>
  );
};

export const Shrink: React.FC<ShotProps> = ({t, D, cue}) => {
  const tEmp = cue('Its empire had shrunk');
  const tPop = cue('Instead of half');
  const tFields = cue('Whole neighborhoods');
  if (t < tPop) {
    const k = ease(prog(t, tEmp, tEmp + 2.6));
    return (
      <g>
        <rect x={0} y={0} width={W} height={H} fill="#f2e6c8" />
        <g transform="translate(960,560)">
          <path d={`M-700,-80 C-500,-300 -100,-340 200,-260 C500,-200 700,-60 640,140 C500,300 100,320 -300,260 C-560,220 -760,100 -700,-80 Z`} fill="#8ab8d8" />
          <g transform={`scale(${lerp(1, 0.08, k)})`} opacity={1}>
            <path d="M-600,-60 C-400,-260 -60,-300 220,-220 C460,-160 620,-40 560,120 C420,260 80,280 -260,220 C-500,180 -660,80 -600,-60 Z" fill="#9a5ab8" stroke={C.ink} strokeWidth={8 / lerp(1, 0.08, k)} opacity={0.8} />
          </g>
          <circle r={12} fill={C.red} stroke={C.ink} strokeWidth={4} />
          <Txt x={0} y={50} size={36} color={C.red} outline={0} shadow={false} opacity={k}>CONSTANTINOPLE</Txt>
        </g>
        <Txt x={960} y={130} size={64} color="#6a3a8a" outline={0} shadow={false} opacity={1 - k * 0.5}>BYZANTINE EMPIRE</Txt>
        <Hero x={260} y={feet(1000, 0.5)} s={0.5} expr={k > 0.5 ? 'frown' : 'o'} face={0.6} look={[1, -0.5]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        <Vignette strength={0.25} />
      </g>
    );
  }
  const tt = t - tPop;
  const n = Math.round(lerp(500000, 50000, easeOut(prog(tt, 0.3, 2.2))) / 1000) * 1000;
  return (
    <g>
      <Cam cx={lerp(800, 1150, prog(tt, 0, D - tPop))} cy={540} z={1.05}>
        <Sky id="sh" kind="gold" />
        <Skyline y={560} hs={1500} s={0.75} seed={9} />
        <rect x={-400} y={560} width={2800} height={800} fill="#9ab86a" stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => <g key={i}><rect x={-200 + i * 190} y={680 + (i % 2) * 90} width={14} height={60} fill="#7a4a22" /><circle cx={-193 + i * 190} cy={670 + (i % 2) * 90} r={40} fill="#5a9a3a" stroke={C.ink} strokeWidth={4} />
          {t > tFields && <circle cx={-180 + i * 190} cy={660 + (i % 2) * 90} r={8} fill="#e85a2a" />}</g>)}
        <path d="M-400,880 L2400,880" stroke="#c8b48a" strokeWidth={60} />
        <ByzHouse x={400} y={900} w={220} h={200} c={HOUSES[2]} />
        <ByzHouse x={1300} y={900} w={200} h={180} c={HOUSES[4]} />
        <Hero x={900} y={feet(1000, 0.5)} s={0.5} expr="o" face={0.4} look={[0.6, -0.3]} walk={t} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <rect x={610} y={50} width={700} height={140} rx={24} fill="rgba(10,10,20,0.82)" />
      <Txt x={960} y={120} size={74} color={C.gold} outline={0}>{`~${n.toLocaleString('en-US')} PEOPLE`}</Txt>
      {t > tFields && <Pop t={t - tFields} x={960} y={260} size={52} color="#fff">FIELDS AND ORCHARDS INSIDE THE CITY</Pop>}
      <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
      <Vignette strength={0.25} />
    </g>
  );
};

export const WallsShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTheo = cue('The Theodosian Walls');
  const tMoat = cue('A moat');
  const tThou = cue('For a thousand years');
  const lab = (txt: string, x: number, y: number, at: number) => t > at && <g opacity={prog(t, at, at + 0.4)}><line x1={x} y1={y} x2={x} y2={y - 90} stroke="#fff" strokeWidth={4} /><Txt x={x} y={y - 120} size={42} color="#fff" outline={6}>{txt}</Txt></g>;
  const cam = camAt(t, [[0, 1000, 420, 0.75], [tTheo, 900, 560, 1.0], [tMoat, 900, 600, 1.15], [tThou, 1000, 480, 0.8]]);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <SiegeView t={t} kind="day" seed={3} />
        {lab('MOAT', 300, 900, tMoat + 0.3)}
        {lab('OUTER WALL', 700, 640, tMoat + 1.2)}
        {lab('INNER WALL', 1080, 400, tMoat + 2.2)}
        {lab('~100 TOWERS', 1440, 260, tMoat + 3.4)}
        <Hero x={1700} y={feet(1060, 0.45)} s={0.45} expr="o" face={-0.6} look={[-1, -1]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      {t > tTheo && t < tMoat + 0.3 && <Pop t={t - tTheo} x={960} y={140} size={76} color={C.gold}>THE THEODOSIAN WALLS</Pop>}
      {t > tThou && <Pop t={t - tThou} x={960} y={140} size={64} color="#fff">UNBROKEN FOR 1,000 YEARS</Pop>}
      <Vignette strength={0.25} />
    </g>
  );
};

export const Safe: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTurns = cue('That, it turns out');
  const pat = Math.sin(t * 8) > 0;
  if (t < tTurns) {
    return (
      <g>
        <Cam cx={900} cy={600} z={1.6}>
          <Sky id="sf" kind="gold" />
          <rect x={-400} y={200} width={2800} height={700} fill="#d2bf98" stroke={C.ink} strokeWidth={6} />
          {[380, 560, 740].map((y) => <rect key={y} x={-400} y={y} width={2800} height={16} fill="#b8583a" />)}
          {Array.from({length: 30}).map((_, i) => <rect key={i} x={-300 + (i % 10) * 220 + (Math.floor(i / 10) % 2) * 110} y={240 + Math.floor(i / 10) * 180} width={200} height={130} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.3} />)}
          <rect x={-400} y={900} width={2800} height={400} fill="#b8a07a" stroke={C.ink} strokeWidth={6} />
          <Hero x={900} y={feet(1000, 0.6)} s={0.6} expr="happy" face={-0.6} look={[-1, 0]} larm={pat ? [2.0, -0.2] : [1.8, -0.4]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Bubble x={1300} y={240} w={620} h={130} text={'"Well, I\'m definitely\nsafe here."'} size={48} tail={[-160, 100]} a={prog(t, 1.0, 1.3)} />
        {pat && t < 1.6 && <Pop t={t - 0.3} x={500} y={200} size={50} font={HAND} outline={5}>*pat pat*</Pop>}
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tTurns;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#1a1414" />
      <Cam cx={960} cy={feet(1000, 0.6) + 20} z={2.4}>
        <Hero x={960} y={feet(1000, 0.6)} s={0.6} expr="happy" face={0} look={[0, 0]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <rect x={0} y={0} width={W} height={H} fill="#808080" opacity={0.4} style={{mixBlendMode: 'saturation'}} />
      <Pop t={tt - 0.3} x={960} y={150} size={80} color={C.red} rot={-3}>WORST PREDICTION EVER</Pop>
      <Fill c="#000" a={1 - prog(tt, 0, 0.12)} />
    </g>
  );
};

void [clamp, easeIn, Glow, Church, Defender, fadeWin, rng];
