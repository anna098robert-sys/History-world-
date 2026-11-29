// Scenes 4–7: the sky turns black, nowhere to hide, a city frozen in time, the biggest twist.
import React from 'react';
import {C, W, H, clamp, ease, easeIn, easeOut, lerp, prog, rng, backOut} from './lib';
import {DoodleProps} from './Hero';
import {Burst, Cam, Glow, HAND, Pop, Sparkle, Sweat, Txt, Vignette} from './fx';
import {LocCard, ShotProps, YearStamp, camAt, fadeWin} from './common';
import {CityStreet} from './scenes1';
import {
  Archaeologist, AshFall, Baker, Bakery, Bread, Brush, Cart, Case, Coin, Column, Fill, Fresco, Graffiti, Hero, Lamp, Necklace, Pot, Roman, RomanHouse,
  RomanStreet, Sky, StreetRow, Surge, Thermopolium, Tools, Tourist, Trowel, Vesuvius, WALLS, feet, runArms,
} from './pompeii';

// ================================================================== 4 — THE SKY TURNS BLACK
export const Ashfall: React.FC<ShotProps> = ({t, D, cue}) => {
  const tNot = cue('Not cloudy');
  const tBlack = cue('Black.');
  const tStones = cue('Tiny stones');
  const dark = 0.3 + 0.62 * ease(prog(t, 0.2, tBlack + 0.3));
  const cam = camAt(t, [[0, 960, 420, 1.0], [tNot, 960, 380, 1.2], [tStones, 1000, 600, 1.35]]);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={3} t={t}>
        <CityStreet t={t} dark={dark} col={1} vx={700} colS={0.75} glow={1} seed={6} ash={0.15 * prog(t, tStones, D)} />
        {t > tStones && [[500, 2], [760, 7], [1300, 4]].map(([x, seed], i) => (
          <Roman key={i} seed={seed} x={x - (t - tStones) * 160} y={feet(980, 0.5)} s={0.5} face={-0.85} look={[-1, -0.4]} expr="scared" brows="worried" {...runArms(t + i * 0.3, 3)} larm={[2.6, 0.4]} />
        ))}
        <Hero x={1100} y={feet(1000, 0.58)} s={0.58} expr={t > tBlack ? 'scared' : 'shock'} face={-0.2} look={[-0.4, -1]} brows="worried" larm={t > tStones ? [2.5, 0.4] : [0.3, 0.2]} rarm={t > tStones ? [-2.5, -0.4] : [-0.3, -0.2]} />
      </Cam>
      <AshFall t={t} n={220} a={prog(t, tStones - 0.5, tStones + 0.5)} speed={230} stones />
      {t > tNot && t < tBlack && <Pop t={t - tNot} x={960} y={160} size={70} color="#ddd">NOT CLOUDY.</Pop>}
      {t > tBlack && t < tStones && <Pop t={t - tBlack} x={960} y={160} size={130} color="#111" rot={-3}>BLACK.</Pop>}
      {t > tStones && <Burst t={t - tStones - 0.3} x={1520} y={200} r={130} label="TIK TIK!" size={46} color="#c8bca8" tcolor={C.ink} hold={2} />}
      <Vignette strength={0.6} />
    </g>
  );
};

export const Roofs: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCol = cue('Some roofs collapsed');
  const tPil = cue('People tied pillows');
  const ash = 0.2 + 0.8 * ease(prog(t, 0, tCol + 1));
  if (t < tPil) {
    const sag = easeIn(prog(t, tCol + 0.4, tCol + 1.2));
    return (
      <g>
        <Cam cx={lerp(800, 1100, prog(t, 0, tPil))} cy={lerp(420, 460, prog(t, 0, tPil))} z={1.35} shake={t > tCol + 1 && t < tCol + 1.6 ? 12 : 3} t={t}>
          <Sky id="rf" dark={0.88} />
          <RomanHouse x={200} y={860} w={420} h={460} c={WALLS[1]} ash={ash} dark={0.6} />
          <g>
            <rect x={620} y={400} width={440} height={460} fill="#4a3632" stroke={C.ink} strokeWidth={6} />
            <g transform={`translate(840,400) rotate(${sag * 8}) translate(0,${sag * 180})`} opacity={1 - prog(t, tCol + 1.0, tCol + 1.4)}>
              <path d="M-244,0 L0,-90 L244,0 Z" fill="#3a2a24" stroke={C.ink} strokeWidth={6} />
              <path d={`M-244,0 L0,${-90 - 40 * ash} L244,0 Z`} fill="#bcb4ac" stroke={C.ink} strokeWidth={3} />
            </g>
            {t > tCol + 1.0 && <g opacity={1 - prog(t, tCol + 1.0, tCol + 3)}>{Array.from({length: 12}).map((_, i) => <circle key={i} cx={700 + i * 30} cy={380 - (t - tCol - 1) * 80 - (i % 3) * 30} r={40 + (i % 4) * 10} fill="#9a928a" opacity={0.6} />)}</g>}
          </g>
          <RomanHouse x={1060} y={860} w={420} h={500} c={WALLS[0]} ash={ash} dark={0.6} shop />
          <RomanHouse x={1480} y={860} w={420} h={440} c={WALLS[4]} ash={ash} dark={0.6} cols />
          <RomanStreet y={860} ash={ash * 0.5} dark={0.6} />
        </Cam>
        <AshFall t={t} n={240} speed={240} stones />
        <Vignette strength={0.6} />
      </g>
    );
  }
  const tt = t - tPil;
  return (
    <g>
      <Cam cx={lerp(1100, 800, prog(tt, 0, 3))} cy={560} z={1.25} shake={4} t={t}>
        <CityStreet t={t} dark={0.85} ash={0.7} seed={7} col={1} vx={1600} />
        {[0, 1, 2, 3].map((i) => (
          <Roman key={i} seed={i * 3 + 1} pillow x={1700 - ((tt * 300 + i * 260) % 1700)} y={feet(960 + (i % 2) * 20, 0.5)} s={0.5} face={-0.85} look={[-1, 0]} expr="scared" brows="worried" {...runArms(tt + i * 0.2, 3)} />
        ))}
        <Hero x={lerp(1200, 900, prog(tt, 0, 3))} y={feet(1000, 0.56)} s={0.56} expr="shock" face={0.6} look={[0.8, -0.2]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <AshFall t={t} n={220} speed={240} stones />
      <Pop t={tt - 0.4} x={960} y={160} size={56} color="#fff">PILLOWS = ANCIENT HELMETS</Pop>
      <Vignette strength={0.6} />
    </g>
  );
};

export const Flee: React.FC<ShotProps> = ({t, D, cue}) => {
  const tHist = cue('Historians believe');
  return (
    <g>
      <Cam cx={lerp(800, 1150, prog(t, 0, D))} cy={540} z={1.05} shake={2} t={t}>
        <Sky id="fl" dark={0.85} />
        <Column x={300} y={560} t={t} k={1} s={0.7} id="fl" />
        <Vesuvius x={300} y={760} s={0.95} dark={0.8} glow={0.8} id="fl" />
        {/* city wall and gate */}
        <rect x={500} y={420} width={2000} height={440} fill="#7a6a5a" stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 16}).map((_, i) => <rect key={i} x={500 + i * 130} y={390} width={70} height={40} fill="#7a6a5a" stroke={C.ink} strokeWidth={5} />)}
        <path d="M1050,860 L1050,600 C1050,480 1310,480 1310,600 L1310,860 Z" fill="#1a1412" stroke={C.ink} strokeWidth={6} />
        <rect x={-400} y={860} width={3000} height={600} fill="#6a625a" stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 9}).map((_, i) => {
          const x = lerp(1180, 2400, ((t * 0.12 + i / 9) % 1));
          return <Roman key={i} seed={i + 4} x={x} y={feet(960 + (i % 3) * 30, 0.46)} s={0.46} face={0.85} look={[1, 0]} expr="worried" brows="worried" walk={t * 1.8 + i}
            larm={i % 3 === 0 ? [2.6, 0.4] : [0.3, 0.2]} rarm={i % 2 ? [-1.4, 0.4] : [-0.3, -0.2]} pillow={i % 3 === 0}
            hold={i % 2 ? <g transform="translate(0,10)"><path d="M-40,0 C-40,-50 40,-50 40,0 C40,40 -40,40 -40,0 Z" fill="#d8c8a8" stroke={C.ink} strokeWidth={4} /></g> : undefined} />;
        })}
        <Cart x={lerp(1200, 2300, prog(t, 0.5, D))} y={1040} s={0.6} t={t} />
      </Cam>
      <AshFall t={t} n={200} speed={220} stones />
      {t > tHist && <g transform={`translate(960,170) scale(${backOut(prog(t, tHist, tHist + 0.4), 2)})`}>
        <rect x={-420} y={-80} width={840} height={160} rx={24} fill="rgba(10,10,20,0.85)" stroke={C.gold} strokeWidth={5} />
        <Txt x={0} y={-24} size={58} color="#fff" outline={0}>MANY PEOPLE ESCAPED</Txt>
        <Txt x={0} y={40} size={38} color={C.gold} outline={0} font={HAND}>during the first hours of the eruption</Txt>
      </g>}
      <Vignette strength={0.55} />
    </g>
  );
};

export const Search: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTM = cue('My time machine');
  const tGone = cue('It was gone');
  const tEmpty = cue('The counter was empty');
  if (t < tTM) {
    return (
      <g>
        <Cam cx={lerp(700, 1100, prog(t, 0, tTM))} cy={560} z={1.2} shake={4} t={t}>
          <CityStreet t={t} dark={0.88} ash={0.75} seed={8} col={1} vx={1500} />
          <Hero x={lerp(400, 1300, prog(t, 0, tTM + 0.5))} y={feet(1000, 0.56)} s={0.56} expr="scared" face={0.8} brows="worried" {...runArms(t, 3.2)} />
        </Cam>
        <AshFall t={t} n={220} speed={240} stones />
        <Vignette strength={0.6} />
      </g>
    );
  }
  const cam = camAt(t, [[tTM, 960, 560, 1.1], [tGone, 880, 760, 2.2], [tEmpty, 960, 560, 1.05]]);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={3} t={t}>
        <Bakery t={t} dark={0.7} ash={0.4} fire={false} />
        <rect x={640} y={760} width={480} height={120} fill="#5a4a38" stroke={C.ink} strokeWidth={6} />
        <rect x={630} y={744} width={500} height={22} fill="#7a6a58" stroke={C.ink} strokeWidth={5} />
        <rect x={752} y={720} width={136} height={26} fill="#9a9088" opacity={0.6} />
        <Hero x={lerp(1500, 1180, prog(t, tTM, tTM + 0.6))} y={feet(1000, 0.58)} s={0.58} expr={t > tGone ? 'scared' : 'grin'} face={-0.7} look={[-1, 0.6]} brows={t > tGone ? 'worried' : undefined}
          walk={t < tTM + 0.6 ? t * 3 : undefined} larm={t > tGone ? [2.5, 0.2] : [1.6, -0.6]} rarm={t > tGone ? [-2.5, -0.2] : [-0.3, -0.2]} />
      </Cam>
      <AshFall t={t} n={90} speed={160} a={0.6} />
      {t < tGone && <Pop t={t - tTM} x={960} y={160} size={90} color={C.gold}>MY TIME MACHINE!</Pop>}
      {t > tGone && <Pop t={t - tGone} x={960} y={160} size={110} color={C.red} rot={-3}>GONE!</Pop>}
      <Fill c="#000" a={1 - prog(t, tTM, tTM + 0.15)} />
      <Vignette strength={0.6} />
    </g>
  );
};

export const Panic: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCart = cue('Under carts');
  const tCol = cue('Behind columns');
  const tTav = cue('Inside a tavern');
  const tBak = cue('I even asked');
  const seg = t < tCol ? 0 : t < tTav ? 1 : t < tBak ? 2 : 3;
  const st = [0, tCol, tTav, tBak][seg];
  const tt = t - st;
  const look = (x: number, y: number, s: number, p: Partial<DoodleProps>) => <Hero x={x} y={y} s={s} expr="worried" brows="worried" face={0.6} {...p} />;
  return (
    <g>
      <Cam cx={960} cy={[560, 560, 560, 560][seg]} z={[1.4, 1.3, 1.25, 1.15][seg] + 0.05 * prog(tt, 0, 3)} shake={3} t={t}>
        {seg < 2 && <CityStreet t={t} dark={0.9} ash={0.8} seed={9} col={1} vx={300} />}
        {seg === 0 && <g><Cart x={960} y={940} s={1.1} t={0} load={false} />
          {look(1060, feet(1000, 0.5) + 40, 0.5, {tilt: 1.3, face: -0.8, look: [-1, 0.6], larm: [1.2, 0.6], rarm: [1.0, 0.6], showLegs: true, legs: [1.4, 1.2]})}</g>}
        {seg === 1 && <g>
          {[700, 1000, 1300].map((x) => <g key={x}><rect x={x - 40} y={380} width={80} height={600} fill="#7a7068" stroke={C.ink} strokeWidth={6} /><rect x={x - 54} y={366} width={108} height={26} fill="#7a7068" stroke={C.ink} strokeWidth={5} /></g>)}
          {look(1000 + 70 * Math.sin(tt * 4), feet(1000, 0.55), 0.55, {face: Math.sin(tt * 4) > 0 ? 0.9 : -0.9, look: [Math.sin(tt * 4) > 0 ? 1 : -1, 0], larm: [0.6, 0.6], rarm: [-0.6, -0.6]})}
          <rect x={960} y={380} width={80} height={600} fill="#7a7068" stroke={C.ink} strokeWidth={6} opacity={Math.cos(tt * 4) > 0 ? 1 : 0} />
        </g>}
        {seg === 2 && <g>
          <rect x={-400} y={-300} width={2800} height={1600} fill="#3a2a22" />
          <Glow id="tav" x={960} y={500} r={700} color="#ffb03a" a={0.3} />
          <Thermopolium x={300} y={880} w={1320} dark={0.5} />
          <rect x={-400} y={880} width={2800} height={500} fill="#4a3a30" stroke={C.ink} strokeWidth={6} />
          {look(lerp(500, 1400, prog(tt, 0, tBak - tTav)), feet(1000, 0.56), 0.56, {face: 0.8, look: [1, 0.6], walk: t * 2, larm: [1.2, -0.4], rarm: [-1.2, 0.4]})}
        </g>}
        {seg === 3 && <g>
          <Bakery t={t} dark={0.75} ash={0.5} fire={false} />
          <Baker x={620} y={feet(1000, 0.56)} s={0.56} face={0.6} look={[1, 0]} expr="flat" brows="up" larm={[1.2, -1.4]} rarm={[-1.2, 1.4]}
            front={<path d="M-120,-60 C-130,-150 130,-150 120,-60 C90,-90 -90,-90 -120,-60 Z" fill="#f2ead8" stroke={C.ink} strokeWidth={6} />} />
          {look(1100, feet(1000, 0.56), 0.56, {face: -0.7, look: [-1, 0], expr: 'grin', larm: [0.3, 0.2], rarm: [-1.6, 0.6], hold: <g transform="translate(0,-20)"><rect x={-40} y={-30} width={80} height={60} rx={8} fill="#d9a23a" stroke={C.ink} strokeWidth={4} /><circle cx={20} cy={-30} r={10} fill={C.red} stroke={C.ink} strokeWidth={3} /></g>})}
        </g>}
      </Cam>
      <AshFall t={t} n={seg === 2 ? 40 : 200} speed={220} stones={seg < 2} />
      {seg === 3 && tt > 0.5 && <g>
        <rect x={360} y={120} width={560} height={140} rx={30} fill="#fff" stroke={C.ink} strokeWidth={6} />
        <Txt x={640} y={170} size={40} color={C.ink} font={HAND} outline={0} shadow={false}>"Have you seen a little box</Txt>
        <Txt x={640} y={220} size={40} color={C.ink} font={HAND} outline={0} shadow={false}>with a red button?"</Txt>
      </g>}
      {seg === 3 && tt > 2.4 && <Pop t={tt - 2.4} x={1400} y={300} size={64} color="#fff" rot={4}>...</Pop>}
      <Fill c="#000" a={1 - prog(tt, 0, 0.12)} />
      <Vignette strength={0.6} />
    </g>
  );
};

// ================================================================== 5 — THERE IS NOWHERE TO HIDE
export const Night: React.FC<ShotProps> = ({t, D, cue}) => {
  const tLight = cue('Lightning');
  const tLong = cue('longest night');
  const flash = t > tLight && Math.sin(t * 7.3) > 0.85;
  return (
    <g>
      <Cam cx={960} cy={lerp(560, 600, prog(t, 0, D))} z={lerp(1.1, 1.3, prog(t, 0, D))} shake={Math.sin(t * 1.3) > 0.5 ? 8 : 2} t={t}>
        <Sky id="nt" dark={1} />
        <Column x={1400} y={560} t={t} k={1} s={0.7} id="nt" />
        {flash && <path d="M1300,120 l70,110 l-50,14 l90,150 l-40,10 l60,120" fill="none" stroke="#fff7a0" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
        <Vesuvius x={1400} y={760} s={0.95} dark={1} glow={1} id="nt" />
        <StreetRow y={860} x0={-300} n={9} seed={10} dark={0.95} ash={1} />
        <RomanStreet y={860} dark={1} ash={1} />
        <path d="M600,860 L600,620 C600,520 860,520 860,620 L860,860 Z" fill="#100c0a" stroke={C.ink} strokeWidth={6} />
        <Hero x={730} y={feet(860, 0.5) + 60} s={0.5} expr="worried" face={0.3} look={[0.6, -0.6]} brows="worried" showLegs={false} larm={[1.0, 1.2]} rarm={[-1.0, -1.2]} />
      </Cam>
      <AshFall t={t} n={200} speed={160} />
      <Fill c="#fff8c0" a={flash ? 0.25 : 0} />
      {t > tLong && <Pop t={t - tLong} x={960} y={160} size={70} color="#ddd">THE LONGEST NIGHT</Pop>}
      <Vignette strength={0.75} />
    </g>
  );
};

export const SurgeShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tPyro = cue('A pyroclastic surge');
  const tRoll = cue('A rolling cloud');
  if (t < tPyro) {
    return (
      <g>
        <Cam cx={960} cy={520} z={lerp(1.0, 1.2, prog(t, 0, tPyro))} shake={3} t={t}>
          <Sky id="sg0" dark={0.8} />
          <Column x={1300} y={560} t={t} k={1} s={0.7} id="sg0" />
          <Vesuvius x={1300} y={760} s={0.95} dark={0.85} glow={1} id="sg0" />
          <StreetRow y={900} x0={-300} n={9} seed={11} dark={0.85} ash={1} />
          <rect x={-400} y={900} width={2800} height={600} fill="#8a8078" />
          <Hero x={600} y={feet(1000, 0.55)} s={0.55} expr="o" face={0.6} look={[1, -1]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <LocCard t={t - 0.3} place="THE NEXT MORNING" date="DAY 2 OF THE ERUPTION" dur={tPyro - 1} />
        <AshFall t={t} n={140} speed={140} />
        <Vignette strength={0.6} />
      </g>
    );
  }
  const tt = t - tPyro;
  const front = lerp(-300, 2100, ease(prog(tt, 0, D - tPyro)));
  return (
    <g>
      <Cam cx={960} cy={540} z={0.95} shake={6} t={t}>
        <Sky id="sg1" dark={0.85} />
        <Vesuvius x={400} y={760} s={1.1} dark={0.85} glow={0.8} id="sg1" />
        <rect x={-400} y={760} width={2800} height={600} fill="#6a6058" />
        {Array.from({length: 18}).map((_, i) => <g key={i} opacity={front > 400 + i * 90 ? 0 : 1}><rect x={1000 + (i % 9) * 100} y={780 + Math.floor(i / 9) * 60} width={80} height={40} fill={WALLS[i % 5]} opacity={0.5} stroke={C.ink} strokeWidth={3} /></g>)}
        <Surge x={front} y={840} t={t} s={0.9} id="sg1" />
      </Cam>
      {t > tRoll && <g transform={`translate(1380,200) scale(${backOut(prog(t, tRoll, tRoll + 0.4), 1.8)})`}>
        <rect x={-430} y={-100} width={860} height={200} rx={24} fill="#fbf6e8" stroke={C.ink} strokeWidth={7} />
        <rect x={-430} y={-100} width={860} height={70} rx={24} fill={C.red} stroke={C.ink} strokeWidth={7} />
        <Txt x={0} y={-64} size={40} color="#fff" outline={0} shadow={false}>PYROCLASTIC SURGE</Txt>
        <Txt x={0} y={4} size={38} color={C.ink} font={HAND} outline={0} shadow={false}>super-hot gas + ash</Txt>
        <Txt x={0} y={54} size={38} color={C.ink} font={HAND} outline={0} shadow={false}>faster than anyone can run</Txt>
      </g>}
      <Fill c="#000" a={1 - prog(tt, 0, 0.12)} />
      <Vignette strength={0.6} />
    </g>
  );
};

export const Nowhere: React.FC<ShotProps> = ({t, D}) => (
  <g>
    <Cam cx={lerp(700, 1300, prog(t, 0, D))} cy={560} z={1.2} shake={6} t={t}>
      <Sky id="nw" dark={0.95} />
      <Glow id="nwg" x={-200} y={600} r={900} color="#ff5a1a" a={0.4} />
      <StreetRow y={860} x0={-500} n={10} seed={12} dark={0.95} ash={1} />
      <RomanStreet y={860} dark={1} ash={1} />
      <Surge x={lerp(-300, 900, prog(t, 0, D))} y={900} t={t} s={0.6} id="nw" />
      <Hero x={lerp(500, 1500, prog(t, 0, D))} y={feet(1000, 0.56)} s={0.56} expr="scared" face={0.8} look={[1, 0]} brows="worried" {...runArms(t, 3.4)} />
    </Cam>
    <AshFall t={t} n={240} speed={300} wind={-300} />
    <Vignette strength={0.75} />
  </g>
);

export const Respect: React.FC<ShotProps> = ({t, D, cue}) => {
  const tReal = cue('They were real people');
  const tRem = cue('We remember them');
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#0e0c0c" />
      <Glow id="rsg" x={960} y={760} r={600} color="#ffb060" a={0.18 + 0.05 * Math.sin(t * 2)} />
      <AshFall t={t} n={70} speed={40} a={0.5} />
      <rect x={560} y={780} width={800} height={30} rx={8} fill="#3a3230" />
      {[700, 820, 960, 1100, 1220].map((x, i) => {
        const fl = 1 + 0.15 * Math.sin(t * 11 + i * 2);
        return (
          <g key={x} opacity={prog(t, 0.5 + i * 0.6, 1.2 + i * 0.6)}>
            <rect x={x - 14} y={730} width={28} height={50} rx={5} fill="#f6efe0" stroke={C.ink} strokeWidth={4} />
            <path d={`M${x},${716 - 30 * fl} C${x + 14},702 ${x + 10},716 ${x},718 C${x - 10},716 ${x - 14},702 ${x},${716 - 30 * fl} Z`} fill="#ffb03a" stroke={C.ink} strokeWidth={3} />
            <circle cx={x} cy={700} r={40 * fl} fill="#ffd86a" opacity={0.2} />
          </g>
        );
      })}
      <Txt x={960} y={330} size={58} color="#e8e0d8" outline={6} opacity={fadeWin(t, 1.6, D - 0.5, 0.8)}>MORE THAN 1,000 VICTIMS HAVE BEEN FOUND</Txt>
      <Txt x={960} y={420} size={46} font={HAND} color="#c8c0b8" outline={4} opacity={fadeWin(t, tReal, D - 0.5, 0.8)}>real people, with families, homes and plans for tomorrow</Txt>
      <Txt x={960} y={560} size={64} color="#ffd8a0" outline={6} opacity={fadeWin(t, tRem, D - 0.3, 0.8)}>WE REMEMBER THEM</Txt>
      <Fill c="#000" a={prog(t, D - 0.6, D) * 0.6} />
    </g>
  );
};

export const Recall: React.FC<ShotProps> = ({t, D, cue}) => {
  const tGlow = cue('My cap started');
  const tEm = cue('Emergency recall');
  const tForgot = cue("I'd completely");
  const glow = prog(t, tGlow, tGlow + 0.6);
  const zap = prog(t, tForgot + 1.6, tForgot + 2.6);
  const hp = {x: 960, y: feet(1000, 0.62), s: 0.62};
  return (
    <g>
      <Cam cx={960} cy={lerp(620, 560, glow)} z={lerp(1.2, 1.7, ease(glow))} shake={6 * (1 - glow) + 10 * zap} t={t}>
        <Sky id="rc" dark={0.95} />
        <Glow id="rcs" x={-100} y={600} r={1000} color="#ff5a1a" a={0.45} />
        <StreetRow y={860} x0={-400} n={9} seed={13} dark={0.95} ash={1} />
        <RomanStreet y={860} dark={1} ash={1} />
        <Surge x={lerp(200, 600, prog(t, 0, D))} y={900} t={t} s={0.6} id="rc" />
        {glow > 0 && <g>
          <Glow id="cap1" x={hp.x + 10} y={hp.y - 70} r={260 + 40 * Math.sin(t * 9)} color="#9ad8ff" a={0.8 * glow} />
          {[0, 1, 2, 3, 4, 5].map((k) => <Sparkle key={k} x={hp.x - 120 + k * 50} y={hp.y - 160 + Math.sin(t * 5 + k) * 30} r={18} t={t + k} />)}
        </g>}
        <Hero {...hp} expr={t > tEm ? 'grin' : glow > 0 ? 'shock' : 'scared'} face={0} look={[0, glow > 0 && t < tEm ? -1 : 0]} brows={glow > 0 && t < tEm ? 'up' : undefined}
          {...(glow > 0 ? {larm: [0.3, 0.2] as [number, number], rarm: [-2.6, 0.2] as [number, number]} : runArms(t, 3.4))} />
        {zap > 0 && <rect x={hp.x - 120 * zap} y={-800} width={240 * zap} height={2000} fill="#e8f6ff" opacity={0.9} />}
      </Cam>
      <AshFall t={t} n={160} speed={300} wind={-300} a={1 - glow * 0.6} />
      {t > tEm && <g transform={`translate(960,170) scale(${backOut(prog(t, tEm, tEm + 0.4), 2)})`}>
        <rect x={-440} y={-80} width={880} height={160} rx={20} fill="#0a1a2a" stroke="#7dffb0" strokeWidth={6} />
        <Txt x={0} y={0} size={74} color="#7dffb0" outline={0}>EMERGENCY RECALL</Txt>
      </g>}
      <Fill c="#fff" a={prog(t, D - 0.6, D)} />
      <Vignette strength={0.6} />
    </g>
  );
};

// ================================================================== 6 — A CITY FROZEN IN TIME
export const Buried: React.FC<ShotProps> = ({t, D, cue}) => {
  const tWhole = cue('The whole city lay');
  const tGrass = cue('Grass grew');
  const tFarm = cue('Then farms');
  const tForgot = cue('Even its location');
  const layer = ease(prog(t, 0.4, tWhole + 1));
  const green = prog(t, tGrass, tGrass + 1.2);
  return (
    <g>
      <Cam cx={960} cy={540} z={1.0}>
        <Sky id="bur" dark={lerp(0.5, 0, prog(t, 0, tGrass))} />
        <Vesuvius x={1450} y={560} s={0.6} id="bur" dark={lerp(0.4, 0, prog(t, 0, tGrass))} />
        <rect x={-400} y={560} width={2800} height={200} fill="#8a8a6a" />
        {/* cross-section: the buried city */}
        <rect x={-400} y={560} width={2800} height={700} fill="#6a5a4a" />
        {Array.from({length: 8}).map((_, i) => (
          <g key={i}>
            <rect x={60 + i * 230} y={860 - 140} width={170} height={140} fill={WALLS[i % 5]} opacity={0.85} stroke={C.ink} strokeWidth={4} />
            <path d={`M${50 + i * 230},${720} L${145 + i * 230},${680} L${240 + i * 230},${720} Z`} fill="#8a4a2a" stroke={C.ink} strokeWidth={4} opacity={0.8} />
          </g>
        ))}
        <rect x={-400} y={lerp(900, 560, layer)} width={2800} height={lerp(0, 340, layer)} fill="#a89c90" opacity={0.92} stroke={C.ink} strokeWidth={4} />
        {Array.from({length: 6}).map((_, i) => <line key={i} x1={-400} y1={590 + i * 50} x2={2400} y2={590 + i * 50 + ((i % 2) * 10)} stroke="#8a7e72" strokeWidth={4} opacity={layer} />)}
        <rect x={-400} y={540} width={2800} height={30} fill="#6aa04a" opacity={green} stroke={C.ink} strokeWidth={4} />
        {t > tFarm && Array.from({length: 10}).map((_, i) => <g key={i} opacity={prog(t, tFarm + i * 0.08, tFarm + 0.4 + i * 0.08)}><line x1={i * 200} y1={540} x2={i * 200 + 30} y2={500} stroke="#4a7a2a" strokeWidth={6} /><circle cx={i * 200 + 30} cy={496} r={10} fill="#e8c040" /></g>)}
        {t > tFarm && <g transform="translate(1700,540)"><rect x={-60} y={-90} width={120} height={90} fill="#e8d8b8" stroke={C.ink} strokeWidth={5} /><path d="M-76,-90 L0,-140 L76,-90 Z" fill="#b8582e" stroke={C.ink} strokeWidth={5} /></g>}
        {t > tWhole && <g opacity={prog(t, tWhole + 0.6, tWhole + 1.2)}>
          <line x1={1880} y1={570} x2={1880} y2={900} stroke="#fff" strokeWidth={6} />
          {[570, 900].map((y) => <line key={y} x1={1850} y1={y} x2={1910} y2={y} stroke="#fff" strokeWidth={6} />)}
          <Txt x={1780} y={735} size={44} color="#fff" outline={6}>4–6 m</Txt>
        </g>}
      </Cam>
      {t > tForgot && <Txt x={960} y={160} size={64} color="#fff" outline={8} opacity={prog(t, tForgot, tForgot + 0.5)}>LOST AND FORGOTTEN</Txt>}
      <Fill c="#fff" a={1 - prog(t, 0, 0.6)} />
      <Vignette strength={0.35} />
    </g>
  );
};

export const Centuries: React.FC<ShotProps> = ({t, D}) => {
  const yr = Math.round(lerp(79, 1748, easeIn(prog(t, 0.2, D - 0.3))));
  const season = (t * 1.5) % 1;
  return (
    <g>
      <Sky id="cen" dark={0} />
      <Vesuvius x={1450} y={560} s={0.6} id="cen" />
      <rect x={-10} y={540} width={W + 20} height={600} fill={season < 0.5 ? '#6aa04a' : '#c8a84a'} stroke={C.ink} strokeWidth={4} />
      {Array.from({length: 7}).map((_, i) => <g key={i}><rect x={150 + i * 260} y={420} width={20} height={130} fill="#7a4a22" /><circle cx={160 + i * 260} cy={400} r={60} fill={season < 0.5 ? '#4a8a3a' : '#d88a3a'} stroke={C.ink} strokeWidth={4} /></g>)}
      <rect x={W / 2 - 300} y={720} width={600} height={160} rx={30} fill="rgba(5,3,16,0.75)" stroke={C.gold} strokeWidth={5} />
      <Txt x={W / 2} y={800} size={110} color={C.gold} outline={0} shadow={false}>{`${yr} AD`}</Txt>
    </g>
  );
};

export const Rediscover: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSure = cue('At first');
  const tInsc = cue('Then they found');
  const dig = ease(prog(t, 0.3, tSure));
  const Digger: React.FC<{x: number; seed: number; ph: number}> = ({x, seed, ph}) => {
    const sw = Math.sin(t * 4 + ph);
    return <Roman seed={seed} x={x} y={feet(700, 0.46)} s={0.46} face={0.6} look={[0.8, 0.8]} expr="flat" larm={[0.6, 0.6]} rarm={[-1.0 - 0.5 * sw, 0.6]}
      front={<g><path d="M-120,-50 L0,-130 L120,-50 Z" fill="#1a1a1a" stroke={C.ink} strokeWidth={5} /></g>}
      hold={<g transform={`rotate(${30 + sw * 20})`}><line x1={0} y1={0} x2={0} y2={150} stroke="#7a4a22" strokeWidth={9} /><path d="M-24,140 L24,140 L18,200 L-18,200 Z" fill="#8a8a92" stroke={C.ink} strokeWidth={4} /></g>} />;
  };
  return (
    <g>
      <Cam cx={960} cy={lerp(540, 760, ease(prog(t, tInsc, tInsc + 1)))} z={t > tInsc ? lerp(1.0, 1.7, ease(prog(t, tInsc, tInsc + 1))) : 1.0}>
        <Sky id="rds" dark={0} />
        <Vesuvius x={1500} y={560} s={0.6} id="rds" />
        <rect x={-400} y={540} width={2800} height={800} fill="#a8946a" stroke={C.ink} strokeWidth={5} />
        <path d={`M400,700 L${400 + 1100 * dig},700 L${400 + 1100 * dig},${700 + 300} L400,1000 Z`} fill="#7a6a4a" stroke={C.ink} strokeWidth={4} />
        {[600, 900, 1200].map((x, i) => dig > 0.2 + i * 0.25 && <g key={x}><rect x={x - 25} y={1000 - 220 * prog(dig, 0.2 + i * 0.25, 0.5 + i * 0.25)} width={50} height={220 * prog(dig, 0.2 + i * 0.25, 0.5 + i * 0.25)} fill="#f2ead8" stroke={C.ink} strokeWidth={5} /></g>)}
        <Digger x={340} seed={2} ph={0} />
        <Digger x={1600} seed={5} ph={1.5} />
        {t > tInsc && <g transform="translate(960,860)">
          <rect x={-300} y={-70} width={600} height={140} fill="#e8e0d0" stroke={C.ink} strokeWidth={6} />
          <text x={0} y={-10} fontFamily="Georgia, serif" fontSize={40} textAnchor="middle" fill="#3a3028">REI PVBLICAE</text>
          <text x={0} y={42} fontFamily="Georgia, serif" fontSize={40} textAnchor="middle" fill="#3a3028">POMPEIANORVM</text>
        </g>}
      </Cam>
      <YearStamp t={t - 0.2} year="1748" hold={tSure - 0.4} />
      {t > tSure && t < tInsc && [0, 1, 2].map((k) => { const ph = (t * 0.9 + k / 3) % 1; return <Txt key={k} x={880 + k * 80} y={300 - ph * 100} size={90} color={C.gold} outline={6} opacity={1 - ph}>?</Txt>; })}
      {t > tInsc && <YearStamp t={t - tInsc - 1} year="1763" />}
      {t > tInsc + 1.4 && <Pop t={t - tInsc - 1.4} x={700} y={150} size={60} color="#fff">"...OF POMPEII" — IT'S HERE!</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

/** the excavated city today: ruins, tourists, archaeologists */
const Ruins: React.FC<{t: number; dx?: number}> = ({t, dx = 0}) => (
  <g transform={`translate(${dx},0)`}>
    <Sky id="ruin" dark={0} modern />
    <Vesuvius x={1300} y={600} s={0.8} id="ruin" />
    <rect x={-600} y={600} width={3400} height={200} fill="#c8b48a" />
    {[[-200, 860, 300, 260], [140, 860, 220, 340], [600, 860, 300, 220], [1000, 860, 260, 300], [1500, 860, 320, 240], [1900, 860, 280, 320]].map(([x, y, w, h], i) => (
      <path key={i} d={`M${x},${y} L${x},${y - h} L${x + w * 0.3},${y - h + 30} L${x + w * 0.55},${y - h - 14} L${x + w * 0.8},${y - h + 34} L${x + w},${y - h + 8} L${x + w},${y} Z`}
        fill={WALLS[i % 5]} opacity={0.88} stroke={C.ink} strokeWidth={5} />
    ))}
    {[430, 520, 1340, 1420].map((x, i) => <g key={x}><rect x={x - 24} y={860 - (i % 2 ? 360 : 290)} width={48} height={i % 2 ? 360 : 290} fill="#f2ead8" stroke={C.ink} strokeWidth={5} />
      <rect x={x - 34} y={860 - (i % 2 ? 360 : 290) - 18} width={68} height={20} fill="#f2ead8" stroke={C.ink} strokeWidth={4} /></g>)}
    <RomanStreet y={860} ruts />
    {void t}
  </g>
);

export const Modern: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTour = cue('surrounded by');
  const land = easeOut(prog(t, 0.2, 0.6));
  const brush = (k: number) => Math.sin(t * 9 + k * 2) * 0.35;
  return (
    <g>
      <Cam cx={lerp(960, 1050, prog(t, 0, D))} cy={560} z={t < tTour ? 1.3 : lerp(1.3, 1.05, ease(prog(t, tTour, tTour + 1.2)))}>
        <Ruins t={t} />
        <Archaeologist seed={0} x={300} y={feet(960, 0.46) + 80} s={0.46} face={0.6} look={[1, 0.9]} expr="happy" tilt={0.25} showLegs={false} larm={[0.6, 0.6]} rarm={[0.2 + brush(0), 0.5]} hold={<Brush />} />
        <Archaeologist seed={1} x={1640} y={feet(960, 0.46) + 80} s={0.46} face={-0.6} look={[-1, 0.9]} expr="smile" tilt={-0.25} showLegs={false} larm={[-0.2 - brush(1), -0.5]} rarm={[0.3, 0.6]} holdL={<Trowel />} />
        {[[1200, 0], [1380, 1], [700, 2], [520, 3]].map(([x, seed], i) => (
          <Tourist key={i} seed={seed} x={x + Math.sin(t * 0.5 + i) * 30} y={feet(990, 0.46)} s={0.46} face={i % 2 ? -0.6 : 0.6} look={[i % 2 ? -1 : 1, -0.4]} expr="happy" larm={[0.3, 0.2]}
            rarm={i % 2 ? [-1.8, 1.5] : [-0.3, -0.2]} hold={i % 2 ? <g transform="translate(-20,-40)"><rect x={-26} y={-20} width={52} height={40} rx={6} fill="#2a2a30" stroke={C.ink} strokeWidth={3} /><circle cx={0} cy={0} r={11} fill="#6a8ab8" /></g> : undefined} />
        ))}
        <Hero x={960} y={lerp(-200, feet(1010, 0.6), land)} s={0.6} expr={t > 1.4 ? 'o' : 'shock'} face={Math.sin(t * 1.4) * 0.6} look={[Math.sin(t * 1.4), -0.3]} brows="up"
          squash={t > 0.6 ? -0.15 * Math.exp(-(t - 0.6) * 6) : 0} larm={[1.1, -1.0]} rarm={[-1.1, 1.0]} />
      </Cam>
      <Fill c="#fff" a={1 - prog(t, 0, 0.4)} />
      <LocCard t={t - 0.8} place="POMPEII TODAY" date="ARCHAEOLOGICAL PARK" dur={D - 2} />
      <Vignette strength={0.25} />
    </g>
  );
};

// ================================================================== 7 — THE BIGGEST TWIST
export const Capsule: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSame = cue('The same ash');
  const tCap = cue('time capsule');
  if (t < tSame) {
    return (
      <g>
        <Cam cx={960} cy={feet(1010, 0.6)} z={lerp(1.6, 2.8, easeOut(prog(t, 0, tSame)))}>
          <Ruins t={t} />
          <Hero x={960} y={feet(1010, 0.6)} s={0.6} expr="shock" face={0} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Pop t={t - 0.3} x={960} y={150} size={96} color={C.gold} rot={-3}>THE BIGGEST TWIST</Pop>
        <Vignette strength={0.5} />
      </g>
    );
  }
  const k = ease(prog(t, tCap - 0.5, tCap + 0.8));
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#1a2240" />
      <Glow id="capg" x={960} y={540} r={600} color="#7ab8ff" a={0.3} />
      <g transform="translate(960,540)">
        <rect x={-560} y={-230} width={1120} height={460} rx={230} fill="#cfe6f2" opacity={0.25 + 0.1 * k} stroke={C.ink} strokeWidth={8} />
        <rect x={-560} y={-230} width={1120 * (0.5 - 0.5 * k) + 1} height={460} rx={230} fill="#9a9088" opacity={1 - k} />
        <g transform="scale(0.5) translate(-960,-640)">
          {Array.from({length: 8}).map((_, i) => <g key={i}><rect x={240 + i * 190} y={560} width={150} height={120} fill={WALLS[i % 5]} stroke={C.ink} strokeWidth={6} />
            <path d={`M${230 + i * 190},560 L${315 + i * 190},510 L${400 + i * 190},560 Z`} fill="#b8582e" stroke={C.ink} strokeWidth={6} /></g>)}
          <rect x={200} y={680} width={1520} height={40} fill="#8a8478" stroke={C.ink} strokeWidth={6} />
        </g>
        <path d={`M-560,-230 L${-560 + 300 * (1 - k)},-230`} stroke="#fff" strokeWidth={6} opacity={0.4} />
      </g>
      <Txt x={960} y={150} size={70} color="#fff" outline={8} opacity={prog(t, tSame + 0.5, tSame + 1)}>DESTROYED... AND PRESERVED</Txt>
      {t > tCap && <Pop t={t - tCap} x={960} y={900} size={84} color={C.gold}>A GIANT TIME CAPSULE</Pop>}
      <Fill c="#000" a={1 - prog(t, tSame, tSame + 0.15)} />
    </g>
  );
};

export const Streets: React.FC<ShotProps> = ({t, D}) => {
  const hop = Math.max(0, Math.sin(prog(t, 3.2, D - 0.5) * Math.PI * 3));
  const hx = lerp(700, 1200, prog(t, 3.2, D - 0.5));
  return (
    <g>
      <Cam cx={960} cy={lerp(700, 640, prog(t, 0, D))} z={lerp(1.6, 1.4, prog(t, 0, D))}>
        <Ruins t={t} />
        <g opacity={0.45 * fadeWin(t, 0.8, 3.4, 0.4)}><Cart x={lerp(-200, 1300, prog(t, 0.8, 3.4))} y={1050} s={0.8} t={t} /></g>
        <Hero x={hx} y={feet(1000, 0.55) - hop * 90} s={0.55} expr="laugh" face={0.8} look={[1, 0.4]} legs={hop > 0.1 ? [0.6, -0.4] : [0, 0]} larm={[1.6, -0.4]} rarm={[-1.6, 0.4]} />
      </Cam>
      <Pop t={t - 0.6} x={600} y={160} size={60} color="#fff" hold={3}>CART-WHEEL RUTS</Pop>
      <Pop t={t - 3.2} x={1300} y={160} size={60} color={C.gold}>STEPPING STONES</Pop>
      <Vignette strength={0.3} />
    </g>
  );
};

export const Frescoes: React.FC<ShotProps> = ({t, D, cue}) => {
  const tGods = cue('Gardens, gods');
  return (
    <g>
      <Cam cx={lerp(560, 1500, ease(prog(t, 0, D)))} cy={520} z={1.15}>
        <rect x={-600} y={-300} width={3600} height={1700} fill="#e8dcc0" />
        <Fresco x={-150} y={180} w={420} h={560} motif="bird" faded={0.3} />
        <Fresco x={330} y={180} w={420} h={560} motif="garden" faded={0.3} />
        <Fresco x={810} y={180} w={420} h={560} motif="god" faded={0.3} />
        <Fresco x={1290} y={180} w={420} h={560} motif="couple" faded={0.3} />
        <Fresco x={1770} y={180} w={420} h={560} motif="bird" faded={0.3} />
        <rect x={-600} y={760} width={3600} height={600} fill="#c8b48a" stroke={C.ink} strokeWidth={6} />
        <Hero x={lerp(400, 1700, ease(prog(t, 0, D)))} y={feet(1000, 0.55)} s={0.55} expr="happy" face={0} look={[0.3, -0.6]} blush larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} walk={t * 1.1} />
      </Cam>
      <Pop t={t - 0.4} x={960} y={120} size={66} color="#ff8a7a" hold={tGods - 0.6}>"POMPEIAN RED"</Pop>
      {t > tGods && <Pop t={t - tGods} x={960} y={120} size={56} color="#fff">GARDENS · GODS · BIRDS · PORTRAITS</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const Shops: React.FC<ShotProps> = ({t, D, cue}) => {
  const tBak = cue('In one bakery');
  const t81 = cue('Eighty one');
  if (t < tBak) {
    return (
      <g>
        <Cam cx={960} cy={600} z={lerp(1.15, 1.3, prog(t, 0, tBak))}>
          <Sky id="shp" dark={0} modern />
          <rect x={200} y={300} width={1520} height={580} fill="#d8c8a8" stroke={C.ink} strokeWidth={6} />
          <Thermopolium x={420} y={880} w={1080} faded />
          <RomanStreet y={880} />
          <Hero x={1600} y={feet(1000, 0.55)} s={0.55} expr="o" face={-0.7} look={[-1, 0.4]} larm={[0.3, 0.2]} rarm={[-1.4, 1.2]} />
        </Cam>
        <Pop t={t - 0.4} x={960} y={160} size={64} color="#fff">THE JARS ARE STILL THERE</Pop>
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tBak;
  const n = Math.round(lerp(0, 81, easeOut(prog(t, t81, t81 + 1.2))));
  return (
    <g>
      <Cam cx={1400} cy={720} z={lerp(1.6, 1.8, prog(tt, 0, 4))}>
        <Bakery t={t} dark={0.25} fire={false} />
        {Array.from({length: 9}).map((_, i) => <Bread key={i} x={1340 + (i % 3) * 50} y={860 - Math.floor(i / 3) * 26} s={0.5} burnt />)}
        <Hero x={1650} y={feet(1000, 0.55)} s={0.55} expr="shock" face={-0.7} look={[-1, 0.6]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      {t > t81 && <g>
        <rect x={660} y={60} width={600} height={150} rx={24} fill="rgba(10,10,20,0.82)" />
        <Txt x={960} y={135} size={86} color={C.gold} outline={0}>{`${n} LOAVES`}</Txt>
      </g>}
      <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
      <Vignette strength={0.4} />
    </g>
  );
};

export const GraffitiShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const items: [string, string[], string, number, number][] = [
    ['Election slogans', ['VOTE FOR GAIUS', 'FOR MAGISTRATE!'], '#b8302a', 360, 330],
    ['Shop ads', ['WINE HERE — 1 AS'], '#2a2a2a', 1000, 300],
    ['Jokes', ['MARCUS SNORES!'], '#2a2a2a', 1560, 360],
    ['Messages', ['GREETINGS, FRIEND!'], '#b8302a', 640, 560],
  ];
  const tQuote = cue('Somebody even wrote');
  return (
    <g>
      <Cam cx={960} cy={540} z={t > tQuote ? lerp(1.0, 1.15, prog(t, tQuote, D)) : 1.0}>
        <rect x={-200} y={-200} width={2400} height={1500} fill="#e8d8b8" />
        <rect x={-200} y={760} width={2400} height={600} fill="#8a8478" stroke={C.ink} strokeWidth={6} />
        {items.map(([cueText, lines, col, x, y]) => <Graffiti key={cueText} x={x} y={y} lines={lines} size={52} color={col} a={prog(t, cue(cueText), cue(cueText) + 0.4)} />)}
        {t > tQuote && <g opacity={prog(t, tQuote, tQuote + 0.5)}>
          <Graffiti x={1340} y={560} lines={['ADMIROR, PARIES,', 'TE NON CECIDISSE...']} size={46} color="#2a2a2a" rot={1} />
          <Txt x={1340} y={690} size={36} font={HAND} color="#8a3a2a" outline={0} shadow={false}>"I'm amazed, wall, you haven't collapsed..."</Txt>
        </g>}
        <Hero x={960} y={feet(1010, 0.52)} s={0.52} expr={t > tQuote ? 'laugh' : 'happy'} face={Math.sin(t * 1.2) * 0.7} look={[Math.sin(t * 1.2), -0.6]} larm={[0.3, 0.2]} rarm={t > tQuote ? [-2.0, 2.2] : [-0.3, -0.2]} />
      </Cam>
      {items.map(([cueText], i) => <Pop key={cueText} t={t - cue(cueText)} x={960} y={100} size={56} color={C.gold} hold={(i < 3 ? cue(items[i + 1][0]) : tQuote) - cue(cueText) - 0.2}>{cueText.toUpperCase()}</Pop>)}
      <Vignette strength={0.3} />
    </g>
  );
};

export const Objects: React.FC<ShotProps> = ({t, D, cue}) => {
  const tThird = cue('about a third');
  if (t < tThird) {
    return (
      <g>
        <Cam cx={lerp(700, 1250, ease(prog(t, 0, tThird)))} cy={520} z={1.15}>
          <rect x={-400} y={-300} width={3000} height={1600} fill="#2a2a34" />
          <Glow id="mus" x={960} y={300} r={900} color="#fff3d0" a={0.2} />
          <Case x={0} y={380} w={360} h={300} label="lamps"><Lamp x={180} y={560} s={1.4} /></Case>
          <Case x={460} y={380} w={360} h={300} label="coins">{[0, 1, 2, 3].map((k) => <Coin key={k} x={560 + (k % 2) * 80} y={500 + Math.floor(k / 2) * 70} s={1.2} />)}</Case>
          <Case x={920} y={380} w={360} h={300} label="cooking pots"><Pot x={1100} y={580} s={1.4} /></Case>
          <Case x={1380} y={380} w={360} h={300} label="jewelry"><Necklace x={1560} y={540} s={1.6} /></Case>
          <Case x={1840} y={380} w={360} h={300} label="medical tools"><Tools x={2020} y={560} s={1.4} /></Case>
          <rect x={-400} y={800} width={3000} height={500} fill="#3a3a44" />
          <Hero x={lerp(400, 1600, ease(prog(t, 0, tThird)))} y={feet(1010, 0.52)} s={0.52} expr="happy" face={0} look={[0, -0.6]} blush walk={t * 1.0} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Vignette strength={0.45} />
      </g>
    );
  }
  const tt = t - tThird;
  const R = rng(3);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#f2e6c8" />
      <g transform="translate(960,540)">
        <path d="M-600,-200 C-400,-320 300,-330 600,-180 C680,0 560,240 300,300 C0,340 -400,320 -580,180 C-680,40 -660,-120 -600,-200 Z" fill="#e8c890" stroke={C.ink} strokeWidth={8} />
        <defs><clipPath id="third"><path d="M-600,-200 C-400,-320 300,-330 600,-180 C680,0 560,240 300,300 C0,340 -400,320 -580,180 C-680,40 -660,-120 -600,-200 Z" /></clipPath></defs>
        <g clipPath="url(#third)">
          {Array.from({length: 80}).map((_, i) => <rect key={i} x={-640 + (i % 16) * 80 + 6} y={-320 + Math.floor(i / 16) * 130 + 6} width={66} height={110} fill={WALLS[Math.floor(R() * 5)]} opacity={0.5} stroke={C.ink} strokeWidth={2} />)}
          <rect x={200} y={-400} width={600} height={900} fill="#6aa04a" opacity={prog(tt, 0.3, 0.9)} />
          {Array.from({length: 14}).map((_, i) => <line key={i} x1={200 + i * 50} y1={-400} x2={0 + i * 50} y2={500} stroke="#4a7a2a" strokeWidth={6} opacity={prog(tt, 0.3, 0.9)} />)}
        </g>
      </g>
      <Txt x={760} y={180} size={56} color={C.ink} outline={0} shadow={false}>EXCAVATED</Txt>
      <Txt x={1460} y={180} size={56} color="#3a7a2a" outline={0} shadow={false} opacity={prog(tt, 0.6, 1)}>STILL BURIED (~1/3)</Txt>
      <Hero x={300} y={feet(1000, 0.5)} s={0.5} expr="o" face={0.7} look={[1, -0.6]} larm={[0.3, 0.2]} rarm={[-2.0, -0.1]} />
      <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
    </g>
  );
};

void [Sweat, clamp, H, Baker, Column, LocCard, Burst, Vesuvius, StreetRow, RomanHouse, backOut, easeIn];
