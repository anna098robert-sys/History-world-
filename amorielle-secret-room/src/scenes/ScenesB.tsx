import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Hallway, Sidewalk} from '../components/Env';
import {Bloom, Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {LogoCard} from '../components/Logo';
import {extra, Person} from '../components/Person';
import {Computer, DrawerDesk, Dust, flick, MysteryPhoto, NightHallway, Recorder, SecretRoom, Silhouette, WallClock} from '../components/SchoolEnv';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {E, faceY, Hearts, N, Scene} from './common';
import {RE, RN, RS, RY} from './ScenesA';

const DARK = '20,10,40';
const pulse = (f: number) => 0.6 + 0.4 * Math.abs(Math.sin(f * 0.12));

/* ============================================================ S09 — THE THREE DRAWERS */
export const S09Drawers: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s09_drawers', f);
  const nX = 820;
  const eX = 1180;
  const open1 = ip(t, [L('i03').start + 1.2, L('i03').start + 2.0], [0, 1], easeOut);
  const reaching = t > L('i01').start + 2.5 && t < L('i03').start + 0.5;
  const cam =
    curId === 'i01'
      ? t < L('i01').start + 2.5
        ? {zoom: 1.4, fx: 960, fy: 600}
        : {zoom: 2.6, fx: 930, fy: RY - 260}
      : curId === 'i02'
        ? {zoom: 2.4, fx: eX, fy: faceY(RY, RS) + 90}
        : {zoom: ip(t, [L('i03').start, 12.9], [2.0, 1.6]), fx: 960, fy: faceY(RY, RS) + 200};
  return (
    <Scene bg="#2a1a28" overlay={<><Vignette strength={0.6} color={DARK} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={0.45} red={0.4} doorOpen={0} />
        <Computer x={1560} y={RY - 200} s={0.7} mode="warning" />
        <Person look={N} x={nX} y={RY} s={RS} expr={curId === 'i03' ? 'nervous' : curId === 'i02' ? 'shocked' : 'curious'} sweat={curId !== 'i01'} talk={talk('noah')} turn={0.4} lookX={0.4} lookY={0.6} armR={reaching ? {a: 45, e: 30} : curId === 'i03' ? 'handsUp' : 'rest'} armL={curId === 'i03' ? 'handsUp' : 'rest'} frame={f} seed={1} dim={0.15} />
        <DrawerDesk x={960} y={RY - 10} s={0.8} open={1} amt={open1} glow3={reaching ? pulse(f) : 0.3} />
        <Person look={E} x={eX} y={RY} s={RS} expr={curId === 'i02' ? 'angry' : 'nervous'} talk={talk('emma')} turn={-0.5} lookX={-0.8} armL={curId === 'i02' || reaching ? 'reach' : 'clasp'} frame={f} seed={2} dim={0.15} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S10 — THE RECORDER */
export const S10Recorder: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s10_recorder', f);
  const playing = curId === 'j02';
  const nX = 800;
  const eX = 1120;
  const cam =
    playing
      ? {zoom: ip(t, [L('j02').start, L('j02').end], [3.0, 3.6]), fx: eX - 60, fy: RY - 330}
      : curId === 'j03'
        ? {zoom: ip(t, [L('j03').start, L('j03').end], [2.4, 2.9]), fx: eX, fy: faceY(RY, RS) + 90}
        : {zoom: 1.7, fx: 960, fy: faceY(RY, RS) + 180};
  return (
    <Scene bg="#1a1428" overlay={<><Vignette strength={0.6} color={DARK} />{curId === 'j03' && <SpeedLines opacity={0.35} />}</>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={0.3} doorOpen={0} />
        <Computer x={1560} y={RY - 200} s={0.7} mode="boot" />
        <Silhouette x={300} y={RY - 40} s={0.5} o={0.12} />
        <Person look={N} x={nX} y={RY} s={RS} expr={playing ? 'nervous' : curId === 'j03' ? 'shocked' : 'curious'} sweat={playing} turn={0.45} lookX={0.7} lookY={0.4} frame={f} seed={1} dim={0.2} />
        <Person look={E} x={eX} y={RY} s={RS} expr={curId === 'j03' ? 'shocked' : playing ? 'nervous' : 'curious'} talk={talk('emma')} turn={-0.2} lookX={-0.3} lookY={0.5} armL="hold" armR="hold" frame={f} seed={2} dim={0.2} />
        <Recorder x={eX - 60} y={RY - 330} s={0.55} playing={playing} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S11 — THE COUNTDOWN */
export const S11Countdown: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk} = useSceneClock('s11_countdown', f);
  const sec = Math.floor(t * 1.5) % 60;
  const clockShot = curId !== 'k02';
  if (clockShot) {
    return (
      <Scene bg="#2a0a14" overlay={<><Vignette strength={0.65} color="40,0,10" /></>}>
        <Camera zoom={ip(t, [0, 4.4], [1.2, 1.6], linear)} fx={960} fy={540} rot={-6}>
          <rect x={-400} y={-400} width={2800} height={1900} fill="#4a2a32" />
          <WallClock x={960} y={540} s={1.8} h={11} m={55} sec={sec} />
          <rect x={-400} y={-400} width={2800} height={1900} fill="rgba(255,30,50,0.3)" opacity={pulse(f)} />
        </Camera>
      </Scene>
    );
  }
  return (
    <Scene bg="#2a0a14" overlay={<><Vignette strength={0.6} color="40,0,10" /></>}>
      <Camera zoom={1.9} fx={960} fy={faceY(RY, RS) + 60} shake={2}>
        <SecretRoom light={0.4} red={1} doorOpen={0} />
        <Person look={N} x={820} y={RY} s={RS} expr="shocked" sweat talk={talk('noah')} turn={0} lookX={0} lookY={-0.6} armL="handsUp" armR="handsUp" frame={f} seed={1} dim={0.1} />
        <Person look={E} x={1110} y={RY} s={RS} expr="shocked" turn={-0.1} lookX={-0.2} lookY={-0.6} armR="mouth" frame={f} seed={2} dim={0.1} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S12 — THE CHANGING ROOM */
export const S12Changing: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s12_changing', f);
  const change = ip(t, [L('l01').start + 2, L('l01').end + 1], [0, 1]);
  const photos = ip(t, [L('l01').start + 1, L('l01').start + 3], [1, 0]);
  const doorGone = ip(t, [L('l01').end, L('l02').start + 0.5], [1, 0]);
  const nX = 760 + Math.sin(t * 1.1) * 220;
  const eX = 1180 - Math.sin(t * 0.9 + 1) * 220;
  const cam =
    curId === 'l02'
      ? {zoom: 2.3, fx: nX, fy: faceY(RY, RS) + 90}
      : curId === 'l03'
        ? {zoom: 2.3, fx: eX, fy: faceY(RY, RS) + 90}
        : {zoom: ip(t, [0, L('l01').end], [1.1, 1.0]), fx: 960, fy: 540};
  return (
    <Scene bg="#1a0a18" overlay={<><Vignette strength={0.65} color="30,0,20" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={2 + change * 4} rot={Math.sin(t * 0.7) * 2 * change}>
        <SecretRoom light={flick(f, 'r12', 0.3) * 0.6} red={0.7} change={change} photos={photos} doorShown={doorGone} doorOpen={0} />
        {/* stretching shadows */}
        {[0, 1, 2].map((i) => <path key={i} d={`M${300 + i * 600} 900 L${200 + i * 600 - change * 300} ${-200} L${420 + i * 600 + change * 200} ${-200} Z`} fill="rgba(0,0,0,0.25)" opacity={change} />)}
        <Person look={N} x={nX} y={RY} s={RS} expr="shocked" sweat talk={talk('noah')} turn={Math.cos(t * 1.1) > 0 ? 0.6 : -0.6} lookX={Math.cos(t * 1.1) > 0 ? 0.9 : -0.9} walk={f * 0.5} armL="handsUp" frame={f} seed={1} dim={0.15} />
        <Person look={E} x={eX} y={RY} s={RS} expr={curId === 'l03' ? 'determined' : 'shocked'} talk={talk('emma')} turn={Math.cos(t * 0.9 + 1) > 0 ? -0.6 : 0.6} lookX={Math.cos(t * 0.9 + 1) > 0 ? -0.9 : 0.9} walk={f * 0.5 + 1} frame={f} seed={2} dim={0.15} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S13 — THE LIST OF NAMES */
export const S13Names: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s13_names', f);
  const reveal = ip(t, [L('m01').start + 1, L('m01').end], [0, 5]) + ip(t, [L('m02').start + 0.6, L('m03').start + 0.4], [0, 2]);
  const screenShot = curId === 'm01' && t > L('m01').start + 1.2;
  const cam = screenShot || curId === 'm02'
    ? {zoom: curId === 'm02' ? 3.6 : 2.8, fx: curId === 'm02' ? 900 : 960, fy: curId === 'm02' ? RY - 310 : RY - 400}
    : curId === 'm03'
      ? {zoom: ip(t, [L('m03').start, 11.5], [2.0, 2.4]), fx: 960, fy: faceY(RY, RS) + 90}
      : {zoom: 1.5, fx: 960, fy: 560};
  return (
    <Scene bg="#0a1028" overlay={<><Vignette strength={0.6} color="5,10,40" /><Bloom opacity={0.25} color="110,190,255" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={0.12} red={0.25} doorShown={0} photos={0} />
        <Computer x={960} y={RY - 190} s={0.95} mode="names" reveal={reveal} />
        <Person look={N} x={720} y={RY} s={RS} expr={curId === 'm03' ? 'shocked' : 'nervous'} sweat talk={talk('noah')} turn={0.45} lookX={0.7} frame={f} seed={1} dim={0.25} />
        <Person look={E} x={1200} y={RY} s={RS} expr="shocked" talk={talk('emma')} turn={-0.45} lookX={-0.7} armR={curId === 'm03' ? 'mouth' : 'rest'} frame={f} seed={2} dim={0.25} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S14 — THE SILHOUETTE */
export const S14Silhouette: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s14_silhouette', f);
  const appear = ip(t, [L('n01').start + 0.5, L('n01').end + 0.5], [0, 1]);
  const hands = ip(t, [L('n03').start + 3.0, L('n03').start + 4.0], [0, 1], easeOut);
  const cam =
    curId === 'n02'
      ? {zoom: 2.6, fx: 820, fy: faceY(1150, 0.75) + 110}
      : curId === 'n03' && t > L('n03').start + 2.6
        ? {zoom: 2.2, fx: 960, fy: 760}
        : {zoom: ip(t, [0, 12.6], [1.0, 1.2], linear), fx: 960, fy: 520};
  return (
    <Scene bg="#06040c" overlay={<><Vignette strength={0.75} color="0,0,10" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={0.08} doorShown={0} photos={0} change={0.4} />
        <rect x={-800} y={-800} width={3600} height={2600} fill="rgba(0,0,10,0.4)" />
        <Silhouette x={980} y={760} s={0.55} o={appear} />
        {/* foreground: frozen in fear */}
        <Person look={N} x={820 + hands * 30} y={1150} s={0.75} expr="shocked" sweat talk={talk('noah')} turn={0.15} lookX={0.3} lookY={-0.2} armR={hands > 0 ? {a: 30 + hands * 10, e: 8} : 'rest'} frame={f} seed={1} dim={0.35} />
        <Person look={E} x={1110 - hands * 30} y={1150} s={0.75} expr={hands > 0.5 ? 'teary' : 'shocked'} tears={0.4} blush={hands * 0.5} turn={-0.15} lookX={-0.3} lookY={-0.2} armL={hands > 0 ? {a: 30 + hands * 10, e: 8} : 'clasp'} frame={f} seed={2} dim={0.35} />
      </Camera>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Dust n={30} o={0.3} seed="s14" />
      </svg>
    </Scene>
  );
};

/* ============================================================ S15 — ESCAPE */
export const S15Escape: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s15_escape', f);
  const burst = L('o01').start + 3.2;
  const outside = t >= L('o03').start + 2.4;
  if (t < burst) {
    return (
      <Scene bg="#2a0a14" overlay={<><Vignette strength={0.65} color="40,0,10" /></>}>
        <Camera zoom={ip(t, [0, burst], [1.6, 2.1])} fx={960} fy={540}>
          <rect x={-400} y={-400} width={2800} height={1900} fill="#4a2a32" />
          <WallClock x={960} y={540} s={1.6} h={11} m={59} sec={ip(t, [0, burst], [44, 59], linear)} />
          <rect x={-400} y={-400} width={2800} height={1900} fill="rgba(255,30,50,0.3)" opacity={pulse(f)} />
        </Camera>
      </Scene>
    );
  }
  if (!outside) {
    const run = ip(t, [L('o02').start + 0.3, L('o03').start + 2.4], [0, 1], easeIn);
    return (
      <Scene bg="#2a1020" overlay={<><Flash at={Math.round(burst * 30)} dur={12} color="#fffbe8" /><Bloom opacity={0.5} color="255,240,200" />{run > 0 && <SpeedLines opacity={0.4} />}<Vignette strength={0.4} /></>}>
        <Camera zoom={curId === 'o02' ? 1.9 : 1.4} fx={curId === 'o02' ? RN : 760} fy={curId === 'o02' ? faceY(RY, RS) + 120 : 540} shake={3}>
          <SecretRoom light={0.6} daylight={1} doorOpen={1} doorX={200} doorShown={1} photos={0} />
          <ellipse cx={200} cy={600} rx={700} ry={600} fill="url(#doorLight)" opacity={0.7} />
          <Person look={E} x={RE - run * 1000} y={RY} s={RS} expr="shocked" turn={0.6} lookX={-0.6} walk={run > 0 ? f * 0.8 + 1 : undefined} armR="reach" frame={f} seed={2} sway={-4} flipX />
          <Person look={N} x={RN - run * 900} y={RY} s={RS} expr="determined" sweat talk={talk('noah')} turn={0.6} lookX={-0.6} walk={run > 0 ? f * 0.8 : undefined} armL="reach" frame={f} seed={1} sway={-4} flipX />
        </Camera>
      </Scene>
    );
  }
  return (
    <Scene bg="#cfe4ff" overlay={<><Bloom opacity={0.45} color="255,240,200" /><Flash at={Math.round((L('o03').start + 2.4) * 30)} dur={14} color="#ffffff" /><Vignette strength={0.2} /></>}>
      <Camera zoom={ip(t, [L('o03').start + 2.4, 12.3], [1.4, 1.6])} fx={960} fy={faceY(960, 0.58) + 160}>
        <Sidewalk scroll={300} groundY={880} />
        <Person look={N} x={840} y={960} s={0.58} expr="happy" blush={0.5} turn={0.3} lookX={0.6} armR={{a: 34, e: 8}} frame={f} seed={1} squash={Math.sin(f * 0.4) * 0.02} />
        <Person look={E} x={1080} y={960} s={0.58} expr="laugh" blush={0.6} talk={0.2} turn={-0.3} lookX={-0.6} armL={{a: 34, e: 8}} frame={f} seed={2} squash={Math.sin(f * 0.4 + 1) * 0.02} />
        <Hearts x={960} y={faceY(960, 0.58) - 40} on s={0.6} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S16 — MONDAY MORNING */
export const S16Monday: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s16_monday', f);
  const nX = 1050;
  const eX = 700;
  const y = 900;
  const s = 0.58;
  const lockerOpen = ip(t, [L('p06').start - 1.0, L('p06').start - 0.4], [0, 1], easeOut);
  const cam =
    curId === 'p02' || curId === 'p04'
      ? {zoom: 2.3, fx: nX, fy: faceY(y, s) + 90}
      : curId === 'p03' || curId === 'p05'
        ? {zoom: 2.4, fx: eX, fy: faceY(y, s) + 90}
        : curId === 'p06'
          ? {zoom: ip(t, [L('p06').start, 18.7], [2.0, 2.5]), fx: nX + 120, fy: faceY(y, s) + 120}
          : {zoom: ip(t, [0, L('p01').end], [1.2, 1.45]), fx: 900, fy: 520};
  return (
    <Scene bg="#f6eedc" overlay={<>{(curId === 'p05' || curId === 'p04') && <Bloom opacity={0.4} />}<Vignette strength={0.25} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Hallway scroll={200} />
        {new Array(4).fill(0).map((_, i) => (
          <Person key={i} look={extra(700 + i, false, 'student')} x={(((i * 640 + f * (i % 2 ? 3 : -3)) % 2800) + 2800) % 2800 - 400} y={860} s={0.48} walk={f * 0.3 + i} turn={i % 2 ? 0.6 : -0.6} lookX={i % 2 ? 0.7 : -0.7} expr="happy" frame={f} seed={80 + i} dim={0.15} />
        ))}
        {/* Noah's open locker door */}
        <g transform={`translate(${nX + 190} 330)`}>
          <rect x={0} y={0} width={150} height={500} fill="#2a2a3a" />
          <rect x={20} y={240} width={90} height={70} fill="#f2ead8" stroke="#1a1220" strokeWidth={3} opacity={lockerOpen} />
          <path d={`M0 0 L${150 * (1 - lockerOpen) + -60 * lockerOpen} ${lockerOpen * 20} L${150 * (1 - lockerOpen) + -60 * lockerOpen} ${500 - lockerOpen * 20} L0 500 Z`} fill="#4a8ac8" stroke="#1a1220" strokeWidth={5} />
        </g>
        <Person look={E} x={eX} y={y} s={s} expr={curId === 'p05' ? 'blush' : curId === 'p06' ? 'curious' : 'smile'} blush={curId === 'p05' ? 1 : curId === 'p04' ? 0.6 : 0} talk={talk('emma')} turn={0.45} lookX={0.8} armL="clasp" propR="books" armR="hold" frame={f} seed={2} />
        <Person look={N} x={nX} y={y} s={s} expr={curId === 'p06' ? 'shocked' : curId === 'p04' ? 'blush' : 'smile'} blush={curId === 'p04' || curId === 'p05' ? 0.8 : 0} talk={talk('noah')} turn={curId === 'p06' ? 0.6 : -0.45} lookX={curId === 'p06' ? 0.9 : -0.8} armR={curId === 'p06' ? 'reach' : curId === 'p04' ? 'scratch' : 'rest'} frame={f} seed={1} />
        <Hearts x={(nX + eX) / 2} y={faceY(y, s) - 40} on={curId === 'p05'} s={0.7} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S17 — THE FINAL TWIST */
export const S17Twist: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s17_twist', f);
  const figure = ip(t, [L('q03').start + 0.6, L('q03').start + 3.4], [0, 1], easeIn);
  const hit = L('q03').start + 4.0;
  if (curId === 'q02') {
    return (
      <Scene bg="#f6eedc" tint="rgba(120,130,170,0.45)" overlay={<><Vignette strength={0.5} color={DARK} /></>}>
        <Camera zoom={ip(t, [L('q02').start, L('q02').end], [2.3, 2.7])} fx={870} fy={faceY(900, 0.58) + 90}>
          <Hallway scroll={200} />
          <Person look={E} x={700} y={900} s={0.58} expr="shocked" talk={talk('emma')} turn={0.45} lookX={0.8} armR="mouth" frame={f} seed={2} />
          <Person look={N} x={1050} y={900} s={0.58} expr="shocked" sweat turn={-0.2} lookX={-0.3} lookY={0.5} armL="hold" armR="hold" frame={f} seed={1} />
        </Camera>
      </Scene>
    );
  }
  const z = curId === 'q03' ? ip(t, [L('q03').start, hit], [1.3, 2.4], easeIn) : ip(t, [0, L('q01').end], [1.0, 1.3]);
  return (
    <Scene bg="#1a1420" overlay={<><Vignette strength={0.6 + figure * 0.2} color={DARK} /><Flash at={Math.round(hit * 30)} dur={8} color="#000000" peak={0.8} /></>}>
      <Camera zoom={z} fx={960} fy={curId === 'q03' ? 470 : 540} shake={t > hit ? 6 : 0}>
        <rect x={-400} y={-400} width={2800} height={1900} fill="#2a2a3a" />
        <MysteryPhoto x={960} y={540} s={1.7} rot={2} date={false} figure={figure} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S18 — FINAL SCREEN */
export const S18Final: React.FC = () => {
  const f = useCurrentFrame();
  const {t, L} = useSceneClock('s18_final', f);
  const logoAt = L('r02').end + 0.3;
  const door = ip(t, [L('r01').start + 0.8, L('r01').start + 3], [0.1, 0.3]);
  return (
    <Scene bg="#0a0a20" overlay={<><Vignette strength={0.55} color={DARK} />{t >= logoAt && <LogoCard t={t - logoAt} />}</>}>
      <Camera zoom={ip(t, [0, logoAt], [1.1, 1.45], linear)} fx={1250} fy={560}>
        <NightHallway scroll={300} flicker={flick(f, 'h18', 0.08)} door={door} doorX={1600} dark={0.78} />
        <Person look={N} x={880} y={980} s={0.56} expr="nervous" turn={0.65} lookX={0.9} armR={{a: 30, e: 8}} frame={f} seed={1} dim={0.3} />
        <Person look={E} x={1080} y={980} s={0.56} expr="curious" turn={0.65} lookX={0.9} armL={{a: 30, e: 8}} frame={f} seed={2} dim={0.3} />
      </Camera>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Dust n={30} o={0.4} seed="s18" />
      </svg>
    </Scene>
  );
};

export {backOut, linear, AbsoluteFill};
