// Scenes 1–3: the hook, the title, welcome to Pompeii, something is wrong.
import React from 'react';
import {C, W, H, clamp, ease, easeIn, easeOut, lerp, prog, rng, backOut} from './lib';
import {Doodle, DoodleProps} from './Hero';
import {Burst, Cam, Glow, HAND, Pop, Sparkle, Star, Sweat, Txt, Vignette} from './fx';
import {TimeMachine} from './props';
import {Bedroom, Vortex} from './bg';
import {Bubble, LocCard, ShotProps, YearStamp, camAt, fadeWin} from './common';
import {
  Amphora, Bakery, Basket, Bread, Cart, CaveCanem, Column, Fill, Fountain, Fresco, Hero, RedCapLogo, Roman, RomanHouse, RomanStreet, Shelf, Sky, StreetRow,
  Thermopolium, Vesuvius, WALLS, feet, AshFall, Baker,
} from './pompeii';

/** the standard Pompeii street set: sky, Vesuvius, a row of houses, the street */
export const CityStreet: React.FC<{t: number; dark?: number; ash?: number; vx?: number; glow?: number; col?: number; seed?: number; x0?: number; colS?: number; vy?: number}> = ({
  t, dark = 0, ash = 0, vx = 900, glow = 0, col = 0, seed = 1, x0 = -500, colS = 0.7, vy = 620,
}) => (
  <g>
    <Sky id={`cs${seed}`} dark={dark} />
    <Column x={vx} y={vy - 465} t={t} k={col} s={colS} id={`cs${seed}`} />
    <Vesuvius x={vx} y={vy} s={0.95} dark={dark} glow={glow} id={`cs${seed}`} />
    <StreetRow y={860} x0={x0} n={9} seed={seed} dark={dark * 0.85} ash={ash} />
    <RomanStreet y={860} dark={dark} ash={ash} />
  </g>
);

const Rewind: React.FC<{t: number; a: number}> = ({t, a}) => (a > 0 ? (
  <g opacity={a}>
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={0} y={((i * 97 + t * 900) % H)} width={W} height={6} fill="#fff" opacity={0.25} />)}
    <Txt x={120} y={90} size={60} anchor="start" color="#fff" outline={6}>◀◀ REWIND</Txt>
  </g>) : null);

// ================================================================== 1 — THE SHOCKING HOOK
export const Hook: React.FC<ShotProps> = ({t, D, cue}) => {
  const tShake = cue('The ground is shaking');
  const tSun = cue('The sun is disappearing');
  const tCity = cue("And I'm standing");
  const tHow = cue('How did I');
  const tLong = cue('long story');
  const boom = 0.15;
  const dark = 0.25 + 0.55 * ease(prog(t, tSun, tSun + 1.6));
  if (t < tCity) {
    const cam = camAt(t, [[0, 900, 640, 2.0], [0.9, 960, 450, 1.1], [tShake, 760, 640, 1.5], [tSun, 960, 430, 1.05]], 0.8);
    const shaking = t > tShake;
    return (
      <g>
        <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={t < 1.8 ? lerp(30, 6, prog(t, boom, 1.8)) : shaking ? 12 : 4} t={t}>
          <CityStreet t={t} dark={dark} vx={960} glow={prog(t, boom, boom + 0.3)} col={0.1 + 0.9 * easeOut(prog(t, boom, tCity))} />
          <Shelf x={560} y={640} w={380} t={t} shake={shaking ? 1 : 0} fall={prog(t, tShake + 0.3, tShake + 1.5)} />
          {shaking && [520, 1240].map((x, i) => <path key={x} d={`M${x},900 l40,30 l-30,30 l50,40 l-20,40`} fill="none" stroke={C.ink} strokeWidth={6} opacity={prog(t, tShake + i * 0.3, tShake + 0.5 + i * 0.3)} />)}
          <Roman seed={3} x={300} y={feet(950, 0.5)} s={0.5} face={0.5} look={[0.5, -1]} expr="shock" larm={[2.3, 0.3]} rarm={[-2.3, -0.3]} />
          <Roman seed={6} x={1560} y={feet(950, 0.5)} s={0.5} face={-0.5} look={[-0.5, -1]} expr="scared" larm={[1.2, -1]} rarm={[-1.2, 1]} />
          <Hero x={900} y={feet(990, 0.62)} s={0.62} expr="scared" face={0.1} look={[0.1, -1]} brows="worried" tilt={0.03 * Math.sin(t * 25)}
            larm={[2.5, 0.2]} rarm={[-2.5, -0.2]} capOff={Math.sin(prog(t, boom, boom + 0.9) * Math.PI) * 0.35} />
          <Sweat x={990} y={feet(990, 0.62) - 50} t={t} />
        </Cam>
        <AshFall t={t} n={90} a={prog(t, 2, 4)} speed={240} stones />
        <Fill c="#fff2c0" a={t > boom ? (1 - prog(t, boom, boom + 0.4)) * 0.95 : 0} />
        <Burst t={t - boom} x={1480} y={230} r={170} label="BOOM!" size={80} color="#ff8a2a" tcolor="#fff" hold={1.8} />
        {t > tShake && t < tSun + 0.2 && <Burst t={t - tShake} x={420} y={220} r={140} label="RUMBLE!" size={52} color="#c8b48a" tcolor={C.ink} />}
        <Vignette strength={0.6} />
      </g>
    );
  }
  if (t < tHow) {
    const tt = t - tCity;
    return (
      <g>
        <Cam cx={lerp(960, 1000, prog(tt, 0, 6))} cy={lerp(520, 470, prog(tt, 0, 6))} z={lerp(1.0, 0.92, prog(tt, 0, 6))} shake={3} t={t}>
          <Sky id="hk2" dark={0.8} />
          <Column x={1300} y={420} t={t} k={1} s={0.55} id="hk2" />
          <Vesuvius x={1300} y={640} s={0.75} dark={0.8} glow={0.8} id="hk2" />
          {Array.from({length: 40}).map((_, i) => {
            const R = rng(i + 3);
            const x = -200 + (i % 14) * 170 + R() * 40;
            const y = 760 + Math.floor(i / 14) * 70;
            return <g key={i}><rect x={x} y={y - 60} width={140} height={60} fill={WALLS[i % 5]} opacity={0.8} stroke={C.ink} strokeWidth={4} />
              <path d={`M${x - 6},${y - 60} L${x + 70},${y - 90} L${x + 146},${y - 60} Z`} fill="#8a4a2a" stroke={C.ink} strokeWidth={4} /></g>;
          })}
          <rect x={-400} y={960} width={2800} height={400} fill="#3a3028" />
        </Cam>
        <AshFall t={t} n={140} speed={200} />
        <Txt x={960} y={140} size={72} color="#fff" outline={8} opacity={prog(tt, 0.8, 1.3)}>POMPEII · 79 AD</Txt>
        <Vignette strength={0.6} />
      </g>
    );
  }
  // freeze frame: record scratch, he turns to the camera
  const tt = t - tHow;
  return (
    <g>
      <Cam cx={900} cy={600} z={lerp(1.6, 1.75, prog(tt, 0, 4))}>
        <CityStreet t={tHow} dark={0.8} vx={960} glow={1} col={1} />
        <Hero x={900} y={feet(990, 0.62)} s={0.62} expr={t > tLong ? 'sly' : 'flat'} face={0} look={[0, 0]} brows={t > tLong ? undefined : 'up'}
          larm={t > tLong ? [1.2, -1.4] : [0.3, 0.2]} rarm={t > tLong ? [-1.2, 1.4] : [-0.3, -0.2]} />
      </Cam>
      <rect x={0} y={0} width={W} height={H} fill="#5a3a1a" opacity={0.35} />
      <Pop t={tt} x={1450} y={180} size={60} font={HAND} outline={6} hold={2}>*record scratch*</Pop>
      {t > tLong && <Pop t={t - tLong} x={1400} y={200} size={64} color="#ffd84d" rot={-3}>LONG STORY...</Pop>}
      <Vignette strength={0.5} />
      <Fill c="#fff" a={prog(t, D - 0.25, D)} />
    </g>
  );
};

export const Title: React.FC<ShotProps> = ({t}) => {
  const rows: [string, string, number][] = [['I ACCIDENTALLY WITNESSED', '#fff', 92], ['THE DESTRUCTION', C.gold, 130], ['OF POMPEII!', C.gold, 150]];
  return (
    <g>
      <Sky id="tts" dark={0.65} />
      <Column x={1500} y={600} t={t + 3} k={1} s={0.55} id="tt" />
      <Vesuvius x={1500} y={820} s={0.8} dark={0.6} glow={1} id="tt" />
      <rect x={0} y={820} width={W} height={300} fill="#2a2420" />
      <AshFall t={t} n={80} speed={120} />
      {rows.map(([w, c, size], ri) => {
        const tt = t - 0.15 - ri * 0.4;
        if (tt < 0) return null;
        const k = tt < 0.45 ? backOut(tt / 0.45, 2.4) : 1;
        return <g key={ri} transform={`translate(700,${200 + ri * 160}) scale(${k})`}><Txt x={0} y={0} size={size} color={c} outline={14} rot={-2 + Math.sin(t * 3 + ri)}>{w}</Txt></g>;
      })}
      {t > 1.3 && <Hero x={lerp(2200, 1180, easeOut(prog(t, 1.3, 1.9)))} y={feet(940, 0.5)} s={0.5} expr="scared" brows="worried" face={0.5} look={[1, -1]} larm={[2.4, 0.3]} rarm={[-2.4, -0.3]} />}
      <g opacity={ease(prog(t, 1.6, 2.2))}>
        <RedCapLogo x={330} y={760} s={0.42} t={t} />
        <Txt x={470} y={760} size={52} anchor="start" color="#fff" outline={7}>RED CAP HISTORY</Txt>
      </g>
      <Vignette strength={0.45} />
    </g>
  );
};

// ================================================================== 2 — WELCOME TO POMPEII
export const Arrive: React.FC<ShotProps> = ({t, D, cue}) => {
  const tFix = cue('Yesterday');
  const tLeast = cue('Or at least');
  const tDial = cue('I set the dial');
  const tWhoosh = cue('whoosh');
  if (t < tWhoosh) {
    const fixing = t > tFix && t < tDial;
    const sputter = t > tLeast && t < tDial;
    const pressed = t > tDial + 3.2;
    const cam = camAt(t, [[0, 960, 560, 1.1], [tFix, 1050, 620, 1.5], [tDial, 1120, 660, 1.9]]);
    return (
      <g>
        <Cam cx={cam.cx} cy={cam.cy} z={cam.z} shake={pressed ? 8 : 0} t={t}>
          <Bedroom t={t} />
          <Hero x={880} y={feet(900, 0.62)} s={0.62} expr={sputter ? 'worried' : pressed ? 'grin' : 'happy'} face={0.6} look={[1, 0.6]} brows={sputter ? 'worried' : undefined}
            larm={[0.3, 0.2]} rarm={fixing ? [-1.3 + 0.3 * Math.sin(t * 12), 0.4] : t > tDial ? [-1.5, 0.3] : [-0.3, -0.2]}
            hold={fixing ? <g transform="rotate(-40)"><rect x={-6} y={-70} width={12} height={70} fill="#9a9aa2" stroke={C.ink} strokeWidth={3} /><circle cx={0} cy={-74} r={14} fill="none" stroke="#9a9aa2" strokeWidth={8} /></g> : undefined} />
          <TimeMachine x={1150} y={900} s={0.45} t={t} screen={t > tDial ? 'SUNNY :)' : sputter ? 'ERR' : '----'} screenColor={sputter ? '#ff4a4a' : '#7dffb0'} glow={pressed ? 1 : 0} shake={pressed ? 1 : sputter ? 0.4 : 0} lever={pressed ? 1 : 0} />
          {sputter && [0, 1, 2].map((k) => { const ph = (t * 1.2 + k / 3) % 1; return <circle key={k} cx={1100 + k * 40} cy={700 - ph * 200} r={20 + ph * 30} fill="#888" opacity={0.6 * (1 - ph)} />; })}
        </Cam>
        <Rewind t={t} a={1 - prog(t, 1.2, 1.5)} />
        {sputter && <Pop t={t - tLeast} x={1500} y={200} size={64} color="#ff8a8a" rot={4}>*sputter*</Pop>}
        {t > tDial + 0.8 && t < tDial + 3.2 && <Bubble x={560} y={200} w={640} h={120} text={'Destination: "somewhere sunny\nand relaxing"'} size={40} tail={[160, 90]} a={prog(t, tDial + 0.8, tDial + 1.1)} />}
        <Fill c="#fff" a={prog(t, tWhoosh - 0.3, tWhoosh)} />
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tWhoosh;
  return (
    <g>
      <Vortex t={t} />
      <g transform={`translate(${W / 2 + 240 * Math.sin(t * 0.9)},${H / 2 + 100 * Math.cos(t * 1.3) - 60}) rotate(${t * 140})`}>
        <Doodle x={0} y={-150} s={0.6} expr="grin" face={0} larm={[2.4, 0.5]} rarm={[-2.4, -0.5]} legs={[0.5, -0.5]} />
      </g>
      <Pop t={tt - 0.1} x={W / 2} y={150} size={110} color={C.gold}>WHOOSH!</Pop>
      <Fill c="#fff" a={1 - prog(tt, 0, 0.3)} />
    </g>
  );
};

const Crowd: React.FC<{t: number; y: number; n: number; seed?: number; speed?: number; s?: number; x0?: number; span?: number}> = ({t, y, n, seed = 0, speed = 90, s = 0.46, x0 = -400, span = 2800}) => {
  const R = rng(seed + 9);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const dir = R() > 0.5 ? 1 : -1;
        const x = x0 + ((((R() * span + dir * t * speed * (0.7 + R() * 0.5)) % span) + span) % span);
        const yy = y + (i % 3) * 22;
        return <Roman key={i} seed={seed + i} x={x} y={feet(yy, s)} s={s} face={0.85 * dir} walk={t * 1.4 + i} expr={i % 3 ? 'smile' : 'happy'}
          larm={[0.3, 0.2]} rarm={i % 4 === 1 ? [-1.4, 0.4] : [-0.3, -0.2]} hold={i % 4 === 1 ? <Basket /> : i % 5 === 2 ? <Amphora /> : undefined} />;
      })}
    </g>
  );
};

export const Welcome: React.FC<ShotProps> = ({t, D, cue}) => {
  const tShops = cue('Shops, carts');
  const tThis = cue('This was Pompeii');
  if (t < tThis) {
    const land = easeOut(prog(t, 0.2, 0.7));
    return (
      <g>
        <Cam cx={lerp(860, 1100, prog(t, 0, tThis))} cy={560} z={t < tShops ? 1.35 : lerp(1.35, 1.1, ease(prog(t, tShops, tShops + 1)))}>
          <CityStreet t={t} seed={2} />
          <Crowd t={t} y={930} n={12} seed={20} />
          <Cart x={lerp(-300, 2300, prog(t, tShops - 1, tThis + 3))} y={1000} s={0.7} t={t} />
          <Hero x={900} y={lerp(-200, feet(990, 0.6), land)} s={0.6} expr={t > 1.5 ? 'happy' : 'shock'} face={t > 1.5 ? Math.sin(t * 1.5) * 0.8 : 0} look={[Math.sin(t * 1.5), -0.2]}
            squash={t > 0.7 ? -0.15 * Math.exp(-(t - 0.7) * 6) : 0} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Fill c="#fff" a={1 - prog(t, 0, 0.3)} />
        {t > tShops && ['SHOPS!', 'CARTS!', 'PAINTED WALLS!'].map((w, i) => <Pop key={w} t={t - tShops - i * 0.7} x={480 + i * 480} y={170 + (i % 2) * 60} size={58} color="#fff" rot={-4 + i * 4} hold={tThis - tShops - i * 0.7 - 0.2}>{w}</Pop>)}
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tThis;
  const k = ease(prog(tt, 0, 2.5));
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#f2e6c8" />
      <g transform={`translate(960,560) scale(${lerp(1.6, 1, k)}) translate(-960,-560)`}>
        <path d="M0,640 C300,600 520,700 760,760 C900,800 1000,900 1100,1080 L0,1080 Z" fill="#5aa0e0" stroke={C.ink} strokeWidth={6} />
        <path d="M0,0 L1920,0 L1920,1080 L1100,1080 C1000,900 900,800 760,760 C520,700 300,600 0,640 Z" fill="#c8d8a0" stroke={C.ink} strokeWidth={6} />
        <Vesuvius x={1180} y={560} s={0.32} id="map" />
        <circle cx={1020} cy={760} r={22} fill={C.red} stroke={C.ink} strokeWidth={6} />
        <Txt x={1020} y={830} size={50} color={C.red} outline={6}>POMPEII</Txt>
        <Txt x={1180} y={340} size={36} color="#fff" outline={6}>VESUVIUS</Txt>
        <Txt x={380} y={860} size={46} color="#fff" outline={6}>BAY OF NAPLES</Txt>
        <circle cx={420} cy={600} r={14} fill="#fff" stroke={C.ink} strokeWidth={5} />
        <Txt x={420} y={560} size={30} color={C.ink} outline={0} shadow={false}>Naples</Txt>
      </g>
      <LocCard t={tt - 0.3} place="POMPEII, ROMAN ITALY" date="79 AD" dur={D - tThis - 1} />
      <Fill c="#fff" a={1 - prog(tt, 0, 0.25)} />
    </g>
  );
};

export const City: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTen = cue('ten thousand');
  const tThere = cue('There were bakeries');
  const labels: [string, number, number][] = [['BAKERIES', 260, 0], ['TAVERNS', 640, 0.6], ['A THEATER', 1040, 1.2], ['PUBLIC BATHS', 1380, 1.9], ['FOUNTAINS', 1700, 2.6]];
  const n = Math.round(lerp(0, 10000, easeOut(prog(t, tTen, tTen + 1.6))) / 100) * 100;
  return (
    <g>
      <Cam cx={lerp(820, 1100, ease(prog(t, 0, D)))} cy={540} z={lerp(1.15, 1.0, ease(prog(t, 0, D)))}>
        <Sky id="cty" dark={0} />
        <Vesuvius x={1400} y={600} s={0.8} id="cty" />
        <rect x={-400} y={560} width={2800} height={800} fill="#c8b48a" />
        {/* theater + baths dome in the distance */}
        <path d="M900,620 C900,520 1180,520 1180,620 Z" fill="#e8dcc0" stroke={C.ink} strokeWidth={5} />
        {[0, 1, 2].map((k) => <path key={k} d={`M${920 + k * 8},${620 - k * 22} C${930 + k * 8},${540 - k * 10} ${1150 - k * 8},${540 - k * 10} ${1160 - k * 8},${620 - k * 22}`} fill="none" stroke="#b8a888" strokeWidth={3} />)}
        <rect x={1300} y={560} width={220} height={80} fill="#e8dcc0" stroke={C.ink} strokeWidth={5} />
        <path d="M1320,560 C1320,480 1500,480 1500,560 Z" fill="#d8c8a8" stroke={C.ink} strokeWidth={5} />
        {Array.from({length: 30}).map((_, i) => {
          const R = rng(i + 30);
          const x = -300 + (i % 12) * 210 + R() * 40;
          const y = 700 + Math.floor(i / 12) * 90;
          const w = 160 + R() * 40;
          const h = 70 + R() * 50;
          return <g key={i}><rect x={x} y={y - h} width={w} height={h} fill={WALLS[i % 5]} stroke={C.ink} strokeWidth={4} />
            <path d={`M${x - 8},${y - h} L${x + w / 2},${y - h - 34} L${x + w + 8},${y - h} Z`} fill="#b8582e" stroke={C.ink} strokeWidth={4} /></g>;
        })}
        <RomanStreet y={900} />
        <Fountain x={1500} y={1000} s={0.75} t={t} />
        <Crowd t={t} y={1010} n={9} seed={40} s={0.42} />
        <Hero x={760} y={feet(1040, 0.55)} s={0.55} expr={t < tTen ? 'grin' : 'happy'} face={0.4} look={[0.6, -0.5]} larm={[2.5, 0.2]} rarm={[-2.5 + 0.3 * Math.sin(t * 7), 0.3]} />
      </Cam>
      {t < tTen && <Pop t={t - 1.4} x={960} y={150} size={90} color={C.gold}>AMAZING!</Pop>}
      {t > tTen && t < tThere && <g>
        <rect x={660} y={60} width={600} height={140} rx={24} fill="rgba(10,10,20,0.82)" />
        <Txt x={960} y={130} size={78} color={C.gold} outline={0}>{`~${n.toLocaleString('en-US')} PEOPLE`}</Txt>
      </g>}
      {labels.map(([w, x, d]) => <Pop key={w} t={t - tThere - d} x={x} y={180 + (d * 10 % 2 ? 0 : 50)} size={48} color="#fff" rot={-3}>{w}</Pop>)}
      <Vignette strength={0.25} />
    </g>
  );
};

export const Market: React.FC<ShotProps> = ({t, D, cue}) => {
  const tWhere = cue('Pompeii had dozens', 0.6);
  const tFast = cue('ancient fast food');
  const cam = camAt(t, [[0, 960, 560, 1.15], [tWhere, 900, 520, 1.45], [tFast, 960, 540, 1.2]]);
  const eat = t > tFast - 0.5;
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <Sky id="mkt" dark={0} />
        <RomanHouse x={300} y={880} w={1300} h={620} c="#e8c890" fresco />
        <rect x={420} y={340} width={1060} height={420} fill="#3a2418" stroke={C.ink} strokeWidth={6} />
        {[0, 1, 2, 3].map((k) => <Amphora key={k} />).map((a, k) => <g key={k} transform={`translate(${520 + k * 70},${520}) scale(1.2)`}>{a}</g>)}
        <Roman seed={4} x={900} y={feet(820, 0.5)} s={0.5} face={0.6} look={[1, 0.6]} expr="happy" showLegs={false} larm={[0.3, 0.2]} rarm={[-1.5 + 0.3 * Math.sin(t * 5), 0.6]}
          hold={<g transform="translate(0,-10)"><ellipse cx={0} cy={0} rx={40} ry={14} fill="#c8864a" stroke={C.ink} strokeWidth={4} />{[0, 1, 2].map((k) => { const ph = (t * 0.8 + k / 3) % 1; return <path key={k} d={`M${-14 + k * 14},-10 q8,-20 0,-40`} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - ph} transform={`translate(0,${-ph * 30})`} />; })}</g>} />
        <Thermopolium x={420} y={880} w={1060} />
        <RomanStreet y={880} />
        <Roman seed={1} x={360} y={feet(990, 0.5)} s={0.5} face={0.7} expr="smile" larm={[0.3, 0.2]} rarm={[-1.4, 0.4]} hold={<Basket />} />
        <Roman seed={11} x={1560} y={feet(990, 0.5)} s={0.5} face={-0.7} expr="laugh" larm={[1.4, -0.6]} rarm={[-0.3, -0.2]} />
        <Hero x={1180} y={feet(1000, 0.56)} s={0.56} expr={eat ? 'laugh' : 'happy'} face={-0.6} look={[-0.8, -0.3]} larm={eat ? [1.6, -1.6] : [0.3, 0.2]} rarm={[-0.3, -0.2]}
          holdL={eat ? <ellipse cx={0} cy={-6} rx={30} ry={14} fill="#c8864a" stroke={C.ink} strokeWidth={4} /> : undefined} />
      </Cam>
      {t > tWhere && t < tFast && <g transform={`translate(960,160) scale(${backOut(prog(t, tWhere, tWhere + 0.4), 2)})`}>
        <rect x={-300} y={-70} width={600} height={140} rx={20} fill="#fbf6e8" stroke={C.ink} strokeWidth={6} />
        <Txt x={0} y={-16} size={56} color={C.red} outline={0} shadow={false}>THERMOPOLIUM</Txt>
        <Txt x={0} y={36} size={34} color={C.ink} font={HAND} outline={0} shadow={false}>= hot-food counter</Txt>
      </g>}
      {t > tFast && <Pop t={t - tFast} x={960} y={160} size={92} color={C.gold} rot={-3}>ANCIENT FAST FOOD!</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const BakeryShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tRound = cue('It was round');
  const tBig = cue('Big mistake');
  const tNot = cue('Not the bread');
  const tLeave = cue('Leaving my time machine');
  const placed = t > 1.6;
  if (t > tRound && t < tBig) {
    const tt = t - tRound;
    return (
      <g>
        <rect x={0} y={0} width={W} height={H} fill="#e8c890" />
        <Glow id="brd" x={960} y={540} r={600} color="#fff3b0" a={0.6} />
        <g transform={`translate(960,520) scale(${lerp(3.2, 3.6, prog(tt, 0, 3))}) rotate(${tt * 4})`}><Bread x={0} y={0} /></g>
        {[0, 1, 2].map((k) => { const ph = (t * 0.6 + k / 3) % 1; return <path key={k} d={`M${880 + k * 80},380 q20,-40 0,-80 q-20,-40 0,-80`} fill="none" stroke="#fff" strokeWidth={8} opacity={0.7 * (1 - ph)} transform={`translate(0,${-ph * 60})`} />; })}
        <Pop t={tt - 0.4} x={960} y={160} size={70} color="#fff">8 SLICES!</Pop>
        <Pop t={tt - 1.4} x={1500} y={300} size={56} font={HAND} outline={6} rot={6}>*sniff sniff*</Pop>
      </g>
    );
  }
  const zoomTM = t > tBig;
  const cam = zoomTM ? {cx: 820, cy: 760, z: lerp(1.3, 2.6, easeOut(prog(t, tBig, tBig + 0.5)))} : camAt(t, [[0, 960, 560, 1.05], [1.0, 820, 640, 1.35]]);
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <Bakery t={t} />
        <rect x={640} y={760} width={480} height={120} fill="#c8a878" stroke={C.ink} strokeWidth={6} />
        <rect x={630} y={744} width={500} height={22} fill="#e8d8b8" stroke={C.ink} strokeWidth={5} />
        {placed && <TimeMachine x={820} y={746} s={0.28} t={t} screen="79 AD" />}
        <Baker x={1700} y={feet(1000, 0.55)} s={0.55} face={-0.7} look={[-1, 0]} expr="happy" larm={[0.3, 0.2]} rarm={[-1.4, 0.5]} hold={<Bread x={0} y={-10} s={0.7} />} />
        {!zoomTM && <Hero x={lerp(1200, 1000, prog(t, 0, 1.4))} y={feet(1000, 0.58)} s={0.58} expr="happy" face={-0.4} look={[-0.6, 0.4]} walk={t < 1.4 ? t * 1.4 : undefined}
          larm={t < 1.6 ? [1.6, -0.8] : [0.3, 0.2]} rarm={t > 2.5 ? [-1.5, 0.3] : [-0.3, -0.2]} hold={t > 2.5 ? <Bread x={0} y={-10} s={0.7} /> : undefined} />}
      </Cam>
      {zoomTM && <rect x={0} y={0} width={W} height={H} fill="#3a0a0a" opacity={0.25} />}
      {t > tBig && t < tNot && <Pop t={t - tBig} x={960} y={160} size={100} color={C.red} rot={-3}>BIG MISTAKE.</Pop>}
      {t > tNot && t < tLeave && <Pop t={t - tNot} x={960} y={160} size={64} font={HAND} outline={6}>(not the bread)</Pop>}
      {t > tLeave && <Pop t={t - tLeave} x={960} y={160} size={80} color={C.gold} rot={2}>LEAVING THIS HERE!</Pop>}
      <Vignette strength={zoomTM ? 0.55 : 0.3} />
    </g>
  );
};

export const Villa: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCave = cue('Cave canem', 0.8);
  const tBeware = cue('Beware of the dog');
  const tEven = cue('Even two thousand');
  if (t < tCave - 0.1) {
    return (
      <g>
        <Cam cx={lerp(700, 1200, ease(prog(t, 0, tCave)))} cy={540} z={lerp(1.1, 1.2, prog(t, 0, tCave))}>
          <rect x={-400} y={-300} width={2800} height={1600} fill="#f2e6c8" />
          {/* frescoed walls */}
          <Fresco x={-200} y={220} w={360} h={520} motif="garden" />
          <Fresco x={200} y={220} w={300} h={520} motif="bird" />
          {/* atrium with impluvium and columns, garden beyond */}
          <rect x={560} y={160} width={900} height={600} fill="#9ad08a" stroke={C.ink} strokeWidth={6} />
          {[640, 780, 1000, 1220].map((x) => <g key={x}><circle cx={x} cy={420} r={70} fill="#5a9a4a" stroke={C.ink} strokeWidth={5} /><rect x={x - 8} y={480} width={16} height={120} fill="#7a4a22" /></g>)}
          <Fountain x={1010} y={760} s={0.6} t={t} />
          {[560, 760, 1260, 1460].map((x) => <g key={x}><rect x={x - 30} y={160} width={60} height={600} fill="#f6efe0" stroke={C.ink} strokeWidth={6} /><rect x={x - 42} y={150} width={84} height={24} fill="#f6efe0" stroke={C.ink} strokeWidth={5} /></g>)}
          <Fresco x={1520} y={220} w={300} h={520} motif="couple" />
          <Fresco x={1860} y={220} w={360} h={520} motif="god" />
          <rect x={-400} y={760} width={2800} height={600} fill="#d8c8a8" stroke={C.ink} strokeWidth={6} />
          <rect x={760} y={800} width={500} height={60} fill="#6ab0e0" stroke={C.ink} strokeWidth={5} />
          <Hero x={lerp(300, 1300, prog(t, 0, tCave))} y={feet(1000, 0.56)} s={0.56} expr="happy" face={Math.sin(t) * 0.7} look={[Math.sin(t), -0.6]} walk={t * 1.2} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tCave;
  const bark = t > tBeware;
  return (
    <g>
      <Cam cx={960} cy={560} z={lerp(1.25, 1.05, easeOut(prog(tt, 0, 1.2)))} shake={bark && t < tBeware + 0.6 ? 6 : 0} t={t}>
        <rect x={-200} y={-200} width={2400} height={1500} fill="#d8c8a8" />
        <CaveCanem x={760} y={560} s={1.25} />
        <rect x={1100} y={220} width={60} height={680} fill="#f6efe0" stroke={C.ink} strokeWidth={6} />
        <Hero x={1420} y={feet(960, 0.6) - (bark && t < tBeware + 0.5 ? Math.sin(prog(t, tBeware, tBeware + 0.5) * Math.PI) * 120 : 0)} s={0.6} expr={bark && t < tEven ? 'scared' : t > tEven ? 'laugh' : 'o'}
          face={-0.6} look={[-1, 0.5]} brows={bark && t < tEven ? 'up' : undefined} larm={bark && t < tEven ? [2.5, 0.2] : [0.3, 0.2]} rarm={bark && t < tEven ? [-2.5, -0.2] : [-0.3, -0.2]} capOff={bark && t < tBeware + 0.6 ? 0.25 : 0} />
      </Cam>
      {bark && t < tEven && <Burst t={t - tBeware} x={1500} y={200} r={130} label="WOOF!" size={62} />}
      {t > tEven && <Pop t={t - tEven} x={700} y={160} size={58} color="#fff">WARNING SIGNS: SINCE FOREVER</Pop>}
      <Vignette strength={0.3} />
    </g>
  );
};

// ================================================================== 3 — SOMETHING IS WRONG
export const Tremor: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCups = cue('Then cups rattled');
  const tJars = cue('Jars fell');
  const tPeople = cue('People looked around');
  if (t < tPeople) {
    const shake = 2 + 10 * prog(t, 0, tJars);
    return (
      <g>
        <Cam cx={t < tCups ? 960 : 980} cy={t < tCups ? 560 : 520} z={t < tCups ? 1.0 : lerp(1.4, 1.6, prog(t, tCups, tPeople))} shake={shake} t={t}>
          <Bakery t={t} />
          <rect x={640} y={760} width={480} height={120} fill="#c8a878" stroke={C.ink} strokeWidth={6} />
          <rect x={630} y={744} width={500} height={22} fill="#e8d8b8" stroke={C.ink} strokeWidth={5} />
          <Shelf x={700} y={430} w={420} t={t} shake={1} fall={prog(t, tJars, tJars + 1.6)} />
          {[960, 1040].map((x, i) => <g key={x} transform={`translate(${x + Math.sin(t * 50 + i) * 3},${740}) rotate(${Math.sin(t * 45 + i) * 8})`}><path d="M-14,0 L-16,-30 L16,-30 L14,0 Z" fill="#e8d8b8" stroke={C.ink} strokeWidth={4} /></g>)}
          {/* the time machine slides off the counter... into the corner (watch closely) */}
          <g transform={`translate(${lerp(820, 600, easeIn(prog(t, tJars + 0.2, tJars + 1.1)))},${lerp(746, 900, easeIn(prog(t, tJars + 0.6, tJars + 1.2)))}) rotate(${-40 * prog(t, tJars + 0.6, tJars + 1.2)})`}>
            <TimeMachine x={0} y={0} s={0.28} t={t} screen="79 AD" shake={0.3} />
          </g>
          <Baker x={1700} y={feet(1000, 0.55)} s={0.55} face={-0.5} look={[-0.6, -0.6]} expr="o" larm={[0.6, -0.4]} rarm={[-0.6, 0.4]} />
        </Cam>
        {t > tCups && t < tJars && <Pop t={t - tCups} x={1450} y={180} size={64} font={HAND} outline={6}>*rattle rattle*</Pop>}
        {t > tJars && <Burst t={t - tJars - 0.6} x={420} y={220} r={130} label="CRASH!" size={56} hold={1.4} />}
        <Vignette strength={0.35} />
      </g>
    );
  }
  const tt = t - tPeople;
  return (
    <g>
      <Cam cx={960} cy={560} z={1.1} shake={3} t={t}>
        <CityStreet t={t} seed={3} />
        {[[400, 3, 0.6], [640, 8, -0.6], [1380, 5, 0.4], [1600, 10, -0.5]].map(([x, seed, f], i) => (
          <Roman key={i} seed={seed} x={x} y={feet(980, 0.5)} s={0.5} face={f + Math.sin(t * 2 + i) * 0.3} look={[f * 1.3, -0.3]} expr={i % 2 ? 'o' : 'flat'} larm={[0.3, 0.2]} rarm={i === 2 ? [-1.6, 1.4] : [-0.3, -0.2]} />
        ))}
        <Hero x={1000} y={feet(1000, 0.56)} s={0.56} expr="worried" face={Math.sin(t * 2.5) * 0.8} look={[Math.sin(t * 2.5), 0]} brows="worried" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <Pop t={tt - 0.5} x={960} y={160} size={60} font={HAND} outline={6}>"Just another earthquake."</Pop>
      <Fill c="#000" a={1 - prog(tt, 0, 0.15)} />
      <Vignette strength={0.3} />
    </g>
  );
};

export const Quakes: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSev = cue('Seventeen years');
  return (
    <g>
      <Cam cx={lerp(900, 1050, prog(t, 0, D))} cy={540} z={1.1}>
        <Sky id="qks" dark={0.05} />
        <RomanHouse x={200} y={860} w={420} h={500} c={WALLS[2]} cols />
        <RomanHouse x={620} y={860} w={460} h={460} c={WALLS[0]} />
        <RomanHouse x={1080} y={860} w={420} h={520} c={WALLS[4]} fresco />
        {[[300, 500], [760, 520], [1200, 480]].map(([x, y], i) => <path key={i} d={`M${x},${y} l30,40 l-24,30 l40,50 l-20,40`} fill="none" stroke={C.ink} strokeWidth={6} />)}
        {/* scaffolding + repair workers */}
        {[640, 820, 1000].map((x) => <line key={x} x1={x} y1={860} x2={x} y2={380} stroke="#8a5a2b" strokeWidth={12} />)}
        {[480, 620, 760].map((y) => <line key={y} x1={620} y1={y} x2={1020} y2={y} stroke="#8a5a2b" strokeWidth={10} />)}
        <Roman seed={7} x={730} y={feet(620, 0.42)} s={0.42} face={0.6} expr="smile" larm={[0.3, 0.2]} rarm={[-1.5 + 0.4 * Math.sin(t * 8), 0.4]}
          hold={<g transform="rotate(-30)"><rect x={-5} y={-50} width={10} height={50} fill="#8a5a2b" /><rect x={-20} y={-60} width={40} height={20} fill="#6a6a72" stroke={C.ink} strokeWidth={3} /></g>} />
        <Roman seed={2} x={900} y={feet(480, 0.42)} s={0.42} face={-0.6} expr="flat" larm={[0.3, 0.2]} rarm={[-1.0, 0.8]} hold={<Amphora />} />
        <RomanStreet y={860} />
        <Hero x={1500} y={feet(990, 0.55)} s={0.55} expr="o" face={-0.7} look={[-1, -0.6]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <rect x={0} y={0} width={W} height={H} fill="#7a5a2a" opacity={0.28} />
      <YearStamp t={t - tSev} year="62 AD" />
      <Pop t={t - tSev - 1.2} x={700} y={160} size={56} color="#fff" hold={D - tSev - 1.6}>THE BIG EARTHQUAKE</Pop>
      <Vignette strength={0.45} />
    </g>
  );
};

export const Turn: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTurn = cue('Everyone slowly turned');
  const tMount = cue('Mount Vesuvius.');
  const tReal = cue('And I realized');
  const tHard = cue('Hardly anyone');
  if (t < tMount) {
    const turn = ease(prog(t, tTurn + 0.3, tTurn + 2.6));
    return (
      <g>
        <Cam cx={960} cy={lerp(620, 580, prog(t, 0, tMount))} z={lerp(1.3, 1.15, prog(t, 0, tMount))}>
          <CityStreet t={t} seed={4} />
          {[[350, 3], [600, 9], [1350, 6], [1620, 11]].map(([x, seed], i) => (
            <Roman key={i} seed={seed} x={x} y={feet(980, 0.5)} s={0.5} face={lerp(0.8, 0.0, turn)} look={[lerp(1, 0, turn), lerp(0, -1, turn)]} expr={turn > 0.8 ? 'o' : 'smile'} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
          ))}
          <Hero x={960} y={feet(1000, 0.58)} s={0.58} expr={turn > 0.8 ? 'o' : 'worried'} face={lerp(0.8, 0, turn)} look={[lerp(1, 0, turn), lerp(0, -1, turn)]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Vignette strength={0.4} />
      </g>
    );
  }
  if (t < tReal) {
    const tt = t - tMount;
    return (
      <g>
        <Cam cx={900} cy={lerp(520, 440, ease(prog(tt, 0, 1.4)))} z={lerp(1.3, 1.9, ease(prog(tt, 0, 1.4)))}>
          <Sky id="trn" dark={0.1} />
          <Vesuvius x={900} y={760} s={0.95} id="trn" />
          {[0, 1, 2].map((k) => { const ph = (t * 0.4 + k / 3) % 1; return <circle key={k} cx={890 + ph * 40} cy={300 - ph * 160} r={20 + ph * 30} fill="#c8c0b8" opacity={0.7 * (1 - ph)} />; })}
        </Cam>
        <Pop t={tt - 0.2} x={960} y={150} size={96} color="#fff">MOUNT VESUVIUS</Pop>
        <Vignette strength={0.5} />
      </g>
    );
  }
  const tt = t - tReal;
  return (
    <g>
      <Cam cx={960} cy={feet(1000, 0.58) + 10} z={lerp(3.0, 3.4, prog(tt, 0, 4))}>
        <CityStreet t={t} seed={4} />
        <Hero x={960} y={feet(1000, 0.58)} s={0.58} expr={t > tHard ? 'scared' : 'shock'} face={0} look={[0, 0]} brows="up" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        <Sweat x={1030} y={feet(1000, 0.58) - 40} s={0.5} t={t} />
      </Cam>
      {t > tHard && <Pop t={t - tHard} x={960} y={150} size={84} color={C.red} rot={-3}>IT'S A VOLCANO!</Pop>}
      <Vignette strength={0.6} />
    </g>
  );
};

export const Erupt: React.FC<ShotProps> = ({t, D, cue}) => {
  const tBoom = cue('Around midday') + 1.2;
  const tCol = cue('A gigantic column');
  if (t < tBoom) {
    return (
      <g>
        <Cam cx={900} cy={500} z={lerp(1.4, 1.7, prog(t, 0, tBoom))} shake={prog(t, 0, tBoom) * 6} t={t}>
          <Sky id="er0" dark={0.15} />
          <Vesuvius x={900} y={760} s={0.95} id="er0" glow={prog(t, tBoom - 1, tBoom) * 0.6} />
        </Cam>
        <Txt x={960} y={160} size={60} font={HAND} outline={6} opacity={prog(t, 0.2, 0.6)}>*silence*</Txt>
        <Vignette strength={0.55} />
      </g>
    );
  }
  const tt = t - tBoom;
  const cut2 = t > tCol;
  const k = prog(tt, 0, 3.5);
  return (
    <g>
      <Cam cx={900} cy={cut2 ? lerp(300, 150, prog(t, tCol, D)) : 520} z={cut2 ? lerp(0.7, 0.55, prog(t, tCol, D)) : lerp(1.4, 1.0, easeOut(prog(tt, 0, 1)))} shake={lerp(26, 6, prog(tt, 0, 2.5))} t={t}>
        <Sky id="er1" dark={0.15 + 0.4 * k} />
        <Column x={900} y={290} t={t} k={easeOut(k)} s={0.7} id="er1" />
        <Vesuvius x={900} y={760} s={0.95} id="er1" glow={1} dark={0.3 * k} />
        <StreetRow y={980} x0={-500} n={9} seed={5} dark={0.3 * k} />
        <rect x={-600} y={980} width={3200} height={600} fill="#8a8478" />
      </Cam>
      <Fill c="#fff2c0" a={(1 - prog(tt, 0, 0.35)) * 0.95} />
      <Burst t={tt} x={1500} y={230} r={170} label="KABOOM!" size={66} color="#ff8a2a" tcolor="#fff" hold={1.6} />
      {cut2 && <g opacity={prog(t, tCol + 0.6, tCol + 1)}>
        <line x1={1640} y1={120} x2={1640} y2={820} stroke="#fff" strokeWidth={6} />
        {[120, 820].map((y) => <line key={y} x1={1610} y1={y} x2={1670} y2={y} stroke="#fff" strokeWidth={6} />)}
        <Txt x={1640} y={470} size={60} color={C.gold} outline={8} rot={-90}>≈ 30 KM HIGH</Txt>
      </g>}
      <Vignette strength={0.5} />
    </g>
  );
};

const Pine: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-10,0 L-6,-260 L6,-260 L10,0 Z" fill="#7a4a22" stroke={C.ink} strokeWidth={5} />
    {[-110, -40, 40, 110].map((dx, i) => <ellipse key={dx} cx={dx} cy={-290 + Math.abs(dx) * 0.3} rx={90} ry={50} fill={['#3a6a2a', '#4a7a3a'][i % 2]} stroke={C.ink} strokeWidth={5} />)}
  </g>
);

export const Pliny: React.FC<ShotProps> = ({t, D, cue}) => {
  const tWrote = cue('Years later');
  const tLetters = cue('His letters');
  if (t < tLetters) {
    const cmp = t > tWrote + 1.2;
    return (
      <g>
        <Cam cx={lerp(800, 960, prog(t, 0, tLetters))} cy={540} z={1.0}>
          <Sky id="pln" dark={0.25} />
          <Column x={1450} y={580} t={t} k={1} s={0.36} id="pln" />
          <Vesuvius x={1450} y={680} s={0.42} id="pln" dark={0.3} glow={0.7} />
          <rect x={-400} y={680} width={2800} height={600} fill="#4a90d0" stroke={C.ink} strokeWidth={5} />
          {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${-300 + i * 180 + ((t * 30) % 180)},${720 + (i % 3) * 40} q20,-10 40,0`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />)}
          {/* villa terrace at Misenum */}
          <rect x={-400} y={760} width={1100} height={600} fill="#d8c8a8" stroke={C.ink} strokeWidth={6} />
          {[0, 140, 280, 420, 560].map((x) => <rect key={x} x={x - 300} y={700} width={30} height={60} fill="#f6efe0" stroke={C.ink} strokeWidth={4} />)}
          <rect x={-320} y={690} width={980} height={20} fill="#f6efe0" stroke={C.ink} strokeWidth={4} />
          <Roman seed={0} x={360} y={feet(980, 0.52)} s={0.52} face={0.7} look={[1, -0.5]} expr="o" larm={[0.3, 0.2]} rarm={[-2.0, -0.1]} />
          {cmp && <g opacity={prog(t, tWrote + 1.2, tWrote + 1.8)}><Pine x={1000} y={640} s={0.9} /><Txt x={1000} y={300} size={44} color="#fff" outline={6}>UMBRELLA PINE</Txt></g>}
        </Cam>
        <LocCard t={t - 0.2} place="MISENUM, ACROSS THE BAY" date="PLINY THE YOUNGER, AGE 17" dur={tWrote + 0.5} />
        <Vignette strength={0.35} />
      </g>
    );
  }
  const tt = t - tLetters;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#3a2a1a" />
      <g transform={`translate(960,520) scale(${lerp(0.9, 1.0, ease(prog(tt, 0, 2)))})`}>
        <rect x={-460} y={-300} width={920} height={600} fill="#f2e2b8" stroke={C.ink} strokeWidth={8} />
        {[-300, 300].map((y) => <rect key={y} x={-500} y={y - 30} width={1000} height={60} rx={30} fill="#d8c08a" stroke={C.ink} strokeWidth={7} />)}
        {['C. PLINIVS TACITO SVO S.', 'nubes ... non alia magis arbor', 'quam pinus expresserit', '(“no tree but a pine could show its shape”)'].map((l, i) => (
          <Txt key={i} x={0} y={-170 + i * 100} size={i === 3 ? 44 : 50} color={i === 3 ? '#8a3a2a' : '#3a2418'} font={HAND} outline={0} shadow={false} opacity={prog(tt, 0.3 + i * 0.5, 0.7 + i * 0.5)}>{l}</Txt>
        ))}
      </g>
      <Pop t={tt - 0.4} x={960} y={110} size={56} color={C.gold}>THE ONLY SURVIVING EYEWITNESS ACCOUNT</Pop>
      <Vignette strength={0.5} />
    </g>
  );
};

export const DateShot: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCent = cue('For centuries');
  const tNew = cue('But newer evidence');
  const Cal: React.FC<{x: number; y: number; top: string; big: string; a: number; cross?: number}> = ({x, y, top, big, a, cross = 0}) => (
    <g transform={`translate(${x},${y}) scale(${backOut(clamp(a), 2)})`} opacity={clamp(a * 3)}>
      <rect x={-230} y={-170} width={460} height={340} rx={26} fill="#fbf6e8" stroke={C.ink} strokeWidth={8} />
      <rect x={-230} y={-170} width={460} height={90} rx={26} fill={C.red} stroke={C.ink} strokeWidth={8} />
      <Txt x={0} y={-125} size={48} color="#fff" outline={0} shadow={false}>{top}</Txt>
      <Txt x={0} y={40} size={140} color={C.ink} outline={0} shadow={false}>{big}</Txt>
      {cross > 0 && <g><path d={`M-200,-140 L${-200 + 400 * cross},${-140 + 280 * cross}`} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
        <Txt x={170} y={-160} size={100} color={C.red} outline={8}>?</Txt></g>}
    </g>
  );
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#2a3466" />
      {t > tNew && Array.from({length: 14}).map((_, i) => {
        const R = rng(i + 5);
        const y = ((R() * H + (t - tNew) * (80 + R() * 60)) % (H + 60)) - 30;
        return <path key={i} transform={`translate(${R() * W},${y}) rotate(${t * 80 + i * 40})`} d="M0,-20 C14,-8 14,8 0,20 C-14,8 -14,-8 0,-20 Z" fill={['#e8a03a', '#c8603a', '#d8b04a'][i % 3]} stroke={C.ink} strokeWidth={3} />;
      })}
      <Cal x={620} y={520} top="AUGUST" big="24" a={prog(t, tCent, tCent + 0.4)} cross={prog(t, tNew, tNew + 0.6)} />
      <Cal x={1300} y={520} top="OCTOBER" big="?" a={prog(t, tNew + 0.8, tNew + 1.2)} />
      <Hero x={960} y={feet(1000, 0.42)} s={0.42} expr={t > tNew ? 'sly' : 'o'} face={0} look={[t > tNew ? 0.8 : -0.8, -0.6]} larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />
      <Pop t={t - 0.2} x={960} y={130} size={70} color={C.gold} hold={tCent - 0.4}>WHEN EXACTLY?</Pop>
      {t > tNew && <Txt x={960} y={860} size={44} font={HAND} outline={6} opacity={prog(t, tNew + 1.4, tNew + 1.8)}>A charcoal inscription found in 2018 points to autumn</Txt>}
      <Vignette strength={0.4} />
    </g>
  );
};

void [Star, Sparkle, RomanHouse, rng, Amphora];
