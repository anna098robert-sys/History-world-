import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';

export const W = 1920;
export const H = 1080;

export const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#000'}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, background: bg}}>
    {children}
  </svg>
);

/** 2D camera: zoom/pan/rotate around a focus point, with optional shake. */
export const Camera: React.FC<{zoom?: number; fx?: number; fy?: number; rot?: number; shake?: number; children: React.ReactNode}> = ({zoom = 1, fx = W / 2, fy = H / 2, rot = 0, shake = 0, children}) => {
  const f = useCurrentFrame();
  const sx = shake ? (random(`cx${f}`) - 0.5) * 2 * shake : 0;
  const sy = shake ? (random(`cy${f}`) - 0.5) * 2 * shake : 0;
  return <g transform={`translate(${W / 2 - fx * zoom + sx} ${H / 2 - fy * zoom + sy}) rotate(${rot} ${fx * zoom} ${fy * zoom}) scale(${zoom})`}>{children}</g>;
};

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.5, color = '20,0,20'}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse at 50% 50%, rgba(${color},0) 55%, rgba(${color},${strength}) 100%)`}} />
);

export const Flash: React.FC<{at: number; dur?: number; color?: string; peak?: number}> = ({at, dur = 8, color = '#fff', peak = 1}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + dur], [0, peak, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return <AbsoluteFill style={{background: color, opacity: o, pointerEvents: 'none'}} />;
};

/** Anime speed lines (shock / realisation). */
export const SpeedLines: React.FC<{opacity?: number; color?: string; cx?: number; cy?: number}> = ({opacity = 1, color = 'rgba(255,255,255,0.9)', cx = W / 2, cy = H / 2}) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      {new Array(60).fill(0).map((_, i) => {
        const a = (i / 60) * Math.PI * 2 + random(`a${i}${Math.floor(f / 2)}`) * 0.05;
        const r0 = 420 + random(`r${i}${Math.floor(f / 2)}`) * 260;
        const w = 4 + random(`w${i}`) * 12;
        return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * 1400} y2={cy + Math.sin(a) * 1400} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/** Romantic soft focus: pink bloom around the edges. */
export const Bloom: React.FC<{opacity?: number; color?: string}> = ({opacity = 1, color = '255,170,210'}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity, background: `radial-gradient(ellipse at 50% 45%, rgba(${color},0) 45%, rgba(${color},0.45) 100%)`}} />
);

/** Pop-up comic reaction caption (e.g. "BA-DUMP!"), animated in. */
export const Reaction: React.FC<{text: string; t: number; x: number; y: number; color?: string; size?: number; rot?: number; dur?: number}> = ({text, t, x, y, color = '#ff4f9a', size = 110, rot = -8, dur = 1.2}) => {
  if (t < 0 || t > dur) return null;
  const s = t < 0.15 ? interpolate(t, [0, 0.15], [0.2, 1.15]) : interpolate(t, [0.15, 0.3], [1.15, 1], {extrapolateRight: 'clamp'});
  const o = t > dur - 0.2 ? interpolate(t, [dur - 0.2, dur], [1, 0]) : 1;
  const wob = Math.sin(t * 20) * 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot + wob}deg) scale(${s})`,
        opacity: o,
        fontFamily: 'Fredoka',
        fontWeight: 700,
        fontSize: size,
        color,
        WebkitTextStroke: '10px #1a1220',
        paintOrder: 'stroke fill',
        textShadow: '0 8px 0 rgba(0,0,0,0.25)',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
      }}
    >
      {text}
    </div>
  );
};

/** Freeze-frame comic overlay: white border flash + tilted frame. */
export const FreezeBorder: React.FC<{on: boolean}> = ({on}) =>
  on ? <AbsoluteFill style={{border: '18px solid #ffffff', boxShadow: 'inset 0 0 0 6px #1a1220', pointerEvents: 'none'}} /> : null;
