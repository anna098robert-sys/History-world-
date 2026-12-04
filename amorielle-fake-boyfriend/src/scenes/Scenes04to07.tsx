import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BakeryInterior, BanquetTable, Bokeh, CafeInterior, CafeTable, Chair, ClothingStore, DrinksTable, FlowerArch, FloatingHearts, Mall, Musician, Sparkles, Staircase, WeddingHall} from '../components/Env';
import {Bloom, Camera, Flash, Reaction, SpeedLines, Vignette} from '../components/FX';
import {extra, Person, WAITER} from '../components/Person';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {C, faceY, MemoryFrame, NOAH_TRY1, NOAH_TRY2, Scene} from './common';

/* =========================================================== SCENE 4 — THE TRAINING DAY */
export const Scene04Training: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s04_training', f);
  const {t, curId, talk, L} = k;
  const storeStart = 2.9;
  const bakeryStart = 16.3;
  const jakeStart = L('s04_13').start - 0.6;
  const loc = t < storeStart ? 'mall' : t < bakeryStart ? 'store' : t < jakeStart ? 'bakery' : 'jake';
  // ---- try-on montage: curtain open/close times
  const curtain = (() => {
    const opens = [3.2, 4.9, 7.0];
    const closes = [4.6, 6.7, 99];
    for (let i = 0; i < 3; i++) {
      if (t >= opens[i] - 0.3 && t < closes[i]) return {open: ip(t, [opens[i] - 0.3, opens[i]], [0, 1], easeOut), outfit: i};
      if (t >= closes[i] && t < (opens[i + 1] ?? 99) - 0.3) return {open: ip(t, [closes[i], closes[i] + 0.25], [1, 0]), outfit: i};
    }
    return {open: 0, outfit: 0};
  })();
  const outfit = curtain.outfit === 0 ? NOAH_TRY1 : curtain.outfit === 1 ? NOAH_TRY2 : C.noahSuit;
  const buzz = (curId === 's04_02' || curId === 's04_03') && t < (curId === 's04_02' ? L('s04_02').end + 0.4 : L('s04_03').end + 0.3);

  if (loc === 'mall') {
    return (
      <Scene overlay={<Vignette strength={0.25} />}>
        <Camera zoom={ip(t, [0, storeStart], [1.0, 1.25])} fx={ip(t, [0, storeStart], [900, 1000])} fy={540}>
          <Mall />
          {[0, 1, 2, 3, 4].map((i) => (
            <Person key={i} look={extra(80 + i)} x={((i * 520 + f * (i % 2 ? 3 : -3)) % 2400 + 2400) % 2400 - 240} y={880} s={0.45} walk={f * 0.35 + i} turn={i % 2 ? 0.5 : -0.5} lookX={i % 2 ? 0.5 : -0.5} expr="happy" armR={i === 2 ? 'hold' : 'rest'} propR={i === 2 ? 'cup' : 'none'} frame={f} seed={40 + i} dim={0.1} />
          ))}
          <Person look={C.noah} x={ip(t, [0, 1.4], [500, 860], easeOut)} y={920} s={0.58} walk={t < 1.4 ? f * 0.32 : undefined} expr={t > 1.2 ? 'nervous' : 'neutral'} turn={0.4} lookX={0.6} talk={talk('noah')} sweat={t > 1.4} frame={f} seed={1} />
          <Person look={C.emma} x={ip(t, [0, 1.4], [780, 1140], easeOut)} y={920} s={0.58} walk={t < 1.4 ? f * 0.32 + 1 : undefined} expr="happy" talk={talk('emma')} turn={-0.3} lookX={t > 1.2 ? -0.6 : 0.4} armR={t > 1.2 ? 'point' : 'rest'} armL={t < 1.4 ? 'reach' : 'hips'} frame={f} seed={2} />
        </Camera>
      </Scene>
    );
  }

  if (loc === 'store') {
    const reveal = curtain.outfit === 2;
    const fixHair = curId === 's04_06' || curId === 's04_07';
    const cam =
      curId === 's04_02' || curId === 's04_03' || (t < L('s04_04').start && t > storeStart)
        ? {zoom: 1.35, fx: 960, fy: 520}
        : curId === 's04_04'
          ? {zoom: 1.7, fx: 960, fy: 480}
          : curId === 's04_05'
            ? {zoom: 2.3, fx: 900, fy: faceY(900, 0.6) + 60}
            : fixHair
              ? {zoom: 2.0, fx: 1000, fy: 380}
              : {zoom: 1.4, fx: 960, fy: 520};
    return (
      <Scene
        overlay={
          <>
            {reveal && t < L('s04_04').end + 0.5 && <Bloom opacity={0.6} />}
            <Reaction text="NOPE" t={t - L('s04_02').start} x={1500} y={260} color="#ff5a5a" size={120} rot={10} dur={0.9} />
            <Reaction text="NOPE!!" t={t - L('s04_03').start} x={480} y={280} color="#ff5a5a" size={120} rot={-10} dur={1.0} />
            <Reaction text="WOW" t={t - L('s04_04').start - 0.2} x={1480} y={260} color="#ff6fb5" size={120} rot={8} dur={1.2} />
            {buzz && <AbsoluteFill style={{border: '16px solid #ffffff', boxShadow: 'inset 0 0 0 6px #1a1220'}} />}
            <Vignette strength={0.25} />
          </>
        }
      >
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <ClothingStore curtain={1 - curtain.open} />
          {/* Noah appears in the fitting room */}
          <Person
            look={outfit}
            x={fixHair || curId === 's04_05' ? 900 : 960}
            y={900}
            s={0.6}
            expr={curtain.outfit === 0 ? 'happy' : curtain.outfit === 1 ? 'smug' : curId === 's04_05' ? 'smug' : fixHair ? (curId === 's04_07' ? 'smile' : 'nervous') : 'blush'}
            talk={talk('noah')}
            turn={fixHair || curId === 's04_05' ? 0.4 : 0}
            lookX={fixHair ? 0.5 : 0}
            armR={curtain.outfit === 0 ? 'wave' : curtain.outfit === 1 ? 'hips' : curId === 's04_05' ? 'tie' : 'rest'}
            armL={curtain.outfit === 1 ? 'hips' : 'rest'}
            blush={reveal ? 0.8 : 0}
            sweat={curId === 's04_06'}
            headTilt={curId === 's04_06' ? -4 : 0}
            frame={f}
            seed={1}
          />
          {/* the curtain sits in front of Noah while closed */}
          {curtain.open < 1 && <ClothingStoreCurtain open={curtain.open} />}
          <Person
            look={C.emma}
            x={fixHair || curId === 's04_05' ? 1170 : 1420}
            y={910}
            s={0.6}
            expr={curId === 's04_02' || curId === 's04_03' ? 'angry' : curId === 's04_04' ? 'blush' : curId === 's04_07' ? 'laugh' : fixHair ? 'smile' : 'smile'}
            talk={talk('emma')}
            turn={-0.45}
            lookX={-0.7}
            blush={curId === 's04_04' ? 1 : curId === 's04_07' ? 0.6 : 0}
            armR={curId === 's04_02' || curId === 's04_03' ? 'cross' : curId === 's04_07' ? 'mouth' : 'rest'}
            armL={curId === 's04_02' || curId === 's04_03' ? 'cross' : fixHair ? {a: 95, e: 70 + Math.sin(f * 0.5) * 8} : 'rest'}
            propL={fixHair && curId === 's04_06' ? 'comb' : 'none'}
            frame={f}
            seed={2}
          />
          {reveal && curId === 's04_04' && <Sparkles n={18} area={[760, 200, 420, 600]} seed="suit" />}
        </Camera>
      </Scene>
    );
  }

  if (loc === 'bakery') {
    const imagine = curId === 's04_09' && t > L('s04_09').start + 0.6;
    const wipe = curId === 's04_11';
    const windowShot = curId === 's04_12' || (t > L('s04_11').end + 0.3 && t < jakeStart);
    const cam = windowShot
      ? {zoom: 1.5, fx: 1420, fy: 420}
      : wipe
        ? {zoom: ip(t, [L('s04_11').start, L('s04_11').end], [2.0, 2.5]), fx: 820, fy: 400}
        : curId === 's04_10'
          ? {zoom: 2.3, fx: 1000, fy: 420}
          : t < L('s04_08').start
            ? {zoom: 1.1, fx: 960, fy: 540}
            : {zoom: 1.55, fx: 840, fy: 480};
    const miaUp = windowShot ? ip(t, [L('s04_12').start - 0.5, L('s04_12').start - 0.1], [260, 0], backOut) : 260;
    return (
      <Scene
        overlay={
          <>
            {wipe && t > L('s04_11').start + 0.8 && <Bloom opacity={0.75} />}
            <Reaction text="BA-DUMP" t={t - L('s04_11').start - 1.0} x={560} y={240} color="#ff4f9a" size={110} rot={-8} dur={1.4} />
            {windowShot && <Reaction text="!!!" t={t - L('s04_12').start + 0.2} x={1500} y={170} color="#9a52e0" size={120} rot={6} dur={1.2} />}
            <Vignette strength={0.25} />
          </>
        }
      >
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
          <BakeryInterior />
          {/* Mia peeking through the shop window */}
          <g>
            <defs>
              <clipPath id="bakeryWindow">
                <rect x={1180} y={140} width={640} height={520} />
              </clipPath>
            </defs>
            <g clipPath="url(#bakeryWindow)">
              <Person look={C.mia} x={1450} y={890 + miaUp} s={0.55} bust expr={windowShot && t > L('s04_12').start + 1.3 ? 'happy' : 'shocked'} talk={talk('mia')} lookX={-0.7} turn={-0.3} armR={t > L('s04_12').start + 1.2 ? 'phone' : 'mouth'} propR={t > L('s04_12').start + 1.2 ? 'phone' : 'none'} frame={f} seed={4} />
              <rect x={1180} y={140} width={640} height={520} fill="rgba(200,235,255,0.25)" />
            </g>
          </g>
          {/* the couple at their table with chocolate cake */}
          <Chair x={600} y={930} s={1.05} c="#ff9ac8" />
          <Chair x={1100} y={930} s={1.05} c="#ff9ac8" flip />
          <Person look={C.noah} x={680} y={930} s={0.6} bust expr={wipe ? (t > L('s04_11').start + 0.8 ? 'blush' : 'curious') : curId === 's04_09' ? 'nervous' : curId === 's04_10' ? 'happy' : 'smile'} talk={talk('noah')} turn={0.45} lookX={0.7} armR="hold" propR="fork" blush={wipe && t > L('s04_11').start + 0.8 ? 1 : 0} sweat={curId === 's04_09'} frame={f} seed={1} />
          {/* chocolate smudge on Noah's cheek until Emma wipes it */}
          {!(wipe && t > L('s04_11').start + 1.4) && <ellipse cx={720} cy={faceY(930, 0.6) + 40} rx={10} ry={7} fill="#5a2e1a" />}
          <Person
            look={C.emma}
            x={1020}
            y={930}
            s={0.6}
            bust
            expr={curId === 's04_10' ? 'laugh' : wipe ? 'smile' : curId === 's04_08' ? 'smug' : 'smile'}
            talk={talk('emma')}
            turn={-0.45}
            lookX={-0.7}
            armL={wipe && t > L('s04_11').start + 0.6 ? {a: 92, e: 8} : 'hold'}
            propL={wipe ? 'none' : 'fork'}
            armR={curId === 's04_10' ? 'mouth' : 'rest'}
            blush={wipe ? 0.6 : 0}
            frame={f}
            seed={2}
          />
          <CafeTable x={850} y={1060} s={1.3} top="#ffffff" />
          {[760, 940].map((cx) => (
            <g key={cx} transform={`translate(${cx} 800)`}>
              <ellipse cx={0} cy={0} rx={70} ry={16} fill="#ffffff" stroke="#1a1220" strokeWidth={5} />
              <path d="M-40 -6 L40 -6 L30 -60 L-40 -40 Z" fill="#5a2e1a" stroke="#1a1220" strokeWidth={5} />
              <path d="M-40 -40 L30 -60" stroke="#ffb6d0" strokeWidth={8} />
              <circle cx={10} cy={-64} r={9} fill="#e8304a" stroke="#1a1220" strokeWidth={3} />
            </g>
          ))}
          {wipe && <FloatingHearts n={8} area={[600, 200, 500, 500]} seed="bk" />}
        </Camera>
        {/* imagination panel: the "runaway shopping cart" rescue */}
        {imagine && (
          <g>
            <rect x={0} y={0} width={1920} height={1080} fill="rgba(30,10,30,0.5)" />
            <g transform={`translate(960 500) scale(${ip(t, [L('s04_09').start + 0.6, L('s04_09').start + 0.9], [0.6, 1], backOut)}) rotate(-3)`}>
              <rect x={-620} y={-360} width={1240} height={720} rx={20} fill="#fff2d8" stroke="#ffffff" strokeWidth={16} />
              <MemoryFrame o={1}>
                <g transform="translate(-620 -360)">
                  <rect x={0} y={0} width={1240} height={720} fill="#cfe8ff" />
                  <rect x={0} y={520} width={1240} height={200} fill="#cfcfcf" />
                  {/* runaway cart */}
                  <g transform={`translate(${ip(t, [L('s04_09').start + 0.6, L('s04_09').end], [1300, 640], linear)} 560)`}>
                    <path d="M-120 -140 L120 -140 L100 0 L-100 0 Z" fill="none" stroke="#1a1220" strokeWidth={8} />
                    {[-80, -40, 0, 40, 80].map((gx) => (
                      <line key={gx} x1={gx} y1={-140} x2={gx * 0.85} y2={0} stroke="#1a1220" strokeWidth={4} />
                    ))}
                    <circle cx={-80} cy={30} r={20} fill="#1a1220" />
                    <circle cx={80} cy={30} r={20} fill="#1a1220" />
                    <path d="M120 -140 L170 -190" stroke="#1a1220" strokeWidth={8} />
                    {[0, 1, 2].map((i) => (
                      <line key={i} x1={140 + i * 20} y1={-100 + i * 30} x2={240 + i * 30} y2={-100 + i * 30} stroke="#1a1220" strokeWidth={5} />
                    ))}
                  </g>
                  {/* heroic Noah dives in */}
                  <Person look={C.noah} x={420} y={640} s={0.55} expr="determined" bodyTilt={-30} armR="point" armL="point" frame={f} seed={1} />
                  <Person look={C.emma} x={180} y={640} s={0.55} expr="shocked" armR="handsUp" armL="handsUp" frame={f} seed={2} />
                </g>
              </MemoryFrame>
            </g>
          </g>
        )}
      </Scene>
    );
  }

  // ---- Jake gets Mia's message
  return (
    <Scene overlay={<><Reaction text="HA!" t={t - L('s04_13').start} x={1400} y={260} color="#3aa35a" size={140} rot={8} dur={1.2} /><Vignette strength={0.25} /></>}>
      <Camera zoom={ip(t, [jakeStart, k.dur], [1.6, 1.9])} fx={900} fy={420} shake={t > L('s04_13').start && t < L('s04_13').start + 0.4 ? 6 : 0}>
        <CafeInterior />
        <Person look={C.jake} x={900} y={950} s={0.62} bust expr={t > L('s04_13').start ? 'laugh' : 'curious'} talk={talk('jake')} lookX={t > L('s04_13').start ? 0 : 0.4} lookY={t > L('s04_13').start ? 0 : 0.6} armR="phone" propR="phone" armL={t > L('s04_13').start ? 'fist' : 'rest'} frame={f} seed={3} />
        {/* notification bubble */}
        <g transform={`translate(1180 280) scale(${ip(t, [jakeStart + 0.1, jakeStart + 0.35], [0, 1], backOut)})`}>
          <rect x={-150} y={-60} width={300} height={120} rx={36} fill="#ffffff" stroke="#1a1220" strokeWidth={6} />
          <circle cx={-90} cy={0} r={34} fill="#9a52e0" stroke="#1a1220" strokeWidth={4} />
          <path d="M-20 -14 L110 -14 M-20 16 L70 16" stroke="#c9b8e0" strokeWidth={12} strokeLinecap="round" />
          <path d="M120 -60 c-10 -14 -30 -4 -20 10 l20 18 l20 -18 c10 -14 -10 -24 -20 -10 Z" fill="#ff4f9a" stroke="#1a1220" strokeWidth={3} />
        </g>
      </Camera>
    </Scene>
  );
};

/** Curtain drawn as a foreground layer for the fitting room. */
const ClothingStoreCurtain: React.FC<{open: number}> = ({open}) => {
  const w = 500 * (1 - open);
  return (
    <g transform="translate(700 900)">
      <path d={`M10 -710 L${10 + w} -710 L${10 + w} -20 L10 -20 Z`} fill="#c9446e" stroke="#1a1220" strokeWidth={6} />
      {new Array(Math.max(1, Math.floor(10 * (1 - open)))).fill(0).map((_, i) => (
        <line key={i} x1={20 + i * 50 * (1 - open)} y1={-700} x2={20 + i * 50 * (1 - open)} y2={-24} stroke="rgba(0,0,0,0.2)" strokeWidth={5} />
      ))}
    </g>
  );
};

/* =========================================================== SCENE 5 — THE WEDDING NIGHT */
const Dancers: React.FC<{f: number; y: number; s: number; xs: number[]; seed: number; dim?: number}> = ({f, y, s, xs, seed, dim = 0.15}) => (
  <g>
    {xs.map((x, i) => {
      const sw = Math.sin(f * 0.12 + i);
      return (
        <g key={i}>
          <Person look={extra(seed + i * 2, true)} x={x - 70 + sw * 16} y={y + (i % 2) * 20} s={s} turn={0.5} lookX={0.6} expr="happy" armR={{a: 70, e: 60}} bodyTilt={sw * 4} frame={f} seed={seed + i} dim={dim} />
          <Person look={extra(seed + i * 2 + 1, true)} x={x + 70 + sw * 16} y={y + (i % 2) * 20} s={s} turn={-0.5} lookX={-0.6} expr="smile" armL={{a: 70, e: 60}} bodyTilt={sw * 4} frame={f} seed={seed + i + 7} dim={dim} />
        </g>
      );
    })}
  </g>
);

export const Scene05Wedding: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s05_wedding', f);
  const {t, curId, talk, L} = k;
  const descendStart = L('s05_02').end + 0.1;
  const descendEnd = L('s05_03').start - 0.1;
  const emmaY = ip(t, [descendStart, descendEnd], [360, 880], linear);
  const emmaX = t < descendEnd ? 1440 : ip(t, [L('s05_04').start - 0.4, L('s05_04').start + 0.4], [1440, 1150], easeOut);
  const descending = t >= descendStart && t < descendEnd;
  const slowmo = descending || curId === 's05_03';
  let cam = {zoom: 1.0, fx: 960, fy: 540};
  if (t < L('s05_01').start) cam = {zoom: ip(t, [0, 3.5], [1.0, 1.15]), fx: ip(t, [0, 3.5], [700, 1100]), fy: 540};
  else if (curId === 's05_01') cam = {zoom: 1.3, fx: ip(t, [3.5, 5.6], [1100, 800]), fy: 560};
  else if (curId === 's05_02') cam = {zoom: 2.2, fx: 820, fy: faceY(900, 0.6) + 120};
  else if (descending) {
    const p = (t - descendStart) / (descendEnd - descendStart);
    cam = p < 0.55 ? {zoom: 1.9, fx: 1440, fy: emmaY - 280} : {zoom: 2.5, fx: 820, fy: faceY(900, 0.6) + 40};
  } else if (curId === 's05_03') cam = {zoom: ip(t, [L('s05_03').start, L('s05_03').end + 0.3], [2.6, 3.0]), fx: 820, fy: faceY(900, 0.6) + 40};
  else cam = {zoom: 1.65, fx: 990, fy: 470};
  return (
    <Scene
      bg="#3a2a4a"
      overlay={
        <>
          {slowmo && <Bloom opacity={0.8} />}
          {descending && <AbsoluteFill style={{background: 'linear-gradient(transparent 85%, rgba(0,0,0,0.6) 85%), linear-gradient(rgba(0,0,0,0.6) 15%, transparent 15%)'}} />}
          <Vignette strength={0.45} color="30,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <WeddingHall />
        <FlowerArch x={420} y={880} s={0.9} />
        {/* band */}
        <Musician x={180} y={880} s={0.7} kind="piano" f={f} />
        <Person look={extra(301, true)} x={300} y={880} s={0.45} expr="smile" armR={{a: 20, e: 130}} armL={{a: 30, e: 100}} frame={f} seed={50} dim={0.1} />
        <Musician x={300} y={880} s={0.5} kind="violin" f={f} />
        <Person look={extra(305, true)} x={560} y={880} s={0.45} expr="happy" armR={{a: 20, e: 60}} frame={f} seed={51} dim={0.1} />
        <Musician x={560} y={880} s={0.5} kind="cello" f={f} />
        <Staircase x={1440} y={880} s={0.9} />
        <BanquetTable x={1000} y={980} s={0.9} />
        <Dancers f={slowmo ? Math.floor(f / 3) * 3 * 0.35 : f} y={835} s={0.36} xs={[560, 1100]} seed={200} dim={0.3} />
        {/* waiter with a tray */}
        <Person look={WAITER} x={((f * 3) % 2400) - 200} y={930} s={0.5} walk={f * 0.3} turn={0.5} lookX={0.5} expr="smile" armR={{a: 70, e: 110}} propR="glass" frame={f} seed={60} />
        {/* Noah waiting at the foot of the stairs */}
        <Person
          look={C.noahSuit}
          x={820}
          y={900}
          s={0.6}
          expr={curId === 's05_02' ? 'nervous' : descending || curId === 's05_03' ? 'love' : curId === 's05_04' ? 'blush' : curId === 's05_05' ? 'determined' : 'neutral'}
          talk={talk('noah')}
          turn={0.4}
          lookX={descending ? 0.8 : 0.6}
          lookY={descending ? -0.5 : 0}
          armR={curId === 's05_02' ? {a: 12, e: 138 + Math.sin(f * 0.5) * 8} : curId === 's05_05' ? {a: 35, e: 70} : 'rest'}
          blush={descending || curId === 's05_03' || curId === 's05_04' ? 1 : 0}
          sweat={curId === 's05_02'}
          frame={f}
          seed={1}
        />
        {/* Emma in her pink dress descending */}
        {t >= descendStart - 0.3 && (
          <Person
            look={C.emmaDress}
            x={emmaX}
            y={emmaY}
            s={0.58}
            expr={curId === 's05_04' ? 'smug' : curId === 's05_05' ? 'happy' : 'smile'}
            talk={talk('emma')}
            turn={curId === 's05_04' || curId === 's05_05' ? -0.45 : -0.15}
            lookX={-0.6}
            walk={descending ? f * 0.12 : undefined}
            armL={curId === 's05_04' ? {a: 70, e: 40} : 'clasp'}
            armR="clasp"
            propR={descending ? 'bouquet' : 'none'}
            sway={slowmo ? Math.sin(f * 0.06) * 1.8 : undefined}
            frame={f}
            seed={2}
          />
        )}
        {slowmo && <Sparkles n={24} area={[1100, 150, 700, 800]} seed="dress" color="#fff6d0" />}
        <Bokeh n={16} seed="wb" y0={100} y1={500} />
      </Camera>
    </Scene>
  );
};

/* =========================================================== SCENE 6 — THE EX RETURNS */
export const Scene06Ex: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s06_ex', f);
  const {t, curId, talk, L} = k;
  const doors = ip(t, [0.2, 0.7], [0, 1], easeOut);
  const enter = ip(t, [0.5, 2.6], [0, 1], easeOut);
  const dX = curId === 's06_06' ? ip(t, [L('s06_06').start + 0.6, L('s06_06').end + 0.5], [1240, 2100], easeIn) : ip(enter, [0, 1], [960, 1240]);
  const dY = ip(enter, [0, 1], [700, 920]);
  const dS = ip(enter, [0, 1], [0.38, 0.64]);
  const oX = curId === 's06_06' ? dX + 260 : ip(enter, [0, 1], [1060, 1500]);
  const oY = ip(enter, [0, 1], [700, 910]);
  const oS = ip(enter, [0, 1], [0.36, 0.6]);
  const nX = 520;
  const eX = 830;
  const holding = t >= L('s06_02').start;
  type Cam = {zoom: number; fx: number; fy: number; shake?: number};
  const shots: Record<string, Cam> = {
    s06_01: {zoom: 1.9, fx: 1240, fy: faceY(920, 0.64, C.daniel) + 140},
    s06_02: {zoom: 1.7, fx: 680, fy: 470},
    s06_03: {zoom: 2.5, fx: 1250, fy: faceY(920, 0.64, C.daniel) + 60},
    s06_04: {zoom: 1.8, fx: 680, fy: 450},
    s06_05: {zoom: 2.4, fx: 1480, fy: faceY(910, 0.6) + 70},
    s06_06: {zoom: 1.3, fx: 1100, fy: 520},
  };
  const cam: Cam = t < L('s06_01').start ? {zoom: ip(t, [0, 1.9], [1.0, 1.15]), fx: 960, fy: 520, shake: t < 0.8 ? 4 : 0} : shots[curId] ?? {zoom: 1.2, fx: 960, fy: 540};
  const guestsTurn = t > 0.6;
  return (
    <Scene
      bg="#3a2a4a"
      overlay={
        <>
          <Flash at={Math.round(0.25 * 30)} dur={8} color="#fff2d0" peak={0.6} />
          {curId === 's06_03' && <SpeedLines opacity={0.35} color="rgba(120,0,60,0.6)" cx={1250} cy={300} />}
          <Vignette strength={0.55} color="40,0,30" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake ?? 0}>
        <WeddingHall doorsOpen={doors} />
        {/* doors in the back wall */}
        <g transform="translate(960 880)">
          <rect x={-210} y={-580} width={420} height={580} fill="#5a3a2a" stroke="#1a1220" strokeWidth={6} />
          <g transform={`translate(-200 0) scale(${1 - doors * 0.85} 1)`}>
            <rect x={0} y={-560} width={200} height={560} fill="#8a5a3a" stroke="#1a1220" strokeWidth={6} />
            <rect x={30} y={-520} width={140} height={220} fill="none" stroke="#c9a24a" strokeWidth={5} />
          </g>
          <g transform={`translate(200 0) scale(${-(1 - doors * 0.85)} 1)`}>
            <rect x={0} y={-560} width={200} height={560} fill="#8a5a3a" stroke="#1a1220" strokeWidth={6} />
            <rect x={30} y={-520} width={140} height={220} fill="none" stroke="#c9a24a" strokeWidth={5} />
          </g>
          {doors > 0 && <rect x={-200 + 400 * 0} y={-560} width={400} height={560} fill="#fff2d0" opacity={doors * 0.7} style={{mixBlendMode: 'screen'}} />}
        </g>
        {/* guests turning toward the door */}
        {[200, 380, 1560, 1760].map((gx, i) => (
          <Person key={gx} look={extra(400 + i, true)} x={gx} y={890 + (i % 2) * 20} s={0.5} turn={guestsTurn ? (gx < 960 ? 0.6 : -0.6) : 0} lookX={guestsTurn ? (gx < 960 ? 0.8 : -0.8) : 0} expr={curId === 's06_03' ? 'shocked' : guestsTurn ? 'curious' : 'happy'} talk={curId === 's06_03' ? Math.abs(Math.sin(f * 0.6 + i)) * 0.4 : 0} armR={i === 1 ? 'mouth' : 'rest'} frame={f} seed={70 + i} dim={0.2} />
        ))}
        {/* Daniel + Olivia */}
        <Person look={C.olivia} x={oX} y={oY} s={oS} expr={curId === 's06_05' ? 'sad' : curId === 's06_03' || curId === 's06_04' ? 'nervous' : 'neutral'} talk={talk('olivia')} turn={-0.4} lookX={curId === 's06_04' ? -0.8 : curId === 's06_05' ? -0.4 : -0.3} walk={t < 2.6 || curId === 's06_06' ? f * 0.3 + 1 : undefined} armL={curId === 's06_05' ? 'reach' : 'clasp'} armR="clasp" frame={f} seed={6} />
        <Person
          look={C.daniel}
          x={dX}
          y={dY}
          s={dS}
          expr={curId === 's06_03' ? 'laugh' : curId === 's06_04' ? 'angry' : curId === 's06_06' ? 'angry' : 'smug'}
          talk={talk('daniel')}
          turn={curId === 's06_06' ? 0.5 : -0.4}
          lookX={curId === 's06_06' ? -0.9 : -0.7}
          walk={t < 2.6 || (curId === 's06_06' && t > L('s06_06').start + 0.6) ? f * 0.3 : undefined}
          armR={curId === 's06_03' ? 'point' : 'hips'}
          armL={curId === 's06_01' ? 'shrug' : 'rest'}
          flipX={false}
          frame={f}
          seed={5}
        />
        {/* Noah + Emma holding hands */}
        <Person
          look={C.noahSuit}
          x={nX}
          y={920}
          s={0.6}
          expr={curId === 's06_04' ? 'smug' : curId === 's06_02' ? 'nervous' : curId === 's06_03' ? 'sad' : 'nervous'}
          talk={talk('noah')}
          turn={0.4}
          lookX={0.8}
          armR={holding ? 'reach' : 'rest'}
          blush={curId === 's06_02' ? 0.9 : 0}
          sweat={curId === 's06_02' || curId === 's06_03'}
          frame={f}
          seed={1}
        />
        <Person
          look={C.emmaDress}
          x={eX}
          y={920}
          s={0.6}
          expr={curId === 's06_04' ? 'laugh' : curId === 's06_02' ? 'determined' : curId === 's06_06' ? 'angry' : 'determined'}
          talk={talk('emma')}
          turn={curId === 's06_04' ? -0.4 : 0.35}
          lookX={curId === 's06_04' ? -0.7 : 0.7}
          armL={holding ? 'reach' : 'clasp'}
          armR={curId === 's06_04' ? 'mouth' : 'rest'}
          frame={f}
          seed={2}
        />
        {holding && <circle cx={nX + 155} cy={920 - 0.6 * 360} r={18} fill="#ff6fae" opacity={0} />}
      </Camera>
    </Scene>
  );
};

/* =========================================================== SCENE 7 — THE SECRET MESSAGE */
export const Scene07Note: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s07_note', f);
  const {t, curId, talk, L} = k;
  const noteShot = t > L('s07_02').end + 0.1 && t < L('s07_04').start - 0.3;
  const girlsShot = curId === 's07_04' || curId === 's07_05';
  const oX = curId === 's07_02' ? ip(t, [L('s07_02').start - 0.2, L('s07_02').end], [1150, 1900], easeIn) : ip(t, [0.6, 1.6], [1700, 1150], easeOut);
  const unfold = ip(t, [L('s07_02').end + 0.1, L('s07_02').end + 0.8], [0, 1], easeOut);
  const confused = t > L('s07_03').start + 1.6;
  return (
    <Scene
      bg="#3a2a4a"
      overlay={
        <>
          {noteShot && <Vignette strength={0.7} color="20,0,20" />}
          <Reaction text="?" t={t - L('s07_03').start - 1.6} x={1450} y={250} color="#ffd84a" size={150} rot={10} dur={1.2} />
          <Vignette strength={0.5} color="30,0,30" />
        </>
      }
    >
      {!noteShot && !girlsShot && (
        <Camera zoom={curId === 's07_01' ? 1.7 : curId === 's07_02' ? 1.5 : 1.25} fx={curId === 's07_01' ? 1000 : 900} fy={curId === 's07_01' ? 460 : 500}>
          <WeddingHall />
          <Dancers f={f} y={900} s={0.42} xs={[1400, 1750]} seed={260} dim={0.35} />
          <DrinksTable x={700} y={1000} s={0.95} />
          <Person look={C.noahSuit} x={820} y={930} s={0.6} expr={curId === 's07_02' ? 'shocked' : curId === 's07_01' ? 'curious' : 'nervous'} talk={talk('noah')} turn={curId ? 0.4 : 0} lookX={curId ? 0.8 : Math.sin(f * 0.1) * 0.8} armR={curId === 's07_02' ? 'reach' : 'hold'} propR={curId === 's07_02' || t > L('s07_01').start + 2.6 ? 'note' : 'glass'} frame={f} seed={1} />
          {t > 0.6 && (
            <Person
              look={C.olivia}
              x={oX}
              y={925}
              s={0.58}
              expr={curId === 's07_01' ? 'determined' : 'neutral'}
              talk={talk('olivia')}
              turn={-0.45}
              lookX={curId === 's07_01' && t > L('s07_01').start + 2.4 ? 0.8 : -0.7}
              walk={t < 1.6 || curId === 's07_02' ? f * 0.32 : undefined}
              armL={curId === 's07_01' && t < L('s07_01').start + 2.6 ? 'offer' : 'clasp'}
              propL={curId === 's07_01' && t < L('s07_01').start + 2.6 ? 'note' : 'none'}
              armR={curId === 's07_01' ? {a: 15, e: 150} : 'clasp'}
              frame={f}
              seed={6}
            />
          )}
        </Camera>
      )}
      {noteShot && (
        <g>
          <rect x={0} y={0} width={1920} height={1080} fill="#2a1a2e" />
          <Bokeh n={22} seed="nb" />
          <g transform={`translate(960 500) rotate(-2) scale(${0.85 + unfold * 0.15})`}>
            <path d={`M-420 ${-260 * unfold} L420 ${-270 * unfold} L430 ${260 * unfold} L-410 ${270 * unfold} Z`} fill="#fff8e0" stroke="#1a1220" strokeWidth={8} />
            {unfold > 0.8 && (
              <g opacity={(unfold - 0.8) / 0.2}>
                <line x1={-380} y1={0} x2={380} y2={-4} stroke="#e8dcb8" strokeWidth={4} />
                <text x={0} y={-60} textAnchor="middle" fontFamily="GreatVibes" fontSize={96} fill="#3a2a5a">She didn't choose you</text>
                <text x={0} y={50} textAnchor="middle" fontFamily="GreatVibes" fontSize={96} fill="#3a2a5a">by accident.</text>
                <text x={0} y={170} textAnchor="middle" fontFamily="GreatVibes" fontSize={96} fill="#c9246e">Ask her why.</text>
                <text x={300} y={240} textAnchor="middle" fontFamily="GreatVibes" fontSize={56} fill="#3a2a5a">— O.</text>
              </g>
            )}
          </g>
          {/* Noah's reaction peeking from below */}
          {confused && (
            <g>
              <Person look={C.noahSuit} x={1560} y={1360} s={0.55} bust expr="curious" lookX={-0.5} lookY={-0.4} turn={-0.3} frame={f} seed={1} />
            </g>
          )}
        </g>
      )}
      {girlsShot && (
        <Camera zoom={1.9} fx={980} fy={440}>
          <WeddingHall />
          {/* Noah far in the background, looking at the note */}
          <Person look={C.noahSuit} x={300} y={820} s={0.36} expr="curious" lookY={0.6} armR="hold" propR="note" frame={f} seed={1} dim={0.3} />
          <Person look={C.mia} x={820} y={900} s={0.6} expr="curious" talk={talk('mia')} turn={0.4} lookX={0.7} armR={{a: 20, e: 150}} frame={f} seed={4} />
          {/* Mia's party look is her signature lavender style */}
          <Person look={C.emmaDress} x={1130} y={905} s={0.6} expr={curId === 's07_05' ? 'sad' : 'nervous'} talk={talk('emma')} turn={-0.4} lookX={curId === 's07_05' ? -0.9 : -0.6} lookY={curId === 's07_05' ? 0 : 0.3} armL="clasp" armR="clasp" blush={0.5} frame={f} seed={2} />
        </Camera>
      )}
    </Scene>
  );
};
