import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bedroom, Hallway, Sidewalk} from '../components/Env';
import {Bloom, Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {PaperStar, Petals, Roof, ShootingStar, Stairwell} from '../components/LastEnv';
import {LogoCard} from '../components/Logo';
import {extra, Person} from '../components/Person';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {E, faceY, Hearts, N, Scene, Scribble} from './common';

const RX_N = 800;
const RX_E = 1120;
const RY = 900;
const RS = 0.6;

/* ============================================================ S07 — THE ROOFTOP */
export const S07Roof: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s07_roof', f);
  if (t < 7.6) {
    // running up the stairwell, hand in hand
    const p = ip(t, [0, 7.6], [0, 1], linear);
    const x = 300 + p * 760;
    const y = 960 - p * 720;
    return (
      <Scene bg="#4a4a6a" overlay={<><Vignette strength={0.45} /><Flash at={Math.round(7.4 * 30)} dur={10} color="#fff2d0" /></>}>
        <Camera zoom={1.5} fx={x + 100} fy={y - 260}>
          <Stairwell />
          <Person look={E} x={x - 110} y={y + 60} s={0.5} expr="laugh" talk={0.3} turn={0.5} lookX={0.8} walk={f * 0.5 + 1} armR="reach" frame={f} seed={2} />
          <Person look={N} x={x + 110} y={y - 70} s={0.5} expr="happy" turn={0.4} lookX={-0.6} walk={f * 0.5} armL="reach" frame={f} seed={1} />
        </Camera>
      </Scene>
    );
  }
  const reveal = curId === 'g02' || t < L('g02').start;
  const cam = reveal
    ? {zoom: ip(t, [7.6, 11.6], [1.0, 1.25]), fx: 960, fy: 560}
    : curId === 'g03' || curId === 'g05'
      ? {zoom: 2.5, fx: RX_E, fy: faceY(RY, RS) + 80}
      : curId === 'g04' || curId === 'g06'
        ? {zoom: ip(t, [L(curId).start, L(curId).end], [2.3, 2.6]), fx: RX_N, fy: faceY(RY, RS) + 80}
        : {zoom: 1.6, fx: 960, fy: 520};
  return (
    <Scene bg="#c8509a" overlay={<><Bloom opacity={0.3} color="255,170,140" /><Vignette strength={0.3} color="60,10,40" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Roof sunset={1} railY={780} />
        <Person look={N} x={RX_N} y={RY} s={RS} expr={curId === 'g06' ? 'nervous' : curId === 'g04' ? 'blush' : 'happy'} blush={curId === 'g04' || curId === 'g06' ? 0.9 : 0} sweat={curId === 'g06'} talk={talk('noah')} turn={reveal ? 0 : 0.45} lookX={reveal ? 0 : 0.8} lookY={curId === 'g04' ? 0.3 : 0} armL={curId === 'g02' ? 'wave' : curId === 'g06' ? 'scratch' : 'rest'} armR={curId === 'g02' ? 'wave' : 'rest'} frame={f} seed={1} sway={3} />
        <Person look={E} x={RX_E} y={RY} s={RS} expr={curId === 'g02' ? 'shocked' : curId === 'g05' ? 'shocked' : curId === 'g06' ? 'love' : 'curious'} blush={curId === 'g05' || curId === 'g06' ? 0.9 : 0.2} talk={talk('emma')} turn={-0.45} lookX={-0.8} armL={curId === 'g02' ? 'mouth' : 'clasp'} frame={f} seed={2} sway={3} />
        <Hearts x={RX_E} y={faceY(RY, RS) - 40} on={curId === 'g06'} s={0.6} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S08 — THE SECRET (pink star) */
export const S08Secret: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s08_secret', f);
  const flash = t >= L('h02').start - 0.3 && t < L('h03').end + 0.6;
  if (flash) {
    // flashback: last night at her window, making the wish
    const ft = t - (L('h02').start - 0.3);
    const write = curId === 'h03';
    return (
      <Scene bg="#0a0a2a" tint="rgba(190,170,255,0.35)" overlay={<><Vignette strength={0.6} color="20,10,60" /><AbsoluteFill style={{background: 'radial-gradient(ellipse, rgba(0,0,0,0) 45%, rgba(255,230,255,0.35) 100%)'}} /></>}>
        {!write ? (
          <Camera zoom={1.25} fx={960} fy={520}>
            <Roof sunset={0} night={1} railY={900} />
            <ShootingStar x0={200} y0={120} p={ip(ft, [1.2, 3.0], [0, 1], linear)} />
            <Person look={E} x={980} y={1120} s={0.62} expr="love" blush={0.6} turn={0.2} lookX={-0.4} lookY={-0.6} armL="clasp" armR="clasp" frame={f} seed={2} dim={0.25} />
          </Camera>
        ) : (
          <Camera zoom={1} fx={960} fy={540}>
            <rect x={-200} y={-200} width={2400} height={1500} fill="#ffe0ee" opacity={0.25} />
            {/* the paper before she folds it into a star */}
            <rect x={560} y={240} width={800} height={600} rx={20} fill="#ffd6e8" stroke="#1a1220" strokeWidth={6} transform="rotate(-3 960 540)" />
            <Scribble x={960} y={420} p={ip(t, [L('h03').start, L('h03').end - 0.6], [0, 1], linear)} w={560} />
            <path transform="translate(1300 760) scale(1.6)" d="M0 10 C-30 -14 -14 -40 0 -22 C14 -40 30 -14 0 10 Z" fill="#ff6fae" opacity={ip(t, [L('h03').end - 1.2, L('h03').end - 0.6], [0, 1])} />
          </Camera>
        )}
      </Scene>
    );
  }
  const glitch = t > 30.0 && t < 30.6;
  const starUp = curId === 'h01';
  const cam = starUp
    ? t < L('h01').start + 2.6
      ? {zoom: 2.3, fx: RX_E, fy: faceY(RY, RS) + 160}
      : {zoom: ip(t, [L('h01').start + 2.6, L('h01').end], [3.2, 3.8]), fx: RX_E - 70, fy: faceY(RY, RS) + 200}
    : curId === 'h05'
      ? {zoom: 2.5, fx: RX_N, fy: faceY(RY, RS) + 80}
      : curId === 'h06'
        ? {zoom: ip(t, [L('h06').start, L('h06').end], [2.2, 2.8]), fx: RX_E, fy: faceY(RY, RS) + 80}
        : {zoom: 2.2, fx: RX_E - 60, fy: faceY(RY, RS) + 100};
  const sunsetGone = ip(t, [20, 32], [0, 0.4]);
  return (
    <Scene bg="#c8509a" overlay={<><Vignette strength={0.35 + sunsetGone * 0.3} color="40,10,40" />{glitch && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(120,220,255,0.35) 0 6px, rgba(255,80,160,0.25) 6px 14px)', transform: `translateX(${(f % 3) * 14 - 14}px)`}} />}</>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={glitch ? 10 : curId === 'h06' ? 1.5 : 0}>
        <Roof sunset={1} night={sunsetGone} railY={780} />
        <Person look={N} x={RX_N} y={RY} s={RS} expr={curId === 'h05' || curId === 'h06' ? 'nervous' : 'smile'} talk={talk('noah')} turn={0.45} lookX={0.8} armR={curId === 'h06' ? 'reach' : 'rest'} frame={f} seed={1} sway={3} />
        <Person look={E} x={RX_E} y={RY} s={RS} expr={curId === 'h04' || curId === 'h06' ? 'teary' : starUp ? 'shocked' : 'sad'} tears={curId === 'h06' ? 0.9 : curId === 'h04' ? 0.6 : 0} talk={talk('emma')} turn={starUp ? -0.1 : -0.45} lookX={starUp ? -0.4 : -0.8} lookY={starUp ? 0.6 : 0} armL={starUp ? 'offer' : curId === 'h04' ? 'mouth' : 'clasp'} armR={curId === 'h06' ? 'heart' : 'rest'} frame={f} seed={2} sway={3} />
        {(starUp || curId === '' ) && <PaperStar x={RX_E - 70} y={faceY(RY, RS) + 228} s={0.55} color="pink" glow={0.6} rot={-10} />}
      </Camera>
      {glitch && <Flash at={Math.round(30.1 * 30)} dur={4} color="#b8e8ff" peak={0.6} />}
    </Scene>
  );
};

/* ============================================================ S09 — THE TWIST (blue star) */
export const S09Twist: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s09_twist', f);
  const blue = t >= L('i03').start + 1.4;
  const both = t >= L('i06').start;
  const cam =
    curId === 'i02' || curId === 'i05'
      ? {zoom: 2.6, fx: RX_E, fy: faceY(RY, RS) + 80}
      : curId === 'i03'
        ? t < L('i03').start + 1.4
          ? {zoom: 2.2, fx: RX_N, fy: faceY(RY, RS) + 160}
          : {zoom: 3.4, fx: RX_N + 60, fy: faceY(RY, RS) + 200}
        : curId === 'i04'
          ? {zoom: ip(t, [L('i04').start, L('i04').end], [2.3, 2.8]), fx: RX_N, fy: faceY(RY, RS) + 80}
          : both
            ? {zoom: ip(t, [L('i06').start, 23.8], [1.8, 2.1]), fx: 960, fy: faceY(RY, RS) + 160}
            : {zoom: ip(t, [0, L('i01').end], [1.7, 2.3]), fx: RX_N, fy: faceY(RY, RS) + 80};
  const starX = both ? 880 : RX_N + 60;
  const starY = faceY(RY, RS) + 228;
  return (
    <Scene bg="#8a3a8a" overlay={<><Vignette strength={0.5} color="30,10,50" />{(curId === 'i05' || both) && <Bloom opacity={0.45} />}</>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Roof sunset={1} night={0.45} railY={780} />
        <Person look={N} x={RX_N} y={RY} s={RS} expr={curId === 'i04' ? 'blush' : both ? 'smile' : 'determined'} blush={curId === 'i04' || both ? 0.9 : 0} talk={talk('noah')} turn={0.45} lookX={0.8} armR={blue ? 'offer' : 'rest'} frame={f} seed={1} sway={3} />
        <Person look={E} x={RX_E} y={RY} s={RS} expr={curId === 'i05' ? 'shocked' : both ? 'love' : curId === 'i04' ? 'teary' : 'curious'} tears={curId === 'i04' || curId === 'i05' ? 0.5 : 0} blush={curId === 'i05' || both ? 1 : 0} talk={talk('emma')} turn={-0.45} lookX={-0.8} armL={both ? 'offer' : 'clasp'} frame={f} seed={2} sway={3} />
        {blue && <PaperStar x={starX} y={starY} s={0.55} color="blue" glow={0.5 + (both ? 0.4 : 0)} rot={10} />}
        {both && <PaperStar x={1040} y={starY} s={0.55 * ip(t, [L('i06').start, L('i06').start + 0.5], [0, 1], backOut)} color="pink" glow={0.9} rot={-10} />}
        <Hearts x={960} y={faceY(RY, RS) - 40} on={both} s={0.7} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S10 — UNDER THE STARS */
export const S10Stars: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s10_stars', f);
  const night = ip(t, [0, 4.5], [0.5, 1]);
  const brighter = ip(t, [L('j05').start, L('j05').end], [0, 1]);
  const rise = ip(t, [L('j07').end + 0.2, 42.2], [0, 1], easeIn);
  const white = ip(t, [40.6, 42.5], [0, 1]);
  const holding = t >= L('j07').start;
  const cam =
    t < L('j01').end
      ? {zoom: ip(t, [0, L('j01').end], [0.95, 1.25], linear), fx: 960, fy: 460}
      : curId === 'j02' || curId === 'j04' || curId === 'j07'
        ? {zoom: ip(t, [L(curId).start, L(curId).end], [2.3, 2.6]), fx: RX_N + (curId === 'j07' ? 120 : 0), fy: faceY(RY, RS) + 80}
        : curId === 'j03' || curId === 'j06'
          ? {zoom: ip(t, [L(curId).start, L(curId).end], [2.3, 2.6]), fx: RX_E, fy: faceY(RY, RS) + 80}
          : curId === 'j05'
            ? {zoom: 1.2, fx: 960, fy: 420}
            : {zoom: ip(t, [L('j07').end, 42.7], [1.8, 1.3]), fx: 960, fy: 520 - rise * 200};
  return (
    <Scene bg="#0a0a2a" overlay={<><Vignette strength={0.45} color="10,5,40" /><Bloom opacity={0.25 + brighter * 0.4} color="200,180,255" /><AbsoluteFill style={{background: '#ffffff', opacity: white}} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Roof sunset={1} night={night} railY={780} />
        {/* stars glowing brighter at midnight */}
        {brighter > 0 &&
          new Array(40).fill(0).map((_, i) => (
            <circle key={i} cx={(i * 397) % 2200 - 140} cy={(i * 211) % 620 - 60} r={3 + (i % 3) * 2} fill="#fff6d0" opacity={brighter * (0.5 + 0.5 * Math.sin(f * 0.15 + i))} />
          ))}
        <Person look={N} x={RX_N + (holding ? 50 : 0)} y={RY} s={RS} expr={curId === 'j04' ? 'curious' : curId === 'j07' || curId === 'j02' ? 'blush' : 'smile'} blush={0.7} talk={talk('noah')} turn={0.45} lookX={0.8} lookY={curId === 'j01' || curId === 'j05' ? -0.6 : 0} armR={holding ? 'reach' : 'rest'} frame={f} seed={1} sway={2} />
        <Person look={E} x={RX_E - (holding ? 50 : 0)} y={RY} s={RS} expr={curId === 'j06' ? 'teary' : curId === 'j03' ? 'blush' : holding ? 'love' : 'smile'} tears={curId === 'j06' ? 0.6 : holding ? 0.3 : 0} blush={0.8} talk={talk('emma')} turn={-0.45} lookX={-0.8} lookY={curId === 'j01' || curId === 'j05' ? -0.6 : 0} armL={holding ? 'reach' : 'clasp'} frame={f} seed={2} sway={2} />
        {/* the two wishing stars rise into the sky */}
        <PaperStar x={925} y={faceY(RY, RS) + 270 - rise * 900} s={0.5} color="blue" glow={0.6 + brighter * 0.4} rot={10 + rise * 90} />
        <PaperStar x={995} y={faceY(RY, RS) + 270 - rise * 980} s={0.5} color="pink" glow={0.6 + brighter * 0.4} rot={-10 - rise * 90} />
        <Hearts x={960} y={faceY(RY, RS) - 40} on={curId === 'j03' || holding} s={0.7} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S11 — THE WORLD COMES BACK */
export const S11End: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s11_end', f);
  const fromWhite = ip(t, [0, 1.2], [1, 0]);
  if (t < 5.4) {
    // morning: alarm, she sits up
    const up = ip(t, [1.0, 1.8], [0, 1], backOut);
    return (
      <Scene bg="#ffe0ee" overlay={<><Vignette strength={0.25} /><AbsoluteFill style={{background: '#ffffff', opacity: fromWhite}} /></>}>
        <Camera zoom={ip(t, [0, 5.4], [1.4, 1.7])} fx={760} fy={560} shake={t > 0.8 && t < 1.8 ? 3 : 0}>
          <Bedroom who="emma" />
          <Person look={E} x={760} y={1150 - up * 140} s={0.6} bust expr={t < 1.8 ? 'shocked' : 'curious'} turn={0.2} lookX={0.6} armL={t < 1.8 ? 'handsUp' : 'rest'} frame={f} seed={2} shadow={false} />
          <rect x={300} y={880} width={900} height={300} rx={40} fill="#ffc2dc" stroke="#1a1220" strokeWidth={6} />
        </Camera>
      </Scene>
    );
  }
  if (t < L('k01').end + 0.2) {
    // the streets are full of people again
    return (
      <Scene bg="#cfe4ff">
        <Camera zoom={1.25} fx={960} fy={560}>
          <Sidewalk scroll={f * 4} groundY={880} />
          {new Array(9).fill(0).map((_, i) => (
            <Person key={i} look={extra(300 + i)} x={(((i * 300 + f * (i % 2 ? 5 : -5)) % 2800) + 2800) % 2800 - 400} y={900 + (i % 3) * 30} s={0.5} walk={f * 0.35 + i} turn={i % 2 ? 0.6 : -0.6} lookX={i % 2 ? 0.7 : -0.7} expr="neutral" frame={f} seed={40 + i} />
          ))}
          <Person look={E} x={960} y={990} s={0.56} expr="shocked" turn={0} lookX={Math.sin(t * 1.4) * 0.8} armL="mouth" frame={f} seed={2} />
        </Camera>
      </Scene>
    );
  }
  if (t < L('k03').start) {
    const running = t < 15.6;
    const scroll = running ? f * 9 : 15.6 * 30 * 9;
    const cam = running ? {zoom: 1.4, fx: 760, fy: 540} : {zoom: ip(t, [15.6, 17.9], [1.4, 1.8]), fx: 1150, fy: 520};
    return (
      <Scene bg="#f6eedc" overlay={<>{running && <SpeedLines opacity={0.35} />}<Vignette strength={0.3} /></>}>
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <Hallway scroll={scroll} />
          {new Array(4).fill(0).map((_, i) => (
            <Person key={i} look={extra(500 + i, false, 'student')} x={(((i * 520 - scroll * 0.6) % 2600) + 2600) % 2600 - 300} y={880} s={0.5} turn={i % 2 ? 0.5 : -0.5} expr="happy" frame={f} seed={60 + i} dim={0.1} />
          ))}
          {!running && <Person look={N} x={1400} y={890} s={0.57} expr="smile" turn={ip(t, [16.4, 17.2], [0.6, -0.45])} lookX={ip(t, [16.4, 17.2], [0.8, -0.8])} frame={f} seed={1} />}
          <Person look={E} x={running ? 760 : 900} y={900} s={0.57} expr={running ? 'determined' : 'nervous'} turn={0.6} lookX={0.9} walk={running ? f * 0.7 : undefined} armL={running ? 'fist' : 'clasp'} frame={f} seed={2} />
        </Camera>
      </Scene>
    );
  }
  const nX = 1180;
  const eX = 760;
  const y = 900;
  const s = 0.58;
  const k4 = t >= L('k04').start;
  const cam =
    curId === 'k03'
      ? {zoom: 2.3, fx: nX - 60, fy: faceY(y, s) + 150}
      : k4
        ? {zoom: ip(t, [L('k04').start, 29.7], [1.7, 2.2]), fx: 970, fy: faceY(y, s) + 110}
        : {zoom: 2.5, fx: eX, fy: faceY(y, s) + 80};
  return (
    <Scene bg="#f6eedc" overlay={<><Bloom opacity={0.35 + (k4 ? 0.2 : 0)} /><Vignette strength={0.3} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Hallway scroll={15.6 * 30 * 9} />
        <Person look={N} x={nX} y={y} s={s} expr={k4 ? 'blush' : 'smile'} blush={0.8} talk={talk('noah')} turn={-0.45} lookX={-0.8} armL="offer" frame={f} seed={1} />
        <PaperStar x={nX - 70} y={faceY(y, s) + 232} s={0.5} color="pink" glow={0.5} rot={-12} />
        <Person look={E} x={eX} y={y} s={s} expr={k4 ? 'love' : 'shocked'} tears={k4 ? 0.4 : 0} blush={k4 ? 1 : 0.5} turn={0.45} lookX={0.8} armL={k4 ? 'heart' : 'mouth'} armR={k4 ? 'heart' : 'rest'} frame={f} seed={2} />
        <Hearts x={970} y={faceY(y, s) - 40} on={k4} s={0.8} />
      </Camera>
      {k4 && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <Petals n={30} seed="k4" />
        </svg>
      )}
    </Scene>
  );
};

/* ============================================================ S12 — OUTRO */
export const S12Outro: React.FC = () => {
  const f = useCurrentFrame();
  const {t, L} = useSceneClock('s12_outro', f);
  const logoAt = L('o02').end + 0.3;
  return (
    <Scene bg="#0a0a2a" overlay={<><Vignette strength={0.4} color="20,5,40" /><Bloom opacity={0.35} /></>}>
      <Camera zoom={ip(t, [0, logoAt], [1.5, 1.7])} fx={960} fy={faceY(RY, RS) + 160}>
        <Roof sunset={1} night={1} railY={780} />
        <Person look={N} x={RX_N + 60} y={RY} s={RS} expr="smile" blush={0.6} turn={0.2} lookX={0.3} armR="reach" frame={f} seed={1} sway={2} />
        <Person look={E} x={RX_E - 60} y={RY} s={RS} expr="smile" blush={0.6} turn={0} lookX={0} armL="reach" armR="wave" frame={f} seed={2} sway={2} />
        <Hearts x={960} y={faceY(RY, RS) - 40} on s={0.7} />
      </Camera>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Petals n={34} seed="o1" />
      </svg>
      {t >= logoAt && <LogoCard t={t - logoAt} />}
    </Scene>
  );
};

export {easeOut, linear};
