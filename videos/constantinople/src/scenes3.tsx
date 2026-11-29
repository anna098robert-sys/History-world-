// Scenes 6–8: the final attack, the end of an empire, the cliffhanger; plus the outro and the shot registry.
import React from 'react';
import {C, W, H, clamp, ease, easeOut, lerp, prog, rng, backOut} from './lib';
import {Burst, Cam, Confetti, Glow, HAND, Pop, Sparkle, Sweat, Txt, Vignette} from './fx';
import {TimeMachine} from './props';
import {Vortex} from './bg';
import {LocCard, ShotProps, YearStamp, camAt, fadeWin} from './common';
import {CityStreet, SiegeView, Hook, Title, Hook2, Arrive, City, Market, Shrink, WallsShot, Safe} from './scenes1';
import {Sultan, Dream, Army, EmperorShot, Odds, OrbanShot, BombardShot, Fire, Hide, Repair, ChainShot, Plan, Tracks, Drag, Reveal} from './scenes2';
import {
  Banner, Citizen, Defender, Dust, Emperor, Fill, Giustiniani, HagiaSophia, Hero, Impact, Mehmed, Ottoman, RedCapLogo, Shield, Skyline, Sky, SmokeBank, Spear, Torch, WallTop, Walls, feet, runArms, ByzHouse, HOUSES, Sea, Galley,
} from './byz';

// ================================================================== 6 — THE FINAL ATTACK
export const Night: React.FC<ShotProps> = ({t, D, cue}) => {
  const tPray = cue('The night before');
  if (t < tPray) {
    return (
      <g>
        <Cam cx={960} cy={540} z={lerp(1.0, 1.15, prog(t, 0, tPray))}>
          <SiegeView t={t} kind="night" dark={0.6} breaches={[{x: 960, d: 0.9, r: 1}, {x: 1500, d: 0.7, r: 0.8}]} seed={7} />
          {Array.from({length: 18}).map((_, i) => <g key={i}><circle cx={-200 + i * 130} cy={1000 + (i % 3) * 30} r={10} fill="#ffb03a" /><Glow id={`cf${i}`} x={-200 + i * 130} y={1000 + (i % 3) * 30} r={60} color="#ffb03a" a={0.5} /></g>)}
        </Cam>
        <YearStamp t={t - 0.2} year="LATE MAY" />
        <Vignette strength={0.6} />
      </g>
    );
  }
  const tt = t - tPray;
  return (
    <g>
      <Cam cx={960} cy={lerp(500, 560, prog(tt, 0, 5))} z={lerp(1.0, 1.2, prog(tt, 0, 5))}>
        <Sky id="ngt" kind="night" stars t={t} />
        <HagiaSophia x={960} y={900} s={1.2} glow={0.6 + 0.1 * Math.sin(t * 3)} dark={0.4} />
        <rect x={-400} y={900} width={2800} height={400} fill="#2a2430" stroke={C.ink} strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => <Citizen key={i} seed={i + 3} x={200 + i * 140} y={feet(1040 + (i % 2) * 30, 0.42)} s={0.42} face={0} look={[0, -1]} expr="flat" blink={1} showLegs={false}
          larm={[0.3, 0.2]} rarm={i % 3 === 0 ? [-1.2, 1.1] : [-0.3, -0.2]} hold={i % 3 === 0 ? <Torch t={t + i} /> : undefined} />)}
        <Hero x={1700} y={feet(1060, 0.42)} s={0.42} expr="frown" face={-0.4} look={[-0.6, -1]} brows="worried" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <Txt x={960} y={130} size={56} color="#ffe8b8" outline={6} opacity={prog(tt, 0.5, 1)}>ONE LAST PRAYER TOGETHER</Txt>
      <Fill c="#000" a={1 - prog(tt, 0, 0.2)} />
      <Vignette strength={0.6} />
    </g>
  );
};

export const Dawn: React.FC<ShotProps> = ({t, D, cue}) => {
  const tWaves = cue('The Ottoman army attacked');
  const tFirst = cue('First one');
  const drum = Math.max(0, Math.sin(t * 6)) ** 6;
  if (t < tWaves) {
    return (
      <g>
        <Cam cx={600} cy={700} z={lerp(1.6, 1.3, prog(t, 0, tWaves))} shake={drum * 4} t={t}>
          <Sky id="dw" kind="dawn" />
          <rect x={-400} y={880} width={2800} height={600} fill="#4a4030" stroke={C.ink} strokeWidth={6} />
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${280 + i * 380},820) scale(1.3)`}>
            <ellipse cx={0} cy={-60} rx={70} ry={60} fill="#a83a2a" stroke={C.ink} strokeWidth={6} /><ellipse cx={0} cy={-110} rx={70} ry={20} fill="#e8d8b0" stroke={C.ink} strokeWidth={5} />
            <line x1={-40} y1={-200 + drum * 70} x2={-10} y2={-115} stroke="#6a3a1a" strokeWidth={8} />
          </g>)}
          {Array.from({length: 8}).map((_, i) => <Ottoman key={i} seed={i} jan={i % 3 === 0} x={140 + i * 170} y={feet(1130, 0.45)} s={0.45} face={0.8} look={[1, -0.3]} expr="flat" brows="angry" larm={[0.3, 0.2]} rarm={[-0.6, 0.3]} hold={<Spear />} />)}
        </Cam>
        <YearStamp t={t - 0.4} year="29 MAY 1453" x={1500} />
        {drum > 0.5 && <Pop t={0.3} x={420} y={220} size={60} color="#ffd890" rot={-5}>DUM!</Pop>}
        <Vignette strength={0.6} />
      </g>
    );
  }
  const tt = t - tWaves;
  const wave = t < tFirst ? 0 : Math.min(2, Math.floor((t - tFirst) / 1.2));
  return (
    <g>
      <Cam cx={960} cy={560} z={0.95} shake={4} t={t}>
        <SiegeView t={t} kind="dawn" breaches={[{x: 960, d: 0.9, r: 0.6}, {x: 1500, d: 0.7, r: 0.5}]} smoke={0.4} seed={8} />
        {Array.from({length: 3}).map((_, w) => w <= wave && Array.from({length: 12}).map((_, i) => {
          const x = -300 + i * 190 + (w % 2) * 80;
          const adv = prog(tt, w * 1.2, w * 1.2 + 3);
          return <Ottoman key={`${w}${i}`} seed={i + w} jan={w === 2} x={x + adv * 60} y={feet(lerp(1250, 1020, adv) + (i % 2) * 20, 0.42)} s={0.42} face={0} look={[0, -1]} expr="flat" brows="angry"
            {...runArms(t + i * 0.2, 2.5)} rarm={[-2.4, 0.2]} hold={<Spear len={240} />} />;
        }))}
      </Cam>
      {['WAVE 1', 'WAVE 2', 'JANISSARIES'].map((w, i) => i <= wave && t > tFirst && <Pop key={w} t={t - tFirst - i * 1.2} x={500 + i * 460} y={160} size={58} color={i === 2 ? '#8ac8ff' : '#fff'} rot={-3}>{w}</Pop>)}
      <Vignette strength={0.55} />
    </g>
  );
};

export const Battle: React.FC<ShotProps> = ({t, D, cue}) => {
  const tArrows = cue('Arrows, stones');
  const tRan = cue('I ran through');
  const tNo = cue("There wasn't anywhere");
  if (t < tRan) {
    return (
      <g>
        <Cam cx={lerp(800, 1100, prog(t, 0, tRan))} cy={560} z={1.25} shake={5} t={t}>
          <Sky id="bt" kind="smoke" />
          <WallTop y={880} />
          {Array.from({length: 6}).map((_, i) => {
            const sw = Math.sin(t * 6 + i * 1.3);
            return <Defender key={i} seed={i} x={300 + i * 260} y={feet(980, 0.52)} s={0.52} face={0.5} look={[0.6, 0.6]} expr="flat" brows="angry" larm={[0.8, -0.4]} rarm={[-1.6 - 0.5 * sw, 0.4]}
              hold={<Spear len={220} />} holdL={<Shield />} />;
          })}
          {Array.from({length: 4}).map((_, i) => <g key={'l' + i} transform={`translate(${420 + i * 420},880) rotate(12)`}><line x1={-30} y1={0} x2={-30} y2={-260} stroke="#7a4a22" strokeWidth={10} /><line x1={30} y1={0} x2={30} y2={-260} stroke="#7a4a22" strokeWidth={10} />
            {[0, 1, 2, 3].map((k) => <line key={k} x1={-30} y1={-40 - k * 60} x2={30} y2={-40 - k * 60} stroke="#7a4a22" strokeWidth={8} />)}</g>)}
          {t > tArrows && Array.from({length: 10}).map((_, i) => { const ph = (t * 1.4 + i / 10) % 1; return <line key={'a' + i} x1={-100 + ph * 2200} y1={300 + i * 40 - ph * 120} x2={-40 + ph * 2200} y2={290 + i * 40 - ph * 120} stroke={C.ink} strokeWidth={4} />; })}
        </Cam>
        <SmokeBank y={1000} t={t} a={0.5} />
        <Dust t={t} n={70} a={0.6} />
        {t > tArrows && <Burst t={t - tArrows - 0.5} x={1500} y={200} r={130} label="CLANG!" size={56} color="#c8ccd4" tcolor={C.ink} hold={2.4} />}
        <Vignette strength={0.6} />
      </g>
    );
  }
  const tt = t - tRan;
  return (
    <g>
      <Cam cx={lerp(700, 1300, prog(tt, 0, D - tRan))} cy={540} z={1.2} shake={5} t={t}>
        <CityStreet t={t} kind="smoke" dark={0.45} seed={6} />
        <SmokeBank y={700} t={t} a={0.5} />
        {Array.from({length: 4}).map((_, i) => <Citizen key={i} seed={i + 1} x={1900 - ((tt * 300 + i * 400) % 2200)} y={feet(980, 0.48)} s={0.48} face={-0.85} expr="scared" brows="worried" {...runArms(t + i * 0.3, 3)} />)}
        <Hero x={lerp(400, 1500, prog(tt, 0, D - tRan))} y={feet(1000, 0.55)} s={0.55} expr="scared" face={t > tNo ? Math.sin(t * 4) * 0.9 : 0.8} brows="worried" {...runArms(t, 3.3)} />
      </Cam>
      {t > tNo && <Pop t={t - tNo} x={960} y={150} size={70} color="#fff">NOWHERE SAFE</Pop>}
      <Vignette strength={0.6} />
    </g>
  );
};

export const Break: React.FC<ShotProps> = ({t, D, cue}) => {
  const tLost = cue('The defenders lost');
  const tFlag = cue('Ottoman soldiers reached');
  if (t < tLost) {
    return (
      <g>
        <Cam cx={960} cy={560} z={1.4} shake={3} t={t}>
          <Sky id="bk" kind="smoke" />
          <WallTop y={880} />
          <g transform={`translate(${lerp(960, 1500, prog(t, 1.0, tLost))},0)`}>
            <Giustiniani x={0} y={feet(980, 0.56) + 40} s={0.56} face={0.4} expr="frown" brows="worried" blink={1} tilt={0.5} showLegs={false} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
            <Defender seed={2} x={-150} y={feet(980, 0.5)} s={0.5} face={0.8} expr="worried" brows="worried" walk={t * 1.2} larm={[1.2, -0.6]} rarm={[-1.2, 0.6]} />
            <Defender seed={3} x={150} y={feet(980, 0.5)} s={0.5} face={0.8} expr="worried" brows="worried" walk={t * 1.2 + 0.5} larm={[1.2, -0.6]} rarm={[-1.2, 0.6]} />
          </g>
          <Hero x={500} y={feet(1000, 0.5)} s={0.5} expr="worried" face={0.6} look={[1, 0]} brows="worried" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Txt x={960} y={150} size={50} font={HAND} outline={6} opacity={prog(t, 0.5, 1)}>Giustiniani is wounded</Txt>
        <Vignette strength={0.55} />
      </g>
    );
  }
  const tt = t - tLost;
  const flags = prog(t, tFlag + 1, tFlag + 2.2);
  return (
    <g>
      <Cam cx={960} cy={lerp(500, 420, prog(tt, 0, D - tLost))} z={lerp(1.0, 1.25, prog(tt, 0, D - tLost))} shake={3} t={t}>
        <SiegeView t={t} kind="dawn" breaches={[{x: 960, d: 0.9}, {x: 1500, d: 0.7}]} smoke={0.45} flags={flags} seed={9} />
        {t > tFlag && Array.from({length: 6}).map((_, i) => <Ottoman key={i} seed={i} jan={i % 2 === 0} x={700 + i * 120} y={feet(390, 0.32)} s={0.32} face={0} expr="flat" larm={[0.3, 0.2]} rarm={[-2.4, 0.3]} hold={<Spear len={200} />} />)}
      </Cam>
      {flags > 0.5 && <Pop t={t - tFlag - 1.6} x={960} y={150} size={60} color="#ffd890">FLAGS OVER THE WALLS</Pop>}
      <Vignette strength={0.5} />
    </g>
  );
};

export const EmperorEnd: React.FC<ShotProps> = ({t, D, cue}) => {
  const tMost = cue('Most historians');
  const walk = prog(t, 0.3, tMost);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#1e1a1c" />
      <Glow id="ee" x={1400} y={600} r={700} color="#c87a4a" a={0.3} />
      <SmokeBank y={760} t={t} a={0.7} />
      <rect x={0} y={880} width={W} height={200} fill="#2a2420" />
      <g opacity={1 - prog(t, tMost - 1.5, tMost + 0.5)}>
        <Emperor x={lerp(600, 1350, walk)} y={feet(960, 0.55)} s={0.55} face={0.8} look={[1, 0]} expr="flat" walk={t * 0.7} larm={[0.3, 0.2]} rarm={[-0.6, 0.4]} />
      </g>
      <SmokeBank y={820} t={t + 3} a={0.6} seed={5} />
      <Txt x={960} y={180} size={56} color="#e8d8c8" outline={6} opacity={fadeWin(t, 0.8, D - 0.4, 0.8)}>CONSTANTINE XI · THE LAST BYZANTINE EMPEROR</Txt>
      <Txt x={960} y={260} size={44} font={HAND} color="#c8b8a8" outline={4} opacity={fadeWin(t, tMost, D - 0.4, 0.8)}>believed to have died fighting near the walls</Txt>
      <Fill c="#000" a={prog(t, D - 0.6, D) * 0.6} />
      <Vignette strength={0.6} />
    </g>
  );
};

// ================================================================== 7 — THE END OF AN EMPIRE
export const Enter: React.FC<ShotProps> = ({t, D, cue}) => {
  const tName = cue('He was now known');
  const tHS = cue('He went straight');
  const mx = lerp(-200, 900, ease(prog(t, 0, tHS)));
  return (
    <g>
      <Cam cx={t < tHS ? mx + 100 : lerp(1000, 1100, prog(t, tHS, D))} cy={540} z={t < tHS ? 1.2 : lerp(1.2, 0.95, ease(prog(t, tHS, tHS + 1.5)))}>
        <CityStreet t={t} kind="gold" dark={0.15} seed={7} hs={1400} />
        <g transform={`translate(${mx},${feet(1000, 0.6) - 170})`}>
          <path d="M-160,330 C-170,230 -120,200 -60,200 L120,200 C170,200 190,250 180,330 Z" fill="#f2ead8" stroke={C.ink} strokeWidth={6} />
          {[-120, -60, 90, 150].map((lx, i) => <line key={lx} x1={lx} y1={320} x2={lx + Math.sin(t * 5 + i) * 18} y2={440} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />)}
          <path d="M150,210 C200,150 260,150 270,190 L250,240 C220,230 190,240 170,250 Z" fill="#f2ead8" stroke={C.ink} strokeWidth={6} />
          <path d="M-60,200 L120,200 L100,230 L-40,230 Z" fill="#c8202a" />
        </g>
        <Mehmed x={mx} y={feet(1000, 0.6) - 150} s={0.6} face={0.6} look={[1, 0]} expr="flat" showLegs={false} larm={[0.6, 0.6]} rarm={[-0.6, 0.6]} />
        {[[-300, 0], [-500, 1], [-700, 2]].map(([dx, s], i) => <Ottoman key={i} seed={s} jan x={mx + dx} y={feet(1000, 0.5)} s={0.5} face={0.8} walk={t * 1.0 + i} expr="flat" larm={[0.3, 0.2]} rarm={[-0.6, 0.3]} hold={i === 0 ? <Banner x={0} y={0} t={t} h={160} c="#2a7a4a" /> : <Spear />} />)}
        <Hero x={1500} y={feet(1040, 0.48)} s={0.48} expr="frown" face={-0.6} look={[-1, 0]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      {t > tName && t < tHS && <LocCard t={t - tName} place="FATIH — THE CONQUEROR" date="MEHMED II" dur={tHS - tName - 0.4} />}
      <Vignette strength={0.35} />
    </g>
  );
};

export const Mosque: React.FC<ShotProps> = ({t, D, cue}) => {
  const tMin = cue('Over the years');
  const t900 = cue('Almost nine hundred');
  const mosque = t > 1.2;
  const minarets = ease(prog(t, tMin, tMin + 2.4));
  return (
    <g>
      <Cam cx={960} cy={lerp(520, 480, prog(t, 0, D))} z={lerp(1.15, 0.95, ease(prog(t, 0, D)))}>
        <Sky id="mq" kind={t > tMin ? 'day' : 'gold'} />
        <HagiaSophia x={960} y={900} s={1.1} mosque={mosque} minarets={minarets} glow={0.3} />
        <rect x={-400} y={900} width={2800} height={400} fill="#b8a07a" stroke={C.ink} strokeWidth={6} />
        {mosque && t < 2.4 && <Sparkle x={960} y={900 - 1.1 * 610} r={40} t={t} />}
        <Hero x={1600} y={feet(1040, 0.48)} s={0.48} expr="flat" face={-0.6} look={[-0.8, -1]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <Pop t={t - 0.6} x={960} y={120} size={64} color={C.gold} hold={tMin - 0.8}>FROM CHURCH TO MOSQUE</Pop>
      {t > tMin && t < t900 && <Pop t={t - tMin} x={960} y={120} size={56} color="#fff">MINARETS ADDED OVER TIME</Pop>}
      {t > t900 && <g><YearStamp t={t - t900} year="537 → 1453" x={1500} y={150} /></g>}
      <Vignette strength={0.3} />
    </g>
  );
};

export const Rebuild: React.FC<ShotProps> = ({t, D, cue}) => {
  const tBrought = cue('He brought in');
  const tIst = cue('Over time');
  if (t < tIst) {
    return (
      <g>
        <Cam cx={lerp(700, 1200, prog(t, 0, tIst))} cy={540} z={1.05}>
          <CityStreet t={t} kind="day" seed={8} hs={500} mosque minarets={1} />
          {/* Topkapi-style palace gate on a hill */}
          <g transform="translate(1500,880)" opacity={prog(t, tBrought + 1.5, tBrought + 2.5)}>
            <rect x={-260} y={-260} width={520} height={260} fill="#f2ead8" stroke={C.ink} strokeWidth={6} />
            {[-1, 1].map((k) => <g key={k}><rect x={k * 200 - 50} y={-400} width={100} height={400} fill="#f2ead8" stroke={C.ink} strokeWidth={6} /><path d={`M${k * 200 - 60},-400 L${k * 200},-500 L${k * 200 + 60},-400 Z`} fill="#4a5a6a" stroke={C.ink} strokeWidth={5} /></g>)}
            <path d="M-60,0 L-60,-120 C-60,-180 60,-180 60,-120 L60,0 Z" fill="#3a2a20" stroke={C.ink} strokeWidth={5} />
          </g>
          {Array.from({length: 6}).map((_, i) => <g key={i}>
            {i % 2 ? <Ottoman seed={i} x={((i * 400 + t * 80) % 2400) - 300} y={feet(990, 0.46)} s={0.46} face={0.85} walk={t * 1.4 + i} expr="smile" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
              : <Citizen seed={i + 4} x={((i * 400 - t * 70) % 2400 + 2400) % 2400 - 300} y={feet(990, 0.46)} s={0.46} face={-0.85} walk={t * 1.4 + i} expr="smile" larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />}
          </g>)}
        </Cam>
        <Pop t={t - 0.4} x={960} y={130} size={56} color={C.gold} hold={tBrought - 0.6}>THE NEW OTTOMAN CAPITAL</Pop>
        {t > tBrought && ['NEW PEOPLE', 'MARKETS', 'SCHOOLS', 'TOPKAPI PALACE'].map((w, i) => <Pop key={w} t={t - tBrought - i * 0.8} x={380 + i * 400} y={160 + (i % 2) * 50} size={48} color="#fff" rot={-3} hold={tIst - tBrought - i * 0.8 - 0.2}>{w}</Pop>)}
        <Vignette strength={0.3} />
      </g>
    );
  }
  const tt = t - tIst;
  return (
    <g>
      <Cam cx={960} cy={500} z={lerp(1.05, 0.95, prog(tt, 0, 4))}>
        <Sky id="ist" kind="gold" sun={[1650, 200]} />
        <Sea y={720} t={t} color="#3a7ac0" />
        <path d="M-400,760 C300,700 900,700 1500,730 C1900,750 2200,760 2400,760 L2400,780 L-400,780 Z" fill="#c8b48a" stroke={C.ink} strokeWidth={5} />
        <g transform="translate(0,20)"><Skyline y={760} hs={960} s={1.25} mosque minarets={1} seed={11} /></g>
        {[0, 1, 2].map((i) => <Galley key={i} x={300 + i * 600} y={880 + (i % 2) * 60} s={0.35} t={t} crew={1} sail="#e8dcc0" flag="#c8202a" />)}
      </Cam>
      <Pop t={tt - 0.3} x={960} y={130} size={110} color={C.gold}>ISTANBUL</Pop>
      <Fill c="#fff" a={1 - prog(tt, 0, 0.3)} />
      <Vignette strength={0.3} />
    </g>
  );
};

export const Meaning: React.FC<ShotProps> = ({t, D, cue}) => {
  const tMid = cue('Some historians');
  const k = ease(prog(t, 0.3, 3.5));
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#f2e6c8" />
      <g transform="translate(960,560)">
        <line x1={-800} y1={0} x2={800} y2={0} stroke={C.ink} strokeWidth={8} />
        {[[-760, '27 BC', 'ROMAN EMPIRE'], [-340, '330', 'CONSTANTINOPLE'], [80, '476', 'WEST FALLS'], [700, '1453', 'EAST FALLS']].map(([x, yr, lb], i) => (
          <g key={i} opacity={prog(t, 0.3 + i * 0.6, 0.7 + i * 0.6)}>
            <circle cx={x as number} cy={0} r={22} fill={i === 3 ? C.red : '#6a2a7a'} stroke={C.ink} strokeWidth={5} />
            <Txt x={x as number} y={-70} size={46} color={C.ink} outline={0} shadow={false}>{yr as string}</Txt>
            <Txt x={x as number} y={70} size={30} color={C.ink} font={HAND} outline={0} shadow={false}>{lb as string}</Txt>
          </g>
        ))}
        <rect x={-760} y={-14} width={1460 * k} height={28} fill="#6a2a7a" opacity={0.35} />
      </g>
      <Txt x={960} y={180} size={60} color="#6a2a7a" outline={0} shadow={false} opacity={prog(t, 0.2, 0.6)}>THE LAST PIECE OF THE ROMAN EMPIRE</Txt>
      {t > tMid && <Pop t={t - tMid} x={960} y={880} size={64} color={C.red}>THE END OF THE MIDDLE AGES?</Pop>}
      <Hero x={1700} y={feet(1040, 0.42)} s={0.42} expr="o" face={-0.6} look={[-1, -0.6]} larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />
    </g>
  );
};

export const Watch: React.FC<ShotProps> = ({t, D, cue}) => {
  const tCried = cue('Some people cried');
  const tCheer = cue('Some people cheered');
  const tReal = cue('And I realized');
  const tMill = cue("It's millions");
  if (t < tReal) {
    const cam = camAt(t, [[0, 960, 520, 1.0], [tCried, 600, 640, 1.6], [tCheer, 1350, 640, 1.6]]);
    return (
      <g>
        <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
          <Sky id="wt" kind="dusk" />
          <Skyline y={600} hs={960} s={1.0} mosque minarets={0.6} dark={0.2} />
          <WallTop y={900} dark={0.2} />
          <Citizen seed={1} x={520} y={feet(1000, 0.5)} s={0.5} face={0.4} expr="frown" brows="worried" larm={[0.3, 0.2]} rarm={[-2.0, 2.2]} />
          <Citizen seed={6} x={680} y={feet(1000, 0.42)} s={0.42} face={-0.4} expr="frown" brows="worried" larm={[1.9, -1.7]} rarm={[-0.3, -0.2]} />
          <Sweat x={560} y={feet(1000, 0.5) + 10} t={t} s={0.6} />
          <Ottoman seed={2} x={1300} y={feet(1000, 0.5)} s={0.5} face={-0.4} expr="laugh" larm={[2.5, 0.2]} rarm={[-2.5 + 0.3 * Math.sin(t * 7), 0.3]} />
          <Ottoman seed={3} jan x={1440} y={feet(1000, 0.5)} s={0.5} face={-0.6} expr="grin" larm={[0.3, 0.2]} rarm={[-2.4, 0.3]} />
          <Hero x={960} y={feet(1020, 0.52)} s={0.52} expr="flat" face={0} look={[Math.sin(t * 0.8), 0]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
        </Cam>
        <Vignette strength={0.4} />
      </g>
    );
  }
  const tt = t - tReal;
  const R = rng(4);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#1e2a4a" />
      {Array.from({length: Math.round(lerp(10, 120, prog(t, tMill, tMill + 2)))}).map((_, i) => {
        const x = R() * W;
        const y = R() * H;
        return <g key={i} opacity={0.75}><circle cx={x} cy={y} r={14} fill="#fff" stroke={C.ink} strokeWidth={3} /><circle cx={x - 4} cy={y - 2} r={2} fill={C.ink} /><circle cx={x + 4} cy={y - 2} r={2} fill={C.ink} /></g>;
      })}
      <Cam cx={960} cy={feet(1000, 0.6) + 40} z={lerp(1.4, 1.6, prog(tt, 0, 6))}>
        <Hero x={960} y={feet(1000, 0.6)} s={0.6} expr="smile" face={0} look={[0, -0.3]} larm={[0.3, 0.2]} rarm={[-0.3, -0.2]} />
      </Cam>
      <Txt x={960} y={130} size={60} color="#fff" outline={6} opacity={prog(tt, 0.5, 1)}>HISTORY IS NEVER JUST ONE STORY</Txt>
      <Fill c="#000" a={1 - prog(tt, 0, 0.2)} />
    </g>
  );
};

// ================================================================== 8 — THE CLIFFHANGER
export const Found: React.FC<ShotProps> = ({t, D, cue}) => {
  const tTM = cue('My time machine');
  const tGrab = cue('I grabbed it');
  const tPress = cue('I grabbed it', 0.75);
  const hug = t > tGrab;
  return (
    <g>
      <Cam cx={t < tTM ? 960 : 900} cy={t < tTM ? 560 : 800} z={t < tTM ? 1.1 : lerp(1.6, 1.9, prog(t, tTM, D))}>
        <CityStreet t={t} kind="dusk" dark={0.3} seed={9} mosque minarets={1} />
        {[700, 820, 960, 1080].map((x, i) => <path key={x} d={`M${x - 90},1000 C${x - 90},${900 - i * 10} ${x + 90},${880 + (i % 2) * 20} ${x + 90},1000 Z`} fill={['#c8b48c', '#b8a07a'][i % 2]} stroke={C.ink} strokeWidth={6} />)}
        {!hug && <g><TimeMachine x={900} y={960} s={0.32} t={t} screen="" />
          <circle cx={900 - 10} cy={960 - 10} r={10} fill="#3ac86a" opacity={Math.sin(t * 6) > 0 ? 1 : 0.2} stroke={C.ink} strokeWidth={3} /></g>}
        <Hero x={hug ? 920 : lerp(1500, 1120, prog(t, 0, tTM))} y={feet(1040, 0.56)} s={0.56} expr={hug ? 'laugh' : t > tTM ? 'shock' : 'o'} face={-0.5} look={[-1, 0.6]} brows={t > tTM && !hug ? 'up' : undefined} blush={hug}
          walk={t < tTM ? t * 1.2 : undefined} larm={hug ? [1.9, -1.7] : [0.3, 0.2]} rarm={hug ? [-1.9, 1.7] : [-0.3, -0.2]}
          hold={hug ? <g transform="translate(-60,20) scale(0.32)"><TimeMachine x={0} y={0} t={t} screen={t > tPress ? 'HOME?' : ':)'} glow={t > tPress ? 1 : 0.4} /></g> : undefined} />
        {hug && [0, 1, 2].map((k) => <Sparkle key={k} x={820 + k * 80} y={feet(1040, 0.56) - 20 + (k % 2) * 40} r={22} t={t + k} />)}
      </Cam>
      {t > tTM && t < tGrab && <Pop t={t - tTM} x={960} y={150} size={90} color={C.gold}>MY TIME MACHINE!</Pop>}
      {t > tPress && <Pop t={t - tPress} x={1450} y={200} size={64} color="#7dffb0" rot={4}>*BOOP*</Pop>}
      <Vignette strength={0.4} />
    </g>
  );
};

export const Flash: React.FC<ShotProps> = ({t, D, cue}) => {
  const tRed = cue('The screen flashed red');
  const tFr = cue('France.');
  const t89 = cue('1789.');
  const red = t > tRed;
  const blink = red && Math.sin(t * 14) > 0;
  const screen = t > t89 ? 'FRANCE 1789' : t > tFr ? 'FRANCE' : red ? (blink ? '!!!' : '') : 'HOME';
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#100c18" />
      <Glow id="fl" x={960} y={520} r={700} color={red ? '#ff4a4a' : '#7dffb0'} a={red ? (blink ? 0.5 : 0.3) : 0.25} />
      <g transform={`translate(960,${lerp(560, 620, prog(t, 0, D))}) scale(${lerp(1.8, t > tFr ? 2.8 : 2.2, ease(prog(t, 0, D)))})`}>
        <TimeMachine x={50} y={115} s={1} t={t} screen={screen} screenColor={red ? '#ff6a6a' : '#7dffb0'} shake={t < tRed ? 1 : 0.4} />
      </g>
      {blink && <Fill c="#ff1a1a" a={0.15} />}
      {t > t89 && <Pop t={t - t89} x={960} y={120} size={110} color="#ff6a6a" rot={-2}>FRANCE — 1789</Pop>}
      <Vignette strength={0.55} />
    </g>
  );
};

export const Cliff: React.FC<ShotProps> = ({t, D, cue}) => {
  const tRev = cue("That's the French");
  const tNo = cue('No, no, no');
  const tHome = cue('I said home');
  const zoom = t < tRev ? lerp(1.5, 1.8, prog(t, 0, tRev)) : lerp(1.8, 3.4, easeOut(prog(t, tRev, D)));
  const hy = feet(1000, 0.6);
  const spin = t > tHome;
  return (
    <g>
      {spin ? <Vortex t={t} hue1="#2a3ab8" hue2="#e8303a" /> : <g><Sky id="clf" kind="dusk" /><rect x={0} y={880} width={W} height={300} fill="#b8a07a" /></g>}
      <Cam cx={960} cy={hy + 20} z={zoom} shake={t > tNo ? 7 : 0} t={t}>
        {!spin && <WallTop y={900} dark={0.3} />}
        <Glow id="clg" x={960} y={hy + 200} r={500} color="#ff4a4a" a={0.3 + 0.2 * Math.sin(t * 10)} />
        <Hero x={960} y={hy} s={0.6} expr={t > tNo ? 'scared' : t > tRev ? 'shock' : 'o'} face={0} look={[0, 0]} brows="worried"
          larm={t > tNo ? [2.6, 0.2] : [0.3, 0.2]} rarm={t > tNo ? [-2.6, -0.2] : [-1.5, 0.6]} capOff={spin ? Math.sin(prog(t, tHome, D) * Math.PI) * 0.25 : 0} />
        {t > tRev && <Sweat x={1050} y={hy - 50} s={0.6} t={t} />}
      </Cam>
      {t > tRev && t < tNo && <g transform={`translate(960,170) scale(${backOut(prog(t, tRev, tRev + 0.4), 2)})`}>
        <rect x={-440} y={-80} width={880} height={160} rx={24} fill="#fbf6e8" stroke={C.ink} strokeWidth={7} />
        <rect x={-440} y={-80} width={293} height={160} rx={24} fill="#2a3ab8" opacity={0.85} />
        <rect x={147} y={-80} width={293} height={160} rx={24} fill="#e8303a" opacity={0.85} />
        <Txt x={0} y={0} size={56} color={C.ink} outline={0} shadow={false}>FRENCH REVOLUTION?!</Txt>
      </g>}
      {t > tNo && <Pop t={t - tNo} x={960} y={150} size={110} color="#ff4a4a" rot={-3}>NO NO NO!</Pop>}
      <Vignette strength={0.6} />
      <Fill c="#fff" a={prog(t, D - 0.3, D)} />
    </g>
  );
};

const Rays: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#b82126" />
    {Array.from({length: 18}).map((_, i) => <path key={i} transform={`translate(960,540) rotate(${t * 12 + i * 20})`} d="M0,0 L1400,-150 L1400,150 Z" fill="#cc2e30" />)}
  </g>
);

export const Outro: React.FC<ShotProps> = ({t, D, cue}) => {
  const tMech = cue('Because my time machine');
  const k = backOut(prog(t, 0.2, 0.7), 2);
  return (
    <g>
      <Rays t={t} />
      <RedCapLogo x={960} y={420} s={Math.max(0.001, k) * (1 + 0.03 * Math.sin(t * 4))} t={t} />
      <Txt x={960} y={680} size={110} color="#fff" outline={12} opacity={prog(t, 0.5, 0.9)}>RED CAP HISTORY</Txt>
      <Pop t={t - 0.9} x={960} y={110} size={70} color={C.gold}>SUBSCRIBE TO RED CAP HISTORY!</Pop>
      <Hero x={lerp(2200, 1620, easeOut(prog(t, 0.6, 1.2)))} y={feet(1000, 0.55)} s={0.55} expr={t > tMech ? 'sly' : 'grin'} face={-0.4} larm={[0.3, 0.2]} rarm={[-2.6 + 0.3 * Math.sin(t * 7), 0.4]} />
      {t > tMech + 1 && <g transform="translate(330,880) rotate(-8)"><TimeMachine x={0} y={0} s={0.35} t={t} screen="1789" screenColor="#ff6a6a" shake={0.5} /></g>}
    </g>
  );
};

export const EndCard: React.FC<ShotProps> = ({t, D}) => {
  const tb = t - 1.0;
  const kk = tb > 0 ? backOut(clamp(tb / 0.4), 2) * (1 + 0.05 * Math.sin(t * 6)) : 0;
  const u = ease(prog(tb, 1.0, 1.6));
  return (
    <g>
      <Rays t={t} />
      <Confetti t={t} n={60} />
      <RedCapLogo x={420} y={470} s={1.15} t={t} />
      <Txt x={1200} y={250} size={120} color="#fff" outline={12} opacity={prog(t, 0.2, 0.6)}>RED CAP HISTORY</Txt>
      {tb > 0 && <g>
        <g transform={`translate(1200,520) scale(${Math.max(kk, 0.001)})`}>
          <rect x={-560} y={-90} width={1120} height={180} rx={44} fill="#ff2a2a" stroke={C.ink} strokeWidth={8} />
          <polygon points="-480,-40 -480,40 -420,0" fill="#fff" />
          <Txt x={30} y={0} size={60} outline={6}>SUBSCRIBE TO RED CAP HISTORY!</Txt>
        </g>
        <g transform={`translate(${lerp(1600, 1300, u)},${lerp(950, 560, u)})`}><polygon points="0,0 0,60 16,46 30,74 40,68 26,42 46,40" fill="#fff" stroke={C.ink} strokeWidth={4} /></g>
      </g>}
      <Txt x={1200} y={760} size={52} font={HAND} outline={5} opacity={ease(prog(t, 1.8, 2.4))}>Next time: France, 1789. Let them eat... uh oh.</Txt>
      <rect x={0} y={0} width={W} height={H} fill="#000" opacity={prog(t, D - 0.8, D)} />
    </g>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  hook: Hook, title: Title, hook2: Hook2, arrive: Arrive, city: City, market: Market, shrink: Shrink, walls: WallsShot, safe: Safe,
  sultan: Sultan, dream: Dream, army: Army, emperor: EmperorShot, odds: Odds,
  orban: OrbanShot, bombard: BombardShot, fire: Fire, hide: Hide, repair: Repair,
  chain: ChainShot, plan: Plan, tracks: Tracks, drag: Drag, reveal: Reveal,
  night: Night, dawn: Dawn, battle: Battle, break: Break, emperorend: EmperorEnd,
  enter: Enter, mosque: Mosque, rebuild: Rebuild, meaning: Meaning, watch: Watch,
  found: Found, flash: Flash, cliff: Cliff, outro: Outro, endcard: EndCard,
};
void [Defender, Impact, Shield, Spear, Walls, ByzHouse, HOUSES, Burst, LocCard, Dust, SmokeBank, Skyline];
