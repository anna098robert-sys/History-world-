import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {Bedroom, Hallway} from '../components/Env';
import {Bloom, Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {Couch, EmmaPreview, Extinguisher, House, Mirror, MomText, PizzaBox, Porch, Smoke, Umbrella, Volcano} from '../components/Home';
import {extra, Person} from '../components/Person';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, faceY, Hearts, Scene, Splat, TO_CAM} from './common';

/* ============================================================ S01 — HOOK */
const HookInner: React.FC<{f: number}> = ({f}) => {
  const k = useSceneClock('s01_hook', f);
  const {t, curId, talk, L} = k;
  const spray = ip(t, [0.5, 0.7, 1.4, 1.6], [0, 1, 1, 0]);
  const powder = ip(t, [1.0, 1.6], [0, 1]);
  const flashRed = Math.floor(f / 8) % 2 === 0;
  const nX = 120;
  const nY = 960;
  const cam =
    t < L('h01').start
      ? {zoom: ip(t, [0, 0.4], [1.6, 1.15], easeOut), fx: 200, fy: 520}
      : curId === 'h02'
        ? {zoom: 2.4, fx: 600, fy: faceY(790, 0.6) + 60}
        : {zoom: curId === 'h01' ? ip(t, [L('h01').start, L('h01').end], [2.3, 2.6]) : 2.6, fx: nX, fy: faceY(nY, 0.62) + 60};
  return (
    <>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={t < 2 ? 3 : 1}>
        <House boil={1} toasterSmoke={1} />
        <Smoke x={200} y={500} amt={0.8} seed="k1" />
        <Smoke x={-200} y={420} amt={0.6} seed="k2" />
        {/* Emma on the counter with the pizza box, crying with laughter */}
        <Person look={C.emma} x={600} y={790} s={0.6} bust expr="laugh" talk={Math.max(talk('emma'), 0.35 + Math.abs(Math.sin(f * 0.5)) * 0.3)} turn={-0.4} lookX={-0.6} armL={{a: 25, e: 110}} armR="mouth" tears={0.5} frame={f} seed={2} />
        <PizzaBox x={510} y={690} s={0.7} />
        <Person look={C.noah} x={nX} y={nY} s={0.62} expr={powder > 0.5 ? 'shocked' : 'determined'} talk={talk('noah')} turn={TO_CAM.has(curId) ? 0 : 0.4} lookX={TO_CAM.has(curId) ? 0 : 0.7} armR={{a: 60, e: 60}} armL={{a: 30, e: 80}} frame={f} seed={1} />
        <Extinguisher x={nX + 130} y={nY - 330} s={0.8} spray={spray} />
        <Splat x={nX} y={nY} s={0.62} amt={powder} seed="pw" />
        {/* eyes peeking through the powder */}
        {powder > 0.6 && (
          <g>
            <ellipse cx={nX - 32} cy={faceY(nY, 0.62) + 12} rx={20} ry={24} fill="#ffffff" />
            <ellipse cx={nX + 32} cy={faceY(nY, 0.62) + 12} rx={20} ry={24} fill="#ffffff" />
            <circle cx={nX - 32} cy={faceY(nY, 0.62) + 14} r={10} fill="#1a1220" />
            <circle cx={nX + 32} cy={faceY(nY, 0.62) + 14} r={10} fill="#1a1220" />
          </g>
        )}
      </Camera>
      {flashRed && <rect x={0} y={0} width={1920} height={1080} fill="rgba(255,40,40,0.12)" />}
    </>
  );
};

export const S01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s01_hook', f);
  const freezeAt = k.L('h03').end;
  const frozen = k.t >= freezeAt;
  const rewind = ip(k.t, [freezeAt + 0.4, k.dur], [0, 1]);
  return (
    <Scene
      bg="#3a3040"
      toCam={TO_CAM.has(k.curId) && !frozen}
      overlay={
        <>
          {frozen && <AbsoluteFill style={{border: '18px solid #ffffff', boxShadow: 'inset 0 0 0 6px #1a1220'}} />}
          {rewind > 0 && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.2) 0 4px, rgba(0,0,0,0) 4px 12px)', opacity: rewind}} />}
          <Vignette strength={0.35} />
        </>
      }
    >
      {frozen ? (
        <Freeze frame={Math.round(freezeAt * 30) - 1}>
          <HookInner f={Math.round(freezeAt * 30) - 1} />
        </Freeze>
      ) : (
        <HookInner f={f} />
      )}
    </Scene>
  );
};

/* ============================================================ S02 — THE SETUP */
export const S02Setup: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s02_setup', f);
  const {t, curId, talk, L} = k;
  const phoneClose = t >= 1.0 && t < 3.3;
  const ghost = ip(t, [2.6, 3.6], [0, 1]);
  const emmaCut = t >= L('a01').start + 1.6 && t < L('a01').start + 3.8;
  const montage = t >= L('a02').end && t < L('a03').start;
  const bedroom = t >= L('a02').end;
  if (phoneClose) {
    return (
      <Scene bg="#f6eedc" overlay={<Vignette strength={0.3} />}>
        <rect x={0} y={0} width={1920} height={1080} fill="#f6eedc" />
        <MomText show={ip(t, [1.1, 1.5], [0, 1], backOut)} />
      </Scene>
    );
  }
  if (!bedroom) {
    const cam = emmaCut ? {zoom: 1.7, fx: 1300, fy: 470} : curId === 'a02' ? {zoom: ip(t, [L('a02').start, L('a02').end], [2.2, 3.0]), fx: 800, fy: faceY(900, 0.58) + 60} : {zoom: 1.5, fx: 820, fy: 500};
    return (
      <Scene bg="#f6eedc" toCam={TO_CAM.has(curId) && !emmaCut} overlay={<>{emmaCut && <Bloom opacity={0.6} />}{curId === 'a02' && <SpeedLines opacity={0.5} />}<Vignette strength={0.3} /></>}>
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <Hallway scroll={500} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Person key={i} look={extra(800 + i, false, 'student')} x={((i * 470 + f * (i % 2 ? 4 : -4)) % 2600 + 2600) % 2600 - 340} y={880} s={0.52} walk={f * 0.35 + i} turn={i % 2 ? 0.5 : -0.5} lookX={i % 2 ? 0.6 : -0.6} expr="happy" frame={f} seed={60 + i} />
          ))}
          {/* Emma across the hall, laughing with friends */}
          <Person look={extra(820, false, 'student')} x={1120} y={890} s={0.55} expr="laugh" talk={0.3} turn={0.4} lookX={0.6} frame={f} seed={70} />
          <Person look={C.emma} x={1320} y={890} s={0.57} expr="laugh" talk={Math.abs(Math.sin(f * 0.3)) * 0.4} turn={-0.3} lookX={-0.5} propL="books" armL="hold" sway={Math.sin(f * 0.1) * 1.4} frame={f} seed={2} />
          <Person look={C.noah} x={800} y={900} s={0.58} expr={curId === 'a02' ? 'shocked' : t < 3.6 ? 'shocked' : curId === 'a01' ? 'love' : 'nervous'} talk={talk('noah')} turn={TO_CAM.has(curId) ? 0 : 0.3} lookX={TO_CAM.has(curId) && !emmaCut ? 0 : 0.8} armR="phone" propR="phone" blush={curId === 'a01' ? 0.7 : 0} sweat={curId === 'a02'} frame={f} seed={1} />
          {/* Noah's soul leaving his body */}
          {ghost > 0 && t < L('a01').start + 1.6 && (
            <g opacity={0.45 * (1 - ip(t, [3.6, 4.4], [0, 1]))} transform={`translate(0 ${-ghost * 160})`}>
              <Person look={C.noah} x={800} y={900} s={0.58} expr="shocked" turn={0} frame={f} seed={1} shadow={false} />
            </g>
          )}
        </Camera>
      </Scene>
    );
  }
  // ---- bedroom panic montage + mirror practice
  const m0 = L('a02').end;
  const step = shotIdx(t, [m0, m0 + 0.8, m0 + 2.0, m0 + 3.6]);
  const mirrorShot = t >= L('a03').start - 0.9;
  const doorbell = L('a04').start + 2.2;
  return (
    <Scene bg="#cfe4ff" toCam={TO_CAM.has(curId)} overlay={<>{t > doorbell + 0.3 && <Flash at={Math.round((doorbell + 0.3) * 30)} dur={4} peak={0.4} />}<Vignette strength={0.3} /></>}>
      <Camera zoom={mirrorShot ? (curId === 'a04' ? 2.5 : 1.8) : 1.3} fx={mirrorShot ? 760 : step === 1 ? 500 : 900} fy={mirrorShot ? (curId === 'a04' ? faceY(920, 0.6) + 60 : 520) : 520} shake={montage ? 3 : 0}>
        <Bedroom who="noah" />
        <Mirror x={1000} y={900} />
        {/* the reflection in the mirror */}
        {mirrorShot && (
          <g>
            <defs>
              <clipPath id="mirrorClip">
                <rect x={850} y={340} width={300} height={560} rx={140} />
              </clipPath>
            </defs>
            <g clipPath="url(#mirrorClip)">
              <Person look={C.noah} x={1000} y={1000} s={0.55} flipX expr={curId === 'a03' ? 'happy' : 'nervous'} talk={talk('noah')} turn={-0.3} lookX={-0.4} frame={f} seed={1} />
            </g>
          </g>
        )}
        {montage && step === 1 && (
          <g>
            {/* stuffing socks into the closet */}
            <rect x={200} y={300} width={300} height={620} fill="#c9905a" stroke="#1a1220" strokeWidth={6} />
            {[0, 1, 2].map((i) => <ellipse key={i} cx={350 + Math.sin(f + i) * 40} cy={600 + i * 60} rx={50} ry={20} fill={['#ffffff', '#9ad0ff', '#ffd84a'][i]} stroke="#1a1220" strokeWidth={3} />)}
          </g>
        )}
        {montage && step === 2 && <circle cx={760} cy={faceY(920, 0.6) + 80} r={ip(t, [m0 + 2.0, m0 + 3.0], [20, 260])} fill="rgba(140,220,120,0.55)" />}
        <Person
          look={C.noah}
          x={mirrorShot ? 760 : step === 0 ? ip(t, [m0, m0 + 0.8], [-200, 600], linear) : step === 1 ? 520 : 760}
          y={920}
          s={0.6}
          expr={mirrorShot ? (curId === 'a04' ? 'nervous' : 'happy') : step === 3 ? 'nervous' : step === 2 ? 'smile' : 'determined'}
          talk={talk('noah')}
          turn={mirrorShot && curId !== 'a04' ? 0.45 : step === 0 ? 0.5 : 0.3}
          lookX={mirrorShot && curId !== 'a04' ? 0.7 : 0}
          walk={step === 0 && montage ? f * 0.8 : undefined}
          armR={step === 1 && montage ? {a: 70, e: 40 + Math.sin(f * 1.2) * 30} : step === 2 && montage ? {a: 20, e: 150} : curId === 'a04' ? 'scratch' : 'rest'}
          propR={step === 2 && montage ? 'cup' : 'none'}
          sweat={step === 3 || curId === 'a04'}
          frame={f}
          seed={1}
        />
      </Camera>
    </Scene>
  );
};

const shotIdx = (t: number, cuts: number[]) => {
  let i = -1;
  cuts.forEach((c, k) => {
    if (t >= c) i = k;
  });
  return Math.max(0, i);
};

/* ============================================================ S03 — THE AWKWARD START */
export const S03Arrive: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s03_arrive', f);
  const {t, curId, talk, L} = k;
  const inside = t >= L('b03').end;
  const photoClose = curId === 'b04' && t > L('b04').start + 1.0;
  const couch = t >= L('b07').end;
  const laugh = t >= L('b10').end;
  if (!inside) {
    const cam = curId === 'b01' ? {zoom: 1.6, fx: 1050, fy: 480} : curId === 'b02' ? {zoom: 2.2, fx: 880, fy: faceY(900, 0.6) + 80} : curId === 'b03' ? {zoom: 2.5, fx: 880, fy: faceY(900, 0.6) + 60} : {zoom: 1.2, fx: 1000, fy: 520};
    return (
      <Scene bg="#5a6a9a" toCam={TO_CAM.has(curId)} overlay={<Vignette strength={0.35} />}>
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <Porch rain doorOpen={ip(t, [0.4, 1.0], [0, 1], easeOut)} />
          <Person look={C.noah} x={880} y={900} s={0.6} expr={curId === 'b02' ? 'nervous' : curId === 'b03' ? 'sad' : 'shocked'} talk={talk('noah')} turn={TO_CAM.has(curId) ? 0 : 0.4} lookX={TO_CAM.has(curId) ? 0 : 0.7} armR={curId === 'b02' ? {a: 70, e: 30 + Math.sin(f * 0.8) * 20} : 'rest'} blush={0.6} sweat={curId === 'b02'} frame={f} seed={1} />
          <Person look={C.emma} x={1180} y={940} s={0.6} expr="smile" talk={talk('emma')} turn={-0.4} lookX={-0.7} armR={{a: 20, e: 120}} armL={{a: 25, e: 100}} frame={f} seed={2} />
          <Umbrella x={1180} y={faceY(940, 0.6) + 80} s={0.9} />
          <PizzaBox x={1130} y={faceY(940, 0.6) + 330} s={0.6} />
        </Camera>
      </Scene>
    );
  }
  const eX = couch ? 2180 : ip(t, [L('b03').end, L('b04').start - 0.2], [400, -560], easeOut);
  const nX = couch ? 1620 : -300;
  type Cam = {zoom: number; fx: number; fy: number};
  const fyN = faceY(1050, 0.6);
  let cam: Cam = {zoom: 1.3, fx: -400, fy: 520};
  if (curId === 'b04' && !photoClose) cam = {zoom: 1.7, fx: -600, fy: 450};
  if (photoClose) cam = {zoom: 4.2, fx: -790, fy: 300};
  if (curId === 'b05' || curId === 'b07') cam = {zoom: 2.4, fx: nX === -300 ? -300 : nX, fy: faceY(920, 0.6) + 70};
  if (curId === 'b06') cam = {zoom: 2.6, fx: eX, fy: faceY(920, 0.6) + 60};
  if (couch) cam = curId === 'b08' ? {zoom: 2.4, fx: nX, fy: fyN + 60} : curId === 'b09' ? {zoom: 2.3, fx: eX, fy: fyN + 70} : curId === 'b10' || laugh ? {zoom: laugh ? 1.4 : 2.3, fx: laugh ? 1900 : nX, fy: laugh ? 560 : fyN + 70} : t < L('b08').start - 1.4 ? {zoom: 1.2, fx: 1900, fy: 560} : {zoom: 3.0, fx: 1900, fy: 230};
  const standing = !couch;
  return (
    <Scene toCam={TO_CAM.has(curId)} overlay={<>{laugh && <Bloom opacity={0.45} color="255,210,150" />}<Vignette strength={0.3} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <House />
        {couch && <Couch x={1900} y={960} s={0.9} />}
        <Person
          look={C.noah}
          x={nX}
          y={standing ? 920 : 1050}
          s={0.6}
          bust={!standing}
          expr={curId === 'b05' || curId === 'b07' ? 'nervous' : curId === 'b10' ? 'nervous' : laugh ? 'laugh' : curId === 'b09' ? 'shocked' : 'neutral'}
          talk={laugh ? 0.4 + Math.abs(Math.sin(f * 0.5)) * 0.3 : talk('noah')}
          turn={TO_CAM.has(curId) ? 0 : 0.4}
          lookX={TO_CAM.has(curId) ? 0 : 0.6}
          blush={curId === 'b05' || curId === 'b07' || curId === 'b10' ? 1 : 0}
          armR={couch && !laugh ? {a: 10, e: 80 + Math.sin(f * 0.8) * 10} : 'rest'}
          sweat={curId === 'b08' || curId === 'b10'}
          frame={f}
          seed={1}
        />
        <Person
          look={C.emma}
          x={eX}
          y={standing ? 920 : 1050}
          s={0.6}
          bust={!standing}
          expr={curId === 'b04' ? 'curious' : curId === 'b06' ? 'smug' : curId === 'b09' ? 'smug' : laugh ? 'laugh' : 'smile'}
          talk={laugh ? 0.5 + Math.abs(Math.sin(f * 0.5)) * 0.3 : talk('emma')}
          turn={curId === 'b04' ? -0.2 : -0.4}
          lookX={curId === 'b04' ? -0.8 : -0.6}
          walk={standing && t < L('b04').start - 0.2 ? f * 0.3 : undefined}
          armR={curId === 'b04' ? 'point' : curId === 'b09' ? {a: 15, e: 155 + Math.sin(f * 0.8) * 10} : 'rest'}
          armL={couch ? 'clasp' : 'rest'}
          frame={f}
          seed={2}
        />
        {couch && <rect x={1900 - 0.9 * 460} y={960 - 0.9 * 170} width={0.9 * 920} height={0.9 * 170} rx={30} fill="#4a7ad8" stroke="#1a1220" strokeWidth={6} />}
        {/* cologne cloud around Noah */}
        {curId === 'b09' && <circle cx={nX} cy={fyN + 80} r={140} fill="rgba(140,220,120,0.3)" />}
      </Camera>
    </Scene>
  );
};

/* ============================================================ S04 — THE COOKING DISASTER */
export const S04Cook: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s04_cook', f);
  const {t, curId, talk, L} = k;
  const chaos0 = L('c03').end;
  const chaos = t >= chaos0 && t < L('c04').start;
  const boil = ip(t, [chaos0 + 0.3, chaos0 + 1.0], [0, 1]) * (t < L('c05').end ? 1 : ip(t, [L('c05').end, L('c05').end + 1], [1, 0]));
  const smoke = ip(t, [chaos0 + 1.4, chaos0 + 2.0], [0, 1]) * (t < L('c05').end ? 1 : 0);
  const spray = ip(t, [chaos0 + 2.6, chaos0 + 2.8, chaos0 + 3.6, chaos0 + 3.8], [0, 1, 1, 0]);
  const powder = t < L('c05').end + 0.5 ? ip(t, [chaos0 + 3.0, chaos0 + 3.6], [0, 1]) : 0;
  const together = t >= L('c05').end;
  const touch = t >= L('c05').end + 1.0 && t < L('c05').end + 2.2;
  const flour = ip(t, [L('c06').start - 1.8, L('c06').start - 1.2], [0, 1]);
  const nX = together ? -260 : chaos ? -120 : -60;
  const eX = together ? 20 : 600;
  const nY = 960;
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  let cam: Cam = {zoom: 1.4, fx: 200, fy: 520};
  if (curId === 'c01') cam = {zoom: 1.9, fx: nX + 80, fy: 480};
  if (curId === 'c02') cam = {zoom: 2.4, fx: eX, fy: faceY(790, 0.6) + 60};
  if (curId === 'c03') cam = {zoom: 2.6, fx: nX, fy: faceY(nY, 0.62) + 60};
  if (chaos) cam = {zoom: 1.5, fx: 80, fy: 480, shake: 4};
  if (curId === 'c04') cam = {zoom: 2.3, fx: eX, fy: faceY(790, 0.6) + 70};
  if (curId === 'c05') cam = {zoom: 2.4, fx: nX, fy: faceY(nY, 0.62) + 70};
  if (together && !curId.startsWith('c0') ) cam = {zoom: 1.7, fx: -120, fy: 480};
  if (together && t < L('c06').start) cam = touch ? {zoom: 3.2, fx: -120, fy: 520} : {zoom: 1.8, fx: -120, fy: 470, shake: flour > 0 && flour < 1 ? 3 : 0};
  if (curId === 'c06') cam = {zoom: 2.2, fx: -120, fy: faceY(nY, 0.62) + 110};
  if (curId === 'c07') cam = {zoom: 2.7, fx: nX, fy: faceY(nY, 0.62) + 60};
  return (
    <Scene
      toCam={TO_CAM.has(curId)}
      overlay={
        <>
          {chaos && Math.floor(f / 8) % 2 === 0 && t > chaos0 + 1.6 && <AbsoluteFill style={{background: 'rgba(255,40,40,0.12)'}} />}
          {(touch || curId === 'c06') && <Bloom opacity={0.6} />}
          <Vignette strength={0.3} />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <House boil={boil} toasterSmoke={smoke} />
        {/* flying spaghetti */}
        {chaos && t < chaos0 + 1.2 && [0, 1, 2, 3, 4, 5].map((i) => {
          const p = ip(t, [chaos0, chaos0 + 1.2], [0, 1]);
          return <line key={i} x1={nX + 60 + (i - 3) * 80 * p} y1={500 - Math.sin(p * Math.PI) * (200 + i * 30)} x2={nX + 120 + (i - 3) * 90 * p} y2={520 - Math.sin(p * Math.PI) * (200 + i * 30)} stroke="#f2d24a" strokeWidth={6} transform={`rotate(${p * 300 * (i % 2 ? 1 : -1)} ${nX + 90} 500)`} />;
        })}
        <Person
          look={C.emma}
          x={eX}
          y={together ? 960 : 790}
          s={together ? 0.62 : 0.6}
          bust={!together}
          expr={curId === 'c02' ? 'curious' : curId === 'c04' ? 'laugh' : chaos ? 'shocked' : curId === 'c06' ? 'blush' : together ? 'happy' : 'smile'}
          talk={talk('emma') || (curId === 'c04' ? 0.3 : 0)}
          turn={-0.4}
          lookX={-0.7}
          armR={curId === 'c04' ? 'mouth' : together && t < L('c06').start ? {a: 20, e: 110 + Math.sin(f * 0.4) * 15} : curId === 'c06' ? {a: 80, e: 20} : 'rest'}
          armL={together && t < L('c06').start ? {a: 10, e: 100} : 'rest'}
          tears={curId === 'c04' ? 0.6 : 0}
          blush={curId === 'c06' ? 0.9 : 0}
          frame={f}
          seed={2}
        />
        <Person
          look={C.noah}
          x={nX}
          y={nY}
          s={0.62}
          expr={curId === 'c01' ? 'smug' : chaos ? 'shocked' : curId === 'c05' ? 'nervous' : touch ? 'blush' : curId === 'c07' ? 'shocked' : together ? 'happy' : 'nervous'}
          talk={talk('noah')}
          turn={TO_CAM.has(curId) ? 0 : 0.4}
          lookX={TO_CAM.has(curId) ? 0 : 0.7}
          armR={curId === 'c01' ? 'hips' : chaos && t > chaos0 + 2.4 ? {a: 60, e: 60} : together && t < L('c06').start ? {a: 30, e: 100} : 'rest'}
          armL={curId === 'c01' ? 'hips' : 'rest'}
          blush={touch || curId === 'c06' || curId === 'c07' ? 1 : 0}
          sweat={chaos || curId === 'c05'}
          frame={f}
          seed={1}
        />
        {chaos && t > chaos0 + 2.4 && <Extinguisher x={nX + 130} y={nY - 330} s={0.8} spray={spray} />}
        <Splat x={nX} y={nY} s={0.62} amt={powder} seed="cp" />
        {/* flour fight */}
        {flour > 0 && t < L('c07').end + 1 && (
          <g>
            <circle cx={nX + 10} cy={faceY(nY, 0.62) + 50} r={22} fill="#ffffff" opacity={0.9} />
            <circle cx={eX - 20} cy={faceY(960, 0.62) - 20} r={26} fill="#ffffff" opacity={0.8 * flour} />
            {flour < 1 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-130 + (i - 2) * 60 * flour} cy={400 - flour * 100 + i * 10} r={30 * (1 - flour) + 10} fill="#ffffff" opacity={0.8} />)}
          </g>
        )}
        {curId === 'c07' && <path d={`M${nX + 20} ${faceY(nY, 0.62) + 40} l30 -10 l10 30 l-14 14 l-26 -10 Z`} fill="#ffffff" opacity={0.85} />}
        <Hearts x={nX} y={faceY(nY, 0.62) - 120} on={curId === 'c07' || touch} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S05 — THE VOLCANO & JEALOUSY */
export const S05Volcano: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s05_volcano', f);
  const {t, curId, talk, L} = k;
  const preview = t >= 1.2 && t < L('d01').start;
  const erupt = ip(t, [L('d03').end + 0.1, L('d03').end + 0.9], [0, 1], easeOut) * (t < L('d04').start - 1.4 ? 1 : ip(t, [L('d04').start - 1.4, L('d04').start - 0.6], [1, 0]));
  const foam = ip(t, [L('d03').end + 0.5, L('d03').end + 1.1], [0, 1]);
  const pouring = t >= L('d01').end && t < L('d03').end + 0.2;
  const sad = curId === 'd01';
  const nX = 1600;
  const eX = 2200;
  const nY = 1060;
  if (preview) {
    return (
      <Scene bg="#2a2030" overlay={<Vignette strength={0.5} />}>
        <rect x={0} y={0} width={1920} height={1080} fill="#2a2030" />
        <g transform={`scale(${ip(t, [1.2, 3.2], [1.0, 1.15])})`} style={{transformOrigin: '960px 540px'}}>
          <EmmaPreview x={960} y={540} s={1.5} />
        </g>
      </Scene>
    );
  }
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const fyN = faceY(nY, 0.6);
  let cam: Cam = {zoom: 1.5, fx: 1900, fy: 600};
  if (sad || curId === 'd03' || curId === 'd05' || curId === 'd07') cam = {zoom: 2.5, fx: nX, fy: fyN + 60};
  if (curId === 'd02' || curId === 'd04' || curId === 'd06') cam = {zoom: 2.4, fx: eX, fy: fyN + 60};
  if (pouring && !curId.startsWith('d0')) cam = {zoom: 1.8, fx: 1880, fy: 700};
  if (t >= L('d03').end && t < L('d04').start) cam = {zoom: ip(t, [L('d03').end, L('d03').end + 0.6], [1.6, 2.2], easeOut), fx: 1800, fy: 620, shake: erupt > 0 && erupt < 1 ? 10 : 0};
  return (
    <Scene
      toCam={TO_CAM.has(curId)}
      overlay={
        <>
          {sad && <AbsoluteFill style={{backdropFilter: 'grayscale(0.7)', background: 'rgba(40,60,120,0.12)'}} />}
          <Vignette strength={0.35} />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <House />
        <Volcano x={1900} y={1010} s={0.7} erupt={erupt} />
        <Person look={C.noah} x={nX} y={nY} s={0.6} bust expr={sad ? 'sad' : curId === 'd03' ? 'neutral' : foam > 0.5 && t < L('d04').start ? 'shocked' : curId === 'd05' ? 'nervous' : curId === 'd07' ? 'sad' : 'happy'} talk={talk('noah')} turn={TO_CAM.has(curId) ? 0 : 0.4} lookX={TO_CAM.has(curId) ? 0 : 0.6} lookY={pouring ? 0.5 : 0} armR={pouring ? {a: 50, e: 80} : 'rest'} propR={pouring ? 'cup' : 'none'} sweat={curId === 'd05'} frame={f} seed={1} />
        <Splat x={nX} y={nY} s={0.6} amt={foam} color="#ff5a4a" seed="foam" />
        <Person look={C.emma} x={eX} y={nY} s={0.6} bust expr={curId === 'd02' || curId === 'd04' ? 'curious' : curId === 'd06' ? 'smug' : foam > 0.5 && t < L('d04').start ? 'shocked' : 'smile'} talk={talk('emma')} turn={-0.4} lookX={-0.7} armR={foam > 0.5 && t < L('d04').start ? 'mouth' : 'rest'} armL={t < L('d01').start + 1 ? 'phone' : 'rest'} propL={t < L('d01').start + 1 ? 'phone' : 'none'} frame={f} seed={2} />
      </Camera>
    </Scene>
  );
};
