import React from 'react';

/** Close-up phone screen with a chat from Mia containing a screenshot of Emma's old message. */
export const PhoneChat: React.FC<{show: number; screenshot: number; extra: number; x?: number; y?: number; s?: number}> = ({show, screenshot, extra, x = 960, y = 540, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-520} width={600} height={1040} rx={70} fill="#1a1a24" stroke="#1a1220" strokeWidth={10} />
    <rect x={-270} y={-490} width={540} height={980} rx={50} fill="#fff4fa" />
    <rect x={-60} y={-480} width={120} height={28} rx={14} fill="#1a1a24" />
    {/* header */}
    <rect x={-270} y={-440} width={540} height={110} fill="#f3e6ff" />
    <circle cx={-190} cy={-385} r={36} fill="#9a52e0" stroke="#1a1220" strokeWidth={4} />
    <text x={-190} y={-372} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffffff">M</text>
    <text x={-130} y={-392} fontFamily="Fredoka" fontWeight={700} fontSize={36} fill="#1a1220">Mia</text>
    <text x={-130} y={-354} fontFamily="Fredoka" fontWeight={600} fontSize={24} fill="#8a7a9a">online</text>
    {/* Mia's message bubble */}
    <g opacity={show} transform={`translate(0 ${(1 - show) * 30})`}>
      <rect x={-240} y={-300} width={400} height={80} rx={30} fill="#e6d4ff" />
      <text x={-215} y={-250} fontFamily="Fredoka" fontWeight={600} fontSize={30} fill="#1a1220">Look what I found...</text>
    </g>
    {/* screenshot of Emma's old message */}
    <g opacity={screenshot} transform={`translate(0 ${(1 - screenshot) * 40}) scale(${0.9 + screenshot * 0.1})`}>
      <rect x={-240} y={-190} width={460} height={420} rx={24} fill="#ffffff" stroke="#c9b8e0" strokeWidth={4} />
      <text x={-215} y={-148} fontFamily="Fredoka" fontWeight={600} fontSize={22} fill="#8a7a9a">Emma ♥ · 2 months ago</text>
      <rect x={-220} y={-125} width={420} height={210} rx={30} fill="#ff6fae" />
      {['Do you think Noah', 'would ever go on a', 'date with me?'].map((ln, i) => (
        <text key={i} x={-195} y={-75 + i * 50} fontFamily="Fredoka" fontWeight={700} fontSize={36} fill="#ffffff">
          {ln}
        </text>
      ))}
      <rect x={-20} y={110} width={220} height={70} rx={26} fill="#e6d4ff" />
      <text x={0} y={155} fontFamily="Fredoka" fontWeight={600} fontSize={26} fill="#1a1220">ask him!!! ♥</text>
    </g>
    <g opacity={extra} transform={`translate(0 ${(1 - extra) * 30})`}>
      <rect x={-240} y={260} width={330} height={80} rx={30} fill="#e6d4ff" />
      <text x={-215} y={310} fontFamily="Fredoka" fontWeight={600} fontSize={30} fill="#1a1220">You're welcome ;)</text>
    </g>
    <rect x={-240} y={400} width={480} height={60} rx={30} fill="#ffffff" stroke="#e0d0f0" strokeWidth={4} />
  </g>
);
