import React from "react";
import { interpolate } from "remotion";
import type { PropIcon } from "./types";

const INK = "#161616";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Pedang tegak, titik putar (0,0) di tengah gagang.
const Sword: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M -10 -16 L -10 -100 L 0 -122 L 0 -16 Z" fill="#eef2f6" />
    <path d="M 0 -16 L 0 -122 L 10 -100 L 10 -16 Z" fill="#9aa7b5" />
    <rect x={-6} y={-12} width={12} height={32} rx={3} fill="#7a4a24" />
    <rect x={-26} y={-20} width={52} height={11} rx={5} fill="#5c3517" />
    <circle cy={25} r={8} fill="#7a4a24" />
  </g>
);

// frame = frame lokal sejak ikon muncul (30 fps). Total 40 frame.
const BattleSwords: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame >= 40) return null;
  // Sudut pedang kiri; pedang kanan adalah cerminnya.
  const angle = interpolate(frame, [8, 14, 17, 23], [-22, 48, 48, -12], clamp);
  // Gagang merenggang saat beradu supaya bentuk X terlihat jelas.
  const gap = interpolate(frame, [8, 14, 17, 23], [13, 42, 42, 13], clamp);
  const pop = interpolate(frame, [0, 5, 7], [0, 1.18, 1], clamp);
  const opacity = interpolate(frame, [32, 39], [1, 0], clamp);
  const spark = interpolate(frame, [13, 14, 16, 20], [0, 1.2, 1, 0], clamp);
  return (
    <g transform={`scale(${pop})`} opacity={opacity}>
      <g transform={`translate(${-gap} -24) rotate(${angle})`}><Sword /></g>
      <g transform={`translate(${gap} -24) rotate(${-angle})`}><Sword /></g>
      {spark > 0 && (
        <g transform={`translate(0 -62) scale(${spark})`}>
          <path d="M 0 -40 L 8 -12 L 34 -24 L 16 0 L 40 14 L 10 12 L 6 36 L -4 12 L -30 24 L -14 2 L -40 -12 L -10 -12 Z" fill="#FACC15" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle r={11} fill="#FFF7C2" />
        </g>
      )}
    </g>
  );
};

const Flame: React.FC<{ frame: number; x?: number; y?: number; s?: number }> = ({ frame, x = 0, y = 0, s = 1 }) => {
  const k = 1 + 0.14 * Math.sin(frame * 0.7 + x), j = 1 + 0.12 * Math.cos(frame * 0.9 + x);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * j} ${s * k})`}>
      <path d="M 0 -58 C 8 -38 30 -30 26 -8 C 23 10 10 16 0 16 C -12 16 -26 8 -26 -10 C -26 -26 -12 -28 -14 -42 C -4 -36 -2 -28 -2 -28 C 4 -36 4 -46 0 -58 Z" fill="#F97316" stroke={INK} strokeWidth={3} />
      <path d="M 0 -30 C 6 -16 14 -12 12 0 C 10 9 4 12 0 12 C -8 12 -13 6 -12 -3 C -11 -12 -3 -16 0 -30 Z" fill="#FDE047" />
    </g>
  );
};
const Boat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
    <line x1={0} y1={0} x2={0} y2={-40} /><path d="M 2 -40 L 26 -30 L 2 -18 Z" fill="#E7D8B1" /><path d="M -30 -4 L 30 -4 L 20 14 L -20 14 Z" fill="#7C4A21" />
  </g>
);
const FLEET: [number, number][] = [[-84, 0], [-28, 0], [28, 0], [84, 0], [-56, 40], [0, 40], [56, 40]];
// Armada dirantai; dengan api = terbakar.
const Fleet: React.FC<{ frame: number; burning?: boolean }> = ({ frame, burning }) => {
  const pop = interpolate(frame, [0, 6, 9], [0, 1.1, 1], clamp);
  return (
    <g transform={`scale(${pop})`}>
      <path d="M -84 4 H 84 M -56 44 H 56 M -84 4 L -56 44 M -28 4 L 0 44 M 28 4 L 56 44" stroke="#D1D5DB" strokeWidth={4} strokeDasharray="7 5" fill="none" />
      {FLEET.map(([x, y], i) => <g key={i}><Boat x={x} y={y + Math.sin(frame * 0.15 + i) * 2} />{burning && frame > i * 6 && <Flame frame={frame} x={x} y={y - 8} s={0.8} />}</g>)}
    </g>
  );
};

export const Icon: React.FC<{ icon: PropIcon; frame: number }> = ({ icon, frame }) => {
  switch (icon) {
    case "battle":
      return <BattleSwords frame={frame} />;
    case "fleet":
      return <Fleet frame={frame} />;
    case "fire":
      return <Fleet frame={frame} burning />;
    default:
      return null;
  }
};
