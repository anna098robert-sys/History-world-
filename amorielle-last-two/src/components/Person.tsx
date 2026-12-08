import React from 'react';
import {random} from 'remotion';

/**
 * AMORIELLE character system — anime-inspired 2D characters with thick clean
 * outlines, big expressive eyes and exaggerated expressions.
 *
 * Every character is drawn by this one component from a fixed `Look`
 * (hair, eyes, outfit colours). The six main characters are defined once in
 * CAST below, so their designs never drift between scenes.
 */

const INK = '#1a1220';
const LW = 7;

/* ------------------------------------------------------------------ types */
export type HairStyle = 'noah' | 'emma' | 'emmaWavy' | 'jake' | 'mia' | 'daniel' | 'olivia' | 'short' | 'bob' | 'long' | 'pony' | 'bun' | 'buzz';
export type TopType = 'hoodie' | 'jacket' | 'blazer' | 'suit' | 'dress' | 'tee' | 'waiter' | 'sweater';
export type Look = {
  skin: string;
  hair: HairStyle;
  hairColor: string;
  hairShade: string;
  eyes: string;
  female: boolean;
  brows?: 'normal' | 'thick' | 'sharp';
  top: TopType;
  topColor: string;
  topColor2?: string; // inner shirt / trim
  tie?: string;
  bottom: 'pants' | 'skirt' | 'none';
  bottomColor: string;
  shoes: string;
  height?: number;
  bow?: string; // Emma's big pink bow
  earrings?: string;
};

export type Expr =
  | 'neutral'
  | 'smile'
  | 'happy'
  | 'laugh'
  | 'shocked'
  | 'nervous'
  | 'blush'
  | 'sad'
  | 'angry'
  | 'smug'
  | 'determined'
  | 'love'
  | 'curious'
  | 'teary';

export type Arm = {a: number; e: number};
export type ArmPreset =
  | 'rest'
  | 'hold'
  | 'phone'
  | 'wave'
  | 'hips'
  | 'point'
  | 'reach'
  | 'handsUp'
  | 'mouth'
  | 'chin'
  | 'clasp'
  | 'scratch'
  | 'fist'
  | 'tie'
  | 'cross'
  | 'offer'
  | 'heart'
  | 'shrug';

export const ARM: Record<ArmPreset, Arm> = {
  rest: {a: 7, e: 6},
  hold: {a: 14, e: 118},
  phone: {a: 18, e: 145},
  wave: {a: 140, e: -25},
  hips: {a: 45, e: 86},
  point: {a: 82, e: 0},
  reach: {a: 32, e: 0},
  handsUp: {a: 125, e: 25},
  mouth: {a: 14, e: 160},
  chin: {a: 10, e: 150},
  clasp: {a: 8, e: 68},
  scratch: {a: 150, e: 120},
  fist: {a: 55, e: 140},
  tie: {a: 12, e: 138},
  cross: {a: 14, e: 104},
  offer: {a: 30, e: 70},
  heart: {a: 25, e: 150},
  shrug: {a: 60, e: -70},
};

export type Prop = 'crossbow' | 'bloodbag' | 'gum' | 'pencil' | 'flashlight' | 'cup' | 'phone' | 'note' | 'invitation' | 'money' | 'glass' | 'fork' | 'books' | 'hanger' | 'bouquet' | 'comb' | 'none';

/* ------------------------------------------------------------------ cast */
const SKIN = '#ffe2cf';
export const CAST: Record<string, Look> = {
  noah: {skin: SKIN, hair: 'noah', hairColor: '#ef5a2a', hairShade: '#c23a1a', eyes: '#3a7bd5', female: false, top: 'hoodie', topColor: '#2a55d6', topColor2: '#1d3fa8', bottom: 'pants', bottomColor: '#2c2f3e', shoes: '#f4f4f8'},
  noahSuit: {skin: SKIN, hair: 'noah', hairColor: '#ef5a2a', hairShade: '#c23a1a', eyes: '#3a7bd5', female: false, top: 'suit', topColor: '#22263a', topColor2: '#ffffff', tie: '#ff6fae', bottom: 'pants', bottomColor: '#22263a', shoes: '#1a1a22'},
  emma: {skin: '#ffe6d6', hair: 'emma', hairColor: '#b8362c', hairShade: '#8a2018', eyes: '#ff5fa2', female: true, top: 'hoodie', topColor: '#ff6fae', topColor2: '#e2468d', bottom: 'pants', bottomColor: '#3a3550', shoes: '#ffffff', bow: '#ff4f9a'},
  emmaDress: {skin: '#ffe6d6', hair: 'emma', hairColor: '#b8362c', hairShade: '#8a2018', eyes: '#ff5fa2', female: true, top: 'dress', topColor: '#ff7fb8', topColor2: '#ffc2dc', bottom: 'none', bottomColor: '#ff7fb8', shoes: '#ff4f9a', bow: '#ff4f9a', earrings: '#fff2a8'},
  jake: {skin: '#f6d2b4', hair: 'jake', hairColor: '#5a3620', hairShade: '#3a2010', eyes: '#5a8a3a', female: false, brows: 'thick', top: 'jacket', topColor: '#3aa35a', topColor2: '#ffffff', bottom: 'pants', bottomColor: '#3a4a6a', shoes: '#e8e8e8'},
  mia: {skin: '#ffe2cf', hair: 'mia', hairColor: '#9a52e0', hairShade: '#6a2fb0', eyes: '#a050f0', female: true, top: 'blazer', topColor: '#c9a8f2', topColor2: '#ffffff', bottom: 'skirt', bottomColor: '#a07ad8', shoes: '#6a3fa8', earrings: '#ffd1f0'},
  noahRef: {skin: SKIN, hair: 'noah', hairColor: '#e8521e', hairShade: '#b8380e', eyes: '#4a2a1a', female: false, top: 'hoodie', topColor: '#2338c8', topColor2: '#1a2a9a', bottom: 'pants', bottomColor: '#2c2f3e', shoes: '#f4f4f8'},
  emmaRef: {skin: '#ffe6d6', hair: 'emmaWavy', hairColor: '#a8302a', hairShade: '#7a1c18', eyes: '#a8403a', female: true, top: 'sweater', topColor: '#ff4fb2', topColor2: '#e83a98', bottom: 'pants', bottomColor: '#3a3550', shoes: '#ffffff', bow: '#ff3fa0'},
  daniel: {skin: '#f8dcc6', hair: 'daniel', hairColor: '#16161e', hairShade: '#2e2e3a', eyes: '#3a3a4a', female: false, brows: 'sharp', top: 'suit', topColor: '#14141c', topColor2: '#f2f2f6', tie: '#8a1a2a', bottom: 'pants', bottomColor: '#14141c', shoes: '#0a0a0e', height: 1.08},
  olivia: {skin: '#ffe8da', hair: 'olivia', hairColor: '#f4cf5e', hairShade: '#d8a83a', eyes: '#3aa0f0', female: true, top: 'dress', topColor: '#e8c98a', topColor2: '#fff0c8', bottom: 'none', bottomColor: '#e8c98a', shoes: '#c9a24a', earrings: '#bfe8ff'},
};

/** Background extras: deterministic variety from a seed (formal for the wedding). */
export const extra = (seed: number, formal = false, mode: 'student' | 'casual' = 'casual'): Look => {
  const r = (k: string) => random(`x${seed}${k}`);
  const female = r('f') > 0.5;
  const hairs: HairStyle[] = female ? ['bob', 'long', 'pony', 'bun'] : ['short', 'buzz', 'short', 'bob'];
  const hairCols = [['#3a2a20', '#22160e'], ['#6a4a2a', '#4a2e18'], ['#1e1e28', '#3a3a48'], ['#d8b060', '#b08a3a'], ['#8a3a2a', '#5a2018'], ['#2a3a6a', '#1a2448']];
  const skins = ['#ffe2cf', '#f6d2b4', '#e8b896', '#c98e6a', '#a86e4e'];
  const tops: TopType[] = formal ? (female ? ['dress'] : ['suit']) : mode === 'student' ? ['hoodie', 'tee', 'sweater', 'jacket'] : ['tee', 'sweater', 'jacket', 'hoodie'];
  const cols = formal ? ['#3a4a8a', '#7a2a4a', '#2a6a5a', '#5a3a7a', '#1e2230', '#8a6a2a', '#c95a7a'] : ['#e85a5a', '#f2a23a', '#4ab3a0', '#5a8ae8', '#9a6ad8', '#e8d45a', '#6ac06a', '#f27ab0', '#8a9aaa'];
  const hc = hairCols[Math.floor(r('hc') * hairCols.length)];
  const top = tops[Math.floor(r('t') * tops.length)];
  return {
    skin: skins[Math.floor(r('s') * skins.length)],
    hair: hairs[Math.floor(r('h') * hairs.length)],
    hairColor: hc[0],
    hairShade: hc[1],
    eyes: ['#5a3a2a', '#3a6aa8', '#4a8a4a', '#6a4a8a'][Math.floor(r('e') * 4)],
    female,
    top,
    topColor: cols[Math.floor(r('c') * cols.length)],
    topColor2: '#ffffff',
    tie: formal ? cols[Math.floor(r('tie') * cols.length)] : undefined,
    bottom: top === 'dress' ? 'none' : female && r('sk') > 0.5 ? 'skirt' : 'pants',
    bottomColor: ['#2c2f3e', '#3a4a6a', '#5a4a3a', '#1e1e24'][Math.floor(r('b') * 4)],
    shoes: ['#f4f4f8', '#2a2a30', '#8a4a2a'][Math.floor(r('sh') * 3)],
    height: 0.94 + r('ht') * 0.12,
  };
};

export const WAITER: Look = {skin: '#f6d2b4', hair: 'short', hairColor: '#2a1e16', hairShade: '#1a120a', eyes: '#4a3a2a', female: false, top: 'waiter', topColor: '#1e1e24', topColor2: '#ffffff', tie: '#1e1e24', bottom: 'pants', bottomColor: '#1e1e24', shoes: '#0a0a0e'};

/* ---------------------------------------------------------------- props */
const PropShape: React.FC<{p: Prop}> = ({p}) => {
  switch (p) {
    case 'cup':
      return (
        <g transform="translate(0 -30)">
          <path d="M-26 -40 L26 -40 L20 34 L-20 34 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
          <rect x={-27} y={-50} width={54} height={14} rx={5} fill="#7a4a2a" stroke={INK} strokeWidth={4} />
          <rect x={-24} y={-10} width={48} height={22} fill="#c98a5a" />
          <path d="M-8 -60 q-6 -14 0 -26 M8 -62 q6 -12 0 -24" stroke="rgba(255,255,255,0.8)" strokeWidth={4} fill="none" />
        </g>
      );
    case 'phone':
      return (
        <g transform="translate(0 -20) rotate(-8)">
          <rect x={-24} y={-44} width={48} height={86} rx={9} fill="#2a2a36" stroke={INK} strokeWidth={4} />
          <rect x={-19} y={-37} width={38} height={70} rx={5} fill="#9fd8ff" />
        </g>
      );
    case 'note':
      return <path d="M-26 -30 L26 -36 L30 20 L-22 26 Z" fill="#fff8e0" stroke={INK} strokeWidth={4} />;
    case 'invitation':
      return (
        <g>
          <rect x={-40} y={-30} width={80} height={56} rx={4} fill="#fff4f8" stroke={INK} strokeWidth={4} />
          <path d="M-40 -30 L0 0 L40 -30" stroke="#e8b4c8" strokeWidth={4} fill="none" />
          <path d="M0 -8 c-6 -8 -16 -2 -10 6 l10 8 l10 -8 c6 -8 -4 -14 -10 -6 Z" fill="#ff4f9a" />
        </g>
      );
    case 'money':
      return (
        <g>
          <rect x={-46} y={-22} width={92} height={44} rx={4} fill="#9ad8a0" stroke={INK} strokeWidth={4} />
          <circle r={12} fill="none" stroke="#3a8a4a" strokeWidth={4} />
        </g>
      );
    case 'glass':
      return (
        <g transform="translate(0 -40)">
          <path d="M-20 -40 L20 -40 L14 0 Q0 10 -14 0 Z" fill="rgba(255,240,180,0.85)" stroke={INK} strokeWidth={4} />
          <line x1={0} y1={6} x2={0} y2={40} stroke={INK} strokeWidth={4} />
          <line x1={-14} y1={40} x2={14} y2={40} stroke={INK} strokeWidth={4} />
        </g>
      );
    case 'fork':
      return (
        <g transform="rotate(-30)">
          <line x1={0} y1={20} x2={0} y2={-50} stroke="#c9ced6" strokeWidth={6} />
          <path d="M-8 -50 L-8 -66 M0 -50 L0 -68 M8 -50 L8 -66" stroke="#c9ced6" strokeWidth={4} />
          <path d="M-10 -66 q10 -10 20 0 l-6 8 h-8 Z" fill="#5a2e1a" />
        </g>
      );
    case 'books':
      return (
        <g transform="translate(-10 -10)">
          <rect x={-40} y={-30} width={70} height={18} fill="#e85a5a" stroke={INK} strokeWidth={4} />
          <rect x={-36} y={-12} width={70} height={18} fill="#5a8ae8" stroke={INK} strokeWidth={4} />
          <rect x={-42} y={6} width={70} height={18} fill="#f2c23a" stroke={INK} strokeWidth={4} />
        </g>
      );
    case 'hanger':
      return (
        <g transform="translate(0 -20)">
          <path d="M0 -30 q8 -12 0 -18 q-8 -2 -8 6" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M-60 0 L0 -30 L60 0 Z" fill="none" stroke={INK} strokeWidth={5} />
          <path d="M-56 0 L56 0 L48 110 L-48 110 Z" fill="#f2d23a" stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'bouquet':
      return (
        <g transform="translate(0 -40)">
          <path d="M-14 10 L0 70 L14 10 Z" fill="#7ac06a" stroke={INK} strokeWidth={4} />
          {[[-16, -6, '#ff7fb8'], [12, -10, '#fff0f6'], [0, -26, '#ff4f9a'], [-22, -26, '#ffd1e6'], [22, -28, '#ff9ac8']].map(([cx, cy, c], i) => (
            <circle key={i} cx={cx as number} cy={cy as number} r={14} fill={c as string} stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    case 'comb':
      return <rect x={-30} y={-8} width={60} height={16} rx={4} fill="#ff9ac8" stroke={INK} strokeWidth={4} />;
    case 'crossbow':
      return (
        <g transform="rotate(-90) translate(0 -10)">
          <rect x={-14} y={-110} width={28} height={190} rx={8} fill="#5a3a22" stroke={INK} strokeWidth={5} />
          <path d="M-120 -90 Q0 -150 120 -90" stroke="#3a3a48" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M-118 -92 L0 -40 L118 -92" stroke="#e8e8f0" strokeWidth={3} fill="none" />
          <line x1={0} y1={-40} x2={0} y2={-170} stroke="#c9ced6" strokeWidth={7} />
          <path d="M-12 -170 L0 -200 L12 -170 Z" fill="#eef2ff" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-200} r={14} fill="#dfe8ff" opacity={0.6} />
        </g>
      );
    case 'bloodbag':
      return (
        <g transform="translate(0 -40)">
          <rect x={-34} y={-50} width={68} height={92} rx={14} fill="#c8162a" stroke={INK} strokeWidth={5} />
          <rect x={-20} y={-30} width={40} height={20} rx={4} fill="#ffffff" opacity={0.85} />
          <path d="M0 -50 L0 -86 Q0 -100 16 -104 L30 -110" stroke="#ff6fae" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'gum':
      return (
        <g transform="translate(0 -20) rotate(-15)">
          <rect x={-40} y={-12} width={80} height={24} rx={4} fill="#f4f4f0" stroke={INK} strokeWidth={4} />
          <circle cx={-18} cy={0} r={7} fill="#e8e0c0" stroke={INK} strokeWidth={2} />
          <path d="M-18 -7 l0 -6" stroke="#5ab85a" strokeWidth={3} />
        </g>
      );
    case 'pencil':
      return (
        <g transform="rotate(-50)">
          <rect x={-6} y={-60} width={12} height={90} fill="#ffd84a" stroke={INK} strokeWidth={3} />
          <path d="M-6 30 L0 46 L6 30 Z" fill="#f2d4b0" stroke={INK} strokeWidth={3} />
        </g>
      );
    case 'flashlight':
      return (
        <g transform="rotate(-90)">
          <rect x={-12} y={-50} width={24} height={80} rx={6} fill="#2a2a36" stroke={INK} strokeWidth={4} />
          <path d="M-14 -50 L-200 -400 L200 -400 L14 -50 Z" fill="rgba(255,250,210,0.18)" />
        </g>
      );
    default:
      return null;
  }
};

/* ----------------------------------------------------------------- face */
const Eye: React.FC<{
  x: number;
  side: -1 | 1;
  look: Look;
  expr: Expr;
  open: number;
  lx: number;
  ly: number;
  squash: number;
}> = ({x, side, look, expr, open, lx, ly, squash}) => {
  const fem = look.female;
  const rx = 31 * squash;
  const ry = 40;
  // closed-eye / happy-arc expressions
  if (expr === 'happy' || expr === 'laugh' || open < 0.12) {
    const happy = expr === 'happy' || expr === 'laugh';
    return (
      <g transform={`translate(${x} 18)`}>
        <path d={happy ? `M${-rx} 10 Q0 -30 ${rx} 10` : `M${-rx} 4 Q0 18 ${rx} 4`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
        {fem && <path d={`M${side * rx} ${happy ? 8 : 4} l${side * 12} -10`} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      </g>
    );
  }
  const shocked = expr === 'shocked';
  const irisR = shocked ? 13 : 24;
  const o = Math.max(0.12, Math.min(1, open));
  const lidDrop = expr === 'smug' ? 0.45 : expr === 'angry' || expr === 'determined' ? 0.25 : expr === 'sad' || expr === 'teary' ? 0.18 : 0;
  const clip = `eyeclip${side}${Math.round(x)}`;
  return (
    <g transform={`translate(${x} 18) scale(1 ${o})`}>
      <defs>
        <clipPath id={clip}>
          <ellipse cx={0} cy={0} rx={rx} ry={ry} />
        </clipPath>
        <linearGradient id={`iris${look.eyes.slice(1)}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={INK} />
          <stop offset="35%" stopColor={look.eyes} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="#ffffff" />
      <g clipPath={`url(#${clip})`}>
        <ellipse cx={lx * 9} cy={4 + ly * 7} rx={irisR * squash} ry={irisR * 1.32} fill={`url(#iris${look.eyes.slice(1)})`} />
        <ellipse cx={lx * 9} cy={4 + ly * 7} rx={irisR * squash} ry={irisR * 1.32} fill="none" stroke={look.eyes} strokeWidth={3} opacity={0.6} />
        <ellipse cx={lx * 10} cy={2 + ly * 7} rx={(shocked ? 5 : 10) * squash} ry={shocked ? 7 : 15} fill={INK} />
        {expr === 'love' ? (
          <path d={`M${lx * 9} ${10 + ly * 7} c-12 -14 -26 -2 -14 12 l14 12 l14 -12 c12 -14 -2 -26 -14 -12 Z`} fill="#ff4f9a" />
        ) : (
          <>
            <circle cx={-9 + lx * 9} cy={-12 + ly * 6} r={shocked ? 5 : 9} fill="#ffffff" />
            <circle cx={9 + lx * 9} cy={14 + ly * 6} r={4} fill="#ffffff" opacity={0.9} />
          </>
        )}
        {lidDrop > 0 && (
          <path
            d={`M${-rx - 4} ${-ry - 4} L${rx + 4} ${-ry - 4} L${rx + 4} ${-ry + ry * 2 * lidDrop * (expr === 'angry' || expr === 'determined' ? (side === -1 ? 0.6 : 1.4) : expr === 'sad' || expr === 'teary' ? (side === -1 ? 1.4 : 0.6) : 1)} L${-rx - 4} ${-ry + ry * 2 * lidDrop * (expr === 'angry' || expr === 'determined' ? (side === -1 ? 1.4 : 0.6) : expr === 'sad' || expr === 'teary' ? (side === -1 ? 0.6 : 1.4) : 1)} Z`}
            fill={look.skin}
          />
        )}
      </g>
      {/* upper lash line */}
      <path d={`M${-rx - 3} ${-4} Q${-rx * 0.4} ${-ry - 10} ${rx + 3} ${-12}`} transform={side === -1 ? 'scale(-1 1)' : undefined} stroke={INK} strokeWidth={fem ? 10 : 8} fill="none" strokeLinecap="round" />
      {fem && <path d={`M${rx + 1} -12 l14 -12 M${rx - 4} -24 l10 -14`} transform={side === -1 ? 'scale(-1 1)' : undefined} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      <path d={`M${-rx * 0.6} ${ry - 2} Q0 ${ry + 4} ${rx * 0.6} ${ry - 2}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.7} />
    </g>
  );
};

const Brows: React.FC<{look: Look; expr: Expr; dx: number}> = ({look, expr, dx}) => {
  const w = look.brows === 'thick' ? 11 : look.brows === 'sharp' ? 7 : 6;
  const col = look.hairShade;
  // inner-end and outer-end heights per expression
  let inner = -50;
  let outer = -50;
  if (expr === 'angry' || expr === 'determined') {
    inner = -36;
    outer = -56;
  } else if (expr === 'sad' || expr === 'nervous' || expr === 'teary' || expr === 'blush') {
    inner = -62;
    outer = -44;
  } else if (expr === 'shocked' || expr === 'curious') {
    inner = -70;
    outer = -66;
  } else if (expr === 'smug') {
    inner = -46;
    outer = -58;
  }
  const sharp = look.brows === 'sharp';
  return (
    <g stroke={col} strokeWidth={w} strokeLinecap="round" fill="none">
      <path d={`M${dx - 20} ${inner} Q${dx - 52} ${(inner + outer) / 2 - (sharp ? 2 : 8)} ${dx - 80} ${outer + (sharp ? 6 : 0)}`} />
      <path d={`M${dx + 20} ${expr === 'curious' ? inner + 14 : inner} Q${dx + 52} ${(inner + outer) / 2 - (sharp ? 2 : 8)} ${dx + 80} ${outer + (sharp ? 6 : 0)}`} />
    </g>
  );
};

const Mouth: React.FC<{expr: Expr; talk: number; dx: number; f: number}> = ({expr, talk, dx, f}) => {
  const open = Math.max(0, Math.min(1, talk));
  const y = 98;
  const wide = expr === 'happy' || expr === 'laugh' || expr === 'smile' || expr === 'love' ? 1.25 : expr === 'shocked' ? 0.8 : 1;
  if (open > 0.06 || expr === 'shocked' || expr === 'laugh') {
    const h = expr === 'shocked' ? 26 + open * 18 : expr === 'laugh' ? 22 + open * 12 : 6 + open * 26;
    const w = 22 * wide + (expr === 'shocked' ? 0 : open * 6);
    return (
      <g transform={`translate(${dx} ${y})`}>
        {expr === 'laugh' || expr === 'happy' || expr === 'smile' || expr === 'love' ? (
          <path d={`M${-w} ${-4} Q0 ${-8} ${w} ${-4} Q${w * 0.8} ${h} 0 ${h + 2} Q${-w * 0.8} ${h} ${-w} ${-4} Z`} fill="#8a2a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        ) : (
          <ellipse cx={0} cy={h / 2 - 4} rx={w * 0.8} ry={h / 2 + 2} fill="#8a2a3a" stroke={INK} strokeWidth={5} />
        )}
        <ellipse cx={0} cy={h - 4} rx={w * 0.45} ry={Math.max(2, h * 0.22)} fill="#ff7a8a" />
      </g>
    );
  }
  switch (expr) {
    case 'smile':
    case 'love':
    case 'blush':
      return <path d={`M${dx - 22} ${y - 4} Q${dx} ${y + 16} ${dx + 22} ${y - 4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case 'happy':
      return <path d={`M${dx - 26} ${y - 6} Q${dx} ${y + 26} ${dx + 26} ${y - 6} Z`} fill="#8a2a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
    case 'sad':
    case 'teary':
      return <path d={`M${dx - 18} ${y + 8} Q${dx} ${y - 6} ${dx + 18} ${y + 8}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case 'angry':
      return <path d={`M${dx - 20} ${y + 6} L${dx + 20} ${y + 2}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    case 'smug':
      return <path d={`M${dx - 20} ${y + 4} Q${dx + 6} ${y + 10} ${dx + 24} ${y - 8}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case 'nervous':
      return <path d={`M${dx - 22} ${y + 2} q7 -8 14 0 q7 8 14 0 q7 -8 14 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(0 ${Math.sin(f * 0.8) * 1.5})`} />;
    case 'determined':
      return <path d={`M${dx - 18} ${y + 2} Q${dx} ${y + 8} ${dx + 18} ${y + 2}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
    case 'curious':
      return <ellipse cx={dx + 4} cy={y + 4} rx={7} ry={8} fill="#8a2a3a" stroke={INK} strokeWidth={4} />;
    default:
      return <path d={`M${dx - 14} ${y} Q${dx} ${y + 6} ${dx + 14} ${y}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
};

/* ----------------------------------------------------------------- hair */
const HairBack: React.FC<{look: Look; sway: number}> = ({look, sway}) => {
  const c = look.hairColor;
  const sh = look.hairShade;
  const s = sway;
  switch (look.hair) {
    case 'emmaWavy': {
      // voluminous wavy hair (matches the channel artwork)
      const wave = (side: 1 | -1) => {
        const pts: string[] = [];
        for (let i = 0; i <= 10; i++) {
          const yy = -40 + i * 56;
          const xx = side * (150 + Math.sin(i * 1.3) * 26 + i * 4 + (i > 6 ? -(i - 6) * 10 : 0)) + s * i * 2.2;
          pts.push(`${xx} ${yy}`);
        }
        return pts;
      };
      const L = wave(-1);
      const R = wave(1);
      return (
        <g>
          <path d={`M-140 -60 Q-200 -40 ${L[0]} ${L.slice(1).map((p, i) => `${i % 2 ? 'T' : 'Q'} ${i % 2 ? '' : `${parseFloat(p) - 40} ${parseFloat(p.split(' ')[1]) - 28} `}${p}`).join(' ')} Q${s * 20} 620 ${R[10]} ${R.slice(0, 10).reverse().map((p, i) => `${i % 2 ? 'T' : 'Q'} ${i % 2 ? '' : `${parseFloat(p) + 40} ${parseFloat(p.split(' ')[1]) + 28} `}${p}`).join(' ')} Q200 -40 140 -60 Q0 -200 -140 -60 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {[-110, -60, 60, 110].map((x, i) => (
            <path key={i} d={`M${x} 80 q${i % 2 ? 24 : -24} 70 0 140 q${i % 2 ? -24 : 24} 70 0 140 q${i % 2 ? 20 : -20} 60 ${s * 6} 130`} stroke={sh} strokeWidth={6} fill="none" />
          ))}
          <path d="M-60 120 q-18 60 0 120 M70 140 q18 60 0 120" stroke="rgba(255,200,180,0.35)" strokeWidth={7} fill="none" />
        </g>
      );
    }
    case 'emma':
      return (
        <g>
          <path d={`M-140 -60 Q-170 120 ${-150 + s * 10} 330 Q${-140 + s * 14} 470 ${-90 + s * 18} 520 Q0 ${560 + s * 6} ${90 + s * 18} 520 Q${140 + s * 14} 470 ${150 + s * 10} 330 Q170 120 140 -60 Q0 -190 -140 -60 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d={`M-90 100 Q${-110 + s * 8} 300 ${-60 + s * 14} 470 M60 120 Q${90 + s * 8} 320 ${50 + s * 14} 480`} stroke={sh} strokeWidth={6} fill="none" />
        </g>
      );
    case 'olivia':
    case 'long':
      return (
        <g>
          <path d={`M-136 -60 Q-160 100 ${-140 + s * 8} 260 Q${-120 + s * 10} 360 ${-60 + s * 12} 380 L${60 + s * 12} 380 Q${120 + s * 10} 360 ${140 + s * 8} 260 Q160 100 136 -60 Q0 -180 -136 -60 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {look.hair === 'olivia' && <path d={`M-110 160 q-20 40 0 80 q20 40 0 80 M110 160 q20 40 0 80 q-20 40 0 80`} stroke={sh} strokeWidth={6} fill="none" />}
        </g>
      );
    case 'mia':
    case 'pony':
      // high ponytail swinging behind
      return (
        <g transform={`rotate(${s * 6} 60 -150)`}>
          <path d="M40 -170 Q160 -190 190 -60 Q210 80 150 200 Q130 120 120 40 Q100 -60 40 -120 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M120 -90 Q170 0 150 140" stroke={look.hairShade} strokeWidth={6} fill="none" />
        </g>
      );
    case 'bob':
      return <path d="M-138 -40 Q-150 100 -110 150 L110 150 Q150 100 138 -40 Q0 -180 -138 -40 Z" fill={c} stroke={INK} strokeWidth={LW} />;
    case 'bun':
      return <circle cx={0} cy={-170} r={60} fill={c} stroke={INK} strokeWidth={LW} />;
    default:
      return null;
  }
};

const HairFront: React.FC<{look: Look; sway: number}> = ({look, sway}) => {
  const c = look.hairColor;
  const sh = look.hairShade;
  const s = sway;
  switch (look.hair) {
    case 'noah':
      // messy spiky orange-red hair
      return (
        <g>
          <path
            d={`M-132 10 L-150 -40 L-126 -60 L-150 -110 L-104 -112 L-108 -160 L-60 -140 L-50 -190 L-10 -150 L20 -200 L40 -146 L86 -180 L84 -126 L136 -130 L118 -80 L150 -50 L124 -30 L136 10 L104 -26 L90 30 L64 -30 L40 20 L18 -40 L-10 22 L-30 -40 L-60 26 L-74 -34 L-104 20 L-110 -30 Z`}
            fill={c}
            stroke={INK}
            strokeWidth={LW}
            strokeLinejoin="round"
          />
          <path d={`M-40 -150 L${-20 + s * 4} -230 L0 -150`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M-70 -110 L-40 -60 M10 -130 L20 -70 M70 -120 L60 -70" stroke={sh} strokeWidth={6} />
          <path d="M-80 -130 Q-40 -150 0 -140" stroke="rgba(255,220,180,0.6)" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'emma':
    case 'emmaWavy':
      return (
        <g>
          {look.hair === 'emmaWavy' && (
            <g>
              <path d={`M-132 -30 Q-170 40 -140 110 Q-110 170 ${-150 + s * 6} 250 Q-104 200 -100 120 Q-86 50 -96 20 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
              <path d={`M132 -30 Q170 40 140 110 Q110 170 ${150 + s * 6} 250 Q104 200 100 120 Q86 50 96 20 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            </g>
          )}
          {/* side locks framing the face */}
          <path d={`M-128 -40 Q-150 80 ${-120 + s * 6} 220 Q-100 140 -96 30 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d={`M128 -40 Q150 80 ${120 + s * 6} 220 Q100 140 96 30 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {/* side-swept bangs */}
          <path d="M-134 -10 Q-140 -150 0 -160 Q140 -150 134 -10 Q110 -80 70 -70 Q40 -10 10 10 Q20 -50 0 -70 Q-30 -10 -70 0 Q-56 -50 -60 -80 Q-110 -60 -134 -10 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M-60 -130 Q0 -150 60 -130" stroke="rgba(255,200,180,0.55)" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M-30 -60 Q-20 -30 -40 0 M40 -50 Q50 -20 34 4" stroke={sh} strokeWidth={5} fill="none" />
          {/* the big pink bow */}
          {look.bow && (
            <g transform="translate(78 -142) rotate(18)">
              <path d="M0 0 Q-70 -60 -84 -6 Q-80 44 0 0 Z" fill={look.bow} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d="M0 0 Q70 -60 84 -6 Q80 44 0 0 Z" fill={look.bow} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <path d="M-6 6 L-30 60 L-12 52 L-4 70 L6 8 Z M6 6 L30 58 L12 52 L4 70" fill={look.bow} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <circle r={16} fill={look.bow} stroke={INK} strokeWidth={6} />
              <path d="M-60 -20 Q-40 -34 -20 -16" stroke="rgba(255,255,255,0.6)" strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          )}
        </g>
      );
    case 'jake':
      return (
        <g>
          <path d="M-128 -10 Q-140 -150 0 -158 Q140 -150 128 -10 Q120 -70 90 -86 L70 -50 L50 -90 L20 -54 L0 -96 L-24 -56 L-50 -92 L-74 -52 L-96 -84 Q-120 -60 -128 -10 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M-60 -130 Q0 -146 50 -130" stroke="rgba(255,220,180,0.4)" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'mia':
      return (
        <g>
          <path d="M-134 0 Q-140 -150 0 -160 Q140 -150 134 0 L120 30 Q110 -40 96 -50 L-96 -50 Q-110 -40 -120 30 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {/* blunt bangs */}
          <path d="M-106 -40 L-100 -10 L-70 -36 L-56 0 L-30 -34 L-10 0 L14 -34 L34 0 L56 -34 L74 -2 L96 -36 L104 -10 L108 -60 Q0 -110 -108 -60 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <circle cx={78} cy={-148} r={18} fill="#ffd1f0" stroke={INK} strokeWidth={5} />
          <path d="M-60 -130 Q0 -146 60 -130" stroke="rgba(255,230,255,0.5)" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'daniel':
      return (
        <g>
          {/* styled swept-back quiff */}
          <path d="M-126 -10 Q-136 -120 -60 -170 Q30 -210 120 -150 Q150 -110 128 -10 Q120 -70 100 -90 Q60 -120 -10 -110 Q-90 -100 -112 -50 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M-90 -140 Q0 -200 110 -140" stroke={sh} strokeWidth={6} fill="none" />
          <path d="M-60 -160 Q20 -190 90 -150" stroke="rgba(255,255,255,0.35)" strokeWidth={6} fill="none" />
        </g>
      );
    case 'olivia':
      return (
        <g>
          <path d={`M-130 -30 Q-150 80 ${-118 + s * 6} 210 Q-100 120 -96 20 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d={`M130 -30 Q150 80 ${118 + s * 6} 210 Q100 120 96 20 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {/* side part, soft waves */}
          <path d="M-134 -10 Q-140 -150 -30 -160 Q140 -160 134 -10 Q120 -60 70 -90 Q0 -60 -40 -110 Q-60 -40 -110 -40 Q-126 -30 -134 -10 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          <path d="M-20 -150 Q40 -150 90 -120" stroke="rgba(255,255,255,0.55)" strokeWidth={8} fill="none" strokeLinecap="round" />
          <rect x={-104} y={-104} width={36} height={12} rx={6} fill="#bfe8ff" stroke={INK} strokeWidth={4} transform="rotate(-20 -86 -98)" />
        </g>
      );
    case 'bob':
    case 'long':
    case 'pony':
    case 'bun':
      return <path d="M-132 -10 Q-140 -150 0 -158 Q140 -150 132 -10 Q110 -80 40 -86 Q0 -50 -40 -86 Q-110 -80 -132 -10 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
    case 'buzz':
      return <path d="M-122 -30 Q-126 -150 0 -150 Q126 -150 122 -30 Q100 -100 0 -104 Q-100 -100 -122 -30 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
    default:
      return <path d="M-128 -10 Q-140 -150 0 -158 Q140 -150 128 -10 Q116 -70 70 -84 L40 -60 L10 -90 L-20 -60 L-60 -88 Q-110 -70 -128 -10 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />;
  }
};

/* ---------------------------------------------------------------- limbs */
const ArmShape: React.FC<{arm: Arm; sleeve: string; skin: string; prop: Prop; bare: boolean; cuff?: string}> = ({arm, sleeve, skin, prop, bare, cuff}) => {
  const L1 = 150;
  const L2 = 140;
  const col = bare ? skin : sleeve;
  const w = bare ? 34 : 48;
  return (
    <g transform={`rotate(${-arm.a})`}>
      <line x1={0} y1={0} x2={0} y2={L1} stroke={INK} strokeWidth={w + LW * 2} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={L1} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <g transform={`translate(0 ${L1}) rotate(${arm.e})`}>
        <line x1={0} y1={0} x2={0} y2={L2} stroke={INK} strokeWidth={w - 4 + LW * 2} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={L2} stroke={col} strokeWidth={w - 4} strokeLinecap="round" />
        <circle cx={0} cy={0} r={(w - 4) / 2} fill={col} />
        {!bare && <rect x={-(w - 2) / 2} y={L2 - 18} width={w - 2} height={18} rx={6} fill={cuff ?? col} stroke={INK} strokeWidth={4} />}
        <g transform={`translate(0 ${L2 + 18})`}>
          <ellipse cx={0} cy={0} rx={24} ry={27} fill={skin} stroke={INK} strokeWidth={6} />
          <path d="M-14 10 Q0 18 14 10" stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />
          {prop !== 'none' && (
            <g transform={`rotate(${arm.a - arm.e})`}>
              <PropShape p={prop} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/* --------------------------------------------------------------- person */
export type PersonProps = {
  look: Look;
  x: number;
  y: number; // feet
  s?: number;
  expr?: Expr;
  talk?: number; // 0..1 mouth openness (lip sync)
  blink?: number; // 0..1; undefined = automatic
  lookX?: number;
  lookY?: number;
  turn?: number; // -1..1 three-quarter head/body turn
  headTilt?: number;
  bodyTilt?: number;
  armL?: Arm | ArmPreset;
  armR?: Arm | ArmPreset;
  propL?: Prop;
  propR?: Prop;
  walk?: number; // phase in radians; undefined = standing
  blush?: number;
  sweat?: boolean;
  tears?: number;
  frame?: number;
  seed?: number;
  sway?: number; // hair sway (wind)
  shadow?: boolean;
  bust?: boolean; // draw only from the waist up (for close-ups / behind tables)
  squash?: number;
  flipX?: boolean;
  dim?: number; // 0..1 darken (background characters / night)
  /** vampire effects (temporary, never part of the base design) */
  eyeGlow?: string; // glowing eye colour, e.g. pink for Emma, red for Mia
  glowAmt?: number; // 0..1
  fangs?: boolean;
  aura?: string; // soft coloured aura behind the body
};

const armOf = (v: Arm | ArmPreset | undefined): Arm => (v === undefined ? ARM.rest : typeof v === 'string' ? ARM[v] : v);

export const Person: React.FC<PersonProps> = ({
  look,
  x,
  y,
  s = 1,
  expr = 'neutral',
  talk = 0,
  blink,
  lookX = 0,
  lookY = 0,
  turn = 0,
  headTilt = 0,
  bodyTilt = 0,
  armL,
  armR,
  propL = 'none',
  propR = 'none',
  walk,
  blush = 0,
  sweat = false,
  tears = 0,
  frame = 0,
  seed = 0,
  sway,
  shadow = true,
  bust = false,
  squash = 1,
  flipX = false,
  dim = 0,
  eyeGlow,
  glowAmt = 1,
  fangs = false,
  aura,
}) => {
  const f = frame;
  const hgt = look.height ?? 1;
  // automatic blinking, different rhythm per character
  const autoBlink = (() => {
    const p = (f + seed * 37) % (110 + (seed % 5) * 9);
    return p < 3 ? 1 : p < 5 ? 0.5 : 0;
  })();
  const bl = blink ?? autoBlink;
  const breathe = Math.sin(f * 0.07 + seed) * 3;
  const isWalk = walk !== undefined;
  const sw = isWalk ? Math.sin(walk!) : 0;
  const bob = isWalk ? Math.abs(Math.cos(walk!)) * 14 : 0;
  const hs = sway ?? Math.sin(f * 0.05 + seed) * 0.6 + (isWalk ? Math.sin(walk! * 2) * 0.6 : 0);
  const tdx = turn * 30; // feature shift for 3/4 turn
  const a1 = armOf(armL);
  const a2 = armOf(armR);
  const walkArm = (a: Arm, k: number): Arm => (isWalk && a === ARM.rest ? {a: a.a + k * sw * 14, e: 12 + Math.max(0, k * sw) * 20} : a);
  const dress = look.top === 'dress';
  const bareArms = dress;
  const sleeve = look.top === 'tee' ? look.skin : look.top === 'waiter' ? look.topColor2 ?? '#fff' : look.topColor;

  const torso = () => {
    const c = look.topColor;
    const c2 = look.topColor2 ?? '#ffffff';
    switch (look.top) {
      case 'hoodie':
        return (
          <g>
            <path d="M-110 -660 Q-130 -520 -112 -380 Q0 -360 112 -380 Q130 -520 110 -660 Q0 -690 -110 -660 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-70 -668 Q0 -610 70 -668 Q60 -700 0 -704 Q-60 -700 -70 -668 Z" fill={c2} stroke={INK} strokeWidth={6} />
            <path d="M-20 -630 L-26 -560 M20 -630 L26 -560" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />
            <circle cx={-26} cy={-556} r={6} fill="#ffffff" stroke={INK} strokeWidth={3} />
            <circle cx={26} cy={-556} r={6} fill="#ffffff" stroke={INK} strokeWidth={3} />
            <path d="M-70 -470 L70 -470 L84 -400 L-84 -400 Z" fill={c2} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <rect x={-114} y={-404} width={228} height={26} rx={10} fill={c2} stroke={INK} strokeWidth={5} />
          </g>
        );
      case 'jacket':
        return (
          <g>
            <path d="M-56 -660 L-60 -390 L60 -390 L56 -660 Z" fill={c2} stroke={INK} strokeWidth={6} />
            <path d="M-110 -660 Q-130 -520 -114 -384 L-46 -384 L-36 -620 L-60 -668 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M110 -660 Q130 -520 114 -384 L46 -384 L36 -620 L60 -668 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-60 -668 L-30 -620 L-44 -600 Z M60 -668 L30 -620 L44 -600 Z" fill="#2e8a4a" stroke={INK} strokeWidth={5} />
            <path d="M-90 -500 L-56 -500 M90 -500 L56 -500" stroke={INK} strokeWidth={5} />
          </g>
        );
      case 'blazer':
        return (
          <g>
            <path d="M-50 -660 L-56 -440 L56 -440 L50 -660 Z" fill={c2} stroke={INK} strokeWidth={6} />
            <path d="M-108 -660 Q-124 -540 -104 -430 L-20 -430 L-30 -560 L-56 -668 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M108 -660 Q124 -540 104 -430 L20 -430 L30 -560 L56 -668 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-56 -668 L-30 -560 L-50 -580 Z M56 -668 L30 -560 L50 -580 Z" fill="#b08ae0" stroke={INK} strokeWidth={5} />
            <circle cx={-24} cy={-480} r={7} fill="#ffffff" stroke={INK} strokeWidth={3} />
          </g>
        );
      case 'suit':
      case 'waiter':
        return (
          <g>
            <path d="M-46 -664 L-50 -400 L50 -400 L46 -664 Z" fill={c2} stroke={INK} strokeWidth={6} />
            {look.top === 'suit' ? (
              <path d="M-10 -650 L10 -650 L16 -470 L0 -444 L-16 -470 Z" fill={look.tie ?? '#8a1a2a'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            ) : (
              <path d="M-30 -660 L0 -646 L30 -660 L30 -630 L0 -644 L-30 -630 Z" fill={look.tie ?? '#1e1e24'} stroke={INK} strokeWidth={4} />
            )}
            <path d="M-112 -660 Q-130 -520 -112 -384 L-28 -384 L-24 -560 L-50 -668 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M112 -660 Q130 -520 112 -384 L28 -384 L24 -560 L50 -668 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-50 -668 L-24 -560 L-56 -600 Z M50 -668 L24 -560 L56 -600 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={-34} cy={-450} r={6} fill="#3a3a48" stroke={INK} strokeWidth={2} />
            {look.top === 'suit' && <path d="M58 -600 l26 -6 l2 14 l-24 4 Z" fill="#ffffff" stroke={INK} strokeWidth={3} />}
          </g>
        );
      case 'dress':
        return (
          <g>
            {/* elegant gown: fitted bodice, flowing floor-length skirt */}
            <path d={`M-84 -420 Q-150 -200 ${-200 + sw * 10} -20 Q0 20 ${200 + sw * 10} -20 Q150 -200 84 -420 Z`} fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d={`M-40 -400 Q-80 -200 ${-90 + sw * 8} -30 M40 -400 Q90 -200 ${100 + sw * 8} -26 M0 -410 L${sw * 6} -16`} stroke={c2} strokeWidth={6} fill="none" opacity={0.8} />
            <path d="M-90 -640 Q-100 -520 -84 -420 Q0 -404 84 -420 Q100 -520 90 -640 Q0 -600 -90 -640 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-90 -640 Q0 -590 90 -640" stroke={c2} strokeWidth={8} fill="none" />
            <path d="M-84 -428 Q0 -410 84 -428" stroke={c2} strokeWidth={10} fill="none" />
            {/* sparkles on the fabric */}
            {[[-60, -200], [50, -260], [-20, -120], [90, -100]].map(([sx, sy], i) => (
              <path key={i} d={`M${sx} ${sy - 10} l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z`} fill="#ffffff" opacity={0.5 + 0.5 * Math.sin(f * 0.2 + i)} />
            ))}
          </g>
        );
      case 'sweater':
        return (
          <g>
            <path d="M-110 -660 Q-128 -520 -110 -380 Q0 -364 110 -380 Q128 -520 110 -660 Q0 -684 -110 -660 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-40 -672 Q0 -640 40 -672" stroke={INK} strokeWidth={6} fill="none" />
            <rect x={-114} y={-404} width={228} height={30} rx={10} fill={c} stroke={INK} strokeWidth={5} />
            {new Array(10).fill(0).map((_, i) => <line key={i} x1={-100 + i * 22} y1={-400} x2={-100 + i * 22} y2={-378} stroke={INK} strokeWidth={2} opacity={0.35} />)}
            <path d="M-40 -672 Q0 -650 40 -672 Q0 -630 -40 -672 Z" fill={c} stroke={INK} strokeWidth={4} />
          </g>
        );
      default: // tee
        return (
          <g>
            <path d="M-108 -660 Q-120 -520 -106 -390 Q0 -376 106 -390 Q120 -520 108 -660 Q0 -680 -108 -660 Z" fill={c} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
            <path d="M-36 -672 Q0 -636 36 -672" stroke={INK} strokeWidth={6} fill="none" />
            <path d="M-132 -650 L-150 -560 L-110 -548 Z M132 -650 L150 -560 L110 -548 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
        );
    }
  };

  const legs = () => {
    if (dress) {
      return (
        <g>
          <ellipse cx={-40 + sw * 10} cy={-8} rx={34} ry={14} fill={look.shoes} stroke={INK} strokeWidth={5} />
          <ellipse cx={40 - sw * 10} cy={-8} rx={34} ry={14} fill={look.shoes} stroke={INK} strokeWidth={5} />
        </g>
      );
    }
    const skirt = look.bottom === 'skirt';
    const legCol = skirt ? '#3a2a4a' : look.bottomColor;
    return (
      <g>
        {[-1, 1].map((k) => (
          <g key={k} transform={`translate(${k * 42} -400) rotate(${k * 2 + (isWalk ? k * sw * 16 : 0)})`}>
            <rect x={-30} y={0} width={60} height={370} rx={22} fill={legCol} stroke={INK} strokeWidth={LW} />
            <path d={`M-38 350 Q-40 400 ${10} 404 Q46 404 40 352 Z`} fill={look.shoes} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M-36 388 L38 388" stroke={INK} strokeWidth={4} opacity={0.5} />
          </g>
        ))}
        {skirt && <path d="M-112 -420 L-150 -250 Q0 -226 150 -250 L112 -420 Z" fill={look.bottomColor} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />}
        {skirt && <path d="M-60 -410 L-80 -246 M0 -410 L0 -236 M60 -410 L80 -246" stroke="rgba(0,0,0,0.15)" strokeWidth={5} />}
      </g>
    );
  };

  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s * (flipX ? -1 : 1) / Math.sqrt(squash)} ${s * hgt * squash})`}>
      {shadow && !bust && <ellipse cx={0} cy={6} rx={150} ry={22} fill="rgba(0,0,0,0.22)" />}
      {aura && (
        <g opacity={0.55 + 0.15 * Math.sin(f * 0.15)}>
          <ellipse cx={0} cy={-560} rx={260} ry={520} fill={aura} opacity={0.18} />
          <ellipse cx={0} cy={-640} rx={200} ry={400} fill={aura} opacity={0.22} />
        </g>
      )}
      <g transform={`rotate(${bodyTilt} 0 -400)`}>
        {/* hair that falls behind the body */}
        <g transform={`translate(${tdx * 0.3} ${-800 + breathe * 0.4}) rotate(${headTilt * 0.5})`}>
          <HairBack look={look} sway={hs} />
        </g>
        {!bust && legs()}
        {/* neck */}
        <rect x={-26} y={-720} width={52} height={70} fill={look.skin} stroke={INK} strokeWidth={6} />
        <g transform={`translate(0 ${breathe * 0.5})`}>{torso()}</g>
        {/* arms (screen-left arm is mirrored) */}
        <g transform={`translate(-104 ${-646 + breathe * 0.5}) scale(-1 1)`}>
          <ArmShape arm={walkArm(a1, 1)} sleeve={sleeve} skin={look.skin} prop={propL} bare={bareArms} cuff={look.top === 'suit' ? '#ffffff' : undefined} />
        </g>
        <g transform={`translate(104 ${-646 + breathe * 0.5})`}>
          <ArmShape arm={walkArm(a2, -1)} sleeve={sleeve} skin={look.skin} prop={propR} bare={bareArms} cuff={look.top === 'suit' ? '#ffffff' : undefined} />
        </g>
        {/* head */}
        <g transform={`translate(${tdx * 0.25} ${-800 + breathe * 0.4}) rotate(${headTilt})`}>
          <ellipse cx={-114 + tdx * 0.5} cy={20} rx={20} ry={30} fill={look.skin} stroke={INK} strokeWidth={6} />
          <ellipse cx={114 + tdx * 0.5} cy={20} rx={20} ry={30} fill={look.skin} stroke={INK} strokeWidth={6} />
          {look.earrings && (
            <>
              <circle cx={-114 + tdx * 0.5} cy={56} r={8} fill={look.earrings} stroke={INK} strokeWidth={3} />
              <circle cx={114 + tdx * 0.5} cy={56} r={8} fill={look.earrings} stroke={INK} strokeWidth={3} />
            </>
          )}
          <path d="M-118 -20 C-122 -130 122 -130 118 -20 C116 60 66 136 0 154 C-66 136 -116 60 -118 -20 Z" fill={look.skin} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
          {/* blush */}
          {blush > 0 && (
            <g opacity={blush}>
              <ellipse cx={-74 + tdx} cy={66} rx={30} ry={14} fill="#ff8aa8" opacity={0.75} />
              <ellipse cx={74 + tdx} cy={66} rx={30} ry={14} fill="#ff8aa8" opacity={0.75} />
              {blush > 0.6 &&
                [-1, 1].map((k) => (
                  <path key={k} d={`M${k * 74 + tdx - 16} 72 l8 -14 M${k * 74 + tdx - 2} 74 l8 -14 M${k * 74 + tdx + 12} 72 l8 -14`} stroke="#e8507a" strokeWidth={3} strokeLinecap="round" />
                ))}
            </g>
          )}
          {!(look.female) && <path d={`M${tdx - 6} 52 l6 8 l-8 2`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />}
          {look.female && <path d={`M${tdx - 2} 56 l4 4`} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />}
          <Eye x={-52 + tdx} side={-1} look={eyeGlow && glowAmt > 0.5 ? {...look, eyes: eyeGlow} : look} expr={expr} open={1 - bl} lx={lookX} ly={lookY} squash={turn > 0.2 ? 0.86 : 1} />
          <Eye x={52 + tdx} side={1} look={eyeGlow && glowAmt > 0.5 ? {...look, eyes: eyeGlow} : look} expr={expr} open={1 - bl} lx={lookX} ly={lookY} squash={turn < -0.2 ? 0.86 : 1} />
          {eyeGlow && glowAmt > 0 && (
            <g opacity={glowAmt * (0.75 + 0.25 * Math.sin(f * 0.3))}>
              {[-52, 52].map((ex) => (
                <g key={ex}>
                  <circle cx={ex + tdx} cy={20} r={62} fill={eyeGlow} opacity={0.22} />
                  <circle cx={ex + tdx} cy={20} r={38} fill={eyeGlow} opacity={0.3} />
                  <circle cx={ex + tdx + lookX * 9} cy={22} r={9} fill="#ffffff" opacity={0.9} />
                </g>
              ))}
            </g>
          )}
          <Brows look={look} expr={expr} dx={tdx} />
          <Mouth expr={expr} talk={talk} dx={tdx} f={f} />
          {fangs && (
            <g fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round">
              <path d={`M${tdx - 16} ${talk > 0.06 || expr === 'shocked' || expr === 'laugh' ? 94 : 100} l6 ${talk > 0.3 ? 16 : 14} l6 -${talk > 0.3 ? 16 : 14} Z`} />
              <path d={`M${tdx + 4} ${talk > 0.06 || expr === 'shocked' || expr === 'laugh' ? 94 : 100} l6 ${talk > 0.3 ? 16 : 14} l6 -${talk > 0.3 ? 16 : 14} Z`} />
            </g>
          )}
          {tears > 0 &&
            [-1, 1].map((k) => {
              const p = ((f + k * 7) % 30) / 30;
              return <path key={k} d={`M${k * 60 + tdx} ${58 + p * 70} q-8 14 0 18 q8 -4 0 -18 Z`} fill="#8fd8ff" stroke={INK} strokeWidth={2} opacity={tears * (1 - p)} />;
            })}
          {tears > 0.5 && [-1, 1].map((k) => <path key={`t${k}`} d={`M${k * 60 + tdx} 52 Q${k * 64 + tdx} 90 ${k * 58 + tdx} 130`} stroke="#bfe8ff" strokeWidth={6} fill="none" opacity={0.6} />)}
          <g transform={`translate(${tdx * 0.4} 0)`}>
            <HairFront look={look} sway={hs} />
          </g>
          {sweat && (
            <g transform={`translate(${126 + tdx * 0.3} ${-40 + (f % 30)})`} opacity={1 - (f % 30) / 34}>
              <path d="M0 0 Q-16 24 0 34 Q16 24 0 0 Z" fill="#9fdcff" stroke={INK} strokeWidth={4} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
