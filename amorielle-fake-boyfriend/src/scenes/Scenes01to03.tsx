import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {Bokeh, CafeInterior, CafeTable, Chair, Hallway, Plant, Sidewalk, Sparkles, FloatingHearts} from '../components/Env';
import {Bloom, Camera, Flash, FreezeBorder, Reaction, SpeedLines, Vignette} from '../components/FX';
import {extra, Person, WAITER} from '../components/Person';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, faceY, Scene} from './common';

/* =========================================================== SCENE 1 — THE CRAZY OFFER */
const OfferInner: React.FC<{f: number}> = ({f}) => {
  const k = useSceneClock('s01_offer', f);
  const {t, curId, talk, L} = k;
  const l1 = L('s01_01');
  const l3 = L('s01_03');
  // Emma rushes in from the right before her first line
  const emmaX = ip(t, [0, l1.start - 0.1], [2200, 1150], easeOut);
  const arrived = t > l1.start - 0.1;
  const slam = ip(t, [l1.start - 0.15, l1.start], [0, 1], easeIn);
  const shock = t >= l3.start - 0.25;
  const cupTip = shock ? ip(t, [l3.start - 0.25, l3.start + 0.2], [0, 1], backOut) : 0;
  let cam = {zoom: 1.0, fx: 960, fy: 540, shake: 0};
  if (t < l1.start) cam = {zoom: ip(t, [0, l1.start], [1.05, 1.25]), fx: 900, fy: 520, shake: 0};
  else if (curId === 's01_01') cam = {zoom: 1.55, fx: 960, fy: 470, shake: ip(t, [l1.start, l1.start + 0.4], [16, 0])};
  else if (curId === 's01_02') cam = {zoom: 2.6, fx: 880, fy: 650, shake: 0};
  else if (curId === 's01_03') cam = {zoom: ip(t, [l3.start - 0.25, l3.start + 0.1], [1.6, 3.3], easeOut), fx: 720, fy: faceY(950, 0.62) + 20, shake: 6};
  else cam = {zoom: 3.3, fx: 720, fy: faceY(950, 0.62) + 20, shake: 0};
  return (
    <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake}>
      <CafeInterior />
      {/* background customers + barista */}
      <Person look={WAITER} x={330} y={760} s={0.42} bust expr="smile" frame={f} seed={9} armR="hold" propR="cup" dim={0} />
      <CafeTable x={1560} y={940} s={0.8} />
      <Person look={extra(21)} x={1480} y={920} s={0.5} bust expr="laugh" talk={Math.abs(Math.sin(f * 0.3)) * 0.5} turn={0.5} lookX={0.6} frame={f} seed={4} />
      <Person look={extra(34)} x={1660} y={920} s={0.5} bust expr="smile" turn={-0.5} lookX={-0.6} armR="hold" propR="cup" frame={f} seed={6} />
      {/* Noah at his table */}
      <Chair x={640} y={960} s={1.1} c="#3aa3a0" />
      <Person
        look={C.noah}
        x={720}
        y={950}
        s={0.62}
        bust
        expr={shock ? 'shocked' : arrived ? 'curious' : 'smile'}
        talk={talk('noah')}
        turn={arrived ? 0.35 : 0}
        lookX={arrived ? 0.7 : 0}
        armR={shock ? {a: 40, e: 120 - cupTip * 40} : 'hold'}
        propR="cup"
        armL={shock ? 'handsUp' : 'rest'}
        blush={0}
        sweat={shock}
        squash={shock ? ip(t, [l3.start - 0.2, l3.start, l3.start + 0.2], [1, 0.92, 1]) : 1}
        frame={f}
        seed={1}
      />
      <CafeTable x={900} y={1000} s={1.15} />
      {/* invitation + money land on the table */}
      {arrived && (
        <g opacity={slam}>
          <g transform="translate(860 775) rotate(-8)">
            <rect x={-60} y={-40} width={120} height={80} rx={6} fill="#fff4f8" stroke="#1a1220" strokeWidth={5} />
            <path d="M-60 -40 L0 0 L60 -40" stroke="#e8b4c8" strokeWidth={5} fill="none" />
            <path d="M0 -10 c-8 -10 -22 -2 -14 8 l14 12 l14 -12 c8 -10 -6 -18 -14 -8 Z" fill="#ff4f9a" />
          </g>
          <g transform={`translate(${ip(t, [l1.start + 1.2, l1.start + 1.6], [1000, 960], easeOut)} 790) rotate(12)`} opacity={t > l1.start + 1.2 ? 1 : 0}>
            {[0, 1, 2].map((i) => (
              <rect key={i} x={-66 + i * 6} y={-30 - i * 6} width={132} height={60} rx={5} fill="#9ad8a0" stroke="#1a1220" strokeWidth={4} />
            ))}
            <circle cx={12} cy={-12} r={16} fill="none" stroke="#3a8a4a" strokeWidth={4} />
          </g>
        </g>
      )}
      {/* coffee splash on the shock */}
      {shock && cupTip > 0.5 && (
        <g opacity={ip(t, [l3.start, l3.start + 0.8], [1, 0])}>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={830 + i * 22} cy={520 - i * 18 - (t - l3.start) * 60} rx={10} ry={14} fill="#a8683a" />
          ))}
        </g>
      )}
      {/* Emma */}
      <Person
        look={C.emma}
        x={emmaX}
        y={960}
        s={0.62}
        expr={curId === 's01_02' ? 'smile' : 'determined'}
        talk={talk('emma')}
        turn={-0.45}
        lookX={-0.7}
        walk={!arrived ? f * 0.6 : undefined}
        armL={arrived ? {a: 40, e: 30} : 'rest'}
        armR={arrived && t < l1.start + 1.0 ? 'offer' : 'rest'}
        bodyTilt={arrived && curId === 's01_01' ? -6 : 0}
        frame={f}
        seed={2}
      />
    </Camera>
  );
};

export const Scene01Offer: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s01_offer', f);
  const l3 = k.L('s01_03');
  const l4 = k.L('s01_04');
  const frozen = k.t >= l4.start - 0.45;
  const freezeFrame = Math.round((l4.start - 0.5) * 30);
  return (
    <Scene
      overlay={
        <>
          {k.curId === 's01_03' && <SpeedLines opacity={0.8} cx={960} cy={480} />}
          <Reaction text="WHAT?!" t={k.t - l3.start - 0.1} x={1500} y={260} color="#ffd84a" size={130} rot={8} dur={1.4} />
          {frozen && <AbsoluteFill style={{backdropFilter: 'grayscale(0.8) contrast(1.1)', background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0 3px, rgba(0,0,0,0) 3px 9px)'}} />}
          <FreezeBorder on={frozen} />
          <Vignette strength={0.35} />
        </>
      }
    >
      {frozen ? (
        <Freeze frame={freezeFrame}>
          <OfferInner f={freezeFrame} />
        </Freeze>
      ) : (
        <OfferInner f={f} />
      )}
    </Scene>
  );
};

/* =========================================================== SCENE 2 — THE GIRL WHO NEVER NOTICED ME */
const Students: React.FC<{f: number; scroll: number; y: number; s: number; n: number; seed: number; part?: number}> = ({f, scroll, y, s, n, seed, part = 0}) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const dir = i % 2 ? 1 : -1;
      const span = 2600;
      let x = ((i * 397 + seed * 131 + f * 3 * dir) % span + span) % span - 340 - scroll * 0.0;
      // students part to make way (for Emma's entrance)
      if (part > 0) x += (x < 960 ? -1 : 1) * part * 260;
      const phone = (i + seed) % 4 === 0;
      return (
        <Person
          key={i}
          look={extra(i + seed * 10, false, 'student')}
          x={x}
          y={y + (i % 3) * 14}
          s={s}
          walk={f * 0.35 + i}
          turn={dir * 0.5}
          lookX={dir * 0.6}
          expr={phone ? 'smile' : i % 3 === 0 ? 'laugh' : 'happy'}
          talk={i % 3 === 0 ? Math.abs(Math.sin(f * 0.4 + i)) * 0.5 : 0}
          armR={phone ? 'phone' : 'rest'}
          propR={phone ? 'phone' : 'none'}
          frame={f}
          seed={i + 20}
          dim={0.15}
        />
      );
    })}
  </g>
);

export const Scene02Hallway: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s02_hallway', f);
  const {t, curId, talk, L} = k;
  const l2 = L('s02_02');
  const l7 = L('s02_07');
  const emmaShot = curId === 's02_02' || curId === 's02_03';
  const girlsShot = curId === 's02_07' || curId === 's02_08';
  const rewind = ip(t, [0, 0.6], [1, 0]);
  // camera
  let cam = {zoom: 1.0, fx: 960, fy: 560};
  if (t < L('s02_01').start + 0.8) cam = {zoom: ip(t, [0, 2.2], [1.0, 1.35]), fx: ip(t, [0, 2.2], [1200, 760]), fy: 560};
  else if (curId === 's02_01') cam = {zoom: 1.6, fx: 760, fy: 520};
  else if (emmaShot) cam = {zoom: ip(t, [l2.start, l2.start + 3], [1.15, 1.5], linear), fx: 1300, fy: 520};
  else if (curId === 's02_04' || curId === 's02_05' || curId === 's02_06') cam = {zoom: 1.75, fx: 800, fy: 500};
  else if (girlsShot) cam = {zoom: 1.8, fx: 1340, fy: 500};
  else cam = {zoom: ip(t, [L('s02_09').start, L('s02_09').end], [1.6, 2.3]), fx: 760, fy: 420};
  const noahX = 760;
  const jakeIn = t >= L('s02_04').start - 0.1;
  const jakeX = jakeIn ? ip(t, [L('s02_04').start - 0.1, L('s02_04').start + 0.15], [520, 590], backOut) : -400;
  const nudge = curId === 's02_06' ? Math.max(0, Math.sin((t - L('s02_06').start) * 9)) : 0;
  const emmaWalk = ip(t, [l2.start - 0.2, L('s02_03').end], [1900, 1420], linear);
  const emmaX = t < l2.start - 0.2 ? 2400 : t < L('s02_04').start ? emmaWalk : 1420;
  return (
    <Scene
      overlay={
        <>
          {emmaShot && <Bloom opacity={ip(t, [l2.start, l2.start + 0.6], [0, 0.8])} />}
          {rewind > 0 && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 4px, rgba(0,0,0,0) 4px 12px)', opacity: rewind, backdropFilter: `hue-rotate(${rewind * 90}deg)`}} />}
          <Reaction text="?!" t={t - L('s02_09').start - 1.0} x={980} y={260} color="#4a7bff" size={140} rot={6} dur={1.6} />
          <Vignette strength={0.3} />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Hallway scroll={200 + t * 6} />
        <Students f={f} scroll={0} y={880} s={0.5} n={9} seed={1} part={emmaShot ? ip(t, [l2.start, l2.start + 1], [0, 1]) : 0} />
        {/* Mia + Emma */}
        <Person look={C.mia} x={emmaX + 220} y={890} s={0.56} expr={girlsShot && curId === 's02_07' ? 'smug' : 'happy'} talk={talk('mia')} turn={-0.4} lookX={girlsShot ? -0.6 : 0.3} walk={emmaX > 1440 ? f * 0.32 + 1 : undefined} armR={curId === 's02_07' ? 'point' : 'rest'} armL={curId === 's02_08' ? 'rest' : 'rest'} frame={f} seed={4} />
        <Person
          look={C.emma}
          x={emmaX}
          y={890}
          s={0.58}
          expr={curId === 's02_08' ? 'blush' : emmaShot ? 'smile' : 'smile'}
          talk={talk('emma')}
          turn={girlsShot ? 0.4 : -0.3}
          lookX={girlsShot ? (curId === 's02_08' ? 0.6 : -0.3) : -0.2}
          blush={curId === 's02_08' ? 1 : 0}
          walk={emmaX > 1440 ? f * 0.32 : undefined}
          armR={curId === 's02_08' ? {a: 55, e: 70} : emmaShot && t > L('s02_03').start ? 'wave' : 'rest'}
          propL="books"
          armL="hold"
          sway={emmaShot ? Math.sin(f * 0.12) * 1.6 : undefined}
          frame={f}
          seed={2}
        />
        {emmaShot && <Sparkles n={18} area={[emmaX - 260, 300, 520, 500]} seed="es" />}
        {/* Noah (+ Jake) */}
        <Person
          look={C.noah}
          x={noahX}
          y={890}
          s={0.58}
          expr={curId === 's02_05' ? 'nervous' : curId === 's02_09' ? 'curious' : curId === 's02_03' ? 'sad' : emmaShot || curId === 's02_04' ? 'love' : curId === 's02_01' ? 'smile' : 'neutral'}
          talk={talk('noah')}
          turn={0.4}
          lookX={emmaShot || curId === 's02_04' ? 0.8 : 0}
          blush={curId === 's02_05' || emmaShot ? 0.8 : 0}
          armR={curId === 's02_01' && t > L('s02_01').start + 1.0 ? 'wave' : curId === 's02_03' && t > L('s02_03').start + 1.8 ? {a: 60, e: -40} : curId === 's02_05' ? 'point' : curId === 's02_09' ? 'scratch' : 'rest'}
          sweat={curId === 's02_05'}
          bodyTilt={nudge * -6}
          frame={f}
          seed={1}
        />
        <Person
          look={C.jake}
          x={jakeX}
          y={892}
          s={0.58}
          expr={curId === 's02_06' ? 'smug' : 'smug'}
          talk={talk('jake')}
          turn={0.4}
          lookX={0.7}
          armR={curId === 's02_06' ? {a: 50 + nudge * 20, e: 90} : 'rest'}
          armL="hips"
          frame={f}
          seed={3}
        />
      </Camera>
    </Scene>
  );
};

/* =========================================================== SCENE 3 — THE UNEXPECTED REQUEST */
export const Scene03Request: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s03_request', f);
  const {t, curId, talk, L} = k;
  const walking = t < L('s03_03').start;
  const scroll = walking ? t * 60 : L('s03_03').start * 60;
  const nx = 820;
  const ex = 1120;
  const ny = 900;
  const s = 0.6;
  const emmaFace = faceY(ny, s);
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const shots: Record<string, Cam> = {
    s03_01: {zoom: 1.35, fx: 960, fy: 520},
    s03_02: {zoom: 2.2, fx: ex, fy: emmaFace + 60},
    s03_03: {zoom: 2.3, fx: nx, fy: emmaFace + 60},
    s03_04: {zoom: 1.7, fx: 1000, fy: 500},
    s03_05: {zoom: 2.2, fx: nx + 20, fy: emmaFace + 80},
    s03_06: {zoom: 2.7, fx: ex, fy: emmaFace + 40},
    s03_07: {zoom: 2.3, fx: nx, fy: emmaFace + 60},
    s03_08: {zoom: ip(t, [L('s03_08').start, L('s03_08').end], [2.5, 2.9]), fx: ex, fy: emmaFace + 40},
    s03_09: {zoom: 1.6, fx: 980, fy: 520},
    s03_10: {zoom: 2.4, fx: nx, fy: emmaFace + 60, shake: 3},
    s03_11: {zoom: 1.45, fx: 960, fy: 520},
  };
  const cam: Cam = t < L('s03_01').start ? {zoom: ip(t, [0, 1], [1.0, 1.2]), fx: 960, fy: 540} : shots[curId] ?? {zoom: 1.3, fx: 960, fy: 520};
  const invitationClose = curId === 's03_02' && t < L('s03_02').start + 1.5;
  const moneyClose = curId === 's03_04' && t > L('s03_04').start + 1.0;
  const emmaExpr =
    curId === 's03_02' ? 'angry' : curId === 's03_06' ? 'love' : curId === 's03_08' ? 'blush' : curId === 's03_09' ? 'smug' : curId === 's03_04' ? 'smile' : curId === 's03_11' ? 'happy' : 'smile';
  const noahExpr =
    curId === 's03_03' ? 'curious' : curId === 's03_05' ? 'nervous' : curId === 's03_07' ? 'curious' : curId === 's03_08' || curId === 's03_06' ? 'blush' : curId === 's03_10' ? 'determined' : curId === 's03_11' ? 'love' : 'neutral';
  return (
    <Scene
      overlay={
        <>
          {curId === 's03_08' && <Bloom opacity={0.7} />}
          <Reaction text="BA-DUMP!" t={t - L('s03_11').start - 1.0} x={1440} y={300} color="#ff4f9a" size={110} rot={-10} dur={1.6} />
          <Vignette strength={0.25} />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <Sidewalk scroll={scroll} />
        {/* passers-by */}
        {[0, 1, 2].map((i) => (
          <Person key={i} look={extra(60 + i)} x={((i * 900 - f * 4) % 2600 + 2600) % 2600 - 300} y={870} s={0.44} walk={f * 0.35 + i} turn={-0.5} lookX={-0.5} expr="smile" frame={f} seed={30 + i} dim={0.1} />
        ))}
        <Person
          look={C.noah}
          x={nx}
          y={ny}
          s={s}
          expr={noahExpr}
          talk={talk('noah')}
          turn={0.45}
          lookX={0.7}
          walk={walking ? f * 0.3 : undefined}
          armR={curId === 's03_05' ? 'handsUp' : curId === 's03_07' ? {a: 20, e: 150} : curId === 's03_10' ? 'fist' : 'rest'}
          armL={curId === 's03_05' ? 'handsUp' : 'rest'}
          blush={curId === 's03_08' || curId === 's03_06' || curId === 's03_11' ? 1 : 0}
          sweat={curId === 's03_05'}
          frame={f}
          seed={1}
        />
        <Person
          look={C.emma}
          x={ex}
          y={ny}
          s={s}
          expr={emmaExpr}
          talk={talk('emma')}
          turn={curId === 's03_08' ? 0.3 : -0.45}
          lookX={curId === 's03_08' ? 0.6 : -0.7}
          lookY={curId === 's03_08' ? 0.4 : 0}
          walk={walking ? f * 0.3 + 0.6 : undefined}
          armL={curId === 's03_01' || curId === 's03_02' ? 'offer' : curId === 's03_04' ? 'offer' : curId === 's03_06' ? 'clasp' : curId === 's03_09' ? 'hips' : 'rest'}
          propL={curId === 's03_01' || curId === 's03_02' ? 'invitation' : curId === 's03_04' ? 'money' : 'none'}
          armR={curId === 's03_06' ? 'clasp' : curId === 's03_09' ? 'hips' : curId === 's03_08' ? {a: 10, e: 140} : 'rest'}
          blush={curId === 's03_08' ? 1 : curId === 's03_06' ? 0.6 : 0}
          headTilt={curId === 's03_06' ? -10 : 0}
          frame={f}
          seed={2}
        />
        {curId === 's03_06' && <Sparkles n={14} area={[ex - 160, 260, 320, 300]} seed="pe" color="#fff6b0" />}
        {curId === 's03_11' && <FloatingHearts n={10} area={[nx - 220, 200, 440, 500]} seed="h3" />}
        {/* "brain says no / heart says yes" icons */}
        {curId === 's03_11' && (
          <g>
            <g transform={`translate(${nx - 240} 330) scale(${ip(t, [L('s03_11').start, L('s03_11').start + 0.25], [0, 1], backOut)})`}>
              <ellipse rx={70} ry={56} fill="#ffb6d0" stroke="#1a1220" strokeWidth={6} />
              <path d="M-40 -10 q20 -20 40 0 q20 20 40 0 M-40 20 q20 -20 40 0" stroke="#e8507a" strokeWidth={5} fill="none" />
              <path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="#e8304a" strokeWidth={14} strokeLinecap="round" />
            </g>
            <g transform={`translate(${nx + 240} 330) scale(${ip(t, [L('s03_11').start + 1.2, L('s03_11').start + 1.45], [0, 1], backOut) * (1 + Math.max(0, Math.sin(f * 0.5)) * 0.15)})`}>
              <path d="M0 50 C-90 -20 -50 -100 0 -50 C50 -100 90 -20 0 50 Z" fill="#ff4f9a" stroke="#1a1220" strokeWidth={6} />
              <path d="M-26 -4 L-6 18 L30 -24" stroke="#ffffff" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        )}
      </Camera>
      {/* insert close-ups: the wedding invitation and the money */}
      {invitationClose && (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#ffe0ee" />
          <Sparkles n={20} seed="inv" color="#ffffff" />
          <g transform={`translate(960 540) rotate(-4) scale(${ip(t, [L('s03_02').start, L('s03_02').start + 0.3], [0.8, 1], backOut)})`}>
            <rect x={-420} y={-280} width={840} height={560} rx={20} fill="#fff8fb" stroke="#1a1220" strokeWidth={10} />
            <rect x={-390} y={-250} width={780} height={500} rx={12} fill="none" stroke="#e8b4c8" strokeWidth={6} />
            {/* two linked rings + heart seal (no text) */}
            <circle cx={-60} cy={-40} r={80} fill="none" stroke="#f2c23a" strokeWidth={18} />
            <circle cx={60} cy={-40} r={80} fill="none" stroke="#f2c23a" strokeWidth={18} />
            <path d="M0 150 c-30 -36 -90 -6 -50 34 l50 44 l50 -44 c40 -40 -20 -70 -50 -34 Z" fill="#ff4f9a" stroke="#1a1220" strokeWidth={6} />
            {[-300, 300].map((cx) => (
              <g key={cx} transform={`translate(${cx} 120)`}>
                {[0, 1, 2, 3].map((i) => (
                  <circle key={i} cx={Math.cos(i * 1.57) * 26} cy={Math.sin(i * 1.57) * 26} r={20} fill="#ffb6d0" stroke="#1a1220" strokeWidth={3} />
                ))}
                <circle r={14} fill="#fff2b0" />
              </g>
            ))}
          </g>
        </g>
      )}
      {moneyClose && (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#e8fff0" />
          <g transform={`translate(960 540) rotate(6) scale(${ip(t, [L('s03_04').start + 1.0, L('s03_04').start + 1.3], [0.7, 1.05], backOut)})`}>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${i * 24} ${-i * 24}) rotate(${i * 3})`}>
                <rect x={-360} y={-170} width={720} height={340} rx={18} fill="#9ad8a0" stroke="#1a1220" strokeWidth={8} />
                <rect x={-320} y={-130} width={640} height={260} rx={10} fill="none" stroke="#3a8a4a" strokeWidth={5} />
                <circle r={90} fill="none" stroke="#3a8a4a" strokeWidth={8} />
              </g>
            ))}
          </g>
          <Sparkles n={14} seed="mo" color="#fff6b0" />
        </g>
      )}
    </Scene>
  );
};
