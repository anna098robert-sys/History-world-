import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Balcony, Bedroom, FloatingHearts, Hallway, LakeStreet, Sparkles} from '../components/Env';
import {Bloom, Camera, Flash, Reaction, SpeedLines, Vignette} from '../components/FX';
import {LogoCard} from '../components/Logo';
import {extra, Person} from '../components/Person';
import {PhoneChat} from '../components/Phone';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, faceY, MemoryFrame, Scene} from './common';

const NX = 900;
const EX = 1210;
const BY = 945;
const BS = 0.62;

/* =========================================================== SCENE 8 — THE TRUTH */
export const Scene08Truth: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s08_truth', f);
  const {t, curId, talk, L} = k;
  const flashback = t >= L('s08_03').start + 0.3 && t < L('s08_05').start - 0.1;
  const fbHelp = t >= L('s08_04').start + 0.4;
  const fy = faceY(BY, BS);
  type Cam = {zoom: number; fx: number; fy: number};
  const shots: Record<string, Cam> = {
    s08_01: {zoom: 1.7, fx: 1050, fy: fy + 160},
    s08_02: {zoom: ip(t, [L('s08_02').start, L('s08_02').end], [2.5, 2.8]), fx: EX - 10, fy: fy + 50},
    s08_03: {zoom: 2.6, fx: EX - 10, fy: fy + 50},
    s08_05: {zoom: ip(t, [L('s08_05').start, L('s08_05').end], [2.6, 3.0]), fx: EX - 10, fy: fy + 40},
    s08_06: {zoom: 2.9, fx: NX + 10, fy: fy + 40},
    s08_07: {zoom: ip(t, [L('s08_07').start, L('s08_07').end + 0.8], [2.8, 2.2]), fx: t > L('s08_07').end ? 1050 : EX - 10, fy: fy + 60},
  };
  const cam: Cam = t < L('s08_01').start ? {zoom: ip(t, [0, 3.3], [1.0, 1.4], linear), fx: ip(t, [0, 3.3], [1300, 1060]), fy: ip(t, [0, 3.3], [460, 520])} : shots[curId] ?? {zoom: 2.6, fx: EX, fy: fy + 50};
  const breeze = Math.sin(f * 0.05) * 1.4;
  return (
    <Scene
      bg="#120f33"
      overlay={
        <>
          <Bloom opacity={0.45} color="190,150,255" />
          {(curId === 's08_06' || curId === 's08_07') && <Bloom opacity={0.6} />}
          <Vignette strength={0.55} color="10,0,30" />
        </>
      }
    >
      {!flashback && (
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <Balcony />
          <Person
            look={C.noahSuit}
            x={NX}
            y={BY}
            s={BS}
            expr={curId === 's08_06' ? 'shocked' : curId === 's08_07' ? 'love' : curId === 's08_01' ? 'nervous' : 'sad'}
            talk={talk('noah')}
            turn={0.45}
            lookX={0.75}
            blush={curId === 's08_06' || curId === 's08_07' ? 1 : 0.3}
            armR={curId === 's08_01' ? {a: 20, e: 120} : 'rest'}
            sway={breeze}
            frame={f}
            seed={1}
          />
          <Person
            look={C.emmaDress}
            x={EX}
            y={BY}
            s={BS}
            expr={curId === 's08_02' ? 'sad' : curId === 's08_05' ? 'teary' : curId === 's08_07' ? 'smile' : curId === 's08_03' ? 'smile' : 'neutral'}
            talk={talk('emma')}
            turn={curId === 's08_02' ? 0.1 : -0.45}
            lookX={curId === 's08_02' ? -0.2 : -0.75}
            lookY={curId === 's08_02' ? 0.6 : 0}
            tears={curId === 's08_05' ? 0.7 : 0}
            blush={curId === 's08_05' || curId === 's08_07' ? 1 : 0.3}
            armL={curId === 's08_05' ? {a: 10, e: 150} : 'clasp'}
            armR="clasp"
            sway={breeze}
            frame={f}
            seed={2}
          />
          {curId === 's08_07' && t > L('s08_07').start + 1.8 && <FloatingHearts n={10} area={[NX - 200, 200, 640, 600]} seed="h8" color="#ff9ac8" />}
          {curId === 's08_07' && <Sparkles n={14} area={[NX - 300, 150, 800, 500]} seed="s8" color="#fff6d0" />}
        </Camera>
      )}
      {flashback && (
        <g>
          <MemoryFrame o={1}>
            <Camera zoom={fbHelp ? 1.9 : 1.6} fx={fbHelp ? 1000 : 960} fy={fbHelp ? 500 : 520}>
              <Hallway scroll={1400} />
              {[0, 1, 2, 3].map((i) => (
                <Person key={i} look={extra(500 + i, false, 'student')} x={((i * 560 + f * (fbHelp ? 1 : 5)) % 2400) - 200} y={880} s={0.55} walk={f * 0.35 + i} turn={0.5} lookX={0.6} expr="happy" frame={f} seed={80 + i} />
              ))}
              {/* falling books */}
              {!fbHelp &&
                [0, 1, 2].map((i) => {
                  const p = ip(t, [L('s08_03').start + 0.6 + i * 0.1, L('s08_03').start + 1.1 + i * 0.1], [0, 1], easeIn);
                  return <rect key={i} x={1080 + i * 50} y={560 + p * 300} width={90} height={26} fill={['#e85a5a', '#5a8ae8', '#f2c23a'][i]} stroke="#1a1220" strokeWidth={4} transform={`rotate(${p * (40 + i * 30)} ${1120 + i * 50} ${570 + p * 300})`} />;
                })}
              <Person look={C.emma} x={1180} y={890} s={0.6} expr={fbHelp ? 'blush' : 'shocked'} turn={-0.4} lookX={-0.6} lookY={fbHelp ? 0 : 0.6} blush={fbHelp ? 0.8 : 0} armL={fbHelp ? 'offer' : 'handsUp'} propL={fbHelp ? 'books' : 'none'} frame={f} seed={2} />
              {fbHelp && <Person look={C.noah} x={900} y={890} s={0.6} expr="smile" turn={0.45} lookX={0.7} armR="offer" frame={f} seed={1} />}
            </Camera>
          </MemoryFrame>
          {/* soft dreamy frame */}
          <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#fff4e0" strokeWidth={40} opacity={0.7} />
          <Sparkles n={18} seed="fb" color="#fff4e0" />
        </g>
      )}
      {flashback && <rect x={0} y={0} width={1920} height={1080} fill="url(#pinkGlow)" opacity={0.15} />}
    </Scene>
  );
};

/* =========================================================== SCENE 9 — THE INTERRUPTION */
export const Scene09Interrupt: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s09_interrupt', f);
  const {t, curId, talk, L} = k;
  const leaveStart = L('s09_04').end + 0.2;
  const doorOpen = t < leaveStart + 1.2 ? ip(t, [0, 0.5], [0, 1], easeOut) : ip(t, [leaveStart + 1.2, leaveStart + 1.6], [1, 0]);
  const dX = t < leaveStart ? ip(t, [0.4, 1.4], [20, 470], easeOut) : ip(t, [leaveStart, leaveStart + 1.2], [470, -60], easeIn);
  const holding = t >= L('s09_03').start + 0.3;
  const fy = faceY(BY, BS);
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const shots: Record<string, Cam> = {
    s09_01: {zoom: 1.7, fx: 560, fy: 480},
    s09_02: {zoom: 2.3, fx: 520, fy: faceY(BY, BS, C.daniel) + 80},
    s09_03: {zoom: ip(t, [L('s09_03').start, L('s09_03').end], [2.3, 2.7]), fx: EX - 40, fy: fy + 60},
    s09_04: {zoom: 2.9, fx: EX - 30, fy: fy + 50},
    s09_05: {zoom: 2.2, fx: NX + 40, fy: fy + 90},
    s09_06: {zoom: 1.9, fx: 1060, fy: fy + 140},
    s09_07: {zoom: 1.8, fx: 1060, fy: fy + 160},
  };
  let cam: Cam = t < L('s09_01').start ? {zoom: 1.3, fx: 700, fy: 500, shake: t < 0.4 ? 8 : 0} : shots[curId] ?? {zoom: 1.4, fx: 900, fy: 520};
  if (t > leaveStart && t < L('s09_05').start) cam = {zoom: 1.35, fx: 760, fy: 520};
  const lighter = t > L('s09_05').start;
  return (
    <Scene
      bg="#120f33"
      overlay={
        <>
          {!lighter && <AbsoluteFill style={{background: 'rgba(80,0,40,0.18)'}} />}
          {lighter && <Bloom opacity={0.4} />}
          <Reaction text="SLAM!" t={t - leaveStart - 1.4} x={480} y={260} color="#ffd84a" size={110} rot={-8} dur={1.0} />
          <Vignette strength={0.55} color="10,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <Balcony doorOpen={doorOpen} />
        {t < leaveStart + 1.3 && (
          <Person
            look={C.daniel}
            x={dX}
            y={BY}
            s={BS}
            expr={curId === 's09_04' || t > leaveStart ? 'shocked' : curId === 's09_03' ? 'angry' : 'smug'}
            talk={talk('daniel')}
            turn={t > leaveStart ? -0.6 : 0.45}
            lookX={t > leaveStart ? -0.7 : 0.7}
            walk={(t > 0.4 && t < 1.4) || t > leaveStart ? f * 0.3 : undefined}
            armR={curId === 's09_02' ? 'point' : 'cross'}
            armL="cross"
            frame={f}
            seed={5}
          />
        )}
        <Person
          look={C.noahSuit}
          x={NX}
          y={BY}
          s={BS}
          expr={curId === 's09_02' ? 'sad' : curId === 's09_03' || curId === 's09_04' ? 'blush' : curId === 's09_05' ? 'smug' : curId === 's09_07' ? 'laugh' : lighter ? 'happy' : 'nervous'}
          talk={talk('noah')}
          turn={curId === 's09_05' ? -0.2 : 0.45}
          lookX={curId === 's09_02' ? 0 : 0.7}
          lookY={curId === 's09_02' ? 0.6 : 0}
          armR={holding && !lighter ? 'reach' : curId === 's09_07' ? 'handsUp' : 'rest'}
          armL={curId === 's09_07' ? 'handsUp' : 'rest'}
          blush={curId === 's09_03' || curId === 's09_04' ? 1 : 0}
          bodyTilt={curId === 's09_06' ? ip(t, [L('s09_06').start, L('s09_06').start + 0.2, L('s09_06').start + 0.5], [0, -8, 0]) : 0}
          frame={f}
          seed={1}
        />
        <Person
          look={C.emmaDress}
          x={EX}
          y={BY}
          s={BS}
          expr={curId === 's09_03' || curId === 's09_04' ? 'determined' : curId === 's09_06' ? 'laugh' : curId === 's09_07' ? 'happy' : lighter ? 'smile' : 'sad'}
          talk={talk('emma')}
          turn={curId === 's09_03' || curId === 's09_04' ? -0.2 : -0.45}
          lookX={-0.7}
          armL={holding && !lighter ? 'reach' : curId === 's09_06' ? 'reach' : 'clasp'}
          armR={curId === 's09_06' ? 'mouth' : 'clasp'}
          frame={f}
          seed={2}
        />
      </Camera>
    </Scene>
  );
};

/* =========================================================== SCENE 10 — THE REAL DATE */
export const Scene10Date: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s10_date', f);
  const {t, curId, talk, L} = k;
  const stop = L('s10_02').start;
  const walking = t < stop;
  const scroll = walking ? t * 70 : stop * 70;
  const fw = ip(t, [L('s10_06').start + 1.0, k.dur], [0, 1], linear);
  const nX = 860;
  const eX = 1170;
  const gy = 900;
  const fy = faceY(gy, 0.62);
  type Cam = {zoom: number; fx: number; fy: number};
  const shots: Record<string, Cam> = {
    s10_01: {zoom: 1.6, fx: 1010, fy: fy + 160},
    s10_02: {zoom: 2.5, fx: nX + 10, fy: fy + 60},
    s10_03: {zoom: ip(t, [L('s10_03').start, L('s10_03').end], [1.8, 2.3]), fx: eX - 60, fy: fy + 110},
    s10_04: {zoom: 2.5, fx: nX + 10, fy: fy + 60},
    s10_05: {zoom: 2.9, fx: eX - 10, fy: fy + 40},
    s10_06: {zoom: ip(t, [L('s10_06').start, L('s10_06').end + 1.0], [2.2, 1.05], easeOut), fx: ip(t, [L('s10_06').start, L('s10_06').end + 1.0], [nX + 60, 960]), fy: ip(t, [L('s10_06').start, L('s10_06').end + 1.0], [fy + 80, 470])},
  };
  const cam: Cam = t < L('s10_01').start ? {zoom: ip(t, [0, 3.4], [1.0, 1.25]), fx: 1000, fy: 520} : shots[curId] ?? {zoom: 1.05, fx: 960, fy: 470};
  const turnTo = t >= L('s10_03').start;
  return (
    <Scene
      bg="#120f33"
      overlay={
        <>
          <Bloom opacity={turnTo ? 0.6 : 0.35} color="255,190,150" />
          {curId === 's10_06' && <Flash at={Math.round((L('s10_06').start + 1.0) * 30)} dur={5} color="#ffd1e6" peak={0.35} />}
          <Vignette strength={0.5} color="10,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <LakeStreet scroll={scroll} fireworks={fw} />
        <Person
          look={C.noahSuit}
          x={nX}
          y={gy}
          s={0.62}
          expr={curId === 's10_02' ? 'sad' : curId === 's10_04' ? 'curious' : curId === 's10_06' ? 'laugh' : curId === 's10_05' ? 'blush' : 'smile'}
          talk={talk('noah')}
          turn={0.45}
          lookX={0.7}
          walk={walking ? f * 0.28 : undefined}
          armR={walking || curId === 's10_06' ? 'reach' : 'rest'}
          blush={curId === 's10_05' || curId === 's10_06' ? 1 : 0.2}
          frame={f}
          seed={1}
        />
        <Person
          look={C.emmaDress}
          x={eX}
          y={gy}
          s={0.62}
          expr={curId === 's10_01' ? 'smile' : curId === 's10_03' ? 'smile' : curId === 's10_05' ? 'love' : curId === 's10_06' ? 'happy' : 'smile'}
          talk={talk('emma')}
          turn={-0.45}
          lookX={-0.7}
          walk={walking ? f * 0.28 + 0.5 : undefined}
          armL={walking || curId === 's10_06' ? 'reach' : 'clasp'}
          armR={turnTo && curId !== 's10_06' ? 'clasp' : 'rest'}
          blush={curId === 's10_05' ? 1 : curId === 's10_03' ? 0.6 : 0.2}
          headTilt={curId === 's10_05' ? -8 : 0}
          frame={f}
          seed={2}
        />
        {(curId === 's10_05' || curId === 's10_06') && <FloatingHearts n={14} area={[nX - 300, 150, 900, 700]} seed="h10" />}
        {curId === 's10_06' && <Sparkles n={18} area={[600, 100, 900, 400]} seed="s10" color="#fff6d0" />}
      </Camera>
    </Scene>
  );
};

/* =========================================================== SCENE 11 — THE FINAL TWIST */
export const Scene11Twist: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s11_twist', f);
  const {t, curId, talk, L} = k;
  const phoneShot = t >= L('s11_01').end && t < L('s11_02').start;
  const emmaRoom = t >= L('s11_03').end + 0.6;
  const logoStart = L('s11_04').end + 0.6;
  const fall = ip(t, [L('s11_03').start + 0.5, L('s11_03').start + 1.25], [0, 1], easeIn);
  const fallen = t > L('s11_03').start + 1.25;
  if (t >= logoStart) {
    return (
      <AbsoluteFill style={{background: '#ffd6ea'}}>
        <LogoCard t={t - logoStart} />
      </AbsoluteFill>
    );
  }
  if (emmaRoom) {
    return (
      <Scene overlay={<><Bloom opacity={0.6} /><Vignette strength={0.3} color="120,0,60" /></>}>
        <Camera zoom={ip(t, [L('s11_03').end + 0.6, logoStart], [1.5, 1.9])} fx={860} fy={460}>
          <Bedroom who="emma" />
          <Person look={C.emma} x={820} y={900} s={0.62} bust expr={t > L('s11_04').start - 0.2 ? 'love' : 'smile'} talk={talk('emma')} lookX={0.2} lookY={0.5} turn={0.1} armR="phone" propR="phone" armL="heart" blush={1} frame={f} seed={2} />
          {/* blanket over her lap */}
          <path d="M440 760 Q820 700 1200 760 L1200 1000 L440 1000 Z" fill="#ffb6d0" stroke="#1a1220" strokeWidth={6} />
          <FloatingHearts n={14} area={[520, 150, 700, 600]} seed="h11" />
        </Camera>
      </Scene>
    );
  }
  if (phoneShot) {
    const p0 = L('s11_01').end;
    return (
      <Scene bg="#ffe9d6" overlay={<Vignette strength={0.3} />}>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#morning)" />
        <PhoneChat x={960} y={560} s={0.98} show={ip(t, [p0 + 0.1, p0 + 0.4], [0, 1])} screenshot={ip(t, [p0 + 0.8, p0 + 1.2], [0, 1], backOut)} extra={ip(t, [p0 + 2.0, p0 + 2.3], [0, 1])} />
      </Scene>
    );
  }
  // Noah in bed (lying down), then sitting bolt upright, then falling out
  const sitting = t >= L('s11_02').start - 0.2;
  const cam = curId === 's11_02' || curId === 's11_03' ? {zoom: 2.0, fx: 520, fy: 430, shake: curId === 's11_03' && fallen ? 10 : 2} : {zoom: ip(t, [0, L('s11_01').end], [1.2, 1.55]), fx: 620, fy: 560, shake: 0};
  return (
    <Scene
      bg="#ffe9d6"
      overlay={
        <>
          {curId === 's11_02' && <SpeedLines opacity={0.7} cx={1000} cy={400} />}
          <Reaction text="THUD!" t={t - L('s11_03').start - 1.25} x={1400} y={300} color="#4a7bff" size={130} rot={10} dur={1.0} />
          <Vignette strength={0.25} />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake}>
        <Bedroom who="noah" />
        {!sitting ? (
          <g transform="translate(763 676) rotate(-80)">
            <Person look={C.noah} x={0} y={0} s={0.55} bust expr={t > L('s11_01').start ? 'curious' : 'smile'} lookX={0.4} lookY={-0.5} armR="phone" propR="phone" talk={0} frame={f} seed={1} shadow={false} />
          </g>
        ) : !fallen ? (
          <g transform={`translate(${520 + fall * 330} ${fall * 420}) rotate(${fall * 150} 0 400)`}>
            <Person look={C.noah} x={0} y={850} s={0.62} bust expr="shocked" talk={talk('noah')} armR="phone" propR="phone" armL="handsUp" sweat squash={curId === 's11_02' ? ip(t, [L('s11_02').start - 0.2, L('s11_02').start], [0.9, 1], backOut) : 1} frame={f} seed={1} />
          </g>
        ) : (
          // just his sneakers sticking up beside the bed
          <g transform="translate(860 880)">
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * 34} 0) rotate(${d * 8 + Math.sin(f * 0.6) * 4})`}>
                <rect x={-26} y={-180} width={52} height={170} rx={18} fill="#2c2f3e" stroke="#1a1220" strokeWidth={6} />
                <path d="M-30 -200 Q-34 -250 10 -252 Q44 -252 36 -200 Z" fill="#f4f4f8" stroke="#1a1220" strokeWidth={6} />
              </g>
            ))}
          </g>
        )}
        {/* blanket */}
        <path d={!sitting ? 'M470 640 Q760 590 1050 650 L1050 780 L470 780 Z' : 'M470 700 Q760 660 1050 700 L1050 780 L470 780 Z'} fill="#5a8ae8" stroke="#1a1220" strokeWidth={6} />
        {!sitting && t > L('s11_01').start - 0.3 && (
          <g transform={`translate(${600 + Math.sin(f * 2) * 4} 420)`} opacity={ip(t, [L('s11_01').start - 0.3, L('s11_01').start], [0, 1])}>
            <path d="M-40 -20 q-12 20 0 40 M-58 -34 q-18 34 0 68 M40 -20 q12 20 0 40 M58 -34 q18 34 0 68" stroke="#ff4f9a" strokeWidth={5} fill="none" />
          </g>
        )}
      </Camera>
    </Scene>
  );
};
