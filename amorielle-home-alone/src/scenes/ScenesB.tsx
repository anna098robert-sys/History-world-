import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bloom, Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {Couch, EmmaReveal, Fort, House, MomCall, Porch, StarCeiling, Umbrella} from '../components/Home';
import {LogoCard} from '../components/Logo';
import {Person} from '../components/Person';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, faceY, Hearts, Scene, TO_CAM} from './common';

/** Inside the blanket fort: stars on the pink ceiling, the two of them side by side. */
const FortInside: React.FC<{f: number; nExpr: any; eExpr: any; nTalk: number; eTalk: number; lean?: number; nCam?: boolean; nBlush?: number; eBlush?: number; eArmR?: any; nLookUp?: boolean; eLookUp?: boolean}> = ({f, nExpr, eExpr, nTalk, eTalk, lean = 0, nCam, nBlush = 0, eBlush = 0, eArmR = 'clasp', nLookUp, eLookUp}) => (
  <g>
    <StarCeiling />
    {/* blanket walls framing the shot */}
    <path d="M-500 -300 Q200 500 -100 1500 L-500 1500 Z" fill="#f2c8e0" stroke="#1a1220" strokeWidth={6} />
    <path d="M2420 -300 Q1720 500 2020 1500 L2420 1500 Z" fill="#f2c8e0" stroke="#1a1220" strokeWidth={6} />
    {/* candle glow */}
    <circle cx={960} cy={1000} r={600} fill="url(#cozyLamp)" opacity={0.45 + 0.05 * Math.sin(f * 0.3)} />
    <Person look={C.noah} x={800 + lean} y={1150} s={0.7} bust expr={nExpr} talk={nTalk} turn={nCam ? 0 : 0.4} lookX={nCam ? 0 : 0.7} lookY={nLookUp ? -0.8 : 0} blush={nBlush} headTilt={lean * 0.12} frame={f} seed={1} />
    <Person look={C.emma} x={1120 - lean} y={1150} s={0.7} bust expr={eExpr} talk={eTalk} turn={-0.4} lookX={-0.7} lookY={eLookUp ? -0.8 : 0} blush={eBlush} armR={eArmR} headTilt={-lean * 0.12} frame={f} seed={2} />
    {/* pillow + blanket over their laps */}
    <path d="M300 1000 Q960 900 1620 1000 L1700 1200 L220 1200 Z" fill="#ffd1e6" stroke="#1a1220" strokeWidth={6} />
  </g>
);

/* ============================================================ S06 — THE STORM */
export const S06Storm: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s06_storm', f);
  const {t, curId, talk, L} = k;
  const lightning = Math.max(ip(t, [0.25, 0.3, 0.6], [0, 1, 0]), ip(t, [6.0, 6.05, 6.4], [0, 1, 0]));
  const power = t < 0.5 ? 1 : 0;
  const build = t >= L('e02').end && t < L('e03').start;
  const fortIn = t >= L('e03').start - 0.3;
  if (fortIn) {
    return (
      <Scene bg="#3a2a5a" overlay={<><Bloom opacity={0.45} color="255,190,230" /><Vignette strength={0.45} color="30,0,40" /></>}>
        <Camera zoom={curId === 'e03' ? 1.5 : curId === 'e04' ? 2.0 : 1.9} fx={curId === 'e04' ? 820 : curId === 'e05' ? 1110 : 960} fy={curId === 'e03' ? 560 : faceY(1150, 0.7) + 80}>
          <FortInside f={f} nExpr={curId === 'e04' ? 'smile' : 'happy'} eExpr={curId === 'e03' ? 'shocked' : curId === 'e05' ? 'love' : 'happy'} nTalk={talk('noah')} eTalk={talk('emma')} eLookUp={curId === 'e03'} eBlush={curId === 'e05' ? 0.8 : 0.3} />
        </Camera>
      </Scene>
    );
  }
  const nX = 1700;
  const eX = 1960;
  const fy = faceY(1050, 0.6);
  return (
    <Scene
      bg="#0a0c24"
      toCam={TO_CAM.has(curId)}
      overlay={
        <>
          <Flash at={Math.round(0.3 * 30)} dur={5} color="#e8f0ff" peak={0.7} />
          <Flash at={Math.round(6.0 * 30)} dur={5} color="#e8f0ff" peak={0.5} />
          <Vignette strength={0.55} color="0,0,20" />
        </>
      }
    >
      <Camera zoom={build ? 1.25 : curId === 'e02' ? 2.4 : curId === 'e01' ? 2.0 : 1.3} fx={build ? 1880 : curId === 'e02' ? nX : 1830} fy={build ? 560 : curId === 'e02' ? fy + 60 : fy + 140} shake={t < 0.8 ? 6 : 0}>
        <House power={power} lightning={lightning} />
        <Couch x={1900} y={960} s={0.9} />
        <Person look={C.noah} x={nX} y={1050} s={0.6} bust expr={curId === 'e02' ? 'blush' : build ? 'determined' : 'shocked'} talk={talk('noah')} turn={TO_CAM.has(curId) ? 0 : 0.4} lookX={TO_CAM.has(curId) ? 0 : 0.6} blush={curId === 'e02' ? 1 : 0} frame={f} seed={1} />
        <Person look={C.emma} x={eX - (t > 0.4 ? 120 : 0)} y={1050} s={0.6} bust expr={t < 4.3 ? 'shocked' : 'nervous'} talk={talk('emma')} turn={-0.4} lookX={-0.6} armL={t > 0.4 && !build ? {a: 75, e: 30} : 'clasp'} armR={t > 0.4 && !build ? {a: 60, e: 70} : 'clasp'} blush={0.5} frame={f} seed={2} />
        <rect x={1900 - 0.9 * 460} y={960 - 0.9 * 170} width={0.9 * 920} height={0.9 * 170} rx={30} fill="#4a7ad8" stroke="#1a1220" strokeWidth={6} />
        {build && <Fort x={1900} y={1000} s={0.9} collapse={ip(t, [L('e02').end, L('e02').end + 0.8], [1, 0], backOut)} />}
        {build && t > L('e03').start - 1.4 && <circle cx={1900} cy={700} r={300} fill="rgba(255,246,200,0.25)" />}
        {power < 1 && <circle cx={nX + 60} cy={fy + 180} r={180} fill="url(#cozyLamp)" opacity={0.5} />}
      </Camera>
    </Scene>
  );
};

/* ============================================================ S07 — TRUTH OR TRUTH */
export const S07Truth: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s07_truth', f);
  const {t, curId, talk, L} = k;
  const frozen = curId === 'f06';
  const fy = faceY(1150, 0.7);
  const cam =
    curId === 'f01' || curId === 'f03' || curId === 'f05' || curId === 'f08'
      ? {zoom: ip(t, [L(curId).start, L(curId).end], [2.2, 2.4]), fx: 1110, fy: fy + 80}
      : curId === 'f02' || curId === 'f04' || curId === 'f07'
        ? {zoom: 2.3, fx: 820, fy: fy + 80}
        : frozen
          ? {zoom: 2.6, fx: 810, fy: fy + 60}
          : {zoom: 1.5, fx: 960, fy: 600};
  return (
    <Scene
      bg="#3a2a5a"
      toCam={frozen}
      overlay={
        <>
          {frozen && <AbsoluteFill style={{background: 'rgba(60,90,180,0.18)'}} />}
          {!frozen && <Bloom opacity={0.4} color="255,190,230" />}
          <Vignette strength={0.45} color="30,0,40" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <FortInside
          f={frozen ? Math.round(L('f06').start * 30) : f}
          nExpr={curId === 'f02' ? 'smug' : curId === 'f04' ? 'blush' : frozen ? 'nervous' : curId === 'f07' ? 'sad' : curId === 'f05' ? 'shocked' : 'smile'}
          eExpr={curId === 'f01' || curId === 'f03' ? 'smug' : curId === 'f04' ? 'laugh' : curId === 'f05' ? 'curious' : curId === 'f08' ? 'shocked' : 'smile'}
          nTalk={talk('noah')}
          eTalk={talk('emma') || (curId === 'f04' ? 0.2 : 0)}
          nCam={frozen}
          nBlush={curId === 'f04' || curId === 'f05' || frozen ? 1 : 0.3}
          eBlush={curId === 'f05' ? 0.7 : 0.2}
        />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S08 — TWIST & CONFESSION */
export const S08Twist: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s08_twist', f);
  const {t, curId, talk, L} = k;
  const reveal = t >= L('g01').end + 1.0 && t < L('g02').start + 2.2;
  const lean = ip(t, [L('g09').end + 0.3, L('g10').start - 1.7], [0, 60], easeIn);
  const powerOn = t >= L('g10').start - 1.6;
  const fyF = faceY(1150, 0.7);
  if (reveal) {
    return (
      <Scene bg="#3a2a5a" overlay={<><Flash at={Math.round((L('g01').end + 1.0) * 30)} dur={4} peak={0.5} /><Vignette strength={0.4} /></>}>
        <StarCeiling />
        <EmmaReveal show={ip(t, [L('g01').end + 1.0, L('g01').end + 1.4], [0, 1])} s={ip(t, [L('g01').end + 1.0, L('g01').end + 1.6], [0.8, 0.98], backOut)} />
      </Scene>
    );
  }
  if (!powerOn) {
    const laughing = t >= L('g01').end && t < L('g01').end + 1.0;
    const cam =
      curId === 'g03'
        ? {zoom: ip(t, [L('g03').start, L('g03').end], [2.4, 3.0]), fx: 810, fy: fyF + 60}
        : curId === 'g01' || curId === 'g05' || curId === 'g07' || curId === 'g09'
          ? {zoom: curId === 'g07' ? 2.7 : 2.3, fx: 820, fy: fyF + 70}
          : curId === 'g02' || curId === 'g04' || curId === 'g06' || curId === 'g08'
            ? {zoom: curId === 'g06' ? 2.7 : 2.3, fx: 1110, fy: fyF + 70}
            : lean > 0
              ? {zoom: ip(lean, [0, 60], [2.0, 2.6]), fx: 960, fy: fyF + 70}
              : {zoom: 1.6, fx: 960, fy: 600};
    return (
      <Scene bg="#3a2a5a" toCam={TO_CAM.has(curId)} overlay={<>{curId === 'g03' && <SpeedLines opacity={0.4} />}<Bloom opacity={curId === 'g07' || curId === 'g06' || lean > 0 ? 0.65 : 0.4} color="255,190,230" /><Vignette strength={0.45} color="30,0,40" /></>}>
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <FortInside
            f={f}
            nExpr={curId === 'g01' ? 'sad' : curId === 'g03' ? 'shocked' : curId === 'g05' ? 'curious' : curId === 'g07' ? 'blush' : curId === 'g09' ? 'smug' : lean > 0 ? 'love' : 'smile'}
            eExpr={laughing || curId === 'g02' ? 'laugh' : curId === 'g04' ? 'blush' : curId === 'g06' ? 'love' : curId === 'g08' ? 'smug' : lean > 0 ? 'love' : 'smile'}
            nTalk={talk('noah')}
            eTalk={talk('emma') || (laughing ? 0.5 : 0)}
            lean={lean}
            nCam={TO_CAM.has(curId)}
            nBlush={curId === 'g07' || lean > 0 ? 1 : 0.4}
            eBlush={curId === 'g04' || curId === 'g06' || lean > 0 ? 1 : 0.4}
            eArmR={curId === 'g04' ? {a: 150, e: 150} : 'clasp'}
          />
          <Hearts x={960} y={fyF - 100} on={lean > 20} />
        </Camera>
      </Scene>
    );
  }
  // ---- CLICK: the lights come on, the TV blares, Mom video-calls — the fort collapses
  const crash = L('g10').start + 0.6;
  const fallen = t >= crash;
  const collapse = ip(t, [crash - 0.1, crash + 0.4], [0, 1], easeIn);
  const nX = 1700;
  const eX = 2050;
  const cam = curId === 'g11' ? {zoom: 2.3, fx: eX, fy: faceY(1050, 0.6) + 60} : curId === 'g12' ? {zoom: 2.6, fx: nX - 120, fy: 900} : {zoom: 1.4, fx: 2000, fy: 560, shake: t > crash && t < crash + 0.4 ? 10 : 0};
  return (
    <Scene toCam={TO_CAM.has(curId)} overlay={<><Flash at={Math.round((L('g10').start - 1.6) * 30)} dur={5} peak={0.8} /><Vignette strength={0.25} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <House />
        {/* the TV is on and loud */}
        <rect x={2310} y={490} width={400} height={220} fill="#7ad0ff" />
        <circle cx={2510} cy={600} r={60} fill="#ffd84a" />
        <Couch x={1900} y={960} s={0.9} />
        <Person look={C.emma} x={eX} y={1050} s={0.6} bust expr={curId === 'g11' ? 'smile' : 'shocked'} talk={talk('emma')} turn={-0.3} lookX={curId === 'g11' ? 0.6 : -0.6} blush={0.8} frame={f} seed={2} />
        {/* blanket fluff in her hair */}
        {fallen && [0, 1, 2].map((i) => <circle key={i} cx={eX - 40 + i * 40} cy={faceY(1050, 0.6) - 110 + (i % 2) * 20} r={14} fill="#f2c8e0" stroke="#1a1220" strokeWidth={3} />)}
        {!fallen ? (
          <Person look={C.noah} x={nX + 60} y={1050} s={0.6} bust expr="shocked" talk={0} turn={0.4} lookX={0.6} blush={1} frame={f} seed={1} />
        ) : (
          <g transform={`translate(${nX - 160} 960) rotate(170)`}>
            <Person look={C.noah} x={0} y={0} s={0.6} bust expr={curId === 'g12' ? 'nervous' : 'shocked'} talk={talk('noah')} lookX={0} armL="handsUp" armR="handsUp" frame={f} seed={1} shadow={false} />
          </g>
        )}
        <rect x={1900 - 0.9 * 460} y={960 - 0.9 * 170} width={0.9 * 920} height={0.9 * 170} rx={30} fill="#4a7ad8" stroke="#1a1220" strokeWidth={6} />
        {collapse < 1 && <Fort x={1900} y={1000} s={0.9} collapse={collapse} />}
        {fallen && <path d="M1100 1000 Q1500 860 1900 960 Q2200 1010 2400 1080 L1100 1080 Z" fill="#f2c8e0" stroke="#1a1220" strokeWidth={6} />}
        {fallen && <rect x={nX - 260} y={940} width={170} height={110} rx={20} fill="#ffd84a" stroke="#1a1220" strokeWidth={4} transform={`rotate(-20 ${nX - 175} 995)`} />}
        {/* tablet with Mom's call */}
        <MomCall x={1500} y={760} s={0.55} talk={talk('mom')} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S09 — HAPPY ENDING */
export const S09Porch: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s09_porch', f);
  const {t, curId, talk, L} = k;
  const kiss = L('p03').start + 2.4;
  const leaving = t >= L('p03').end + 0.6;
  const eX = t < kiss - 0.6 ? 1240 : !leaving ? ip(t, [kiss - 0.6, kiss], [1240, 1120], easeOut) : ip(t, [L('p03').end + 0.6, L('p04').start], [1120, 1700], easeOut);
  const kissing = t >= kiss - 0.2 && t < kiss + 0.6;
  const fy = faceY(900, 0.6);
  let cam = {zoom: 1.3, fx: 1000, fy: 520};
  if (curId === 'p01' || curId === 'p03') cam = {zoom: 2.2, fx: 1150, fy: fy + 90};
  if (curId === 'p02') cam = {zoom: 2.3, fx: 940, fy: fy + 80};
  if (kissing) cam = {zoom: 2.4, fx: 1030, fy: fy + 70};
  if (leaving && t < L('p04').start) cam = {zoom: ip(t, [L('p03').end + 0.6, L('p04').start], [2.0, 1.2]), fx: ip(t, [L('p03').end + 0.6, L('p04').start], [1050, 1300]), fy: 540};
  if (curId === 'p04') cam = {zoom: 1.8, fx: eX, fy: 500};
  if (curId === 'p05' || curId === 'p06') cam = {zoom: ip(t, [L('p05').start, L('p06').end], [2.2, 2.7]), fx: 940, fy: fy + 60};
  return (
    <Scene bg="#0e1230" toCam={TO_CAM.has(curId)} overlay={<>{kissing && <Bloom opacity={0.7} />}<Vignette strength={0.45} color="10,0,40" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Porch night doorOpen={1} />
        <Person
          look={C.noah}
          x={940}
          y={900}
          s={0.6}
          expr={kissing || curId === 'p05' ? 'love' : curId === 'p06' ? 'happy' : curId === 'p02' ? 'smile' : 'blush'}
          talk={talk('noah')}
          turn={TO_CAM.has(curId) ? 0 : 0.4}
          lookX={TO_CAM.has(curId) ? 0 : 0.7}
          armR={t > kiss + 0.6 ? {a: 25, e: 160} : 'rest'}
          blush={t > kiss - 0.2 ? 1 : 0.5}
          frame={f}
          seed={1}
        />
        <Person look={C.emma} x={eX} y={910} s={0.6} expr={curId === 'p04' ? 'happy' : kissing ? 'love' : 'smile'} talk={talk('emma')} turn={curId === 'p04' ? -0.5 : -0.4} lookX={-0.7} walk={leaving && t < L('p04').start ? f * 0.35 : curId === 'p04' ? f * 0.15 : undefined} armL={curId === 'p04' ? 'wave' : 'clasp'} armR="clasp" blush={0.8} frame={f} seed={2} />
        <Umbrella x={eX + 60} y={faceY(910, 0.6) + 500} s={0.6} closed />
        <Hearts x={940} y={fy - 60} n={8} on={t > kiss} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S10 — OUTRO */
export const S10Outro: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s10_outro', f);
  const {t, talk, L} = k;
  const logoT = t - (L('o03').end + 0.2);
  if (logoT > 0) {
    return (
      <AbsoluteFill style={{background: '#2a0a2a'}}>
        <LogoCard t={logoT} />
      </AbsoluteFill>
    );
  }
  return (
    <Scene bg="#0e1230" toCam overlay={<Vignette strength={0.45} color="10,0,40" />}>
      <Camera zoom={ip(t, [0, L('o03').end], [2.0, 2.4])} fx={960} fy={faceY(1040, 0.6) + 80}>
        <Porch night doorOpen={1} />
        <Person look={C.noah} x={960} y={1040} s={0.6} bust expr={k.curId === 'o02' ? 'smug' : 'happy'} talk={talk('noah')} turn={0} lookX={0} blush={0.5} frame={f} seed={1} />
        <rect x={700} y={880} width={520} height={200} fill="#c9b8a6" stroke="#1a1220" strokeWidth={5} />
        <Hearts x={960} y={400} n={6} on />
      </Camera>
    </Scene>
  );
};
