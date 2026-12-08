import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bloom, Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {Person} from '../components/Person';
import {Classroom, Computer, Dust, flick, MysteryPhoto, NightHallway, SchoolDesk, SecretRoom} from '../components/SchoolEnv';
import {useSceneClock} from '../lib';
import {easeIn, easeOut, ip, linear} from '../helpers';
import {E, faceY, Hearts, N, Scene} from './common';

/** Standard spots inside the secret room. */
export const RN = 760;
export const RE = 1160;
export const RY = 960;
export const RS = 0.58;
const DARK = '20,10,40';

/* ============================================================ S01 — HOOK (dark hallway, running) */
export const S01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const {t, talk, L} = useSceneClock('s01_hook', f);
  const fl = flick(f, 'h1', 0.22);
  const fromBlack = ip(t, [0, 1.2], [1, 0]);
  const run = t >= L('a02').start;
  if (!run) {
    return (
      <Scene bg="#0a0a20" overlay={<><Vignette strength={0.6} color={DARK} /><AbsoluteFill style={{background: '#000', opacity: fromBlack}} /></>}>
        <Camera zoom={ip(t, [0, 6.2], [1.1, 1.8], linear)} fx={1500} fy={600}>
          <NightHallway scroll={300} flicker={fl} door={ip(t, [1.8, 5.4], [0, 0.7], easeIn)} doorX={1500} />
        </Camera>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <Dust n={30} o={0.5} />
        </svg>
      </Scene>
    );
  }
  const rt = t - L('a02').start;
  const p = ip(rt, [0, 4], [0, 1], linear);
  const sN = 0.32 + p * 0.5;
  const sE = 0.26 + p * 0.42;
  return (
    <Scene bg="#0a0a20" overlay={<><SpeedLines opacity={0.35} color="rgba(200,210,255,0.5)" /><Vignette strength={0.6} color={DARK} /></>}>
      <Camera zoom={1.15} fx={960} fy={560} shake={3}>
        <NightHallway scroll={300 + rt * 20} flicker={fl} door={0.8} doorX={1500} />
        <Person look={E} x={1180 - p * 120} y={860 + p * 160} s={sE} expr="shocked" turn={-0.1} lookX={0.4} walk={f * 0.8 + 1} armL="handsUp" frame={f} seed={2} dim={0.25} sway={-4} />
        <Person look={N} x={840 + p * 60} y={880 + p * 300} s={sN} expr="shocked" sweat talk={talk('noah')} turn={0.1} lookX={0.6} walk={f * 0.8} armL="reach" armR="fist" frame={f} seed={1} dim={0.2} sway={-4} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S02 — STAYING AFTER SCHOOL */
export const S02After: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s02_after', f);
  const nX = 720;
  const eX = 1120;
  const y = 1100; // sitting: legs hidden behind the desk
  const s = 0.58;
  const cam =
    curId === 'b02'
      ? {zoom: 2.4, fx: nX, fy: faceY(y, s) + 100}
      : curId === 'b03'
        ? {zoom: 2.4, fx: eX, fy: faceY(y, s) + 100}
        : curId === 'b04'
          ? {zoom: ip(t, [L('b04').start, L('b04').end], [1.7, 2.0]), fx: 920, fy: faceY(y, s) + 160}
          : {zoom: ip(t, [0, L('b01').end], [1.0, 1.35], linear), fx: 760, fy: 520};
  const glance = curId === 'b04' && (t - L('b04').start) % 3 < 1.6;
  return (
    <Scene bg="#f2dcc0" overlay={<><Bloom opacity={0.3} color="255,190,130" /><Vignette strength={0.28} color="60,30,20" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Classroom />
        <Person look={N} x={nX} y={y} s={s} bust expr={curId === 'b02' ? 'sad' : 'neutral'} talk={talk('noah')} turn={0.3} lookX={curId === 'b02' ? 0.6 : 0.2} lookY={-0.3} armR="chin" headTilt={6} frame={f} seed={1} shadow={false} />
        <Person look={E} x={eX} y={y} s={s} bust expr={glance ? 'blush' : curId === 'b03' ? 'smile' : 'curious'} blush={glance ? 0.9 : 0} talk={talk('emma')} turn={-0.3} lookX={glance ? -0.8 : -0.1} lookY={glance ? 0 : 0.6} armR="hold" propR="pencil" frame={f} seed={2} shadow={false} />
        <SchoolDesk x={920} y={y - 190} s={1.0} books />
        <Hearts x={eX} y={faceY(y, s) - 30} on={glance} s={0.6} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S03 — THE HIDDEN HANDLE */
export const S03Handle: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s03_handle', f);
  const shelf = ip(t, [L('c03').start, L('c03').end + 0.6], [0, 1]);
  const eX = 1250;
  const nX = 820;
  const y = 960;
  const s = 0.56;
  const cam =
    curId === 'c01'
      ? t < L('c01').start + 1.8
        ? {zoom: 2.3, fx: eX, fy: faceY(y, s) + 90}
        : {zoom: 3.2, fx: 1790, fy: 620}
      : curId === 'c02'
        ? {zoom: 2.3, fx: eX + 60, fy: faceY(y, s) + 100}
        : curId === 'c03'
          ? {zoom: 1.6, fx: 1150, fy: 560}
          : {zoom: ip(t, [L('c04').start, L('c04').end], [1.5, 1.9]), fx: 1500, fy: 580};
  return (
    <Scene bg="#f2dcc0" overlay={<><Vignette strength={0.35} color="60,30,20" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Classroom shelf={shelf} />
        {/* the tiny metal handle peeking out behind the shelf */}
        <g opacity={1 - shelf}>
          <rect x={1858} y={600} width={26} height={44} rx={6} fill="#c8c0b0" stroke="#1a1220" strokeWidth={4} />
          <circle cx={1872} cy={604} r={10 + Math.abs(Math.sin(f * 0.2)) * 10} fill="rgba(255,255,255,0.7)" opacity={curId === 'c01' ? 1 : 0} />
        </g>
        <Person look={N} x={nX} y={y} s={s} expr={curId === 'c03' ? 'nervous' : curId === 'c04' ? 'shocked' : 'curious'} sweat={curId === 'c03'} talk={talk('noah')} turn={0.5} lookX={0.8} armR={curId === 'c03' ? 'scratch' : 'rest'} frame={f} seed={1} />
        <Person look={E} x={eX - shelf * 380} y={y} s={s} expr={curId === 'c04' ? 'shocked' : curId === 'c01' ? 'curious' : 'determined'} talk={talk('emma')} turn={0.5} lookX={0.8} armL={curId === 'c03' ? 'reach' : 'rest'} armR={curId === 'c03' ? 'reach' : curId === 'c04' ? 'mouth' : 'rest'} frame={f} seed={2} />
      </Camera>
      {curId === 'c04' && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <Dust n={50} o={0.8} seed="c4" />
        </svg>
      )}
    </Scene>
  );
};

/* ============================================================ S04 — OPENING THE DOOR */
export const S04Open: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s04_open', f);
  const open = ip(t, [L('d04').start + 0.3, L('d04').end], [0, 0.85], easeOut);
  const nX = 1080;
  const eX = 1330;
  const y = 980;
  const s = 0.58;
  const cam =
    curId === 'd01' || curId === 'd03'
      ? {zoom: 2.4, fx: nX, fy: faceY(y, s) + 90}
      : curId === 'd02'
        ? {zoom: 2.4, fx: eX, fy: faceY(y, s) + 90}
        : {zoom: ip(t, [L('d04').start, 13.5], [1.4, 1.8]), fx: 1500, fy: 560};
  return (
    <Scene bg="#c8a080" tint={`rgba(90,70,110,${0.35 + open * 0.2})`} overlay={<><Vignette strength={0.45} color={DARK} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Classroom shelf={1} doorOpen={open} doorGlow={open * 0.4} />
        <Person look={N} x={nX} y={y} s={s} expr={curId === 'd03' ? 'nervous' : 'nervous'} sweat talk={talk('noah')} turn={curId === 'd01' || curId === 'd03' ? 0.2 : 0.55} lookX={curId === 'd03' ? 0.8 : 0.5} armL={curId === 'd03' ? 'clasp' : 'rest'} frame={f} seed={1} />
        <Person look={E} x={eX} y={y} s={s} expr={curId === 'd02' ? 'smug' : 'curious'} talk={talk('emma')} turn={curId === 'd02' ? -0.3 : 0.6} lookX={curId === 'd02' ? -0.8 : 0.9} armR={curId === 'd04' ? 'reach' : 'rest'} frame={f} seed={2} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S05 — THE SECRET ROOM */
export const S05Room: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s05_room', f);
  const fl = flick(f, 'r5', 0.12);
  const enter = ip(t, [0, 3.5], [0, 1], easeOut);
  const nX = 260 + enter * (RN - 260);
  const eX = 400 + enter * (RE - 400);
  const cam =
    curId === 'e02'
      ? t < L('e02').start + 2.2
        ? {zoom: 2.4, fx: RN, fy: faceY(RY, RS) + 90}
        : {zoom: 2.6, fx: 1620, fy: 380}
      : curId === 'e03'
        ? {zoom: 2.4, fx: RE, fy: faceY(RY, RS) + 130}
        : {zoom: ip(t, [0, L('e01').end], [1.0, 1.25], linear), fx: ip(t, [0, L('e01').end], [700, 1100]), fy: 520};
  return (
    <Scene bg="#2a2030" overlay={<><Vignette strength={0.55} color={DARK} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={fl} doorOpen={0.6} />
        <Person look={N} x={nX} y={RY} s={RS} expr={curId === 'e02' ? 'shocked' : 'nervous'} sweat={curId !== 'e02'} talk={talk('noah')} turn={enter < 1 ? 0.6 : Math.sin(t * 0.9) * 0.6} lookX={enter < 1 ? 0.8 : Math.sin(t * 0.9) * 0.9} walk={enter < 1 ? f * 0.25 : undefined} armL="clasp" frame={f} seed={1} dim={0.15} />
        <Person look={E} x={eX} y={RY} s={RS} expr={curId === 'e03' ? 'shocked' : 'curious'} talk={talk('emma')} turn={enter < 1 ? 0.6 : -0.2} lookX={enter < 1 ? 0.8 : -0.3} lookY={t > 6 ? 0.5 : 0} walk={enter < 1 ? f * 0.25 + 1 : undefined} armL={t > 6 ? 'hold' : 'rest'} armR={t > 6 ? 'hold' : 'rest'} frame={f} seed={2} dim={0.15} />
        {t > 6 && <rect x={RE - 46} y={RY - 360} width={92} height={70} fill="#f2ead8" stroke="#1a1220" strokeWidth={4} />}
        <Computer x={1500} y={RY - 200} s={0.75} mode="off" />
      </Camera>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Dust n={60} o={0.6} seed="r5" />
      </svg>
    </Scene>
  );
};

/* ============================================================ S06 — THE FUTURE PHOTOGRAPH */
export const S06Photo: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s06_photo', f);
  const photoShot = curId === 'f01' || curId === 'f03' || t < L('f01').start;
  if (photoShot) {
    const dateZoom = curId === 'f03' ? ip(t, [L('f03').start, L('f03').end], [1, 1.8]) : 1;
    return (
      <Scene bg="#1a1420" overlay={<><Vignette strength={0.6} color={DARK} /><Bloom opacity={0.2} color="255,220,160" /></>}>
        <Camera zoom={ip(t, [0, L('f01').end], [1.0, 1.15]) * dateZoom} fx={curId === 'f03' ? 1150 : 960} fy={curId === 'f03' ? 700 : 540}>
          <rect x={-400} y={-400} width={2800} height={1900} fill="#2a2030" />
          <ellipse cx={960} cy={540} rx={900} ry={600} fill="url(#bulbPool)" />
          <MysteryPhoto x={960} y={540} s={1.7} rot={-3} date={curId === 'f03'} />
          {/* Emma's hands */}
          <ellipse cx={540} cy={760} rx={70} ry={50} fill="#ffe6d6" stroke="#1a1220" strokeWidth={5} />
          <ellipse cx={1380} cy={720} rx={70} ry={50} fill="#ffe6d6" stroke="#1a1220" strokeWidth={5} />
          <rect x={420} y={780} width={170} height={300} fill="#ff4fb2" stroke="#1a1220" strokeWidth={5} />
          <rect x={1330} y={740} width={170} height={340} fill="#ff4fb2" stroke="#1a1220" strokeWidth={5} />
        </Camera>
      </Scene>
    );
  }
  const cam = curId === 'f02' ? {zoom: 2.5, fx: RN, fy: faceY(RY, RS) + 90} : {zoom: ip(t, [L('f04').start, 13.5], [2.4, 2.9]), fx: RE, fy: faceY(RY, RS) + 90};
  return (
    <Scene bg="#2a2030" overlay={<><Vignette strength={0.6} color={DARK} />{curId === 'f04' && <SpeedLines opacity={0.4} />}</>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={flick(f, 'r6', 0.1)} doorOpen={0.6} />
        <Person look={N} x={RN} y={RY} s={RS} expr="shocked" talk={talk('noah')} turn={0.45} lookX={0.7} lookY={0.4} frame={f} seed={1} dim={0.15} />
        <Person look={E} x={RE} y={RY} s={RS} expr="shocked" talk={talk('emma')} turn={-0.2} lookX={-0.2} armL="hold" armR="hold" frame={f} seed={2} dim={0.15} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S07 — THE DOOR SLAMS */
export const S07Slam: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s07_slam', f);
  const slamAt = L('g01').start + 1.0;
  const door = t < slamAt ? 0.6 : 0;
  const red = ip(t, [slamAt + 0.2, slamAt + 0.8], [0, 1]);
  const turned = t > slamAt + 0.3;
  const cam =
    t < slamAt + 1.2
      ? {zoom: t < slamAt ? 1.6 : 1.9, fx: 300, fy: 560}
      : curId === 'g02'
        ? {zoom: 2.4, fx: RN, fy: faceY(RY, RS) + 90}
        : curId === 'g03'
          ? {zoom: 2.4, fx: RE, fy: faceY(RY, RS) + 90}
          : {zoom: 1.3, fx: 800, fy: 560};
  return (
    <Scene bg="#2a1020" overlay={<><Vignette strength={0.6} color="40,0,10" /><Flash at={Math.round(slamAt * 30)} dur={6} color="#ffffff" peak={0.5} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} rot={t < slamAt + 1.2 && t > slamAt ? -4 : 0} shake={ip(t, [slamAt, slamAt + 0.2, slamAt + 1.2], [0, 14, 0])}>
        <SecretRoom light={0.5} red={red} doorOpen={door} />
        <Person look={N} x={RN} y={RY} s={RS} expr={turned ? 'shocked' : 'curious'} sweat={turned} talk={talk('noah')} turn={turned ? -0.6 : 0.4} lookX={turned ? -0.9 : 0.6} armL={turned ? 'handsUp' : 'rest'} frame={f} seed={1} dim={0.1} />
        <Person look={E} x={RE} y={RY} s={RS} expr={turned ? 'shocked' : 'curious'} talk={talk('emma')} turn={turned ? -0.6 : -0.3} lookX={turned ? -0.9 : -0.4} armR={turned ? 'mouth' : 'rest'} frame={f} seed={2} dim={0.1} />
      </Camera>
      {t > slamAt && (
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {new Array(40).fill(0).map((_, i) => {
            const p = (t - slamAt) * (0.4 + (i % 5) * 0.12);
            return <circle key={i} cx={(i * 137) % 1920} cy={-20 + p * 900 + (i % 7) * 30} r={2 + (i % 3)} fill="#c8b8a0" opacity={Math.max(0, 0.8 - p * 0.4)} />;
          })}
        </svg>
      )}
    </Scene>
  );
};

/* ============================================================ S08 — THE COMPUTER WARNING */
export const S08Computer: React.FC = () => {
  const f = useCurrentFrame();
  const {t, curId, talk, L} = useSceneClock('s08_computer', f);
  const mode = t < L('h01').start + 0.4 ? 'off' : t < L('h02').start - 0.2 ? 'boot' : 'warning';
  const nX = 640;
  const eX = 1280;
  const cam =
    curId === 'h02'
      ? t < L('h02').start + 1.2
        ? {zoom: 3.2, fx: 960, fy: RY - 400}
        : {zoom: 2.4, fx: nX, fy: faceY(RY, RS) + 90}
      : curId === 'h03'
        ? {zoom: 2.4, fx: eX, fy: faceY(RY, RS) + 90}
        : {zoom: ip(t, [0, L('h01').end], [1.2, 1.6]), fx: 960, fy: 560};
  return (
    <Scene bg="#101428" overlay={<><Vignette strength={0.6} color="5,10,40" /><Bloom opacity={0.25} color="110,190,255" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <SecretRoom light={0.15} red={0.35} doorOpen={0} />
        <Computer x={960} y={RY - 190} s={0.95} mode={mode} />
        <Person look={N} x={nX} y={RY} s={RS} expr={mode === 'warning' ? 'shocked' : 'nervous'} sweat talk={talk('noah')} turn={0.5} lookX={0.8} frame={f} seed={1} dim={0.2} />
        <Person look={E} x={eX} y={RY} s={RS} expr={mode === 'warning' ? 'nervous' : 'curious'} talk={talk('emma')} turn={-0.5} lookX={-0.8} armL="clasp" frame={f} seed={2} dim={0.2} />
        {mode !== 'off' && <ellipse cx={960} cy={RY - 420} rx={620} ry={380} fill="url(#screenPool)" opacity={0.5} />}
      </Camera>
    </Scene>
  );
};

export {easeIn};
