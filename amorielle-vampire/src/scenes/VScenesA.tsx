import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {FloatingHearts, Hallway, LakeStreet, Sparkles} from '../components/Env';
import {Bloom, Camera, Flash, FreezeBorder, SpeedLines, Vignette} from '../components/FX';
import {extra, Person} from '../components/Person';
import {Archive, Bats, ClockTower, Dark, Library, LibraryDesk, OldPhoto, Rooftop, SchoolDusk, VendingCorner} from '../components/VEnv';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, EMMA_1926, faceY, GRANDPA_1926, MemoryFrame, MiaShadow, Scene} from './common';

const PINK = '#ff4fa8';

/* ============================================================ S01 — HOOK */
const HookInner: React.FC<{f: number}> = ({f}) => {
  const k = useSceneClock('s01_hook', f);
  const {t, curId, L} = k;
  const v2 = L('v02');
  const jakeShot = curId === 'v02' && t > v2.start + 1.5;
  const eFace = faceY(960, 0.66);
  let cam = {zoom: 1.2, fx: 960, fy: 540, shake: 2};
  if (curId === '' || curId === 'v01') cam = {zoom: ip(t, [0, L('v01').end], [1.1, 1.9], linear), fx: 960, fy: ip(t, [0, L('v01').end], [520, eFace + 140]), shake: 1};
  else if (curId === 'v02' && !jakeShot) cam = {zoom: 1.35, fx: 900, fy: 520, shake: 2};
  else if (jakeShot) cam = {zoom: 2.4, fx: 1640, fy: 330, shake: 1};
  else cam = {zoom: ip(t, [L('v03').start, L('v03').start + 0.4], [1.8, 2.8], easeOut), fx: 700, fy: faceY(980, 0.6) + 40, shake: 3};
  return (
    <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake}>
      <Rooftop />
      {/* Jake on the water-tower ladder, aiming */}
      <Person look={C.jake} x={1640} y={640} s={0.42} expr="determined" turn={-0.4} lookX={-0.8} armR={{a: 85, e: -10}} propR="crossbow" armL={{a: 60, e: 40}} frame={f} seed={3} flipX />
      <circle cx={1440} cy={505} r={26} fill="#dfe8ff" opacity={0.4 + 0.4 * Math.sin(f * 0.4)} />
      {/* Noah behind Emma */}
      <Person look={C.noah} x={700} y={980} s={0.6} expr="shocked" turn={0.4} lookX={0.8} sweat armL="handsUp" armR={{a: 30, e: 120}} frame={f} seed={1} />
      {/* Emma, protecting him */}
      <Person look={C.emma} x={1000} y={960} s={0.66} expr="determined" turn={0.2} lookX={0.6} armL={{a: 80, e: 4}} armR={{a: 80, e: 4}} eyeGlow={PINK} fangs aura="#ff5fb0" sway={Math.sin(f * 0.25) * 2.2} frame={f} seed={2} />
      <Bats t={t - 0.3} x0={1500} y0={300} spread={900} dir={-1} seed="hb" />
    </Camera>
  );
};

export const S01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s01_hook', f);
  const freezeAt = k.L('v03').start + 2.4;
  const frozen = k.t >= freezeAt;
  const ff = Math.round(freezeAt * 30) - 1;
  return (
    <Scene
      overlay={
        <>
          <Flash at={0} dur={6} color="#000" peak={1} />
          {frozen && <AbsoluteFill style={{backdropFilter: 'grayscale(0.85) contrast(1.15)', background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 3px, rgba(0,0,0,0) 3px 9px)'}} />}
          <FreezeBorder on={frozen} />
          <Vignette strength={0.6} color="10,0,30" />
        </>
      }
    >
      {frozen ? (
        <Freeze frame={ff}>
          <HookInner f={ff} />
        </Freeze>
      ) : (
        <HookInner f={f} />
      )}
    </Scene>
  );
};

/* ============================================================ S02 — MEET THE CRUSH */
export const S02Meet: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s02_meet', f);
  const {t, curId, talk, L} = k;
  const rewind = ip(t, [0, 0.8], [1, 0]);
  const duskShot = t >= L('v05').start - 0.2 && t < L('v05b').start - 0.1;
  const hallShot = t < L('v05').start - 0.2;
  const entrance = L('v05b').start + 2.4; // doors swing open
  const emmaArrive = L('l06').start - 0.5;
  const emmaX = t < entrance ? 2400 : ip(t, [entrance, emmaArrive], [1800, 1180], easeOut);
  const emmaWalking = t >= entrance && t < emmaArrive;
  const nX = 760;
  const nY = 960;
  const catchT = L('l08').start - 0.3;
  const pencilsFly = t >= L('l07').start + 0.6 && t < catchT + 0.4;
  const jakeIn = t >= L('l12').start - 0.25;
  const brainFreeze = curId === 'v11';

  if (hallShot) {
    return (
      <Scene bg="#f6eedc" overlay={<>{rewind > 0 && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.18) 0 4px, rgba(0,0,0,0) 4px 12px)', opacity: rewind, backdropFilter: `hue-rotate(${rewind * 120}deg)`}} />}<Vignette strength={0.3} /></>}>
        <Camera zoom={ip(t, [0, L('v04').end], [1.15, 1.45])} fx={900} fy={520}>
          <Hallway scroll={300 + t * 20} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Person key={i} look={extra(700 + i, false, 'student')} x={((i * 420 + f * (i % 2 ? 4 : -4)) % 2600 + 2600) % 2600 - 340} y={880} s={0.52} walk={f * 0.35 + i} turn={i % 2 ? 0.5 : -0.5} lookX={i % 2 ? 0.6 : -0.6} expr="happy" talk={i % 3 === 0 ? Math.abs(Math.sin(f * 0.4 + i)) * 0.4 : 0} frame={f} seed={70 + i} />
          ))}
          {/* Noah waves… nobody waves back */}
          <Person look={C.noah} x={900} y={900} s={0.56} expr={t > L('v04').start + 2.6 ? 'nervous' : 'smile'} armR={t > L('v04').start + 1.2 ? {a: 140, e: -25 + Math.sin(f * 0.6) * 20} : 'rest'} turn={0} sweat={t > L('v04').start + 2.6} frame={f} seed={1} />
        </Camera>
      </Scene>
    );
  }

  if (duskShot) {
    const dusk = ip(t, [L('v05').start, L('v05').end], [0, 1], linear);
    return (
      <Scene overlay={<Vignette strength={0.35} color="20,0,30" />}>
        <Camera zoom={ip(t, [L('v05').start, L('v05').end], [1.0, 1.18])} fx={960} fy={460}>
          <SchoolDusk dusk={dusk} />
        </Camera>
      </Scene>
    );
  }

  // ---- inside the old library
  const flicker = t >= entrance && t < entrance + 1.2 ? 1 : 0;
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const fy = faceY(nY, 0.6);
  const shots: Record<string, Cam> = {
    v05b: {zoom: 1.15, fx: 960, fy: 520},
    l06: {zoom: 1.55, fx: 970, fy: 500},
    l07: {zoom: 2.1, fx: nX + 40, fy: fy + 90, shake: 3},
    l08: {zoom: 2.0, fx: 1020, fy: fy + 120},
    l09: {zoom: 2.5, fx: nX + 20, fy: fy + 50},
    l10: {zoom: ip(t, [L('l10').start, L('l10').end], [2.5, 2.9]), fx: 1170, fy: fy + 40},
    v11: {zoom: 2.2, fx: nX + 40, fy: fy + 60},
    l12: {zoom: 1.7, fx: 700, fy: 480},
    l13: {zoom: 1.9, fx: 720, fy: 470},
    l14: {zoom: 1.5, fx: 900, fy: 500},
  };
  let cam: Cam = shots[curId] ?? {zoom: 1.2, fx: 960, fy: 520};
  if (curId === 'v05b' && t > entrance - 0.4 && t < L('l06').start) cam = {zoom: ip(t, [entrance, emmaArrive], [1.3, 1.5]), fx: ip(t, [entrance, emmaArrive], [1500, 1100]), fy: 480};
  if (curId === 'l06' || (t >= emmaArrive && t < L('l06').start)) cam = shots.l06;
  if (curId === 'l08' && t < L('l08').start + 0.4) cam = {zoom: 3.4, fx: 1060, fy: 600};
  const emmaLook = curId === 'l14' ? 'shocked' : curId === 'l10' ? 'smug' : curId === 'l08' ? 'laugh' : 'smile';
  return (
    <Scene
      overlay={
        <>
          {emmaWalking && <Bloom opacity={0.5} color="255,150,210" />}
          {curId === 'l08' && t < L('l08').start + 0.4 && <SpeedLines opacity={0.6} cx={960} cy={540} color="rgba(255,200,230,0.8)" />}
          <Flash at={Math.round(entrance * 30)} dur={4} color="#000" peak={0.6} />
          <Vignette strength={0.5} color="20,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? (flicker ? 3 : 0)}>
        <Library flicker={flicker} />
        {/* other students at the back desk, turning to look */}
        {[1380, 1600].map((sx, i) => (
          <Person key={sx} look={extra(720 + i, false, 'student')} x={sx} y={900} s={0.42} bust expr={t > entrance ? 'shocked' : 'neutral'} turn={t > entrance ? -0.5 : 0} lookX={t > entrance ? -0.8 : 0} lookY={t > entrance ? 0 : 0.6} frame={f} seed={90 + i} dim={0.3} />
        ))}
        {/* Jake pops up from between the shelves */}
        {jakeIn && (
          <Person look={C.jake} x={ip(t, [L('l12').start - 0.25, L('l12').start], [380, 450], backOut)} y={ip(t, [L('l12').start - 0.25, L('l12').start], [1250, 960], backOut)} s={0.6} bust expr={curId === 'l14' && t > L('l14').end - 0.7 ? 'angry' : 'smug'} talk={talk('jake')} turn={0.45} lookX={curId === 'l14' && t > L('l14').end - 0.7 ? 1 : 0.6} armR={curId === 'l14' ? 'offer' : {a: 20, e: 150}} propR={curId === 'l14' ? 'gum' : 'none'} frame={f} seed={3} />
        )}
        {/* Noah at his desk */}
        <Person
          look={C.noah}
          x={nX}
          y={nY}
          s={0.6}
          bust
          expr={curId === 'l07' ? 'nervous' : curId === 'l09' ? 'curious' : brainFreeze || curId === 'l13' ? 'love' : emmaWalking || curId === 'l06' ? 'shocked' : 'neutral'}
          talk={talk('noah')}
          turn={t >= entrance ? 0.45 : 0}
          lookX={t >= entrance ? 0.8 : 0}
          lookY={t < entrance ? 0.6 : 0}
          blush={curId === 'l07' || brainFreeze || curId === 'l13' ? 1 : 0}
          sweat={curId === 'l07'}
          armR={curId === 'l07' ? 'handsUp' : 'hold'}
          armL={curId === 'l07' ? 'handsUp' : 'rest'}
          frame={f}
          seed={1}
        />
        {brainFreeze && (
          <g transform={`translate(${nX} ${fy - 210})`}>
            {/* "brain buffering" spinner */}
            {new Array(8).fill(0).map((_, i) => (
              <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2 + f * 0.25) * 46} cy={Math.sin((i / 8) * Math.PI * 2 + f * 0.25) * 46} r={8 - i * 0.6} fill="#ffffff" opacity={1 - i * 0.1} />
            ))}
          </g>
        )}
        {brainFreeze && <FloatingHearts n={10} area={[nX - 260, 150, 520, 500]} seed="nb" />}
        {/* Emma */}
        <Person
          look={C.emma}
          x={emmaX}
          y={960}
          s={0.6}
          bust={!emmaWalking}
          expr={emmaLook}
          talk={talk('emma')}
          turn={-0.45}
          lookX={curId === 'l14' ? -0.9 : -0.7}
          walk={emmaWalking ? f * 0.22 : undefined}
          armL={curId === 'l08' && t < L('l08').start + 0.6 ? {a: 70, e: 110} : curId === 'l14' ? 'mouth' : 'rest'}
          propL={curId === 'l08' && t < L('l08').start + 0.6 ? 'pencil' : 'none'}
          armR={curId === 'l14' ? 'mouth' : 'rest'}
          eyeGlow={curId === 'l10' && t > L('l10').start + 0.7 ? PINK : undefined}
          glowAmt={ip(t, [L('l10').start + 0.7, L('l10').start + 1.0, L('l10').end + 0.2, L('l10').end + 0.4], [0, 0.8, 0.8, 0])}
          bodyTilt={curId === 'l14' && t > L('l14').start + 1.0 ? 10 : 0}
          sway={emmaWalking ? Math.sin(f * 0.08) * 2.5 : undefined}
          frame={f}
          seed={2}
        />
        {emmaWalking && <Sparkles n={14} area={[emmaX - 220, 200, 440, 600]} seed="em" color="#ffe0f0" />}
        <LibraryDesk x={960} y={1000} w={1100} />
        {/* pencils scatter */}
        {pencilsFly &&
          [0, 1, 2, 3, 4].map((i) => {
            const p = ip(t, [L('l07').start + 0.6, L('l07').start + 1.6], [0, 1], easeOut);
            return <rect key={i} x={860 + i * 40 + p * (i - 2) * 120} y={930 - Math.sin(p * Math.PI) * (120 + i * 30) + p * 40} width={10} height={70} fill="#ffd84a" stroke="#1a1220" strokeWidth={3} transform={`rotate(${p * 360 * (i % 2 ? 1 : -1)} ${865 + i * 40} 960)`} />;
          })}
      </Camera>
    </Scene>
  );
};

/* ============================================================ S03 — STRANGE CLUES */
export const S03Clues: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s03_clues', f);
  const {t, curId, talk, L} = k;
  const shutter = L('v15').start + 4.0;
  const phoneClose = t >= shutter && t < L('v16').start + 1.4;
  const selfie = t < shutter + 0.01 || (curId === 'v16' && !phoneClose);
  const walkShot = curId === 'v17' || curId === 'l18' || curId === 'l19';
  const eatShot = curId === 'v20' || curId === 'l21' || curId === 'l22' || curId === 'l23' || (t > L('l19').end && t < L('v24').start - 1.6);
  const archive = t >= L('v24').start - 1.6;

  if (archive) {
    const a0 = L('v24').start - 1.6;
    const photoZoom = ip(t, [L('v24').start + 1.0, L('v24').end - 0.6], [0, 1], easeIn);
    return (
      <Scene bg="#1e1612" overlay={<><Vignette strength={0.7} color="10,0,10" /><Flash at={Math.round((L('v24').end - 0.4) * 30)} dur={6} color="#ff2a40" peak={0.25} /></>}>
        <Camera zoom={1 + photoZoom * 2.0} fx={ip(photoZoom, [0, 1], [960, 1000])} fy={ip(photoZoom, [0, 1], [560, 420])}>
          <Archive />
          {/* Mia's shadow on the wall — it smiles a second too late */}
          <MiaShadow x={1520} y={900} s={0.9} o={ip(t, [a0 + 1.0, a0 + 2.0], [0, 0.55])} eyes={t > L('v24').end - 0.6 ? 1 : 0} />
          <OldPhoto x={960} y={500} s={0.62} />
          <g transform="translate(960 500) scale(0.62)">
            <MemoryFrame o={1}>
              <rect x={-430} y={-290} width={860} height={580} fill="#e8dcc0" />
              {[-300, -150, 150, 300].map((px, i) => (
                <Person key={px} look={extra(760 + i)} x={px} y={280} s={0.5} bust expr="neutral" frame={0} seed={i} />
              ))}
              <Person look={EMMA_1926} x={-40} y={240} s={0.5} bust expr="smile" frame={0} seed={2} blink={0} />
              <Person look={GRANDPA_1926} x={70} y={250} s={0.5} bust expr="smile" frame={0} seed={1} blink={0} />
            </MemoryFrame>
            <rect x={-430} y={-290} width={860} height={580} fill="none" stroke="#5a3a1a" strokeWidth={6} />
            <text x={300} y={260} fontFamily="GreatVibes" fontSize={64} fill="#5a3a1a">1926</text>
          </g>
          {/* Noah blowing the dust off */}
          {photoZoom < 0.2 && <Person look={C.noah} x={400} y={1060} s={0.62} bust expr={t > L('v24').start + 0.8 ? 'shocked' : 'curious'} turn={0.5} lookX={0.8} armR={{a: 50, e: 60}} armL={{a: 20, e: 110}} frame={f} seed={1} />}
          {t < L('v24').start && (
            <g opacity={ip(t, [a0 + 0.8, a0 + 1.6], [0.8, 0])}>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <circle key={i} cx={720 + i * 60 + (t - a0) * 80} cy={480 + Math.sin(i) * 40} r={30 + i * 6} fill="#d8c8a8" opacity={0.4} />
              ))}
            </g>
          )}
        </Camera>
      </Scene>
    );
  }

  if (phoneClose) {
    return (
      <Scene bg="#140f24" overlay={<><Flash at={Math.round(shutter * 30)} dur={5} peak={0.9} /><Vignette strength={0.5} color="10,0,30" /></>}>
        <g transform="translate(960 540)">
          <rect x={-300} y={-500} width={600} height={1000} rx={60} fill="#14141c" stroke="#1a1220" strokeWidth={10} />
          <rect x={-270} y={-470} width={540} height={940} rx={44} fill="#2a2a4a" />
        </g>
        {/* the photo: just Noah, grinning next to empty air */}
        <defs>
          <clipPath id="phoneScreen">
            <rect x={690} y={70} width={540} height={940} rx={44} />
          </clipPath>
        </defs>
        <g clipPath="url(#phoneScreen)">
          <rect x={690} y={70} width={540} height={940} fill="#3a2a2e" />
          <g transform="translate(-300 0)">
            <Library />
          </g>
          <Person look={C.noah} x={860} y={1120} s={0.62} bust expr="happy" armR={{a: 150, e: 30}} frame={0} seed={1} blink={0} />
          {/* empty air where Emma should be, with her "peace sign" spot */}
          <rect x={690} y={70} width={540} height={940} fill="rgba(255,255,255,0.05)" />
        </g>
        {t > L('v16').start + 0.4 && <rect x={0} y={0} width={1920} height={1080} fill="rgba(0,0,0,0)" />}
      </Scene>
    );
  }

  if (selfie) {
    const lookBack = curId === 'v16';
    return (
      <Scene overlay={<Vignette strength={0.45} color="20,0,30" />}>
        <Camera zoom={lookBack ? 2.2 : 1.6} fx={lookBack ? 920 : 960} fy={lookBack ? 420 : 470}>
          <Library />
          <Person look={C.noah} x={820} y={980} s={0.62} bust expr={lookBack ? 'shocked' : 'happy'} turn={lookBack ? 0.45 : 0} lookX={lookBack ? 0.9 : 0} armR={lookBack ? 'rest' : 'phone'} propR={lookBack ? 'none' : 'phone'} sweat={lookBack} frame={f} seed={1} />
          <Person look={C.emma} x={1100} y={980} s={0.62} bust expr="smile" turn={lookBack ? -0.3 : 0} lookX={lookBack ? -0.6 : 0} armL={lookBack ? 'clasp' : 'wave'} headTilt={lookBack ? -10 : 6} frame={f} seed={2} />
        </Camera>
      </Scene>
    );
  }

  if (walkShot || (t > L('v16').end && t < L('v17').start)) {
    const brush = L('v17').start + 2.2;
    return (
      <Scene overlay={<Vignette strength={0.5} color="10,0,30" />}>
        <Camera zoom={curId === 'l19' ? 2.3 : curId === 'l18' ? 2.4 : t > brush - 0.4 ? 2.4 : 1.4} fx={curId === 'l19' ? 840 : curId === 'l18' ? 1110 : t > brush - 0.4 ? 980 : 980} fy={curId === 'l19' || curId === 'l18' ? 400 : t > brush - 0.4 ? 680 : 520}>
          <LakeStreet scroll={t < L('l18').start ? t * 60 : L('l18').start * 60} />
          <Person look={C.noah} x={840} y={920} s={0.62} expr={curId === 'l19' ? 'nervous' : t > brush ? 'shocked' : 'smile'} talk={talk('noah')} turn={0.4} lookX={0.7} walk={t < L('l18').start ? f * 0.28 : undefined} armR={t > brush - 0.4 && t < brush + 0.6 ? 'reach' : 'rest'} sweat={curId === 'l19'} blush={0.4} frame={f} seed={1} />
          <Person look={C.emma} x={1130} y={920} s={0.62} expr={curId === 'l18' ? 'nervous' : 'smile'} talk={talk('emma')} turn={-0.4} lookX={-0.6} walk={t < L('l18').start ? f * 0.28 + 0.5 : undefined} armL={t > brush - 0.4 && t < brush + 0.3 ? 'reach' : t >= brush + 0.3 ? 'clasp' : 'rest'} frame={f} seed={2} />
          {t > brush && t < brush + 2 && <Sparkles n={18} area={[880, 520, 260, 260]} seed="frost" color="#bfeaff" />}
        </Camera>
      </Scene>
    );
  }

  // ---- eating: she watches him, hungry
  const noodle = curId === 'l22' || curId === 'l23';
  return (
    <Scene overlay={<><Vignette strength={0.55} color="20,0,30" />{curId === 'l23' && <Bloom opacity={0.4} color="255,60,120" />}</>}>
      <Camera zoom={curId === 'l21' || curId === 'l23' ? 2.6 : curId === 'l22' ? 2.5 : 1.45} fx={curId === 'l21' || curId === 'l23' ? 1060 : curId === 'l22' ? 470 : 760} fy={curId === 'l21' || curId === 'l23' || curId === 'l22' ? faceY(900, 0.6) + 60 : 520}>
        <VendingCorner />
        <Person look={C.noah} x={460} y={900} s={0.6} bust expr={noodle ? 'shocked' : 'happy'} talk={talk('noah')} turn={0.45} lookX={0.7} armR="hold" propR="fork" frame={f} seed={1} />
        {noodle && <path d={`M${480} ${faceY(900, 0.6) + 66} q6 30 -4 60 q-8 24 4 40`} stroke="#f2d24a" strokeWidth={6} fill="none" />}
        <Person look={C.emma} x={1060} y={900} s={0.6} bust expr={curId === 'l23' ? 'smug' : 'smile'} talk={talk('emma')} turn={-0.45} lookX={-0.8} lookY={0.35} eyeGlow={curId === 'l21' || curId === 'l23' || curId === 'v20' ? PINK : undefined} glowAmt={curId === 'v20' ? ip(t, [L('v20').start + 2.4, L('v20').end], [0, 0.4]) : curId === 'l21' ? 0.6 : 1} frame={f} seed={2} />
        {/* untouched juice box + his spaghetti */}
        <rect x={560} y={760} width={680} height={24} rx={6} fill="#c9ced6" stroke="#1a1220" strokeWidth={5} />
        <g transform="translate(960 742)">
          <rect x={-22} y={-50} width={44} height={60} fill="#ff9ac8" stroke="#1a1220" strokeWidth={4} />
          <line x1={10} y1={-50} x2={20} y2={-80} stroke="#ffffff" strokeWidth={5} />
        </g>
        <g transform="translate(620 748)">
          <ellipse cx={0} cy={0} rx={60} ry={16} fill="#ffffff" stroke="#1a1220" strokeWidth={4} />
          <ellipse cx={0} cy={-8} rx={44} ry={12} fill="#f2d24a" />
          <circle cx={-10} cy={-14} r={8} fill="#d8402a" />
        </g>
      </Camera>
    </Scene>
  );
};

/* ============================================================ S04 — THE REVEAL */
export const S04Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s04_reveal', f);
  const {t, curId, talk, L} = k;
  const towerIn = L('v25').start + 3.4;
  const clang = L('l26').start - 0.7;
  const vamp = t >= L('l30').start - 0.5;
  const bong = L('l36').start + 4.6;
  const kiss = ip(t, [L('l36').end + 0.2, bong - 0.1], [0, 1], easeIn);
  const apart = t > bong;
  const ledgeY = 890;
  const eSit = t < L('l30').start - 0.6;
  const eX = eSit ? 1180 : 1080;
  const nX = t < clang ? ip(t, [towerIn, clang], [200, 560], linear) : 640;
  const sliding = t >= L('l31').start - 1.2 && t < L('l32').start;
  const nY = sliding ? ip(t, [L('l31').start - 1.2, L('l31').start - 0.2], [960, 1060], easeIn) : t >= L('l32').start ? 1060 : 960;
  const togetherX = t >= L('l32').start ? ip(t, [L('l32').start, L('l32').start + 1.2], [eX, 900], easeOut) : eX;
  const lean = kiss * 60;

  if (t < towerIn) {
    // dark hallway, phone flashlight
    return (
      <Scene overlay={<Vignette strength={0.7} color="0,0,10" />}>
        <Camera zoom={1.5} fx={ip(t, [0, towerIn], [700, 1100])} fy={520}>
          <Hallway scroll={800 + t * 40} />
          <rect x={-800} y={-800} width={3600} height={2800} fill="rgba(10,8,40,0.55)" />
          <Person look={C.noah} x={ip(t, [0, towerIn], [600, 1100])} y={900} s={0.58} expr="nervous" turn={0.45} lookX={0.8} walk={f * 0.2} armR={{a: 70, e: 20}} propR="flashlight" sweat frame={f} seed={1} />
          <Dark id="hallDark" x={ip(t, [0, towerIn], [900, 1400])} y={520} r={560} amt={0.85} />
          <Bats t={t - 3.6} x0={1600} y0={220} spread={700} dir={-1} seed="hall" s={0.8} />
        </Camera>
      </Scene>
    );
  }

  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const fyE = faceY(eSit ? 1060 : 960, 0.6);
  const fyN = faceY(nY, 0.6);
  const shots: Record<string, Cam> = {
    v25: {zoom: 1.1, fx: 900, fy: 520},
    l26: {zoom: 1.8, fx: 1050, fy: 560, shake: 4},
    l27: {zoom: 2.3, fx: nX + 30, fy: fyN + 80},
    l28: {zoom: 2.4, fx: eX, fy: fyE + 80},
    l29: {zoom: 1.8, fx: 880, fy: 560},
    l30: {zoom: ip(t, [L('l30').start, L('l30').end + 0.6], [2.0, 2.9]), fx: eX, fy: fyE + 50, shake: 2},
    l31: {zoom: 2.3, fx: nX + 30, fy: fyN + 80},
    l32: {zoom: 1.7, fx: 780, fy: 640},
    l33: {zoom: ip(t, [L('l33').start, L('l33').start + 0.25], [1.8, 2.8], easeOut), fx: nX + 30, fy: fyN + 60, shake: 5},
    l34: {zoom: 2.0, fx: 790, fy: 620},
    l35: {zoom: ip(t, [L('l35').start, L('l35').end], [2.5, 2.9]), fx: togetherX, fy: faceY(1060, 0.6) + 60},
    l36: {zoom: ip(t, [L('l36').start, bong], [2.4, 2.8]), fx: (nX + togetherX) / 2, fy: faceY(1060, 0.6) + 60},
  };
  let cam: Cam = shots[curId] ?? {zoom: 1.2, fx: 960, fy: 540};
  if (curId === 'v25' || (t >= L('v25').end && t < L('l26').start)) cam = {zoom: ip(t, [towerIn, clang], [1.05, 1.3]), fx: 960, fy: 560, shake: t > clang && t < clang + 0.4 ? 8 : 0};
  if (apart) cam = {zoom: 1.6, fx: 800, fy: 620, shake: ip(t, [bong, bong + 0.6], [10, 0])};
  return (
    <Scene
      overlay={
        <>
          {vamp && t < L('l31').start && <Bloom opacity={0.6} color="255,60,140" />}
          {curId === 'l33' && <SpeedLines opacity={0.6} cx={760} cy={480} />}
          {(curId === 'l35' || curId === 'l36') && <Bloom opacity={0.5} color="200,170,255" />}
          <Vignette strength={0.6} color="10,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <ClockTower />
        {/* bucket Noah steps on */}
        <g transform={`translate(560 960) rotate(${t > clang ? ip(t, [clang, clang + 0.3], [0, 70], easeOut) : 0})`}>
          <path d="M-40 -70 L40 -70 L30 0 L-30 0 Z" fill="#8a8f96" stroke="#1a1220" strokeWidth={5} />
          <path d="M-36 -70 Q0 -120 36 -70" stroke="#1a1220" strokeWidth={4} fill="none" />
        </g>
        {/* Emma: on the ledge, then standing revealed, then sitting beside him */}
        <Person
          look={C.emma}
          x={togetherX + (t >= L('l32').start ? -lean : 0)}
          y={eSit ? 1060 : t >= L('l32').start ? 1060 : 960}
          s={0.6}
          bust={eSit || t >= L('l32').start}
          expr={curId === 'l26' ? 'shocked' : curId === 'l28' ? 'nervous' : curId === 'l30' ? 'determined' : curId === 'l32' ? 'smile' : curId === 'l34' ? 'smug' : curId === 'l35' ? 'sad' : curId === 'l36' || kiss > 0 ? 'love' : apart ? 'laugh' : 'neutral'}
          talk={talk('emma')}
          turn={-0.45}
          lookX={-0.7}
          lookY={curId === 'l35' ? 0.5 : 0}
          armR={eSit && curId !== 'l26' ? {a: 20, e: 150} : curId === 'l28' ? 'offer' : 'rest'}
          propR={eSit || curId === 'l28' ? 'bloodbag' : 'none'}
          armL={curId === 'l30' ? {a: 60, e: 10} : 'clasp'}
          eyeGlow={vamp && t < L('l32').start ? PINK : curId === 'l36' || curId === 'l35' ? PINK : undefined}
          glowAmt={curId === 'l35' || curId === 'l36' ? 0.35 : ip(t, [L('l30').start - 0.5, L('l30').start], [0, 1])}
          fangs={vamp}
          aura={vamp && t < L('l32').start ? '#ff4fa8' : undefined}
          blush={curId === 'l36' || kiss > 0 ? 1 : curId === 'l28' ? 0.6 : 0}
          tears={curId === 'l35' ? 0.5 : 0}
          headTilt={kiss * -10}
          sway={vamp && t < L('l31').start ? Math.sin(f * 0.2) * 2.5 : undefined}
          frame={f}
          seed={2}
        />
        <Person
          look={C.noah}
          x={nX + lean}
          y={nY}
          s={0.6}
          bust={t >= L('l32').start}
          expr={curId === 'l27' ? 'curious' : curId === 'l29' || curId === 'l26' ? 'shocked' : curId === 'l30' || curId === 'l31' ? 'shocked' : curId === 'l33' ? 'shocked' : curId === 'l34' ? 'nervous' : curId === 'l36' || kiss > 0 ? 'blush' : apart ? 'laugh' : 'curious'}
          talk={talk('noah')}
          turn={0.45}
          lookX={0.75}
          armR={curId === 'l27' ? 'point' : curId === 'l29' ? 'handsUp' : curId === 'l34' ? 'chin' : 'rest'}
          armL={curId === 'l29' ? 'handsUp' : 'rest'}
          propR={t < towerIn + 2 ? 'flashlight' : 'none'}
          blush={curId === 'l36' || kiss > 0 ? 1 : 0}
          sweat={curId === 'l31' || curId === 'l33'}
          headTilt={kiss * 10}
          frame={f}
          seed={1}
        />
        <Bats t={t - (L('l30').start + 1.4)} x0={1180} y0={400} spread={1000} seed="rv" />
        <Bats t={t - (bong + 0.2)} x0={900} y0={300} spread={1200} n={24} seed="bong" />
        {(curId === 'l36' || kiss > 0) && !apart && <FloatingHearts n={8} area={[620, 300, 500, 400]} seed="h4" color="#ff9ac8" />}
      </Camera>
    </Scene>
  );
};
