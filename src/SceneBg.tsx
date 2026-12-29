import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { WideScene } from "./WideScene";

// Latar datar untuk beat mode "scene". Garis tanah di 72% tinggi layar.
const SKY: Record<string, [string, string, string]> = {
  field: ["#8ec5e8", "#f3e2b8", "#8a9a4e"],
  palace: ["#6e2a22", "#a8482f", "#c9a66b"],
  throne: ["#4a1c1c", "#7d2f27", "#b08d57"],
  battlefield: ["#8c6a5a", "#e0a96d", "#8a6b45"],
  city: ["#9fcbe6", "#f1dcae", "#b39a6b"],
  forest: ["#7fb3c9", "#cfe0b0", "#4f6b36"],
  beach: ["#8ed0ee", "#f7e7c0", "#e2c78b"],
  sea: ["#8ed0ee", "#dbeff6", "#2f6f8f"],
  night: ["#0b1630", "#2b3a63", "#2f2a26"],
  tent: ["#7a5a3a", "#b8925e", "#8a6b45"],
  fog: ["#8fa3ad", "#d5dee2", "#3d6375"],
  fire: ["#2a0d10", "#c2410c", "#3b1f2b"],
};

export const SceneBg: React.FC<{ env?: string; bgImage?: string; frame?: number }> = ({ env = "field", bgImage, frame: local }) => {
  const { width, height } = useVideoConfig(), globalFrame = useCurrentFrame(), frame = local ?? globalFrame;
  if (bgImage) return <AbsoluteFill><Img src={staticFile(bgImage)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
  if (width > height) return <WideScene env={env} colors={SKY[env] ?? SKY.field} frame={frame} />;
  const [top, low, ground] = SKY[env] ?? SKY.field;
  const indoor = env === "palace" || env === "throne";
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={top} /><stop offset="100%" stopColor={low} /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#sky)" />
        {indoor && [110, 370, 710, 970].map((x) => <g key={x} stroke="#161616" strokeWidth={6} fill="#c9973f"><rect x={x - 34} y={430} width={68} height={960} /><rect x={x - 55} y={400} width={110} height={40} /></g>)}
        {env === "city" && [60, 300, 620, 860].map((x, i) => <path key={x} d={`M ${x} 1390 v -${220 + (i % 2) * 90} l 80 -90 l 80 90 v ${220 + (i % 2) * 90} Z`} fill="#c98b5a" stroke="#161616" strokeWidth={6} />)}
        {env === "forest" && [80, 260, 830, 1000].map((x) => <g key={x} stroke="#161616" strokeWidth={6}><rect x={x - 16} y={1150} width={32} height={240} fill="#6b4a2f" /><circle cx={x} cy={1080} r={130} fill="#3f6b36" /></g>)}
        {env === "tent" && <path d="M 90 1390 L 540 640 L 990 1390 Z" fill="#d9c7a0" stroke="#161616" strokeWidth={6} />}
        {env === "battlefield" && <path d="M 0 1390 L 230 1090 L 470 1390 L 760 1020 L 1080 1390 Z" fill="#7a5a48" />}
        {env === "night" && <circle cx={850} cy={420} r={80} fill="#f4efd2" />}
        <rect y={1382} width={1080} height={538} fill={ground} />
        <path d="M 0 1382 H 1080" stroke="#161616" strokeWidth={6} />
      </svg>
    </AbsoluteFill>
  );
};
