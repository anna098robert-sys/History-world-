import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character, cycle} from '../components/Character';
import {Edmontosaurus, Quetzalcoatlus, Triceratops, TRex} from '../components/Dinos';
import {Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {Dust, Fern, Fog, Jungle, Museum, Portal, Valley} from '../components/World';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {Frond, heroHand, headY, Scene} from './common';

/* ============================================================ S01 — HOOK */
export const S01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s01_hook', f);
  const {t, talk, L} = k;
  const snort = L('r02').start - 2.8;
  const roar = L('r02').start + 2.4;
  const hx = 820;
  const hy = 980;
  const hs = 0.62;
  const capFly = ip(t, [snort, snort + 0.4, snort + 1.1, snort + 1.3], [0, 170, 170, 0], easeOut);
  const catching = t > snort + 0.6 && t < snort + 1.4;
  const eyeOpen = ip(t, [L('r01').start + 1.2, L('r01').start + 1.6], [1, 0]);
  const toCam = t >= L('r02').start - 0.3 && t < roar - 0.2;
  const roaring = t >= roar - 0.3;
  let cam = {zoom: ip(t, [0, L('r01').start], [1.0, 1.25]), fx: 960, fy: 540, shake: 0};
  if (t >= L('r01').start && t < snort) cam = {zoom: ip(t, [L('r01').start, snort], [1.9, 2.2]), fx: hx + 160, fy: headY(hy, hs) + 20, shake: 0};
  if (t >= snort && !toCam && !roaring) cam = {zoom: 1.55, fx: hx + 100, fy: 620, shake: ip(t, [snort, snort + 0.4], [10, 0])};
  if (toCam) cam = {zoom: 2.6, fx: hx, fy: headY(hy, hs) + 30, shake: 0};
  if (roaring) cam = {zoom: ip(t, [roar - 0.3, roar + 0.3], [1.4, 1.9], easeOut), fx: 1380, fy: 420, shake: 22};
  return (
    <Scene overlay={<>{roaring && <SpeedLines opacity={0.55} cx={1100} cy={420} />}<Flash at={Math.round(roar * 30)} dur={6} peak={0.5} /><Flash at={0} dur={8} color="#000" peak={1} /><Vignette strength={0.65} color="10,20,10" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake}>
        <Jungle groundY={980} />
        {/* the T. rex looming in the ferns behind him */}
        <TRex x={1200} y={1120} s={1.15} frame={f} head={roaring ? -10 : 8} jaw={roaring ? ip(t, [roar - 0.3, roar], [0, 1]) : 0} lunge={roaring ? 0.6 : 0.2} angry={roaring} />
        {/* close eye shut while he whispers, then it opens */}
        {!roaring && t < snort && (
          <g transform="translate(1515 344)">
            <ellipse rx={30} ry={30 * (1 - eyeOpen) + 2} fill="none" />
          </g>
        )}
        <Fog y={900} o={0.5} seed="h" />
        <Character
          x={hx}
          y={hy}
          scale={hs}
          expression={roaring ? 'scream' : t > snort ? (catching ? 'shocked' : 'scared') : 'terrified'}
          talk={talk('hero')}
          lookX={toCam ? 0 : t > snort ? 0.9 : 0.4}
          lookY={toCam ? 0.1 : 0}
          armR={catching ? -150 : roaring ? -140 : 10}
          armL={roaring ? 140 : 20}
          capLift={capFly}
          shiver={roaring ? 6 : 2}
          sweat
          frame={f}
        />
        {/* foreground ferns he hides behind */}
        <Fern x={hx - 160} y={1160} s={1.5} c="#2a5a2a" rustle={t > snort && t < snort + 1 ? 1 : 0.2} />
        <Fern x={hx + 220} y={1180} s={1.4} c="#2e5e2a" />
        <Dust n={20} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S02 — THE MUSEUM */
export const S02Museum: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s02_museum', f);
  const {t, curId, talk, L} = k;
  const touch = L('r04').start + 2.4;
  const glow = ip(t, [touch + 0.5, touch + 1.2], [0, 1]);
  const portal = ip(t, [touch + 1.3, touch + 2.0], [0, 1], backOut);
  const rewind = ip(t, [0, 0.7], [1, 0]);
  const hx = 1000;
  const hy = 900;
  const hs = 0.6;
  const reaching = t > touch - 0.6;
  const toCam = curId === 'r04' && t > L('r04').start + 1.2 && t < touch - 0.6;
  const cam = curId === 'r03' ? {zoom: ip(t, [L('r03').start, L('r03').end], [1.15, 1.4]), fx: 900, fy: 560} : toCam ? {zoom: 2.4, fx: hx, fy: headY(hy, hs) + 30} : t > touch - 0.8 ? {zoom: ip(t, [touch - 0.8, touch + 1.4], [2.0, 2.6]), fx: 1130, fy: 560} : {zoom: 1.1, fx: 960, fy: 540};
  return (
    <Scene
      bg="#e8dcc8"
      overlay={
        <>
          {rewind > 0 && <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.2) 0 4px, rgba(0,0,0,0) 4px 12px)', opacity: rewind, backdropFilter: `sepia(${rewind})`}} />}
          <Flash at={Math.round((touch + 1.9) * 30)} dur={10} peak={1} />
          <Vignette strength={0.35} color="40,30,10" />
        </>
      }
    >
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={glow > 0.3 ? 6 : 0}>
        <Museum tooth={glow} />
        <Character x={hx} y={hy} scale={hs} expression={toCam ? 'smug' : glow > 0.2 ? 'shocked' : 'curious'} talk={talk('hero')} lookX={toCam ? 0 : 0.8} lookY={toCam ? 0 : -0.3} armR={reaching ? -95 : -10} armL={glow > 0.3 ? 130 : 10} capLift={glow > 0.4 ? 40 : 0} frame={f} />
        <Portal x={1180} y={520} open={portal} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S03 — ARRIVAL */
export const S03Arrival: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s03_arrival', f);
  const {t, curId, talk, L} = k;
  const land = ip(t, [0, 0.35], [-600, 0], easeIn);
  const squash = ip(t, [0.35, 0.45, 0.7], [1, 0.75, 1]);
  const portal = ip(t, [0, 0.4, 0.9], [1, 1, 0]);
  const hx = 760;
  const hy = 980;
  const hs = 0.55;
  const pteroX = ip(t, [L('r07').start - 0.8, L('r07').end + 0.6], [-700, 2700], linear);
  type Cam = {zoom: number; fx: number; fy: number};
  let cam: Cam = {zoom: 1.6, fx: hx, fy: 700};
  if (curId === 'r05' || (t > L('r05').start - 0.8 && t < L('r06').start)) cam = {zoom: 2.4, fx: hx + 20, fy: headY(hy, hs) + 20};
  if (curId === 'r06') cam = {zoom: ip(t, [L('r06').start, L('r06').end], [1.0, 1.1], linear), fx: ip(t, [L('r06').start, L('r06').end], [700, 1300], linear), fy: 560};
  if (curId === 'r07') cam = {zoom: 1.15, fx: ip(t, [L('r07').start, L('r07').end], [700, 1200]), fy: 440};
  return (
    <Scene overlay={<><Flash at={0} dur={10} color="#fff4d0" peak={1} /><Vignette strength={0.35} color="20,30,20" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Valley groundY={860} scroll={t * 6} />
        {/* Edmontosaurus herd along the river */}
        {[[1150, 0.32, 0], [1400, 0.36, 1], [1650, 0.3, 2], [1900, 0.34, 3], [2150, 0.28, 4]].map(([ex, es, i]) => (
          <Edmontosaurus key={i} x={ex + Math.sin(f * 0.01 + i) * 10} y={900 + (i % 2) * 20} s={es} frame={f} walk={f * 0.1 + i} graze={(i % 2) * (0.5 + 0.5 * Math.sin(f * 0.04 + i))} />
        ))}
        <Portal x={hx} y={500} open={portal * 0.6} />
        <Character x={hx} y={hy + land} scale={hs} expression={t < 1 ? 'shocked' : curId === 'r05' ? 'curious' : 'happy'} talk={talk('hero')} lookX={0.9} lookY={-0.3} squash={squash} capLift={t < 0.5 ? 30 : 0} armR={curId === 'r06' ? -100 : -10} frame={f} />
        <Fog y={820} o={0.4} seed="ar" />
        <Quetzalcoatlus x={pteroX} y={ip(t, [L('r07').start - 0.8, L('r07').end + 0.6], [380, 180])} s={0.9} frame={f} />
        <Dust n={24} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S04 — SPIKE */
export const S04Spike: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s04_spike', f);
  const {t, curId, talk, L} = k;
  const hx = 900;
  const hy = 1000;
  const hs = 0.6;
  const spikeX = ip(t, [0, 1.6], [1700, 1300], easeOut);
  const chomp = L('r08').start + 4.6;
  const momIn = L('r10').start - 2.6;
  const momX = ip(t, [momIn, momIn + 1.8], [2900, 1900], easeOut);
  const backing = curId === 'r10';
  const heroX = backing ? ip(t, [L('r10').start, L('r10').end], [hx, hx - 220]) : hx;
  const offer = curId === 'r08' && t > L('r08').start + 2.2;
  const hand = heroHand(heroX, hy, hs, 1, -80, 'R');
  let cam = {zoom: 1.5, fx: 1150, fy: 720, shake: 0};
  if (curId === 'r09') cam = {zoom: 2.0, fx: 1050, fy: 760, shake: 0};
  if (t > momIn) cam = {zoom: ip(t, [momIn, L('r10').start], [1.5, 1.0]), fx: ip(t, [momIn, L('r10').start], [1150, 1350]), fy: ip(t, [momIn, L('r10').start], [720, 540]), shake: t < L('r10').start ? 6 : 0};
  if (curId === 'r10' && t > L('r10').start + 1.0) cam = {zoom: 2.4, fx: heroX, fy: headY(hy, hs) + 30, shake: 0};
  return (
    <Scene overlay={<Vignette strength={0.3} color="20,30,20" />}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={cam.shake}>
        <Valley groundY={880} />
        <Fern x={300} y={1100} s={1.3} />
        {/* Spike's mom arrives */}
        {t > momIn - 0.2 && <Triceratops x={momX} y={1060} s={0.85} flip frame={f} walk={t < momIn + 1.8 ? f * 0.2 : undefined} head={backing ? -6 : 4} />}
        <Character
          x={heroX}
          y={hy}
          scale={hs}
          expression={curId === 'r10' ? 'scared' : curId === 'r09' ? 'happy' : t > momIn ? 'shocked' : 'happy'}
          talk={talk('hero')}
          lookX={curId === 'r10' && t > L('r10').start + 1.0 ? 0 : 0.8}
          lookY={t > momIn && curId !== 'r10' ? -0.6 : 0.3}
          armR={offer && t < chomp + 0.2 ? -80 : curId === 'r09' ? -150 : curId === 'r10' ? -40 : -10}
          armL={curId === 'r10' ? 40 : 10}
          legL={backing ? Math.sin(f * 0.25) * 12 : 0}
          legR={backing ? -Math.sin(f * 0.25) * 12 : 0}
          sweat={curId === 'r10'}
          frame={f}
        />
        {offer && t < chomp && <Frond x={hand.x + 10} y={hand.y} s={0.9} />}
        {/* baby Triceratops, Spike */}
        <Triceratops x={spikeX} y={1010} s={0.3} flip baby frame={f} walk={t < 1.6 ? f * 0.35 : curId === 'r09' ? f * 0.6 : undefined} head={t > chomp && t < chomp + 0.6 ? 10 * Math.sin(f * 1.2) : Math.sin(f * 0.15) * 4} />
        {curId === 'r09' && [0, 1, 2].map((i) => {
          const p = ((f * 0.02 + i / 3) % 1);
          return <path key={i} transform={`translate(${1250 + Math.sin(p * 6 + i) * 30} ${820 - p * 200})`} opacity={Math.sin(p * Math.PI)} d="M0 10 C-30 -14 -14 -40 0 -22 C14 -40 30 -14 0 10 Z" fill="#ff6f8a" stroke="#14100c" strokeWidth={3} />;
        })}
        <Dust n={20} />
      </Camera>
    </Scene>
  );
};
