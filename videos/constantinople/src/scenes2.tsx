// Scenes 3–5: the young sultan, the cannons begin, the impossible plan.
import React from 'react';
import {C, W, H, clamp, ease, easeIn, easeOut, lerp, prog, rng, backOut} from './lib';
import {Burst, Cam, Glow, HAND, Pop, Sweat, Txt, Vignette} from './fx';
import {LocCard, ShotProps, YearStamp, camAt, fadeWin} from './common';
import {SiegeView} from './scenes1';
import {
  Ball, Banner, Bombard, Chain, CityMap, Defender, Dust, Emperor, Fill, Galley, Giustiniani, Hero, Impact, Mehmed, Orban, Ottoman, Ox, Sea, Shield, Shovel, Skyline, Sky,
  SmokeBank, Spear, Tent, Torch, WallTop, Walls, feet, runArms, HagiaSophia,
} from './byz';

const Camp: React.FC<{t: number; kind?: 'day' | 'gold' | 'dusk' | 'night' | 'dawn'}> = ({t, kind = 'gold'}) => (
  <g>
    <Sky id={`cp${kind}`} kind={kind} stars={kind === 'night'} t={t} />
    <Skyline y={480} hs={1500} s={0.6} />
    <Walls x0={800} x1={3000} y={600} />
    <rect x={-1000} y={680} width={4500} height={900} fill="#a89060" stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 9}).map((_, i) => <Tent key={i} x={-500 + i * 240} y={760 - (i % 2) * 30} s={0.6} c={i % 3 ? '#f2ead8' : '#c8a06a'} />)}
    {[-200, 500, 1200].map((x, i) => <Banner key={x} x={x} y={800} t={t} c={i === 1 ? '#2a7a4a' : '#c8202a'} />)}
  </g>
);

// ================================================================== 3 — THE YOUNG SULTAN
export const Sultan: React.FC<ShotProps> = ({t, D, cue}) => {
  const tName = cue('His name was');
  const t21 = cue('only twenty one');
  const cam = camAt(t, [[0, 760, 600, 1.4], [tName, 820, 520, 1.15], [t21, 700, 520, 1.7]]);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <Camp t={t} />
        <rect x={420} y={800} width={600} height={30} fill="#7a4a22" stroke={C.ink} strokeWidth={5} />
        {[460, 980].map((x) => <line key={x} x1={x} y1={830} x2={x} y2={980} stroke="#6a3a1a" strokeWidth={12} />)}
        <g transform="translate(720,780) scale(0.42) skewX(-8)"><CityMap x={0} y={0} t={t} /></g>
        <Mehmed x={560} y={feet(1000, 0.58)} s={0.58} face={0.6} look={[1, 0.6]} expr={t > t21 ? 'flat' : 'flat'} brows={t > tName ? 'angry' : undefined} larm={[0.3, 0.2]} rarm={[-1.3 + 0.2 * Math.sin(t * 2), 0.6]} />
        <Ottoman seed={2} jan x={260} y={feet(1000, 0.52)} s={0.52} face={0.6} expr="flat" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} hold={<Spear />} />
        <Hero x={1500} y={feet(1040, 0.42)} s={0.42} expr="o" face={-0.6} look={[-1, 0]} larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />
      </Cam>
      {t > tName && t < t21 && <LocCard t={t - tName} place="SULTAN OF THE OTTOMAN EMPIRE" date="MEHMED II" dur={t21 - tName - 0.5} />}
      {t > t21 && <g transform={`translate(1450,200) scale(${backOut(prog(t, t21, t21 + 0.4), 2)})`}>
        <circle r={110} fill={C.red} stroke={C.ink} strokeWidth={8} /><Txt x={0} y={-10} size={110} color="#fff" outline={0}>21</Txt>
        <Txt x={0} y={60} size={30} color="#fff" outline={0}>YEARS OLD</Txt></g>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const Dream: React.FC<ShotProps> = ({t, D, cue}) => {
  const tYear = cue('A year earlier');
  if (t < tYear) {
    return (
      <g>
        <rect x={0} y={0} width={W} height={H} fill="#2a2440" />
        <Glow id="drm" x={960} y={540} r={700} color="#ffd890" a={0.25} />
        <g transform={`translate(960,520) scale(${lerp(0.8, 1, ease(prog(t, 0, tYear)))})`}>
          <ellipse rx={560} ry={300} fill="#fbf6e8" stroke={C.ink} strokeWidth={8} />
          <g transform="scale(0.48) translate(0,40)"><Skyline y={300} hs={0} s={1.2} /></g>
        </g>
        {[0, 1, 2].map((k) => <circle key={k} cx={500 - k * 70} cy={820 + k * 50} r={36 - k * 8} fill="#fbf6e8" stroke={C.ink} strokeWidth={5} />)}
        <Mehmed x={260} y={feet(1080, 0.45)} s={0.45} face={0.6} look={[1, -1]} expr="smile" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        <Pop t={t - 0.4} x={960} y={120} size={56} color={C.gold}>A BOYHOOD DREAM</Pop>
      </g>
    );
  }
  const tt = t - tYear;
  const build = ease(prog(tt, 0.3, 3.5));
  return (
    <g>
      <Cam cx={960} cy={520} z={lerp(1.15, 1.0, prog(tt, 0, 6))}>
        <Sky id="drm2" kind="day" />
        <path d="M-400,560 C300,500 900,520 1500,480 C1900,460 2200,500 2400,500 L2400,700 L-400,700 Z" fill="#7aa05a" stroke={C.ink} strokeWidth={5} />
        <Sea y={640} t={t} color="#3a7ac0" />
        <path d="M-400,700 C200,640 700,620 1100,660 L1100,1400 L-400,1400 Z" fill="#8aaa5a" stroke={C.ink} strokeWidth={6} />
        <g transform={`translate(500,700) scale(1, ${build})`}>
          <path d="M-300,0 L-300,-200 L300,-200 L300,0 Z" fill="#c8b48c" stroke={C.ink} strokeWidth={6} />
          {[-300, 0, 300].map((x, i) => <g key={x}><rect x={x - 70} y={-340 - (i === 1 ? 80 : 0)} width={140} height={340 + (i === 1 ? 80 : 0)} fill="#d2bf98" stroke={C.ink} strokeWidth={6} />
            <path d={`M${x - 80},${-340 - (i === 1 ? 80 : 0)} L${x},${-430 - (i === 1 ? 80 : 0)} L${x + 80},${-340 - (i === 1 ? 80 : 0)} Z`} fill="#8a4a2a" stroke={C.ink} strokeWidth={5} /></g>)}
        </g>
        {build > 0.95 && <Banner x={500} y={260} t={t} h={140} />}
        <Galley x={lerp(1900, 1450, prog(tt, 2, D - tYear))} y={760} s={0.4} t={t} flip crew={2} />
        {tt > 4 && <Burst t={tt - 4} x={1300} y={560} r={100} label="HALT!" size={44} />}
      </Cam>
      <YearStamp t={tt - 0.2} year="1452" />
      <Pop t={tt - 1.4} x={760} y={150} size={56} color="#fff">A FORTRESS ON THE BOSPHORUS</Pop>
      <Vignette strength={0.3} />
    </g>
  );
};

export const Army: React.FC<ShotProps> = ({t, D, cue}) => {
  const tHist = cue('Historians still argue');
  const tHorse = cue('Horses, tents');
  const k = ease(prog(t, 0, D));
  return (
    <g>
      <Cam cx={lerp(700, 1100, k)} cy={lerp(620, 500, k)} z={lerp(1.3, 0.85, k)}>
        <Camp t={t} kind="day" />
        {Array.from({length: 5}).map((_, r) => Array.from({length: 18}).map((_, i) => {
          const x = -800 + i * 140 + (r % 2) * 70 + t * 40;
          const y = 860 + r * 80;
          return <Ottoman key={`${r}${i}`} seed={i + r} jan={(i + r) % 5 === 0} x={x} y={feet(y, 0.4)} s={0.4} face={0.8} look={[1, 0]} expr="flat" walk={t * 1.4 + i * 0.1} showLegs={r < 2}
            larm={[0.3, 0.2]} rarm={[-0.6, 0.3]} hold={i % 2 ? <Spear len={220} /> : undefined} />;
        }))}
        {t > tHorse && Array.from({length: 4}).map((_, i) => <Ox key={i} x={-300 + i * 420 + t * 60} y={1260} s={0.55} t={t} walk />)}
      </Cam>
      {t > tHist && t < tHorse && <g transform={`translate(960,170) scale(${backOut(prog(t, tHist, tHist + 0.4), 2)})`}>
        <rect x={-420} y={-80} width={840} height={160} rx={24} fill="rgba(10,10,20,0.85)" stroke={C.gold} strokeWidth={5} />
        <Txt x={0} y={-20} size={60} color={C.gold} outline={0}>50,000 – 80,000</Txt>
        <Txt x={0} y={44} size={36} color="#fff" outline={0} font={HAND}>soldiers (estimates vary)</Txt>
      </g>}
      {t > tHorse && <Pop t={t - tHorse} x={960} y={150} size={58} color="#fff">TO THE HORIZON</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const EmperorShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSeven = cue('About seven thousand');
  const tGiu = cue('led by');
  const cam = camAt(t, [[0, 900, 560, 1.35], [tSeven, 960, 560, 1.05], [tGiu > 0 ? tSeven + 4 : 99, 1250, 560, 1.4]]);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <Sky id="em" kind="gold" />
        <Skyline y={560} hs={1500} s={0.7} />
        <WallTop y={900} />
        <Emperor x={800} y={feet(1000, 0.6)} s={0.6} face={0.4} look={[0.6, 0]} expr="frown" brows="worried" larm={[0.3, 0.2]} rarm={[-1.0, 1.0]} />
        {Array.from({length: 6}).map((_, i) => <Defender key={i} seed={i} x={1100 + i * 150} y={feet(1000, 0.5)} s={0.5} face={-0.6} look={[-1, 0]} expr="flat" larm={[0.3, 0.2]} rarm={[-0.6, 0.3]} hold={<Spear />} holdL={i % 2 ? <Shield /> : undefined} />)}
        <Giustiniani x={1250} y={feet(1000, 0.58)} s={0.58} face={-0.6} look={[-1, 0]} expr="smile" larm={[0.3, 0.2]} rarm={[-2.2, 0.4]} />
        <Hero x={300} y={feet(1040, 0.45)} s={0.45} expr="o" face={0.7} look={[1, 0]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <LocCard t={t - 0.3} place="THE LAST BYZANTINE EMPEROR" date="CONSTANTINE XI" dur={tSeven - 0.6} />
      {t > tSeven && <g>
        <rect x={660} y={60} width={600} height={130} rx={24} fill="rgba(10,10,20,0.82)" />
        <Txt x={960} y={125} size={70} color={C.gold} outline={0}>~7,000 DEFENDERS</Txt>
      </g>}
      {t > tSeven + 4 && <Txt x={1250} y={330} size={44} font={HAND} outline={6} opacity={prog(t, tSeven + 4, tSeven + 4.5)}>Giovanni Giustiniani (Genoa)</Txt>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const Odds: React.FC<ShotProps> = ({t, D, cue}) => {
  const tMath = cue('Even I could');
  const tWalk = cue('I watched the emperor');
  const tSiege = cue('It was a siege');
  if (t < tWalk) {
    return (
      <g>
        <rect x={0} y={0} width={W} height={H} fill="#f2e6c8" />
        <g transform="translate(560,560)">
          <rect x={-220} y={-260} width={440} height={520} rx={20} fill="#6a2a7a" opacity={0.15} />
          {Array.from({length: 7}).map((_, i) => <circle key={i} cx={-150 + (i % 4) * 100} cy={-80 + Math.floor(i / 4) * 100} r={30} fill="#6a2a7a" stroke={C.ink} strokeWidth={4} />)}
          <Txt x={0} y={200} size={56} color="#6a2a7a" outline={0} shadow={false}>~7,000</Txt>
        </g>
        <g transform="translate(1360,560)">
          <rect x={-320} y={-260} width={640} height={520} rx={20} fill="#c8202a" opacity={0.12} />
          {Array.from({length: 60}).map((_, i) => <circle key={i} cx={-280 + (i % 12) * 50} cy={-220 + Math.floor(i / 12) * 70} r={20} fill="#c8202a" stroke={C.ink} strokeWidth={3} opacity={prog(t, i * 0.03, i * 0.03 + 0.2)} />)}
          <Txt x={0} y={200} size={56} color="#c8202a" outline={0} shadow={false}>50–80,000</Txt>
        </g>
        <Txt x={960} y={560} size={80} color={C.ink} outline={0} shadow={false}>VS</Txt>
        {t > tMath && <Hero x={960} y={feet(1060, 0.4)} s={0.4} expr="worried" brows="worried" face={0} larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />}
        {t > tMath && <Pop t={t - tMath} x={960} y={120} size={64} color={C.red}>NOT GOOD MATH.</Pop>}
      </g>
    );
  }
  const tt = t - tWalk;
  return (
    <g>
      <Cam cx={lerp(700, 1200, prog(tt, 0, D - tWalk))} cy={600} z={1.3}>
        <Sky id="od" kind="dusk" />
        <Skyline y={560} hs={1500} s={0.7} dark={0.3} />
        <WallTop y={900} dark={0.3} />
        <Emperor x={lerp(500, 1300, prog(tt, 0, D - tWalk))} y={feet(1000, 0.58)} s={0.58} face={0.8} look={[1, -0.2]} expr="flat" brows="worried" walk={tt * 0.8} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        <Hero x={lerp(250, 1000, prog(tt, 0, D - tWalk))} y={feet(1030, 0.48)} s={0.48} expr={t > tSiege ? 'frown' : 'o'} face={0.6} look={[1, -0.3]} brows={t > tSiege ? 'worried' : undefined} walk={tt * 0.8} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      {t > tSiege && <Pop t={t - tSiege} x={960} y={150} size={96} color="#fff">IT WAS A SIEGE.</Pop>}
      <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
      <Vignette strength={0.45} />
    </g>
  );
};

// ================================================================== 4 — THE CANNONS BEGIN
export const OrbanShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tHired = cue('Mehmed had hired');
  const tFun = cue('Fun fact');
  const tAfford = cue("They couldn't afford");
  if (t < tFun) {
    return (
      <g>
        <Cam cx={lerp(700, 1000, prog(t, 0, tFun))} cy={600} z={t < tHired ? 1.6 : 1.15}>
          <Sky id="ob" kind="day" />
          <rect x={-400} y={880} width={2800} height={600} fill="#8a7450" stroke={C.ink} strokeWidth={6} />
          <Glow id="forge" x={300} y={800} r={300} color="#ff8a2a" a={0.5} />
          <path d="M150,880 L150,650 C150,560 450,560 450,650 L450,880 Z" fill="#7a6a5a" stroke={C.ink} strokeWidth={6} />
          <path d="M240,880 L240,760 C240,720 360,720 360,760 L360,880 Z" fill="#ff8a2a" stroke={C.ink} strokeWidth={5} />
          <Bombard x={1150} y={930} s={0.85} t={t} />
          <Orban x={720} y={feet(1000, 0.58)} s={0.58} face={0.6} look={[1, 0]} expr="grin" larm={[0.3, 0.2]} rarm={[-1.5 + 0.5 * Math.sin(t * 8), 0.3]}
            hold={<g transform="rotate(-30)"><line x1={0} y1={0} x2={0} y2={-110} stroke="#6a3a1a" strokeWidth={9} /><rect x={-30} y={-140} width={60} height={34} fill="#5a5a62" stroke={C.ink} strokeWidth={4} /></g>} />
          <Hero x={1650} y={feet(1040, 0.48)} s={0.48} expr="shock" face={-0.6} look={[-1, -0.2]} brows="up" larm={[1.1, -1.0]} rarm={[-1.1, 1.0]} />
        </Cam>
        {t > tHired && <LocCard t={t - tHired} place="CANNON ENGINEER" date="ORBAN" dur={tFun - tHired - 0.5} />}
        {t > 0.4 && t < tHired && <Pop t={t - 0.4} x={960} y={160} size={70} color={C.gold}>THE CANNONS</Pop>}
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tFun;
  return (
    <g>
      <Cam cx={960} cy={560} z={1.2}>
        <Sky id="ob2" kind="gold" />
        <WallTop y={900} />
        <Emperor x={1300} y={feet(1000, 0.58)} s={0.58} face={-0.6} look={[-1, 0]} expr={t > tAfford ? 'frown' : 'o'} brows={t > tAfford ? 'worried' : undefined} larm={[0.3, 0.2]} rarm={[-1.0, 1.0]}
          hold={t > tAfford ? <g transform="translate(-10,-10)"><path d="M-30,0 C-30,-40 30,-40 30,0 C30,30 -30,30 -30,0 Z" fill="#c8a06a" stroke={C.ink} strokeWidth={4} /></g> : undefined} />
        <Orban x={700} y={feet(1000, 0.58)} s={0.58} face={0.6} look={[1, 0]} expr={t > tAfford ? 'frown' : 'grin'} larm={[0.3, 0.2]} rarm={[-1.5, 0.4]}
          hold={<g transform="translate(0,-20)"><rect x={-50} y={-40} width={100} height={70} fill="#fbf6e8" stroke={C.ink} strokeWidth={4} /><path d="M-30,10 L30,10 L20,-20 L-20,-20 Z" fill="#8a6a2a" /></g>} />
        {t > tAfford && <Txt x={1320} y={feet(1000, 0.58) - 160} size={50} color="#fff" outline={6}>...</Txt>}
      </Cam>
      <rect x={0} y={0} width={W} height={H} fill="#7a5a2a" opacity={0.25} />
      <Pop t={tt - 0.2} x={960} y={140} size={64} color={C.gold}>FUN FACT</Pop>
      {t > tAfford && <Pop t={t - tAfford} x={960} y={250} size={70} color={C.red} rot={-3}>TOO EXPENSIVE!</Pop>}
      <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
      <Vignette strength={0.4} />
    </g>
  );
};

export const BombardShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tOx = cue('It took dozens');
  if (t < tOx) {
    return (
      <g>
        <Cam cx={lerp(400, 1400, ease(prog(t, 0, tOx)))} cy={640} z={1.35}>
          <Sky id="bm" kind="day" />
          <rect x={-400} y={880} width={2800} height={600} fill="#8a7450" stroke={C.ink} strokeWidth={6} />
          <Bombard x={900} y={960} s={1.6} t={t} />
          <Hero x={1500} y={feet(1040, 0.45)} s={0.45} expr="shock" face={-0.7} look={[-1, -0.6]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
          <Ball x={1700} y={990} r={50} />
        </Cam>
        <g opacity={prog(t, 0.6, 1)}><line x1={300} y1={900} x2={1620} y2={900} stroke="#fff" strokeWidth={6} /><Txt x={960} y={860} size={56} color={C.gold} outline={7}>≈ 8 METERS</Txt></g>
        {t > cue('The biggest one', 0.6) && <Pop t={t - cue('The biggest one', 0.6)} x={1450} y={180} size={56} color="#fff">STONE BALLS: 500+ KG</Pop>}
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tOx;
  return (
    <g>
      <Cam cx={lerp(800, 1200, prog(tt, 0, D - tOx))} cy={600} z={0.95}>
        <Sky id="bm2" kind="day" />
        <rect x={-400} y={840} width={3200} height={600} fill="#8a7450" stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 10}).map((_, i) => <Ox key={i} x={200 + i * 180 + tt * 30 + (i % 2) * 30} y={960 + (i % 2) * 40} s={0.5} t={t} walk />)}
        <line x1={2000 + tt * 30} y1={900} x2={200 + tt * 30} y2={900} stroke="#7a4a22" strokeWidth={6} />
        <Bombard x={100 + tt * 30} y={1000} s={0.75} t={t} />
        <Hero x={1600} y={feet(1060, 0.42)} s={0.42} expr="o" face={-0.7} look={[-1, 0]} larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />
      </Cam>
      <Pop t={tt - 0.4} x={960} y={150} size={60} color="#fff">DOZENS OF OXEN</Pop>
      <Vignette strength={0.3} />
    </g>
  );
};

export const Fire: React.FC<ShotProps> = ({t, D, cue}) => {
  const tStop = cue("And it didn't stop");
  const tDay = cue('Day after day');
  const shots = [0.6, tStop + 0.3, tDay + 0.2, tDay + 1.6, tDay + 3.0, tDay + 4.4];
  const last = shots.filter((s) => s <= t).pop() ?? -9;
  const u = t - last;
  const seg = Math.max(0, shots.indexOf(last)) % 3;
  const breaches = [{x: 900, d: easeOut(prog(t, shots[1] + 0.6, shots[1] + 1)) * 0.7}, {x: 1500, d: easeOut(prog(t, shots[3] + 0.6, shots[3] + 1)) * 0.9}, {x: 400, d: easeOut(prog(t, shots[5] + 0.6, shots[5] + 1)) * 0.6}];
  return (
    <g>
      {seg === 1 ? (
        <Cam cx={600} cy={700} z={1.5} shake={u < 1 ? 18 * (1 - u) : 2} t={t}>
          <Sky id="fr1" kind="day" mix={0.3} />
          <rect x={-400} y={880} width={2800} height={600} fill="#8a7450" stroke={C.ink} strokeWidth={6} />
          <Bombard x={600} y={960} s={1.0} t={t} fire={u / 1.2} />
          <Ottoman seed={3} x={160} y={feet(960, 0.5)} s={0.5} face={0.7} expr="scared" larm={[2.5, 0.2]} rarm={[-2.5, -0.2]} />
        </Cam>
      ) : (
        <Cam cx={seg === 0 ? 960 : 1100} cy={seg === 0 ? 520 : 480} z={seg === 0 ? 0.95 : 1.25} shake={u < 1.2 ? 22 * Math.max(0, 1 - (u - 0.5)) : 2} t={t}>
          <SiegeView t={t} kind="day" breaches={breaches} smoke={0.35} seed={4} />
          {u < 0.55 && <Ball x={lerp(-200, 1100, u / 0.55)} y={lerp(800, 500, u / 0.55) - Math.sin((u / 0.55) * Math.PI) * 100} r={44} rot={u * 600} />}
          <Impact x={breaches[shots.indexOf(last) % 3]?.x ?? 1100} y={500} u={prog(u, 0.55, 2.6)} s={1.2} seed={shots.indexOf(last) + 1} />
        </Cam>
      )}
      <Dust t={t} n={60} a={0.6} />
      <YearStamp t={t - 0.2} year="6 APRIL" hold={tStop - 0.3} />
      {u > 0 && u < 0.3 && <Fill c="#fff2c0" a={(0.3 - u) * 2} />}
      {[...shots].map((s, i) => t > s && t < s + 1.2 && <Burst key={i} t={t - s} x={[1450, 420, 1500][i % 3]} y={200} r={130} label={['BOOM!', 'KA-BOOM!', 'CRACK!'][i % 3]} size={56} color="#ff8a2a" tcolor="#fff" hold={0.9} />)}
      <Vignette strength={0.45} />
    </g>
  );
};

export const Hide: React.FC<ShotProps> = ({t, D, cue}) => {
  const tWhich = cue('Which, by the way');
  const boom = Math.sin(t * 2.4) > 0.9;
  return (
    <g>
      <Cam cx={960} cy={feet(1000, 0.6) + 80} z={lerp(1.8, 2.1, prog(t, 0, D))} shake={boom ? 12 : 2} t={t}>
        <Sky id="hd" kind="smoke" />
        <WallTop y={900} />
        <Hero x={960} y={feet(1000, 0.6) + 40} s={0.6} expr={boom ? 'scared' : 'worried'} face={0} look={[0, 0]} brows="worried" showLegs={false} larm={[2.2, 1.8]} rarm={[-2.2, -1.8]} />
        {[700, 820, 1120, 1240].map((x, i) => <path key={x} d={`M${x - 90},1000 C${x - 90},${880 - i * 10} ${x + 90},${880 - (i % 2) * 30} ${x + 90},1000 Z`} fill={['#c8b48c', '#b8a07a'][i % 2]} stroke={C.ink} strokeWidth={6} />)}
        <Sweat x={1040} y={feet(1000, 0.6) - 20} t={t} />
      </Cam>
      <Dust t={t} n={60} a={0.7} />
      {boom && <Pop t={0.3} x={1450} y={220} size={70} color="#ff8a2a" rot={6}>BOOM!</Pop>}
      {t > tWhich && <Pop t={t - tWhich} x={760} y={160} size={56} font={HAND} outline={6}>(it doesn't help at all)</Pop>}
      <Vignette strength={0.5} />
    </g>
  );
};

export const Repair: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCame = cue('The defenders came out');
  const tMorn = cue('By morning');
  const tWeeks = cue('For weeks');
  if (t < tMorn) {
    const r = ease(prog(t, tCame, tMorn - 0.3));
    return (
      <g>
        <Cam cx={lerp(800, 1000, prog(t, 0, tMorn))} cy={560} z={1.25}>
          <SiegeView t={t} kind="night" breaches={[{x: 960, d: 0.9, r}]} dark={0.55} seed={5} />
          {t > tCame && Array.from({length: 5}).map((_, i) => {
            const sw = Math.sin(t * 4 + i);
            return <Defender key={i} seed={i} x={720 + i * 120} y={feet(860, 0.42)} s={0.42} face={i % 2 ? -0.6 : 0.6} expr="flat" brows="angry" larm={[0.6, 0.6]} rarm={[-1.0 - 0.4 * sw, 0.6]}
              hold={i % 2 ? <Shovel sw={sw} /> : <Torch t={t + i} />} />;
          })}
          <Hero x={1500} y={feet(1040, 0.45)} s={0.45} expr="o" face={-0.6} look={[-1, -0.6]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Pop t={t - 0.4} x={960} y={150} size={60} color="#ffe08a" hold={tCame - 0.6}>EVERY NIGHT...</Pop>
        {t > tCame && <Pop t={t - tCame} x={960} y={150} size={52} color="#fff">WOOD · EARTH · BARRELS · BARE HANDS</Pop>}
        <Vignette strength={0.6} />
      </g>
    );
  }
  const tt = t - tMorn;
  return (
    <g>
      <Cam cx={960} cy={500} z={1.0}>
        <SiegeView t={t} kind="dawn" breaches={[{x: 960, d: 0.9, r: 1}]} seed={6} />
        <Mehmed x={300} y={feet(1060, 0.5)} s={0.5} face={0.7} look={[1, -0.6]} expr="frown" brows="angry" larm={[1.2, -1.4]} rarm={[-1.2, 1.4]} />
      </Cam>
      <Pop t={tt - 0.2} x={960} y={150} size={70} color={C.gold}>STANDING AGAIN!</Pop>
      {t > tWeeks && <Pop t={t - tWeeks} x={960} y={250} size={52} color="#fff">WEEK AFTER WEEK</Pop>}
      <Fill c="#fff" a={1 - prog(tt, 0, 0.3)} />
      <Vignette strength={0.35} />
    </g>
  );
};

// ================================================================== 5 — THE IMPOSSIBLE PLAN
export const ChainShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tGH = cue('The Golden Horn.');
  const tStr = cue('The defenders had stretched');
  const tNo = cue('No Ottoman ship');
  if (t < tStr) {
    return (
      <g>
        <rect x={0} y={0} width={W} height={H} fill="#f2e6c8" />
        <CityMap x={960} y={560} s={1.25} t={t} />
        {t > tGH && <g opacity={0.5 + 0.5 * Math.sin(t * 6)}><ellipse cx={960} cy={560 - 230} rx={260} ry={60} fill="none" stroke={C.red} strokeWidth={8} /></g>}
        <Pop t={t - 0.3} x={960} y={90} size={56} color={C.red}>ANOTHER PROBLEM</Pop>
      </g>
    );
  }
  const tt = t - tStr;
  return (
    <g>
      <Cam cx={960} cy={560} z={lerp(1.2, 1.0, prog(tt, 0, 3))}>
        <Sky id="ch" kind="day" />
        <rect x={-400} y={360} width={1000} height={260} fill="#d8c8a0" stroke={C.ink} strokeWidth={5} />
        <Skyline y={520} hs={200} s={0.55} />
        <rect x={1400} y={420} width={1000} height={200} fill="#c8b890" stroke={C.ink} strokeWidth={5} />
        <Sea y={600} t={t} color="#3a7ac0" />
        <Chain x0={420} x1={1500} y={760} t={t} />
        {Array.from({length: 4}).map((_, i) => <Galley key={i} x={1700 + i * 60 + Math.sin(t + i) * 10} y={900 + i * 30} s={0.38} t={t} crew={2} flip sail="#c8302a" />)}
        {t > tNo && <Burst t={t - tNo} x={1500} y={620} r={110} label="CLANK!" size={46} color="#c8c0b8" tcolor={C.ink} />}
      </Cam>
      <Pop t={tt - 0.4} x={960} y={150} size={70} color={C.gold}>THE GREAT CHAIN</Pop>
      <Vignette strength={0.3} />
    </g>
  );
};

export const Plan: React.FC<ShotProps> = ({t, D, cue}) => {
  const tIf = cue("If the ships");
  const tHill = cue('over the hill');
  const tr = prog(t, tHill, tHill + 1.4);
  return (
    <g>
      <Cam cx={960} cy={560} z={lerp(1.15, 1.0, prog(t, 0, D))}>
        <Camp t={t} kind="dusk" />
        <rect x={500} y={760} width={900} height={30} fill="#7a4a22" stroke={C.ink} strokeWidth={5} />
        <g transform="translate(950,700) scale(0.5) skewX(-8)"><CityMap x={0} y={0} t={t} tracks={tr} ships={tr} /></g>
        <Mehmed x={420} y={feet(1000, 0.6)} s={0.6} face={0.6} look={[1, 0.6]} expr={t > tIf ? 'sly' : 'flat'} larm={[0.3, 0.2]} rarm={t > tHill ? [-2.0, 0.2] : [-1.2, 0.6]} />
        <Ottoman seed={4} jan x={1550} y={feet(1000, 0.55)} s={0.55} face={-0.6} look={[-1, 0.3]} expr={t > tHill ? 'shock' : 'flat'} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      {t > tHill && <Pop t={t - tHill} x={960} y={150} size={90} color={C.gold} rot={-3}>OVER THE HILL?!</Pop>}
      {t < tIf + 0.2 && <Pop t={t - 0.6} x={960} y={150} size={60} color="#fff">A COMPLETELY CRAZY PLAN</Pop>}
      <Vignette strength={0.35} />
    </g>
  );
};

const Hill: React.FC<{t: number; kind?: 'day' | 'gold'; grease?: boolean}> = ({t, kind = 'day', grease}) => (
  <g>
    <Sky id={`hl${kind}`} kind={kind} />
    <Sea y={760} t={t} color="#3a7ac0" />
    <path d="M-400,900 C200,880 500,500 1000,420 C1500,500 1800,860 2400,900 L2400,1400 L-400,1400 Z" fill="#8aa05a" stroke={C.ink} strokeWidth={6} />
    <path d="M-200,900 C300,880 560,540 1000,470 C1440,540 1700,880 2200,900" fill="none" stroke="#7a4a22" strokeWidth={30} />
    {Array.from({length: 26}).map((_, i) => {
      const f = i / 25;
      const x = -200 + f * 2400;
      const y = f < 0.5 ? 900 - Math.sin(f * 2 * Math.PI / 2) * 430 : 470 + (f - 0.5) * 2 * 430;
      return <rect key={i} x={x - 10} y={y - 30} width={20} height={56} fill="#9a6a3a" stroke={C.ink} strokeWidth={3} transform={`rotate(${f < 0.5 ? -30 : 30} ${x} ${y})`} />;
    })}
    {grease && <path d="M-200,900 C300,880 560,540 1000,470 C1440,540 1700,880 2200,900" fill="none" stroke="#f2e2a0" strokeWidth={8} opacity={0.8} strokeDasharray="30 20" />}
    {void t}
  </g>
);
const pathY = (x: number) => {
  const f = (x + 200) / 2400;
  return f < 0.5 ? 900 - Math.sin(f * Math.PI) * 430 : 470 + (f - 0.5) * 2 * 430;
};

export const Tracks: React.FC<ShotProps> = ({t, D, cue}) => {
  const t22 = cue('Then, on the twenty');
  const sx = lerp(-300, 500, prog(t, t22 + 1, D + 2));
  return (
    <g>
      <Cam cx={t < t22 ? lerp(500, 800, prog(t, 0, t22)) : lerp(400, 700, prog(t, t22, D))} cy={620} z={1.15}>
        <Hill t={t} grease={t > 2.5} />
        {t < t22 && Array.from({length: 4}).map((_, i) => {
          const sw = Math.sin(t * 4 + i);
          const x = 200 + i * 220;
          return <Ottoman key={i} seed={i} x={x} y={feet(pathY(x) + 10, 0.42)} s={0.42} face={0.6} expr="flat" larm={[0.6, 0.6]} rarm={[-1.0 - 0.4 * sw, 0.6]}
            hold={i % 2 ? <Shovel sw={sw} /> : <g transform="rotate(20)"><path d="M-20,0 L20,0 L16,40 L-16,40 Z" fill="#f2e2a0" stroke={C.ink} strokeWidth={3} /></g>} />;
        })}
        {t > t22 && <g>
          <line x1={sx + 120} y1={pathY(sx + 120) - 60} x2={sx + 640} y2={pathY(sx + 640) - 90} stroke="#c8a060" strokeWidth={6} />
          <g transform={`translate(${sx},${pathY(sx) - 30}) rotate(${-24})`}><Galley x={0} y={0} s={0.5} t={t} rowing={false} crew={3} sail="#c8302a" /></g>
          {Array.from({length: 4}).map((_, i) => { const x = sx + 260 + i * 120; return <Ottoman key={i} seed={i + 5} x={x} y={feet(pathY(x) + 10, 0.4)} s={0.4} face={0.85} expr="worried" brows="worried" walk={t * 1.2 + i} tilt={-0.25} larm={[-1.8, 0.2]} rarm={[-1.8, 0.2]} />; })}
          <Ox x={sx + 820} y={pathY(sx + 820) + 10} s={0.45} t={t} walk />
        </g>}
        <Hero x={1500} y={feet(pathY(1500) + 10, 0.45)} s={0.45} expr={t > t22 ? 'shock' : 'o'} face={-0.6} look={[-1, 0.2]} brows={t > t22 ? 'up' : undefined} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      {t < t22 && <Pop t={t - 2.6} x={960} y={150} size={60} color="#f2e2a0">GREASED WOODEN TRACKS</Pop>}
      <YearStamp t={t - t22 - 0.2} year="22 APRIL" />
      <Vignette strength={0.3} />
    </g>
  );
};

export const Drag: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSail = cue('Sailors even sat');
  const n = 5;
  return (
    <g>
      <Cam cx={lerp(700, 1200, prog(t, 0, D))} cy={lerp(560, 480, prog(t, 0, D))} z={lerp(1.0, 0.8, prog(t, 0, D))}>
        <Hill t={t} kind="gold" grease />
        {Array.from({length: n}).map((_, i) => {
          const x = ((t * 140 + i * 520) % 2600) - 300;
          const ang = x < 1000 ? -24 : 24;
          return <g key={i} transform={`translate(${x},${pathY(x) - 30}) rotate(${ang})`}>
            <Galley x={0} y={0} s={0.45} t={t} rowing={false} crew={t > tSail ? 4 : 2} sail={t > tSail ? '#e8dcc0' : '#c8302a'} />
            {t > tSail && <path d={`M0,-170 L${-80 - 6 * Math.sin(t * 3 + i)},-60 L0,-55 Z`} fill="#fff" stroke={C.ink} strokeWidth={3} transform="scale(0.45)" />}
          </g>;
        })}
        <Hero x={1000} y={feet(470, 0.4)} s={0.4} expr="shock" face={0} look={[Math.sin(t), 0]} brows="up" larm={[2.4, 0.3]} rarm={[-2.4, -0.3]} />
      </Cam>
      <Pop t={t - 0.4} x={960} y={140} size={64} color={C.gold} hold={tSail - 0.6}>~70 SHIPS OVER LAND</Pop>
      {t > tSail && <Pop t={t - tSail} x={960} y={140} size={60} color="#fff">SAILING... ON A HILL</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const Reveal: React.FC<ShotProps> = ({t, D, cue}) => {
  const tFleet = cue('An Ottoman fleet');
  const tMouth = cue('My mouth');
  if (t < tMouth) {
    const k = ease(prog(t, 0, tMouth));
    return (
      <g>
        <Cam cx={960} cy={lerp(700, 540, k)} z={lerp(1.6, 0.9, k)}>
          <Sky id="rv" kind="dawn" mix={0} />
          <rect x={-600} y={300} width={3200} height={260} fill="#c8b890" stroke={C.ink} strokeWidth={5} />
          <Sea y={540} t={t} color="#3a6ab0" />
          <Chain x0={1700} x1={2600} y={700} t={t} />
          {Array.from({length: 12}).map((_, i) => <Galley key={i} x={-300 + (i % 6) * 360} y={700 + Math.floor(i / 6) * 160} s={0.4} t={t} crew={2} sail="#c8302a" />)}
          <rect x={-600} y={1000} width={3200} height={500} fill="#d2bf98" stroke={C.ink} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => <Defender key={i} seed={i} x={300 + i * 400} y={feet(1100, 0.5)} s={0.5} face={0} look={[0, -1]} expr={t > tFleet ? 'shock' : 'o'} brows={t > tFleet ? 'up' : undefined} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} hold={<Spear />} />)}
        </Cam>
        {t > tFleet && <Pop t={t - tFleet} x={960} y={150} size={70} color={C.red} rot={-2}>INSIDE THE HARBOR!</Pop>}
        <Vignette strength={0.4} />
      </g>
    );
  }
  const tt = t - tMouth;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#2a3466" />
      {Array.from({length: 16}).map((_, i) => <path key={i} transform={`translate(960,560) rotate(${t * 12 + i * 22.5})`} d="M0,0 L1400,-140 L1400,140 Z" fill="#33407a" />)}
      <Cam cx={960} cy={feet(1000, 0.7) + 30} z={lerp(1.7, 1.9, prog(tt, 0, 3))}>
        <Hero x={960} y={feet(1000, 0.7)} s={0.7} expr="shock" face={0} look={[0, 0]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <Txt x={1500} y={260} size={56} font={HAND} outline={6}>{`${Math.min(10, Math.floor(tt * 3) + 1)} min...`}</Txt>
      <Fill c="#000" a={1 - prog(tt, 0, 0.12)} />
    </g>
  );
};

void [clamp, easeIn, W, H, Shield, Torch, rng, Sweat, Giustiniani, HagiaSophia, SmokeBank, Impact, Ball, Bombard, fadeWin, runArms, Walls, Skyline];
