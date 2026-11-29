// Scene 8: the time machine is found, PARIS 1789, the cliffhanger and the Red Cap History branding.
import React from 'react';
import {C, W, H, clamp, ease, easeOut, lerp, prog, backOut} from './lib';
import {Cam, Confetti, Glow, HAND, Pop, Sparkle, Sweat, Txt, Vignette} from './fx';
import {TimeMachine} from './props';
import {Vortex} from './bg';
import {ShotProps} from './common';
import {Bakery, Brush, Fill, Hero, RedCapLogo, feet} from './pompeii';
import {Hook, Title, Arrive, Welcome, City, Market, BakeryShot, Villa, Tremor, Quakes, Turn, Erupt, Pliny, DateShot} from './scenes1';
import {Ashfall, Roofs, Flee, Search, Panic, Night, SurgeShot, Nowhere, Respect, Recall, Buried, Centuries, Rediscover, Modern, Capsule, Streets, Frescoes, Shops, GraffitiShot, Objects} from './scenes2';

export const Found: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSaw = cue('I saw it', 0.5);
  const tBox = cue('A little wooden box');
  const tMine = cue('My time machine');
  const tWait = cue('It had been waiting');
  const dust = 1 - prog(t, tSaw - 0.8, tBox + 0.4);
  const cam = t < tSaw ? {cx: lerp(1200, 800, ease(prog(t, 0, tSaw))), cy: 620, z: 1.2} : {cx: 640, cy: 800, z: lerp(1.6, 2.0, ease(prog(t, tSaw, tMine)))};
  const hug = t > tMine;
  return (
    <g>
      <Cam cx={cam.cx} cy={cam.cy} z={cam.z}>
        <Bakery t={t} dark={0.25} fire={false} />
        <TimeMachine x={600} y={890} s={0.32} t={t} screen={hug ? ':)' : ''} glow={hug ? 0.7 : 0} />
        {dust > 0 && <path d="M440,900 C460,780 740,780 760,900 Z" fill="#a89c90" opacity={dust} stroke={C.ink} strokeWidth={4} />}
        {t > tWait && <g opacity={prog(t, tWait, tWait + 0.6)}><path d="M520,800 l60,-60 M540,820 l50,-30 M560,760 l-20,40" stroke="#ddd" strokeWidth={3} /></g>}
        <Hero x={t < tSaw ? lerp(1500, 860, prog(t, 0, tSaw)) : 820} y={feet(1000, 0.56) + (t > tSaw - 0.8 && !hug ? 60 : 0)} s={0.56}
          expr={hug ? 'laugh' : t > tBox ? 'shock' : 'o'} face={-0.7} look={[-1, 0.7]} brows={t > tBox && !hug ? 'up' : undefined} blush={hug}
          walk={t < tSaw - 0.8 ? t * 1.2 : undefined} legs={t > tSaw - 0.8 && !hug ? [-1.3, -1.1] : undefined}
          larm={hug ? [1.9, -1.7] : [0.3, 0.2]} rarm={t > tSaw - 0.8 && !hug ? [-0.9 + 0.4 * Math.sin(t * 10), 0.6] : [-0.3, -0.2]} hold={t > tSaw - 0.8 && !hug ? <Brush /> : undefined} />
        {hug && [0, 1, 2].map((k) => <Sparkle key={k} x={560 + k * 70} y={720 + (k % 2) * 40} r={22} t={t + k} />)}
      </Cam>
      {t > tMine && t < tWait && <Pop t={t - tMine} x={960} y={160} size={96} color={C.gold}>MY TIME MACHINE!</Pop>}
      {t > tWait && <Pop t={t - tWait} x={960} y={160} size={60} color="#fff">WAITING ~2,000 YEARS</Pop>}
      <Vignette strength={0.4} />
    </g>
  );
};

export const Press: React.FC<ShotProps> = ({t, D, cue}) => {
  const tDial = cue('I set the dial');
  const tPress = cue('I pressed the button');
  const tFlick = cue('The screen flickered');
  const tParis = cue('Paris.');
  const t1789 = cue('Seventeen eighty');
  const pressed = t > tPress + 0.4;
  const flick = t > tFlick && t < tParis && Math.sin(t * 30) > 0;
  const screen = t > tParis ? (t > t1789 ? 'PARIS 1789' : 'PARIS') : flick ? '#?%!' : t > tDial ? 'HOME' : '79 AD';
  if (t < tFlick) {
    return (
      <g>
        <Cam cx={900} cy={700} z={lerp(1.4, 1.7, prog(t, 0, tFlick))} shake={pressed ? 6 : 0} t={t}>
          <Bakery t={t} dark={0.25} fire={false} />
          <TimeMachine x={760} y={900} s={0.45} t={t} screen={screen} glow={pressed ? 1 : 0} shake={pressed ? 0.6 : 0} lever={pressed ? 1 : 0} />
          <Hero x={1100} y={feet(1000, 0.56)} s={0.56} expr={pressed ? 'grin' : 'happy'} face={-0.7} look={[-1, 0.6]} larm={[1.4, -0.6]} rarm={[-0.3, -0.2]} />
        </Cam>
        {t < tDial + 0.2 && <Pop t={t - 0.3} x={960} y={150} size={80} color="#7dffb0">IT STILL WORKS!</Pop>}
        {pressed && <Pop t={t - tPress - 0.4} x={1500} y={200} size={64} color="#9ad8ff" rot={4}>BZZZT!</Pop>}
        <Vignette strength={0.4} />
      </g>
    );
  }
  const tt = t - tFlick;
  const big = t > tParis;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="#100c18" />
      <Glow id="pscr" x={960} y={520} r={700} color={big ? '#ff6a6a' : '#7dffb0'} a={0.35} />
      <g transform={`translate(960,${lerp(600, 640, prog(tt, 0, 3))}) scale(${lerp(2.0, big ? 3.0 : 2.4, ease(prog(tt, 0, D - tFlick)))})`}>
        <TimeMachine x={50} y={115} s={1} t={t} screen={screen} screenColor={big ? '#ff6a6a' : '#7dffb0'} glow={0} shake={flick ? 0.4 : 0} />
      </g>
      {t > t1789 && <Pop t={t - t1789} x={960} y={130} size={110} color="#ff6a6a" rot={-2}>PARIS — 1789</Pop>}
      <Vignette strength={0.55} />
    </g>
  );
};

export const Cliff: React.FC<ShotProps> = ({t, D, cue}) => {
  const tParis = cue('Paris, 1789?');
  const tRev = cue("Isn't that");
  const tNo = cue('Oh no.');
  const tNoNo = cue('Oh no no no');
  const zoom = t < tNo ? lerp(1.4, 1.8, prog(t, 0, tNo)) : lerp(1.8, 3.6, easeOut(prog(t, tNo, D)));
  const hy = feet(1000, 0.6);
  return (
    <g>
      {t > tNoNo ? <Vortex t={t} hue1="#2a3ab8" hue2="#e8303a" /> : null}
      <g opacity={t > tNoNo ? 1 - prog(t, tNoNo, tNoNo + 0.6) * 0.0 : 1}>
        <Cam cx={960} cy={hy + 20} z={zoom} shake={t > tNo ? 6 : 0} t={t}>
          {t <= tNoNo && <Bakery t={t} dark={0.3} fire={false} />}
          <Glow id="clg" x={960} y={hy + 200} r={500} color="#ff4a4a" a={t > tRev ? 0.4 + 0.2 * Math.sin(t * 10) : 0} />
          <Hero x={960} y={hy} s={0.6} expr={t > tNo ? 'scared' : t > tRev ? 'shock' : 'o'} face={0} look={[0, 0]} brows={t > tParis ? 'worried' : undefined}
            larm={t > tNoNo ? [2.6, 0.2] : [0.3, 0.2]} rarm={t > tNoNo ? [-2.6, -0.2] : [-1.5, 0.6]} capOff={t > tNoNo ? Math.sin(prog(t, tNoNo, D) * Math.PI) * 0.25 : 0} />
          {t > tRev && <Sweat x={1050} y={hy - 50} s={0.6} t={t} />}
        </Cam>
      </g>
      {t > tRev && t < tNo && <g transform={`translate(960,170) scale(${backOut(prog(t, tRev, tRev + 0.4), 2)})`}>
        <rect x={-440} y={-80} width={880} height={160} rx={24} fill="#fbf6e8" stroke={C.ink} strokeWidth={7} />
        <rect x={-440} y={-80} width={293} height={160} rx={24} fill="#2a3ab8" opacity={0.85} />
        <rect x={147} y={-80} width={293} height={160} rx={24} fill="#e8303a" opacity={0.85} />
        <Txt x={0} y={0} size={56} color={C.ink} outline={0} shadow={false}>FRENCH REVOLUTION?!</Txt>
      </g>}
      {t > tNo && <Pop t={t - tNo} x={960} y={150} size={120} color="#ff4a4a" rot={-3}>OH NO.</Pop>}
      <Vignette strength={0.6} />
      <Fill c="#fff" a={prog(t, D - 0.3, D)} />
    </g>
  );
};

const Rays: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#b82126" />
    {Array.from({length: 18}).map((_, i) => <path key={i} transform={`translate(960,540) rotate(${t * 12 + i * 20})`} d="M0,0 L1400,-150 L1400,150 Z" fill="#cc2e30" />)}
  </g>
);

export const Outro: React.FC<ShotProps> = ({t, D, cue}) => {
  const tSub = cue('subscribe to Red Cap');
  const k = backOut(prog(t, 0.2, 0.7), 2);
  return (
    <g>
      <Rays t={t} />
      <RedCapLogo x={960} y={420} s={Math.max(0.001, k) * (1 + 0.03 * Math.sin(t * 4))} t={t} />
      <Txt x={960} y={680} size={110} color="#fff" outline={12} opacity={prog(t, 0.5, 0.9)}>RED CAP HISTORY</Txt>
      {t > tSub && <Pop t={t - tSub} x={960} y={110} size={70} color={C.gold}>SUBSCRIBE TO RED CAP HISTORY!</Pop>}
      <Hero x={lerp(2200, 1620, easeOut(prog(t, 0.6, 1.2)))} y={feet(1000, 0.55)} s={0.55} expr="grin" face={-0.4} larm={[0.3, 0.2]} rarm={[-2.6 + 0.3 * Math.sin(t * 7), 0.4]} />
    </g>
  );
};

export const EndCard: React.FC<ShotProps> = ({t, D}) => {
  const tb = t - 1.0;
  const kk = tb > 0 ? backOut(clamp(tb / 0.4), 2) * (1 + 0.05 * Math.sin(t * 6)) : 0;
  const u = ease(prog(tb, 1.0, 1.6));
  return (
    <g>
      <Rays t={t} />
      <Confetti t={t} n={60} />
      <RedCapLogo x={420} y={470} s={1.15} t={t} />
      <Txt x={1200} y={250} size={120} color="#fff" outline={12} opacity={prog(t, 0.2, 0.6)}>RED CAP HISTORY</Txt>
      {tb > 0 && (
        <g>
          <g transform={`translate(1200,520) scale(${Math.max(kk, 0.001)})`}>
            <rect x={-560} y={-90} width={1120} height={180} rx={44} fill="#ff2a2a" stroke={C.ink} strokeWidth={8} />
            <polygon points="-480,-40 -480,40 -420,0" fill="#fff" />
            <Txt x={30} y={0} size={60} outline={6}>SUBSCRIBE TO RED CAP HISTORY!</Txt>
          </g>
          <g transform={`translate(${lerp(1600, 1300, u)},${lerp(950, 560, u)})`}>
            <polygon points="0,0 0,60 16,46 30,74 40,68 26,42 46,40" fill="#fff" stroke={C.ink} strokeWidth={4} />
          </g>
        </g>
      )}
      <Txt x={1200} y={760} size={52} font={HAND} outline={5} opacity={ease(prog(t, 1.8, 2.4))}>Next time: Paris, 1789. What could possibly go wrong?</Txt>
      <rect x={0} y={0} width={W} height={H} fill="#000" opacity={prog(t, D - 0.8, D)} />
    </g>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  hook: Hook, title: Title, arrive: Arrive, welcome: Welcome, city: City, market: Market, bakery: BakeryShot, villa: Villa,
  tremor: Tremor, quakes: Quakes, turn: Turn, erupt: Erupt, pliny: Pliny, date: DateShot,
  ashfall: Ashfall, roofs: Roofs, flee: Flee, search: Search, panic: Panic,
  night: Night, surge: SurgeShot, nowhere: Nowhere, respect: Respect, recall: Recall,
  buried: Buried, centuries: Centuries, rediscover: Rediscover, modern: Modern,
  capsule: Capsule, streets: Streets, frescoes: Frescoes, shops: Shops, graffiti: GraffitiShot, objects: Objects,
  found: Found, press: Press, cliff: Cliff, outro: Outro, endcard: EndCard,
};
