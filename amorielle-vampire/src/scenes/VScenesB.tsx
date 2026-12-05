import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bedroom, FloatingHearts, Sparkles} from '../components/Env';
import {Bloom, Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {LogoCard} from '../components/Logo';
import {extra, Person} from '../components/Person';
import {Bats, Dark, PhoneMia, Rooftop, Stars} from '../components/VEnv';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, EMMA_1926, faceY, GRANDPA_1926, MemoryFrame, MiaShadow, Scene} from './common';

const PINK = '#ff4fa8';
const RED = '#ff2a40';

/* ============================================================ S05 — DANGER & TWIST */
export const S05Danger: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s05_danger', f);
  const {t, curId, talk, L} = k;
  const bolt = L('l38').start - 1.0;
  const miaReveal = L('l43').start - 1.4;
  const grab = L('l45').start + 3.2;
  const fight0 = L('l46').start;
  const fall = L('l46').start + 4.6;
  const caught = L('l46').start + 6.0;
  const sunrise = ip(t, [caught, L('l47').end + 1], [0, 0.7], linear);
  const noahGuard = t >= L('l41').start - 0.2;
  const inAir = t >= grab && t < caught + 0.3;
  const eX = 1060;
  const nX = noahGuard ? 820 : 800;

  // ---- aerial chase around the clock tower
  if (t >= grab + 0.6 && t < caught + 0.4) {
    const mx = ip(t, [grab + 0.6, fight0, fall], [900, 1000, 1100]) + Math.sin(t * 2) * 80;
    const my = ip(t, [grab + 0.6, fight0], [600, 380]) + Math.cos(t * 2.4) * 40;
    const eFly = t >= fight0 + 1.0;
    const ex = eFly ? ip(t, [fight0 + 1.0, fight0 + 2.4], [500, mx - 220]) + Math.sin(t * 3) * 40 : -400;
    const ey = eFly ? ip(t, [fight0 + 1.0, fight0 + 2.4], [1000, my + 40]) : 1200;
    const dropped = t >= fall;
    const nx = dropped ? ip(t, [fall, caught], [mx + 30, ex + 60]) : mx + 30;
    const ny = dropped ? ip(t, [fall, caught], [my + 400, ey + 420], easeIn) : my + 400;
    const clashFlash = [fight0 + 2.4, fight0 + 3.2].some((c) => t > c && t < c + 0.12);
    return (
      <Scene
        overlay={
          <>
            {clashFlash && <AbsoluteFill style={{background: 'rgba(255,255,255,0.5)'}} />}
            {dropped && <SpeedLines opacity={0.5} cx={960} cy={400} color="rgba(220,220,255,0.7)" />}
            <Flash at={Math.round((fight0 + 4.15) * 30)} dur={4} color="#dfe8ff" peak={0.7} />
            <Vignette strength={0.55} color="10,0,30" />
          </>
        }
      >
        <Camera zoom={1.25} fx={dropped ? nx : (mx + Math.max(ex, 0)) / 2 + 100} fy={dropped ? ny - 300 : my + 150} rot={Math.sin(t * 0.8) * 4} shake={clashFlash ? 14 : 3}>
          <rect x={-2000} y={-2000} width={6000} height={6000} fill="url(#moonSky)" />
          <Stars n={100} seed="air" y1={1400} />
          <circle cx={1300} cy={200} r={420} fill="url(#bigMoon)" />
          <circle cx={1300} cy={200} r={190} fill="#fff8e6" />
          {/* clock tower silhouette far below */}
          <g transform="translate(700 1500)">
            <rect x={-90} y={-600} width={180} height={900} fill="#120e26" />
            <path d="M-110 -600 L0 -760 L110 -600 Z" fill="#120e26" />
            <circle cx={0} cy={-470} r={60} fill="#3a3a6a" />
          </g>
          {/* glowing trails */}
          {new Array(6).fill(0).map((_, i) => (
            <circle key={`m${i}`} cx={mx - i * 30} cy={my - 200 + i * 6} r={40 - i * 5} fill="rgba(255,40,60,0.15)" />
          ))}
          {eFly && new Array(6).fill(0).map((_, i) => <circle key={`e${i}`} cx={ex - i * 30} cy={ey - 200 + i * 6} r={40 - i * 5} fill="rgba(255,90,180,0.15)" />)}
          <Person look={C.mia} x={mx} y={my} s={0.5} expr="smug" talk={talk('mia')} turn={0.3} lookX={eFly ? -0.8 : 0.3} armR={dropped ? 'handsUp' : {a: 40, e: 30}} armL={{a: 60, e: 40}} eyeGlow={RED} fangs aura="#ff2a40" sway={Math.sin(f * 0.4) * 3} frame={f} seed={4} />
          {eFly && <Person look={C.emma} x={ex} y={ey} s={0.5} expr="determined" talk={talk('emma')} turn={0.4} lookX={0.8} armR={{a: 80, e: 0}} armL={{a: 60, e: 20}} eyeGlow={PINK} fangs aura="#ff4fa8" sway={Math.sin(f * 0.4) * 3} bodyTilt={-20} frame={f} seed={2} />}
          <Person look={C.noah} x={nx} y={ny} s={0.5} expr="shocked" turn={0} armL="handsUp" armR="handsUp" bodyTilt={dropped ? Math.sin(t * 4) * 20 : Math.sin(t * 6) * 8} sweat frame={f} seed={1} />
          {/* Jake's silver bolt grazes Mia */}
          {t > fight0 + 4.0 && t < fight0 + 4.4 && <line x1={mx - 600} y1={my - 160} x2={mx - 10} y2={my - 210} stroke="#eef2ff" strokeWidth={10} strokeLinecap="round" />}
          {t > fight0 + 4.15 && t < fight0 + 4.8 && <Sparkles n={16} area={[mx - 80, my - 300, 160, 160]} seed="sp" color="#dfe8ff" />}
        </Camera>
      </Scene>
    );
  }

  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const fyE = faceY(960, 0.62);
  const shots: Record<string, Cam> = {
    v37: {zoom: 1.5, fx: 930, fy: 560},
    l38: {zoom: 2.3, fx: 1640, fy: 340},
    l39: {zoom: 2.3, fx: nX + 20, fy: fyE + 90, shake: 3},
    l40: {zoom: 2.2, fx: 1620, fy: 320},
    l41: {zoom: 1.7, fx: 940, fy: 520},
    l42: {zoom: 2.4, fx: 1620, fy: 320},
    l43: {zoom: ip(t, [L('l43').start, L('l43').end], [2.4, 2.8]), fx: 300, fy: faceY(880, 0.6) + 60},
    v44: {zoom: 2.6, fx: 300, fy: faceY(880, 0.6) + 50},
    l45: {zoom: ip(t, [L('l45').start, grab], [1.4, 1.8]), fx: ip(t, [L('l45').start, grab], [500, 750]), fy: 520},
    l47: {zoom: ip(t, [L('l47').start, L('l47').end], [2.0, 2.4]), fx: 400, fy: faceY(880, 0.6) + 80},
  };
  let cam: Cam = shots[curId] ?? {zoom: 1.4, fx: 940, fy: 540};
  if (t >= bolt && t < L('l38').start) cam = {zoom: 1.8, fx: 1060, fy: 500, shake: ip(t, [bolt, bolt + 0.5], [16, 0])};
  if (t >= L('l42').end && t < L('l43').start) cam = {zoom: ip(t, [L('l42').end, L('l43').start], [1.3, 2.0]), fx: ip(t, [L('l42').end, L('l43').start], [900, 320]), fy: 560};
  if (curId === 'l46' || (t >= caught && t < L('l47').start)) cam = {zoom: 1.6, fx: 880, fy: 560, shake: 4};
  if (t > L('l47').end) cam = {zoom: 1.3, fx: 1100, fy: 540};
  const miaRed = ip(t, [miaReveal, L('l43').start], [0, 1]);
  const miaVisible = t >= miaReveal - 0.4 && !(t > L('l47').end + 0.3);
  const miaX = curId === 'l45' ? ip(t, [L('l45').start, grab], [300, 700], easeIn) : t >= caught ? 360 : 300;
  const miaY = t >= caught ? 880 : 880;
  return (
    <Scene
      overlay={
        <>
          {miaVisible && t >= L('l43').start - 0.5 && t < grab && <Bloom opacity={0.45} color="255,30,60" />}
          {t >= caught && <AbsoluteFill style={{background: `rgba(255,190,140,${sunrise * 0.25})`}} />}
          <Vignette strength={0.6} color="10,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <Rooftop sunrise={sunrise} />
        {/* the bolt stuck in the door hut, an inch from Emma's head */}
        {t >= bolt && (
          <g transform="translate(410 620) rotate(-8)">
            <line x1={0} y1={0} x2={150} y2={0} stroke="#c9ced6" strokeWidth={8} />
            <path d="M150 -10 L174 0 L150 10 Z" fill="#eef2ff" />
            <circle cx={0} cy={0} r={30} fill="#dfe8ff" opacity={ip(t, [bolt, bolt + 0.6], [0.8, 0])} />
          </g>
        )}
        {/* Jake on the water tower ladder */}
        <Person look={C.jake} x={1630} y={640} s={0.42} expr={curId === 'l40' ? 'smug' : curId === 'l42' ? 'determined' : 'angry'} talk={talk('jake')} turn={-0.4} lookX={curId === 'l42' || t > L('l42').end ? -1 : -0.8} armR={{a: 85, e: -10}} propR="crossbow" armL={{a: 60, e: 40}} frame={f} seed={3} flipX />
        <circle cx={1605} cy={448} r={14} fill="#dfe8ff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f * 0.3))} />
        {/* Mia, unmasked at the rooftop door */}
        {miaVisible && t < grab && (
          <Person
            look={C.mia}
            x={miaX}
            y={miaY}
            s={0.6}
            expr={curId === 'v44' || curId === 'l43' || curId === 'l45' ? 'smug' : 'smile'}
            talk={talk('mia')}
            turn={0.4}
            lookX={0.8}
            walk={curId === 'l45' && t > L('l45').start ? f * 0.25 : undefined}
            armR={curId === 'l45' ? 'reach' : 'clasp'}
            armL="clasp"
            eyeGlow={RED}
            glowAmt={miaRed}
            fangs={t >= L('l43').start}
            aura={t >= L('l43').start ? '#ff2a40' : undefined}
            frame={f}
            seed={4}
          />
        )}
        {t >= caught && t <= L('l47').end + 0.3 && (
          <Person look={C.mia} x={360} y={880} s={0.6} expr="angry" talk={talk('mia')} turn={0.4} lookX={0.8} armL={{a: 25, e: 150}} armR="clasp" eyeGlow={RED} fangs aura="#ff2a40" sweat frame={f} seed={4} />
        )}
        {miaVisible && t < L('l43').start && <MiaShadow x={300} y={880} s={0.6} o={ip(t, [miaReveal - 0.4, miaReveal + 0.4], [0.9, 0])} eyes={1} />}
        {/* Noah + Emma */}
        {!inAir && (
          <Person
            look={C.noah}
            x={t >= caught ? 860 : nX}
            y={960}
            s={0.62}
            bust={t < bolt}
            expr={curId === 'v37' ? 'happy' : curId === 'l41' ? 'determined' : curId === 'l39' || curId === 'l43' || curId === 'v44' ? 'shocked' : curId === 'l45' ? 'nervous' : t >= caught ? 'shocked' : 'shocked'}
            talk={talk('noah')}
            turn={noahGuard && curId !== 'l43' && curId !== 'v44' ? 0.2 : curId === 'v44' || curId === 'l45' ? -0.5 : 0.4}
            lookX={curId === 'v44' || curId === 'l45' || curId === 'l43' ? -0.8 : 0.7}
            armL={curId === 'l41' ? {a: 80, e: 4} : 'rest'}
            armR={curId === 'l41' ? {a: 80, e: 4} : t < bolt ? {a: 20, e: 140} : 'rest'}
            sweat={t >= bolt}
            frame={f}
            seed={1}
          />
        )}
        {t < grab + 0.6 || t >= caught ? (
          <Person
            look={C.emma}
            x={t >= caught ? 1120 : eX}
            y={960}
            s={0.62}
            bust={t < bolt}
            expr={curId === 'v37' ? 'smile' : curId === 'l46' || t >= caught ? 'determined' : curId === 'l43' || curId === 'v44' ? 'shocked' : 'nervous'}
            talk={talk('emma')}
            turn={-0.4}
            lookX={curId === 'l43' || curId === 'v44' || t >= caught ? -0.9 : -0.6}
            eyeGlow={t >= bolt ? PINK : undefined}
            glowAmt={t >= caught ? 1 : 0.6}
            fangs={t >= bolt}
            aura={t >= caught ? '#ff4fa8' : undefined}
            armL={t >= caught ? {a: 70, e: 10} : 'clasp'}
            armR={t < bolt ? {a: 20, e: 140} : 'clasp'}
            frame={f}
            seed={2}
          />
        ) : null}
        {t < bolt && (
          <g>
            {/* bench + shared earbuds */}
            <rect x={650} y={900} width={600} height={40} rx={8} fill="#6a5a46" stroke="#1a1220" strokeWidth={5} />
            <path d={`M${nX + 40} ${faceY(960, 0.62) + 10} Q930 ${faceY(960, 0.62) + 160} ${eX - 40} ${faceY(960, 0.62) + 10}`} stroke="#ffffff" strokeWidth={3} fill="none" />
          </g>
        )}
        <Bats t={t - (L('l47').start + 3.6)} x0={360} y0={500} spread={1400} n={30} seed="swarm" s={1.2} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S06 — SUNRISE CONFESSION */
export const S06Ending: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s06_ending', f);
  const {t, curId, talk, L} = k;
  const flashback = t >= L('l51').start + 0.3 && t < L('l51').end;
  const loom = ip(t, [L('l51').start + 4.2, L('l51').end - 0.3], [0, 1]);
  const pullIn = ip(t, [0.2, 1.8], [0, 1], easeOut);
  const nX = 860;
  const eX = ip(pullIn, [0, 1], [1300, 1090]);
  const touch = ip(t, [L('l54').end, L('l54').end + 1.0], [0, 1], easeOut);
  const jakeShot = t >= L('l54').end + 1.6;
  const fy = faceY(960, 0.62);
  if (flashback) {
    const leaves = new Array(14).fill(0).map((_, i) => {
      const p = ((f * 0.006 + i / 14) % 1);
      return <ellipse key={i} cx={200 + ((i * 263) % 1500) + Math.sin(p * 8 + i) * 60} cy={-50 + p * 1150} rx={18} ry={10} fill={['#d8642a', '#e8a23a', '#b8402a'][i % 3]} transform={`rotate(${p * 400} ${200 + ((i * 263) % 1500)} ${-50 + p * 1150})`} />;
    });
    return (
      <Scene bg="#2a1e16" overlay={<><Vignette strength={0.7} color="40,20,0" /></>}>
        <MemoryFrame o={1}>
          <Camera zoom={ip(t, [L('l51').start, L('l51').end], [1.3, 1.6])} fx={960} fy={500}>
            <rect x={-500} y={-500} width={3000} height={2200} fill="#e8c890" />
            <rect x={-500} y={860} width={3000} height={600} fill="#a8783a" />
            {/* the old school building */}
            <rect x={200} y={260} width={1500} height={600} fill="#c9a07a" stroke="#1a1220" strokeWidth={6} />
            {new Array(8).fill(0).map((_, i) => <rect key={i} x={260 + i * 180} y={340} width={100} height={140} fill="#8a6a4a" stroke="#1a1220" strokeWidth={4} />)}
            <Person look={GRANDPA_1926} x={820} y={940} s={0.6} expr="laugh" talk={Math.abs(Math.sin(f * 0.3)) * 0.5} turn={0.45} lookX={0.7} frame={f} seed={1} />
            <Person look={EMMA_1926} x={1100} y={940} s={0.6} expr="happy" turn={-0.45} lookX={-0.7} armR="mouth" frame={f} seed={2} />
            {leaves}
            <MiaShadow x={1460} y={940} s={0.95} o={loom * 0.85} eyes={loom} />
          </Camera>
        </MemoryFrame>
        {loom > 0.3 && <rect x={0} y={0} width={1920} height={1080} fill="rgba(120,0,20,0.15)" opacity={loom} />}
      </Scene>
    );
  }
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const shots: Record<string, Cam> = {
    l48: {zoom: 1.7, fx: 980, fy: 560},
    l49: {zoom: 2.5, fx: nX + 20, fy: fy + 60},
    l50: {zoom: ip(t, [L('l50').start, L('l50').end], [2.6, 3.2]), fx: eX, fy: fy + 40},
    l51: {zoom: 2.4, fx: eX, fy: fy + 60},
    l52: {zoom: ip(t, [L('l52').start, L('l52').end], [2.5, 2.9]), fx: eX, fy: fy + 40},
    l53: {zoom: 2.6, fx: nX + 10, fy: fy + 50},
    l54: {zoom: 2.7, fx: eX, fy: fy + 40},
  };
  let cam: Cam = t < L('l48').start ? {zoom: 1.4, fx: 1100, fy: 560} : shots[curId] ?? {zoom: 2.2, fx: 980, fy: fy + 60};
  if (t >= L('l54').end) cam = {zoom: ip(t, [L('l54').end, L('l54').end + 1.6], [2.4, 1.6], easeOut), fx: ip(t, [L('l54').end, L('l54').end + 1.6], [975, 1050]), fy: ip(t, [L('l54').end, L('l54').end + 1.6], [fy + 60, 520])};
  if (curId === 'l50' && t < L('l50').start + 0.4) cam = {...cam, shake: 4};
  const lean = touch * 55;
  return (
    <Scene
      overlay={
        <>
          {(curId === 'l52' || curId === 'l54' || touch > 0) && <Bloom opacity={0.55} color="255,200,150" />}
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,200,140,0.1), rgba(255,150,120,0.05))', pointerEvents: 'none'}} />
          <Vignette strength={0.45} color="40,10,20" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <Rooftop sunrise={1} />
        {/* long cool shadow of the water tower where they hide from the sun */}
        <path d="M1500 860 L560 860 L360 1300 L1700 1300 Z" fill="rgba(40,30,80,0.45)" />
        {/* smoke from Emma's hand at the edge of the light */}
        {t < 2.2 && (
          <g opacity={ip(t, [0, 2.2], [1, 0])}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${eX + 120} ${700 - (t * 60 + i * 30)} q-14 -30 0 -60 q14 -30 0 -60`} stroke="#d8d0d8" strokeWidth={8} fill="none" opacity={0.6} />
            ))}
          </g>
        )}
        <Person look={C.jake} x={ip(t, [L('l54').end, L('l54').end + 0.2], [1550, 1450])} y={960} s={0.62} expr={curId === 'l56' && t > L('l56').end - 0.3 ? 'smug' : jakeShot ? 'nervous' : 'neutral'} talk={talk('jake')} turn={-0.4} lookX={-0.7} armR={jakeShot ? {a: 20, e: 150} : 'rest'} propR={jakeShot && t > L('l56').start + 1.4 ? 'gum' : 'none'} armL={{a: 15, e: 30}} propL="crossbow" frame={f} seed={3} dim={0.05} />
        <Person
          look={C.noah}
          x={nX + lean}
          y={960}
          s={0.62}
          expr={curId === 'l49' ? 'curious' : curId === 'l50' ? 'shocked' : curId === 'l53' ? 'sad' : touch > 0 ? (jakeShot ? 'laugh' : 'blush') : 'nervous'}
          talk={talk('noah')}
          turn={0.45}
          lookX={0.75}
          armR={t < 2.2 ? 'reach' : touch > 0 && !jakeShot ? 'reach' : 'rest'}
          blush={touch > 0 || curId === 'l53' ? 0.9 : 0.2}
          headTilt={touch * 12}
          sweat={curId === 'l50'}
          frame={f}
          seed={1}
        />
        <Person
          look={C.emma}
          x={eX - lean}
          y={960}
          s={0.62}
          expr={curId === 'l52' ? 'teary' : curId === 'l54' ? 'love' : curId === 'l50' ? 'sad' : touch > 0 ? (jakeShot && t > L('l56').end ? 'shocked' : jakeShot ? 'laugh' : 'love') : 'sad'}
          talk={talk('emma')}
          turn={-0.45}
          lookX={-0.75}
          tears={curId === 'l52' ? 0.8 : curId === 'l54' ? 0.4 : 0}
          blush={curId === 'l52' || curId === 'l54' || touch > 0 ? 1 : 0.3}
          armL={t < 2.2 ? {a: 40, e: 30} : touch > 0 && !jakeShot ? 'reach' : 'clasp'}
          armR={jakeShot && t > L('l56').end ? 'mouth' : 'clasp'}
          headTilt={touch * -12}
          frame={f}
          seed={2}
        />
        {touch > 0 && !jakeShot && <FloatingHearts n={10} area={[700, 200, 600, 500]} seed="h6" color="#ffb0d0" />}
        {(curId === 'l52' || curId === 'l54') && <Sparkles n={14} area={[800, 150, 500, 400]} seed="s6" color="#fff2c8" />}
      </Camera>
    </Scene>
  );
};

/* ============================================================ S07 — CLIFFHANGER */
export const S07Cliff: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s07_cliff', f);
  const {t, L} = k;
  const buzz = L('v57').start + 4.4;
  const phone = t >= buzz + 0.3 && t < buzz + 3.3;
  const windowShot = t >= buzz + 3.3;
  const black = t >= L('v57').start + 10.4;
  if (black) return <AbsoluteFill style={{background: '#000'}} />;
  if (phone) {
    return (
      <Scene bg="#06050e" overlay={<Vignette strength={0.7} color="0,0,0" />}>
        <rect x={0} y={0} width={1920} height={1080} fill="#06050e" />
        <PhoneMia x={960} y={560} s={ip(t, [buzz + 0.3, buzz + 3.3], [0.95, 1.05], linear)} show={ip(t, [buzz + 0.4, buzz + 0.8], [0, 1])} photo={ip(t, [buzz + 1.0, buzz + 1.6], [0, 1])} />
      </Scene>
    );
  }
  const turnT = ip(t, [buzz + 3.6, buzz + 5.8], [0, 1], easeIn);
  return (
    <Scene bg="#06050e" overlay={<Vignette strength={0.75} color="0,0,10" />}>
      <Camera zoom={windowShot ? ip(t, [buzz + 3.3, buzz + 6], [1.4, 2.2]) : ip(t, [0, buzz], [1.2, 1.5])} fx={windowShot ? 1300 : 700} fy={windowShot ? 360 : 520} shake={t > buzz && t < buzz + 0.3 ? 4 : 0}>
        <Bedroom who="noah" />
        <rect x={-800} y={-800} width={3600} height={2800} fill="rgba(10,10,40,0.62)" />
        {/* moonlit window: curtain moves, two red eyes outside */}
        <g>
          <rect x={1180} y={120} width={520} height={460} fill="#141236" />
          <circle cx={1560} cy={210} r={40} fill="#e8e6d0" opacity={0.7} />
          {windowShot && (
            <g opacity={ip(t, [buzz + 4.2, buzz + 5.2], [0, 1])}>
              <circle cx={1400} cy={330} r={60} fill="url(#redGlow)" />
              <circle cx={1500} cy={330} r={60} fill="url(#redGlow)" />
              <ellipse cx={1400} cy={330} rx={14} ry={9} fill="#ff2a40" />
              <ellipse cx={1500} cy={330} rx={14} ry={9} fill="#ff2a40" />
            </g>
          )}
          <path d={`M1160 100 Q${1240 + (windowShot ? Math.sin((t - buzz - 3.3) * 3) * 40 : 0)} 340 1180 600 L1140 600 Z`} fill="#2a55d6" opacity={0.9} />
        </g>
        {/* Noah lying in bed with his phone, then slowly turning to the window */}
        <g transform="translate(763 676) rotate(-80)">
          <Person look={C.noah} x={0} y={0} s={0.55} bust expr={t > buzz + 3.3 ? 'shocked' : t > buzz ? 'curious' : 'neutral'} lookX={windowShot ? 1 : 0.2} lookY={windowShot ? -0.3 : -0.4} armR="phone" propR="phone" sweat={windowShot} frame={f} seed={1} shadow={false} turn={turnT} />
        </g>
        <path d="M470 640 Q760 590 1050 650 L1050 780 L470 780 Z" fill="#3a5aa8" stroke="#1a1220" strokeWidth={6} />
        <Dark id="bedDark" x={windowShot ? 1440 : 600} y={windowShot ? 330 : 460} r={windowShot ? 700 : 520} amt={0.7} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S08 — OUTRO */
export const S08Outro: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s08_outro', f);
  const {t} = k;
  return (
    <AbsoluteFill style={{background: '#2a0a2a'}}>
      <LogoCard t={t} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <Bats t={t - 0.2} x0={960} y0={560} spread={1400} n={20} seed="logo" />
        <Bats t={t - (k.L('v59').start + 3.2)} x0={960} y0={700} spread={1200} n={14} seed="logo2" s={0.8} />
      </svg>
    </AbsoluteFill>
  );
};
