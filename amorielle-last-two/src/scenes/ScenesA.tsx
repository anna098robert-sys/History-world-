import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CafeInterior, Sidewalk} from '../components/Env';
import {Bloom, Camera, SpeedLines, Vignette} from '../components/FX';
import {House} from '../components/Home';
import {Boulevard, Cart, Cone, DownHill, EmptyStreet, Petals, Rain, StoreFront, Supermarket} from '../components/LastEnv';
import {Person} from '../components/Person';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {CerealBox, E, E_HOOD, faceY, Hearts, Mug, N, N_TEE, NoSignal, Scene} from './common';

/* ============================================================ S01 — HOOK */
export const S01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {t, L} = useSceneClock('s01_hook', f);
  const fade = ip(t, [0, 1.6], [1, 0]);
  const noahShot = t >= L('a02').start && t < L('a02').start + 2.2;
  const closeE = t >= L('a02').start + 2.2;
  const eX = 960;
  const eY = 960;
  const cam = noahShot
    ? {zoom: ip(t, [L('a02').start, L('a02').start + 2.2], [1.5, 1.9]), fx: 1080, fy: 600}
    : closeE
      ? {zoom: ip(t, [L('a02').start + 2.2, 11.8], [2.6, 3.0]), fx: eX, fy: faceY(eY, 0.5) + 70}
      : {zoom: ip(t, [0, 7], [1.0, 1.35], linear), fx: 960, fy: 640};
  return (
    <Scene bg="#7a9ad8" overlay={<><Vignette strength={0.4} color="30,20,60" />{closeE && <Bloom opacity={0.5} />}<AbsoluteFill style={{background: '#000', opacity: fade}} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <EmptyStreet />
        {noahShot ? (
          <>
            {/* over Emma's shoulder: far away, one boy turns around */}
            <Person look={N} x={1100} y={720} s={0.2} expr="shocked" turn={-0.2} lookX={-0.4} frame={f} seed={1} />
            <Person look={E} x={760} y={1260} s={0.9} turn={0.9} lookX={1} frame={f} seed={2} sway={Math.sin(f * 0.05) * 2} dim={0.1} />
          </>
        ) : (
          <Person look={E} x={eX} y={eY} s={0.5} expr={closeE ? 'love' : t > 3 ? 'nervous' : 'curious'} blush={closeE ? 0.9 : 0} turn={closeE ? 0.15 : 0} lookX={closeE ? 0.5 : Math.sin(t * 0.9) * 0.8} sway={Math.sin(f * 0.05) * 2} armL={closeE ? 'heart' : 'rest'} armR={closeE ? 'heart' : 'rest'} frame={f} seed={2} />
        )}
      </Camera>
      {closeE && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <Petals n={30} seed="h1" />
        </svg>
      )}
    </Scene>
  );
};

/* ============================================================ S02 — EMPTY HOUSE + STREET */
export const S02Empty: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s02_empty', f);
  const street = t >= L('b02').end + 0.8;
  if (!street) {
    const shout = curId === 'b02';
    const eX = ip(t, [0.3, 4.5], [-500, 160], easeOut);
    const cam = shout
      ? {zoom: 2.5, fx: 160, fy: faceY(930, 0.6) + 60}
      : t < 4.2
        ? {zoom: ip(t, [0, 4.2], [2.6, 2.1]), fx: 420, fy: 600}
        : {zoom: 1.35, fx: 160, fy: 560};
    return (
      <Scene bg="#f6e2cc">
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <House />
          <Mug x={420} y={688} s={0.9} />
          {/* TV left on, flickering for nobody */}
          <g transform="translate(1150 380)">
            <rect x={-180} y={-110} width={360} height={220} rx={14} fill="#1a1a26" stroke="#1a1220" strokeWidth={6} />
            <rect x={-160} y={-92} width={320} height={184} fill={Math.floor(f / 3) % 2 ? '#7a9ad8' : '#8aaae0'} opacity={0.9} />
            <rect x={-60} y={110} width={120} height={20} fill="#1a1a26" />
          </g>
          <Person look={E} x={eX} y={930} s={0.6} expr={shout ? 'nervous' : t > 4 ? 'curious' : 'neutral'} talk={talk('emma')} turn={shout ? 0 : 0.5} lookX={shout ? -0.3 : Math.sin(t * 1.3) * 0.9} walk={t < 4.5 ? f * 0.3 : undefined} armL={shout ? 'mouth' : 'rest'} armR={shout ? 'mouth' : 'rest'} frame={f} seed={2} />
        </Camera>
      </Scene>
    );
  }
  const ts = t - (L('b02').end + 0.8);
  const phone = ip(t, [L('b03').start + 0.2, L('b03').start + 0.8, L('b03').start + 3.0, L('b03').start + 3.5], [0, 1, 1, 0]);
  const pulse = curId === 'b03' && t > L('b03').start + 4.5 ? 0.06 * Math.abs(Math.sin(f * 0.35)) : 0;
  return (
    <Scene bg="#8a96b0" overlay={<Vignette strength={0.45 + pulse * 4} color="40,10,30" />}>
      <Camera zoom={ip(ts, [0, 9], [1.05, 1.5], linear) + pulse} fx={960} fy={700}>
        <EmptyStreet sky="url(#greySky)" />
        <Person look={E} x={960} y={1000} s={0.55} expr={ts > 5 ? 'sad' : 'nervous'} turn={0} lookX={Math.sin(ts * 0.7) * 0.7} armR="phone" propR="phone" sway={Math.sin(f * 0.05) * 2} frame={f} seed={2} />
      </Camera>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <NoSignal show={phone} />
      </svg>
    </Scene>
  );
};

/* ============================================================ S03 — THE SUPERMARKET */
export const S03Find: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s03_find', f);
  if (t < L('c02').start) {
    const open = ip(t, [5.6, 6.6], [0, 1], easeOut);
    return (
      <Scene bg="#7a9ad8">
        <Camera zoom={ip(t, [0, 7.2], [1.1, 1.6], linear)} fx={960} fy={640}>
          <StoreFront open={open} />
          <Person look={E} x={ip(t, [0, 5.4], [300, 900], linear)} y={980} s={0.5} expr="curious" turn={0.6} lookX={0.8} walk={t < 5.4 ? f * 0.22 : undefined} frame={f} seed={2} dim={0.05} />
        </Camera>
      </Scene>
    );
  }
  const nX = 1180;
  const nY = 1200; // sitting on the floor (waist at the floor line)
  const eX = ip(t, [L('c02').start, L('c02').start + 3], [380, 640], easeOut);
  const eY = 960;
  const shocked = t >= L('c03').start;
  const cam =
    curId === 'c02'
      ? t < L('c02').start + 3.2
        ? {zoom: 1.0, fx: 960, fy: 540}
        : {zoom: ip(t, [L('c02').start + 3.2, L('c02').end], [1.6, 2.1]), fx: nX, fy: faceY(nY, 0.55) + 120}
      : curId === 'c03'
        ? {zoom: 2.6, fx: nX, fy: faceY(nY, 0.55) + 80}
        : curId === 'c04'
          ? {zoom: 2.4, fx: eX, fy: faceY(eY, 0.55) + 80}
          : curId === 'c05'
            ? {zoom: 2.5, fx: nX, fy: faceY(nY, 0.55) + 80}
            : {zoom: ip(t, [L('c06').start, L('c06').end], [1.5, 1.25]), fx: 900, fy: 600};
  const spill = ip(t, [L('c03').start, L('c03').start + 0.6], [0, 1], easeOut);
  return (
    <Scene bg="#f2f4f8" overlay={<>{curId === 'c03' && <SpeedLines opacity={ip(t, [L('c03').start, L('c03').start + 0.5], [1, 0.3])} />}<Vignette strength={0.25} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Supermarket floorY={920} />
        <Person look={E} x={eX} y={eY} s={0.55} expr={curId === 'c04' ? 'angry' : curId === 'c06' ? 'blush' : shocked ? 'shocked' : 'curious'} blush={curId === 'c06' ? 0.8 : 0} talk={talk('emma')} turn={0.4} lookX={0.8} armL={curId === 'c04' ? 'hips' : 'rest'} armR={curId === 'c04' ? 'point' : 'rest'} walk={t < L('c02').start + 3 ? f * 0.22 : undefined} frame={f} seed={2} />
        <Person look={N} x={nX} y={nY} s={0.55} bust expr={curId === 'c05' ? 'nervous' : shocked ? (curId === 'c06' ? 'smile' : 'shocked') : 'happy'} sweat={curId === 'c05'} blush={curId === 'c06' ? 0.6 : 0} talk={talk('noah') || (!shocked ? Math.abs(Math.sin(f * 0.4)) * 0.4 : 0)} turn={shocked ? -0.4 : -0.1} lookX={shocked ? -0.8 : 0} armL={shocked && curId !== 'c06' ? 'handsUp' : 'hold'} armR={shocked ? 'scratch' : 'mouth'} frame={f} seed={1} shadow={false} />
        {/* the box in his lap and the cereal everywhere */}
        <CerealBox x={nX - 70 - spill * 80} y={940 - spill * 120} rot={-spill * 70} s={0.9} />
        {new Array(16).fill(0).map((_, i) => (
          <circle key={i} cx={nX - 140 + (i % 8) * 34 - spill * 160 + (i * 37) % 60} cy={930 - Math.sin((i / 16) * Math.PI) * 140 * spill + spill * 20} r={8} fill={['#ff4f6a', '#4ab8f0', '#7ad07a', '#ff9a4a'][i % 4]} opacity={spill} />
        ))}
        <rect x={-600} y={920} width={3200} height={500} fill="#e2e6ee" opacity={0.001} />
        <CerealBox x={nX + 160} y={890} s={0.8} color="#ff6f8a" rot={8} />
        <CerealBox x={nX + 260} y={900} s={0.8} color="#5ab8f0" rot={-6} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S04 — TOGETHER (autumn boulevard walk) */
export const S04Together: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk} = useSceneClock('s04_together', f);
  const scroll = f * 3.4;
  const nX = 820;
  const eX = 1100;
  const y = 960;
  const s = 0.55;
  const cam =
    curId === 'd02' || curId === 'd04'
      ? {zoom: 2.5, fx: eX, fy: faceY(y, s) + 80}
      : curId === 'd03'
        ? {zoom: 2.4, fx: nX, fy: faceY(y, s) + 80}
        : {zoom: curId === 'd05' ? ip(t, [15.3, 20.6], [1.5, 1.2]) : 1.45, fx: 960, fy: 600};
  const walking = curId !== 'd02' && curId !== 'd03' && curId !== 'd04';
  return (
    <Scene bg="#d8d4cc" overlay={<>{curId === 'd05' && <Bloom opacity={0.35} />}<Vignette strength={0.3} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Boulevard scroll={walking ? scroll : 3.4 * 30 * 8} groundY={900} />
        <Person look={N} x={nX} y={y} s={s} expr={curId === 'd03' ? 'smile' : curId === 'd01' ? 'determined' : 'smile'} talk={talk('noah')} turn={0.45} lookX={0.8} walk={walking ? f * 0.25 : undefined} armR={curId === 'd03' || curId === 'd04' ? 'offer' : 'rest'} blush={curId === 'd05' ? 0.4 : 0} frame={f} seed={1} />
        <Person look={E} x={eX} y={y} s={s} expr={curId === 'd02' ? 'sad' : curId === 'd04' ? 'smile' : curId === 'd05' ? 'blush' : 'neutral'} tears={curId === 'd02' ? 0.4 : 0} blush={curId === 'd04' || curId === 'd05' ? 0.8 : 0} talk={talk('emma')} turn={-0.45} lookX={-0.7} lookY={curId === 'd02' ? 0.4 : 0} walk={walking ? f * 0.25 + 1 : undefined} frame={f} seed={2} />
        <Hearts x={eX} y={faceY(y, s) - 40} on={curId === 'd05'} s={0.7} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S05 — THE CITY IS OURS */
export const S05City: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s05_city', f);
  const raceStart = 10.0;
  const raceEnd = 17.0;
  // 1) the empty street: "option two"
  if (t < raceStart) {
    const montage = t >= L('e03').start;
    const cam = curId === 'e02' ? {zoom: 2.5, fx: 1120, fy: faceY(980, 0.55) + 80} : montage ? {zoom: 1.2, fx: 960, fy: 600} : {zoom: ip(t, [0, 5.2], [1.6, 1.9]), fx: 820, fy: faceY(980, 0.55) + 160};
    return (
      <Scene bg="#7a9ad8">
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <EmptyStreet blink />
          <Person look={N} x={montage ? ip(t, [L('e03').start, raceStart], [820, 1500], easeIn) : 820} y={980} s={0.55} expr="happy" talk={talk('noah')} turn={montage ? 0.6 : 0.2} lookX={montage ? 0.9 : 0.5} armL={t > 3 && !montage ? 'wave' : 'rest'} armR={t > 3 && !montage ? 'wave' : 'rest'} walk={montage ? f * 0.5 : undefined} frame={f} seed={1} />
          <Person look={E} x={montage ? ip(t, [L('e03').start, raceStart], [1120, 1700], easeIn) : 1120} y={980} s={0.55} expr={curId === 'e02' ? 'smile' : 'curious'} blush={curId === 'e02' ? 0.6 : 0} talk={talk('emma')} turn={montage ? 0.6 : -0.3} lookX={montage ? 0.9 : -0.6} walk={montage ? f * 0.5 + 1 : undefined} frame={f} seed={2} />
        </Camera>
      </Scene>
    );
  }
  // 2) shopping-cart race down the hill
  if (t < raceEnd) {
    const rt = t - raceStart;
    const scroll = rt * rt * 120 + rt * 300;
    const bob = Math.sin(f * 0.9) * 6;
    return (
      <Scene bg="#7a9ad8" overlay={<><SpeedLines opacity={ip(rt, [1, 3], [0, 0.6])} /><Vignette strength={0.3} /></>}>
        <Camera zoom={1.15} fx={960} fy={560} rot={-2} shake={ip(rt, [1, 4], [1, 5])}>
          <DownHill scroll={scroll} />
          <g transform="rotate(12 960 540)">
            <Person look={E} x={760} y={940 + bob} s={0.5} bust expr="laugh" talk={0.5 + Math.abs(Math.sin(f * 0.4)) * 0.4} turn={0.4} lookX={0.7} armL="handsUp" armR="handsUp" sway={-6} frame={f} seed={2} shadow={false} />
            <Cart x={760} y={910 + bob} s={0.75} />
            <Person look={N} x={1260 + Math.sin(rt * 2) * 40} y={950 - bob} s={0.5} bust expr="laugh" talk={0.5 + Math.abs(Math.sin(f * 0.35)) * 0.4} turn={0.3} lookX={-0.6} armL="handsUp" armR="fist" sway={-6} frame={f} seed={1} shadow={false} />
            <Cart x={1260 + Math.sin(rt * 2) * 40} y={920 - bob} s={0.75} />
          </g>
        </Camera>
      </Scene>
    );
  }
  // 3) ice cream for lunch
  const it = t - raceEnd;
  const nX = 760;
  const eX = 1160;
  const y = 980;
  const s = 0.58;
  const face = t >= L('e05').start;
  const cam =
    curId === 'e05' || curId === 'e07'
      ? {zoom: 2.0, fx: 960, fy: faceY(y, s) + 100}
      : curId === 'e06'
        ? {zoom: 2.7, fx: eX, fy: faceY(y, s) + 70}
        : {zoom: ip(it, [0, 6], [1.3, 1.55]), fx: 960, fy: 620};
  const touch = ip(t, [L('e07').start - 0.2, L('e07').start + 0.4], [0, 1], easeOut);
  return (
    <Scene bg="#ffe9d6" overlay={<>{curId === 'e07' && <Bloom opacity={0.55} />}<Vignette strength={0.28} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <CafeInterior floorY={900} />
        <Person look={N} x={nX + touch * 80} y={y} s={s} expr={curId === 'e07' ? 'blush' : face ? 'smile' : 'laugh'} blush={curId === 'e07' ? 0.9 : 0} talk={talk('noah') || (!face ? Math.abs(Math.sin(f * 0.3)) * 0.35 : 0)} turn={0.45} lookX={0.8} armL="hold" armR={curId === 'e07' ? {a: 78, e: 18} : 'rest'} frame={f} seed={1} />
        <Cone x={nX + touch * 80 + 8} y={y - 330} s={0.42} tilt={-8} />
        <Person look={E} x={eX} y={y} s={s} expr={curId === 'e06' ? 'curious' : curId === 'e07' ? 'blush' : face ? 'smile' : 'laugh'} blush={curId === 'e07' ? 1 : curId === 'e06' ? 0.4 : 0} talk={talk('emma') || (!face ? Math.abs(Math.sin(f * 0.33)) * 0.35 : 0)} turn={-0.45} lookX={-0.8} armR="hold" frame={f} seed={2} />
        <Cone x={eX - 8} y={y - 330} s={0.42} tilt={8} />
        {/* ice cream smudges */}
        <circle cx={nX + touch * 80 + 26} cy={faceY(y, s) + 48} r={9} fill="#ff9ac8" opacity={face ? 1 : 0} />
        <circle cx={eX - 30} cy={faceY(y, s) + 50} r={9} fill="#7a4a2a" opacity={1 - touch} />
        <Hearts x={960} y={faceY(y, s) - 60} on={curId === 'e07' || t > L('e07').end} s={0.8} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S06 — RAIN */
export const S06Rain: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s06_rain', f);
  const rain = ip(t, [0.6, 3.0], [0, 1]);
  const swapped = t >= L('f04').end;
  const run = t < 5.6;
  const nX = run ? ip(t, [3.2, 5.6], [320, 840], easeOut) : swapped ? 900 : 820;
  const eX = run ? ip(t, [3.2, 5.6], [520, 1080], easeOut) : swapped ? 1020 : 1100;
  const y = 940;
  const s = 0.56;
  const cam =
    curId === 'f02' || curId === 'f04'
      ? {zoom: 2.4, fx: nX, fy: faceY(y, s) + 80}
      : curId === 'f03'
        ? {zoom: 2.5, fx: eX, fy: faceY(y, s) + 80}
        : curId === 'f05'
          ? {zoom: ip(t, [L('f05').start, L('f05').end], [1.9, 2.3]), fx: 960, fy: faceY(y, s) + 110}
          : {zoom: 1.3, fx: 960, fy: 600};
  return (
    <Scene bg="#8a96b0" tint={`rgba(140,160,210,${0.35 * rain})`} overlay={<>{curId === 'f05' && <Bloom opacity={0.4} />}<Vignette strength={0.38} color="20,20,50" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Sidewalk scroll={600} groundY={880} />
        <Person look={swapped ? N_TEE : N} x={nX} y={y} s={s} expr={curId === 'f04' ? 'smug' : curId === 'f05' ? 'blush' : run ? 'laugh' : 'smile'} blush={curId === 'f05' ? 0.7 : 0} talk={talk('noah')} turn={0.45} lookX={0.8} walk={run && t > 3.2 ? f * 0.6 : undefined} armR={curId === 'f02' ? 'offer' : curId === 'f04' ? 'hips' : 'rest'} frame={f} seed={1} sway={2} />
        {curId === 'f02' && (
          <path transform={`translate(${nX + 140} ${faceY(y, s) + 330})`} d="M-50 -40 L50 -40 L70 60 L-70 60 Z" fill="#2338c8" stroke="#1a1220" strokeWidth={5} />
        )}
        <Person look={swapped ? E_HOOD : E} x={eX} y={y} s={s} expr={curId === 'f03' ? 'nervous' : curId === 'f05' ? 'love' : run ? 'laugh' : 'blush'} blush={curId === 'f05' || curId === 'f03' ? 0.8 : 0.3} talk={talk('emma')} turn={-0.45} lookX={-0.8} walk={run && t > 3.2 ? f * 0.6 + 1 : undefined} armL={run ? 'mouth' : 'clasp'} frame={f} seed={2} sway={2} />
        <Hearts x={960} y={faceY(y, s) - 30} on={curId === 'f05'} s={0.6} />
      </Camera>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Rain n={140} o={rain} />
      </svg>
      {/* heartbeat pulse */}
      {curId === 'f05' && <AbsoluteFill style={{background: 'radial-gradient(circle, rgba(255,100,160,0) 50%, rgba(255,100,160,0.25) 100%)', opacity: Math.abs(Math.sin(f * 0.25))}} />}
    </Scene>
  );
};

export {backOut};
