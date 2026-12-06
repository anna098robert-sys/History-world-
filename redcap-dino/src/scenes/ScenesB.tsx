import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Character, cycle} from '../components/Character';
import {Raptor, Triceratops, TRex} from '../components/Dinos';
import {Camera, Flash, SpeedLines, Vignette} from '../components/FX';
import {Asteroid, Dust, Fern, Fog, Hill, HollowLog, Jungle, Museum, Portal, RiverBank, Valley} from '../components/World';
import {useSceneClock} from '../lib';
import {backOut, easeIn, easeOut, ip, linear} from '../helpers';
import {Bottle, heroHand, headY, Scene} from './common';

/* ============================================================ S05 — RAPTORS */
export const S05Raptors: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s05_raptors', f);
  const {t, curId, talk, L} = k;
  const run0 = L('r13').end;
  const splash = L('r13').start + 6.0;
  const chase = t >= run0 && t < splash;
  const river = t >= splash;
  const hs = 0.55;
  if (river) {
    const sp = ip(t, [splash, splash + 0.6], [1, 0]);
    return (
      <Scene overlay={<><Flash at={Math.round(splash * 30)} dur={6} color="#e8f6ff" peak={0.7} /><Vignette strength={0.35} /></>}>
        <Camera zoom={curId === 'r14' ? 2.0 : 1.3} fx={curId === 'r14' ? 900 : 1000} fy={curId === 'r14' ? 760 : 600}>
          <RiverBank groundY={780} />
          {/* raptors angry on the bank */}
          <Raptor x={560} y={790} s={0.7} frame={f} hiss={Math.abs(Math.sin(f * 0.3))} head={Math.sin(f * 0.2) * 8} />
          <Raptor x={300} y={800} s={0.62} frame={f + 9} hiss={Math.abs(Math.sin(f * 0.25 + 1))} />
          {/* the hero floating on a log */}
          <g transform={`translate(${ip(t, [splash, k.dur], [900, 1150])} ${1000 + Math.sin(f * 0.15) * 8}) rotate(${Math.sin(f * 0.1) * 3})`}>
            <rect x={-200} y={-30} width={400} height={60} rx={30} fill="#6a4a2a" stroke="#14100c" strokeWidth={6} />
            <Character x={0} y={-20} scale={hs} expression={curId === 'r14' ? 'smug' : 'shocked'} talk={talk('hero')} lookX={curId === 'r14' ? 0 : -0.8} armL={20} armR={-20} frame={f} />
          </g>
          {sp > 0 && [0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={900 + (i - 2.5) * 70 * (1 - sp)} cy={960 - sp * 120 + (i % 2) * 30} rx={20} ry={30} fill="#bfe6ff" opacity={sp} />)}
        </Camera>
      </Scene>
    );
  }
  if (chase) {
    const run = cycle(f, 0.8, 55);
    const rr = (o: number) => f * 0.75 + o;
    const jump = ip(t, [run0 + 2.2, run0 + 2.6, run0 + 3.0], [0, 180, 0], easeOut);
    return (
      <Scene overlay={<><SpeedLines opacity={0.35} cx={1500} cy={540} color="rgba(255,255,255,0.6)" /><Vignette strength={0.45} color="10,20,10" /></>}>
        <Camera zoom={1.25} fx={960} fy={620} rot={-3} shake={5}>
          <Jungle scroll={t * 900} groundY={960} />
          <Raptor x={ip(t, [run0, splash], [-200, 380])} y={980} s={0.7} frame={f} run={rr(0)} hiss={0.6} />
          <Raptor x={ip(t, [run0, splash], [-500, 160])} y={995} s={0.62} frame={f + 5} run={rr(1.3)} hiss={0.4} />
          <Raptor x={ip(t, [run0, splash], [-800, -60])} y={985} s={0.66} frame={f + 11} run={rr(2.4)} />
          <Character x={1100} y={990 - run.bob - jump} scale={hs} expression="scream" talk={talk('hero')} lookX={-0.6} legL={run.legL} legR={run.legR} armL={140} armR={-150} bodyTilt={-12} capLift={30} sweat frame={f} />
        </Camera>
      </Scene>
    );
  }
  const walk = cycle(f, 0.3, 22);
  const rustle = ip(t, [L('r11').start + 2.4, L('r11').end + 0.4], [0, 1]);
  const reveal = t >= L('r12').start - 1.4;
  const cam = reveal ? (curId === 'r13' ? {zoom: 2.6, fx: 700, fy: headY(990, hs) + 40} : {zoom: ip(t, [L('r12').start - 1.4, L('r12').end], [1.4, 1.9]), fx: 1250, fy: 640}) : {zoom: 1.35, fx: 800, fy: 640};
  return (
    <Scene overlay={<>{curId === 'r13' && <SpeedLines opacity={0.6} cx={700} cy={500} />}<Vignette strength={0.5} color="10,20,10" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={curId === 'r13' ? 8 : 0}>
        <Jungle scroll={reveal ? 400 : t * 60} groundY={960} rustle={rustle} />
        {reveal && (
          <>
            <Raptor x={1300} y={1000} s={0.72} flip frame={f} hiss={curId === 'r12' ? Math.abs(Math.sin(f * 0.3)) : 0.8} head={Math.sin(f * 0.15) * 6} />
            <Raptor x={1650} y={1010} s={0.64} flip frame={f + 7} hiss={0.5} head={-6} />
            <Fern x={1450} y={1160} s={1.4} rustle={1} />
          </>
        )}
        <Character x={700} y={990 - (reveal ? 0 : walk.bob)} scale={hs} expression={curId === 'r11' ? 'happy' : curId === 'r13' ? 'scream' : 'terrified'} talk={talk('hero')} lookX={reveal ? 0.9 : 0.4} legL={reveal ? 0 : walk.legL} legR={reveal ? 0 : walk.legR} armL={curId === 'r13' ? 140 : walk.armL * 0.6} armR={curId === 'r13' ? -150 : walk.armR * 0.6} capLift={curId === 'r13' ? 50 : 0} sweat={reveal} shiver={reveal && curId !== 'r13' ? 3 : 0} frame={f} />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S06 — T. REX */
export const S06TRex: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s06_trex', f);
  const {t, curId, talk, L} = k;
  const hs = 0.55;
  const roar1 = L('r16').start - 2.8;
  const run0 = L('r17').start + 2.4;
  const logIn = L('r17').start + 5.6;
  const sniff = L('r19').start - 2.2;
  const charge = L('r20').start - 2.4;
  const boomPulse = [L('r15').start + 2.4, L('r15').start + 3.4, L('r15').start + 4.4].some((b) => t > b && t < b + 0.15);
  if (t < roar1 + 0.1) {
    // water bottle ripples on the riverbank
    const close = t > L('r15').start + 2.0;
    const hand = heroHand(900, 980, hs, 1, -60, 'R');
    return (
      <Scene overlay={<Vignette strength={0.4} />}>
        <Camera zoom={close ? 4.4 : 1.7} fx={close ? hand.x : 920} fy={close ? hand.y - 40 : 720} shake={boomPulse ? 8 : 0}>
          <RiverBank groundY={780} />
          <Character x={900} y={980} scale={hs} expression={close ? 'scared' : 'curious'} talk={talk('hero')} lookX={0.4} lookY={0.6} armR={-60} frame={f} />
          <Bottle x={hand.x + 10} y={hand.y} s={0.8} />
          {close && [0, 1, 2].map((i) => {
            const p = ((t * 2 + i / 3) % 1);
            return <ellipse key={i} cx={hand.x + 10} cy={hand.y - 70 * 0.8} rx={4 + p * 14} ry={1.5 + p * 3} fill="none" stroke="#ffffff" strokeWidth={2} opacity={1 - p} />;
          })}
        </Camera>
      </Scene>
    );
  }
  const inLog = t >= logIn;
  const rexX = t < run0 ? ip(t, [roar1, roar1 + 1.6], [-500, 380], easeOut) : t < logIn ? ip(t, [run0, logIn], [380, 900], linear) : ip(t, [charge, charge + 1.4], [900, 600]);
  const momX = ip(t, [charge, charge + 1.2], [2900, 1650], easeIn);
  const fight = t >= charge + 1.0;
  if (!inLog) {
    const run = cycle(f, 0.8, 55);
    const chasing = t >= run0;
    const hx = chasing ? ip(t, [run0, logIn], [1100, 1700], linear) : 1200;
    const cam = curId === 'r16' ? {zoom: ip(t, [L('r16').start, L('r16').end], [1.6, 1.9]), fx: 900, fy: 380} : curId === 'r17' && !chasing ? {zoom: 2.5, fx: hx, fy: headY(980, hs) + 30} : chasing ? {zoom: 1.0, fx: 1100, fy: 540} : {zoom: 1.2, fx: 900, fy: 520};
    return (
      <Scene overlay={<><Flash at={Math.round(roar1 * 30)} dur={5} peak={0.4} />{curId === 'r16' && <SpeedLines opacity={0.4} cx={960} cy={360} />}<Vignette strength={0.45} color="20,10,0" /></>}>
        <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={t < roar1 + 1.2 || chasing ? 10 : 2}>
          <Valley groundY={900} />
          <TRex x={rexX} y={1100} s={0.95} frame={f} walk={chasing || t < roar1 + 1.6 ? f * 0.22 : undefined} jaw={t < roar1 + 1.2 ? ip(t, [roar1, roar1 + 0.3], [0, 1]) : curId === 'r16' ? 0.3 + Math.abs(Math.sin(f * 0.1)) * 0.2 : chasing ? 0.6 : 0.1} head={chasing ? 6 : -4} lunge={chasing ? 0.5 : 0} angry />
          <Character x={hx} y={980 - (chasing ? run.bob : 0)} scale={hs} expression={chasing ? 'scream' : curId === 'r17' ? 'smug' : 'terrified'} talk={talk('hero')} lookX={curId === 'r17' && !chasing ? 0 : -0.8} legL={chasing ? run.legL : 0} legR={chasing ? run.legR : 0} armL={chasing ? 140 : 20} armR={chasing ? -150 : -20} bodyTilt={chasing ? -12 : 0} capLift={chasing ? 30 : 0} sweat frame={f} />
          {chasing && <HollowLog x={1900} y={990} s={0.7} />}
          <Dust n={20} color="rgba(220,200,160,0.6)" />
        </Camera>
      </Scene>
    );
  }
  // ---- inside / at the hollow log
  const insideShot = curId === 'r18' || curId === 'r19' || (t < sniff && !fight);
  const capBlow = ip(t, [L('r19').start - 0.6, L('r19').start - 0.3, L('r19').start + 0.5], [0, 60, 0], easeOut);
  if (insideShot && !fight) {
    return (
      <Scene bg="#1a120a" overlay={<Vignette strength={0.7} color="0,0,0" />}>
        <rect x={0} y={0} width={1920} height={1080} fill="#2a1a0e" />
        {/* the log's opening with daylight + the T. rex nostril sniffing */}
        <ellipse cx={1500} cy={540} rx={360} ry={420} fill="#c8dcb0" />
        {t > sniff - 0.2 && (
          <g transform={`translate(${1500 + Math.sin(f * 0.6) * 12} 540)`}>
            <path d="M-200 -300 Q200 -340 400 -200 L400 300 Q100 340 -200 300 Q-260 0 -200 -300 Z" fill="url(#rexSkin)" stroke="#14100c" strokeWidth={8} />
            <ellipse cx={-120} cy={-40} rx={34 + Math.abs(Math.sin(f * 0.5)) * 10} ry={20} fill="#14100c" />
            {new Array(5).fill(0).map((_, i) => <path key={i} d={`M${-150 + i * 60} 280 l14 30 l14 -30 Z`} fill="#f2ead0" stroke="#14100c" strokeWidth={3} />)}
          </g>
        )}
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={1500} cy={540} rx={360 + i * 40} ry={420 + i * 40} fill="none" stroke="#4a3018" strokeWidth={20} />)}
        <Character x={620} y={980} scale={0.75} expression={curId === 'r19' ? 'neutral' : 'scared'} talk={talk('hero')} lookX={curId === 'r19' ? 0 : 0.9} capLift={capBlow} shiver={curId === 'r18' ? 3 : 0} sweat armL={20} armR={-20} frame={f} />
      </Scene>
    );
  }
  // ---- Spike's mom charges the T. rex
  const hit = fight ? ip(t, [charge + 1.0, charge + 1.4], [0, 1], backOut) : 0;
  return (
    <Scene overlay={<><Flash at={Math.round((charge + 2.0) * 30)} dur={4} peak={0.4} /><Vignette strength={0.4} color="20,10,0" /></>}>
      <Camera zoom={curId === 'r20' ? 1.5 : 1.0} fx={curId === 'r20' ? 1500 : 1150} fy={curId === 'r20' ? 760 : 540} shake={fight && t < charge + 2.4 ? 16 : 4}>
        <Valley groundY={900} />
        <TRex x={rexX - hit * 260} y={1100} s={0.95} frame={f} jaw={fight ? 0.8 : 0.2} head={fight ? -16 : 10} lunge={fight ? -0.4 : 0.4} angry />
        <Triceratops x={momX} y={1110} s={0.95} flip frame={f} walk={!fight ? f * 0.4 : undefined} charge={fight ? 1 - hit * 0.5 : 0.6} />
        <HollowLog x={1900} y={990} s={0.7} shake={fight ? 4 : 0} />
        {curId === 'r20' && <Character x={2160} y={1000} scale={0.5} expression="happy" talk={talk('hero')} lookX={-0.6} armR={-140} frame={f} />}
        <Dust n={30} color="rgba(220,200,160,0.7)" />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S07 — SUNSET & ASTEROID */
export const S07Sunset: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s07_sunset', f);
  const {t, curId, talk, L} = k;
  const ast = ip(t, [L('r22').start + 0.8, L('r23').end + 2.0], [0, 1], easeIn);
  const portalOpen = ip(t, [L('r24').end + 1.0, L('r24').end + 1.6], [0, 1], backOut);
  const walking = curId === 'r21';
  const walk = cycle(f, 0.25, 18);
  const hx = walking ? ip(t, [L('r21').start, L('r21').end], [500, 860]) : 860;
  const hy = 900;
  const hs = 0.55;
  const into = ip(t, [L('r24').end + 1.6, L('r24').end + 2.4], [0, 1], easeIn);
  const cam = curId === 'r22' || curId === 'r23' ? {zoom: ip(t, [L('r22').start, L('r23').end], [1.0, 1.4]), fx: 1100, fy: 420} : curId === 'r24' ? {zoom: 2.0, fx: 960, fy: 720} : t > L('r24').end ? {zoom: 1.5, fx: 1000, fy: 640} : {zoom: 1.3, fx: 900, fy: 600};
  return (
    <Scene bg="#2a2a5a" overlay={<><AbsoluteFill style={{background: `rgba(255,120,60,${ast * 0.15})`}} /><Flash at={Math.round((L('r24').end + 2.4) * 30)} dur={10} peak={1} /><Vignette strength={0.45} color="40,10,20" /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy} shake={ast > 0.6 ? 3 : 0}>
        <Valley sunset={1} groundY={860} />
        <Asteroid x={1300 - ast * 200} y={260 + ast * 60} p={ast} />
        <Hill groundY={900} />
        <Portal x={1200} y={620} open={portalOpen * 0.7} />
        <Triceratops x={hx + 300} y={900} s={0.3} flip baby frame={f} walk={walking ? f * 0.35 : undefined} head={curId === 'r24' ? 8 : Math.sin(f * 0.1) * 3} />
        <Character
          x={hx + into * 340}
          y={hy - into * 260}
          scale={hs * (1 - into * 0.7)}
          expression={curId === 'r21' ? 'happy' : curId === 'r22' ? 'curious' : curId === 'r23' ? 'shocked' : 'scared'}
          talk={talk('hero')}
          lookX={curId === 'r24' ? 0.8 : 0.6}
          lookY={curId === 'r22' || curId === 'r23' ? -0.9 : 0.2}
          legL={walking ? walk.legL : 0}
          legR={walking ? walk.legR : 0}
          armR={curId === 'r24' ? -100 : t > L('r24').end ? -150 : -10}
          capLift={curId === 'r23' ? 30 : 0}
          frame={f}
        />
        <Dust n={20} color="rgba(255,220,180,0.6)" />
      </Camera>
    </Scene>
  );
};

/* ============================================================ S08 — BACK IN THE MUSEUM */
export const S08Return: React.FC = () => {
  const f = useCurrentFrame();
  const k = useSceneClock('s08_return', f);
  const {t, curId, talk, L} = k;
  const land = ip(t, [0, 0.35], [-500, 0], easeIn);
  const squash = ip(t, [0.35, 0.45, 0.7], [1, 0.75, 1]);
  const bird = ip(t, [L('r26').start - 1.0, L('r26').start - 0.3], [0, 1]);
  const fadeBlack = ip(t, [L('r27').end + 1.0, k.dur], [0, 1]);
  const hx = 1050;
  const hy = 900;
  const hs = 0.6;
  const cam = curId === 'r26' ? {zoom: ip(t, [L('r26').start, L('r26').end], [1.4, 1.7]), fx: 1450, fy: 560} : curId === 'r27' || t > L('r27').start ? {zoom: 2.5, fx: hx, fy: headY(hy, hs) + 30} : {zoom: 1.2, fx: 1050, fy: 540};
  return (
    <Scene bg="#e8dcc8" overlay={<><Flash at={0} dur={10} peak={1} /><Vignette strength={0.35} color="40,30,10" /><AbsoluteFill style={{background: '#000', opacity: fadeBlack}} /></>}>
      <Camera zoom={cam.zoom} fx={cam.fx} fy={cam.fy}>
        <Museum windowBird={bird} />
        <Character x={hx} y={hy + land} scale={hs} squash={squash} expression={curId === 'r25' ? 'curious' : curId === 'r26' ? 'happy' : curId === 'r27' ? 'smug' : 'shocked'} talk={talk('hero')} lookX={curId === 'r27' ? 0 : 0.8} lookY={curId === 'r26' ? -0.5 : 0} armR={curId === 'r27' ? -150 : -10} frame={f} />
      </Camera>
    </Scene>
  );
};
