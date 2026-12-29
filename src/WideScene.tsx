import React from "react";
import { AbsoluteFill } from "remotion";

// Latar 1920x1080 untuk beat mode "scene". Garis tanah di 72% (y = 778).
const INK = "#161616";
const Ship: React.FC<{ x: number; y: number; s?: number; sail?: string }> = ({ x, y, s = 1, sail = "#E7D8B1" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={6} strokeLinejoin="round">
    <rect x={-6} y={-190} width={12} height={190} fill="#4a2c17" />
    <path d="M 8 -185 Q 90 -140 8 -70 Z" fill={sail} />
    <path d="M -150 -10 L 150 -10 L 105 55 L -105 55 Z" fill="#7C4A21" />
  </g>
);
const Fire: React.FC<{ x: number; y: number; s: number; f: number }> = ({ x, y, s, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.1 * Math.cos(f * 0.8 + x))} ${s * (1 + 0.18 * Math.sin(f * 0.6 + x))})`}>
    <path d="M 0 -150 C 25 -95 80 -75 68 -18 C 58 30 25 42 0 42 C -32 42 -70 20 -68 -25 C -68 -68 -30 -72 -36 -112 C -10 -94 -4 -72 -4 -72 C 10 -96 12 -120 0 -150 Z" fill="#F97316" stroke={INK} strokeWidth={5} />
    <path d="M 0 -76 C 16 -40 38 -30 32 2 C 26 26 10 32 0 32 C -20 32 -34 16 -32 -8 C -28 -32 -8 -40 0 -76 Z" fill="#FDE047" />
  </g>
);

export const WideScene: React.FC<{ env: string; colors: [string, string, string]; frame: number }> = ({ env, colors, frame }) => {
  const [top, low, ground] = colors, indoor = env === "palace" || env === "throne", water = env === "sea" || env === "fog" || env === "fire" || env === "night";
  const bob = (i: number) => Math.sin(frame * 0.08 + i * 2) * 8;
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={top} /><stop offset="100%" stopColor={low} /></linearGradient></defs>
        <rect width={1920} height={1080} fill="url(#wsky)" />
        {indoor && (
          <g stroke={INK} strokeWidth={6}>
            <rect x={0} y={90} width={1920} height={60} fill="#3b1512" />
            {[140, 470, 1450, 1780].map((x) => <g key={x} fill="#c9973f"><rect x={x - 38} y={180} width={76} height={600} /><rect x={x - 62} y={150} width={124} height={44} /></g>)}
            <rect x={760} y={260} width={400} height={520} fill="#8f2424" /><rect x={800} y={300} width={320} height={480} fill="#b08d57" />
          </g>
        )}
        {env === "tent" && <path d="M 360 778 L 960 130 L 1560 778 Z" fill="#d9c7a0" stroke={INK} strokeWidth={6} />}
        {env === "battlefield" && <path d="M 0 778 L 380 420 L 760 778 L 1300 340 L 1920 778 Z" fill="#7a5a48" />}
        {env === "night" && <circle cx={1550} cy={230} r={80} fill="#f4efd2" />}
        {(env === "fog" || env === "fire" || env === "night") && <path d="M 0 778 L 0 560 L 260 430 L 520 620 L 900 520 L 1300 640 L 1620 380 L 1920 520 L 1920 778 Z" fill={env === "fire" ? "#5b1a12" : "#40525c"} />}
        <rect y={778} width={1920} height={302} fill={ground} />
        {!water && <path d="M 0 778 H 1920" stroke={INK} strokeWidth={6} />}
        {water && Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M ${((i * 290 + frame * 1.5) % 2100) - 120} ${820 + (i % 5) * 52} q 40 -16 80 0 q 40 16 80 0`} fill="none" stroke="#cfefff" strokeOpacity={0.45} strokeWidth={5} />)}
        {env === "night" && [300, 700, 1100, 1500].map((x, i) => <Ship key={x} x={x + frame * 0.3} y={790 + bob(i)} s={0.8} />)}
        {env === "sea" && [360, 960, 1560].map((x, i) => <Ship key={x} x={x + frame * 0.3} y={785 + bob(i)} s={0.9} />)}
        {env === "fog" && (
          <>
            {[1500, 1760].map((x, i) => <Ship key={x} x={x} y={770 + bob(i)} s={1.1} sail="#7b8794" />)}
            {[220, 560].map((x, i) => (
              <g key={x} transform={`translate(${x + Math.min(200, frame * 1.2)} ${860 + bob(i + 2)})`} stroke={INK} strokeWidth={5}>
                <path d="M -160 0 L 160 0 L 110 60 L -110 60 Z" fill="#7C4A21" />
                {[-90, -10, 70].map((bx) => <g key={bx}><ellipse cx={bx} cy={-35} rx={52} ry={42} fill="#d6a843" />{Array.from({ length: Math.min(6, Math.floor(frame / 12)) }).map((_, k) => <line key={k} x1={bx + 20} y1={-60 + k * 10} x2={bx + 80} y2={-82 + k * 10} strokeWidth={5} />)}</g>)}
              </g>
            ))}
            {Array.from({ length: 18 }).map((_, i) => {
              const p = (frame * 0.025 + i / 18) % 1, x = 1450 - p * 900, y = 560 - Math.sin(p * Math.PI) * 260 + p * 220 + (i % 4) * 14;
              return <g key={i} transform={`translate(${x} ${y}) rotate(${(p - 0.5) * -60})`}><line x1={0} y1={0} x2={60} y2={0} stroke={INK} strokeWidth={5} /><path d="M -14 0 L 4 -9 L 4 9 Z" fill={INK} /></g>;
            })}
            {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={((i * 460 + frame * 0.8) % 2300) - 180} cy={520 + (i % 3) * 120} rx={380} ry={80} fill="#fff" opacity={0.3} />)}
          </>
        )}
        {env === "fire" && (
          <>
            {[1050, 1330, 1610, 1850].map((x, i) => <g key={x}><Ship x={x} y={775 + bob(i)} s={0.95} sail="#8a5a3a" /><Fire x={x} y={720} s={0.5 + Math.min(1, Math.max(0, (frame - i * 20) / 40))} f={frame} /></g>)}
            {[180, 470].map((x, i) => <g key={x}><Ship x={x + Math.min(320, frame * 3)} y={830 + bob(i + 4)} /><Fire x={x + Math.min(320, frame * 3)} y={800} s={0.9} f={frame} /></g>)}
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};
