import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { camTransform, CamState, Geo, project, toScreen } from "./geo";
import type { Highlight } from "./types";
import { SERIF } from "./fonts";
const OCEAN = "#1E4E79", OCEAN_DEEP = "#0D253F", SHALLOW = "#38BDF8", LAND = "#C5B38A", BORDER = "#5A4A32";
type Props = { geo: Geo; cam: CamState; highlights: { h: Highlight; t: number }[]; parchment?: boolean; relief?: { src: string; bounds: [number, number, number, number] }; rivers?: string; blend?: React.CSSProperties["mixBlendMode"]; borders?: boolean };
const regionMatches = (r: Geo["regions"][number], h: Highlight) => {
  const key = h.by ?? "NAME";
  const v = key === "SUBJECTO" ? r.subj : key === "PARTOF" ? r.partof : r.name;
  return h.match.some((m) => m.toLowerCase() === v.toLowerCase());
};
export const MapLayer: React.FC<Props> = ({ geo, cam, highlights, parchment, relief, rivers, blend, borders = true }) => {
  const nw = relief && project([relief.bounds[0], relief.bounds[3]]), se = relief && project([relief.bounds[2], relief.bounds[1]]);
  const { w: W, h: H } = cam;
  const vx = cam.cx - W / 2 / cam.z, vy = cam.cy - (H * 0.46) / cam.z, vw = W / cam.z, vh = H / cam.z;
  const lit = highlights.map(({ h, t }) => ({ h, regs: geo.regions.filter((r) => regionMatches(r, h)), appear: interpolate(t, [0, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }));
  return (
    <>
    {/* Img Remotion menahan render sampai gambar selesai dimuat */}
    {relief && nw && se && (
      <AbsoluteFill style={{ backgroundColor: "#113756" }}>
        <Img src={staticFile(relief.src)} style={{ position: "absolute", left: toScreen(cam, nw)[0], top: toScreen(cam, nw)[1], width: (se[0] - nw[0]) * cam.z, height: (se[1] - nw[1]) * cam.z, maxWidth: "none" }} />
      </AbsoluteFill>
    )}
    {blend && (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: blend }}>
        <defs><clipPath id="landClipBlend" clipPathUnits="userSpaceOnUse"><path d={geo.landD} /></clipPath></defs>
        <g transform={camTransform(cam)}><g clipPath="url(#landClipBlend)">{lit.map(({ h, regs, appear }, i) => <g key={i} opacity={appear * 0.55}>{regs.map((r, j) => <path key={j} d={r.d} fill={h.fill} />)}</g>)}</g></g>
      </svg>
    )}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="seaFlat" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5E8C99" /><stop offset="100%" stopColor="#3F6B7C" /></linearGradient>
        <radialGradient id="ocean" cx="50%" cy="42%" r="75%"><stop offset="0%" stopColor="#266194" /><stop offset="65%" stopColor={OCEAN} /><stop offset="100%" stopColor={OCEAN_DEEP} /></radialGradient>
        <clipPath id="landClip" clipPathUnits="userSpaceOnUse"><path d={geo.landD} /></clipPath>
        <filter id="relief" filterUnits="userSpaceOnUse" x={vx} y={vy} width={vw} height={vh} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={0.18} numOctaves={5} seed={7} result="n" />
          <feDiffuseLighting in="n" surfaceScale={2.6 / Math.sqrt(cam.z)} lightingColor="#fff" diffuseConstant={1.1} result="light0"><feDistantLight azimuth={225} elevation={45} /></feDiffuseLighting>
          <feComponentTransfer in="light0" result="light"><feFuncR type="linear" slope={0.52} intercept={0.64} /><feFuncG type="linear" slope={0.52} intercept={0.64} /><feFuncB type="linear" slope={0.52} intercept={0.64} /></feComponentTransfer>
          <feComposite in="light" in2="SourceGraphic" operator="in" result="lightIn" />
          <feBlend in="SourceGraphic" in2="lightIn" mode="multiply" />
        </filter>
        <filter id="coast" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={5} result="d" /><feGaussianBlur in="d" stdDeviation={14} result="db" /><feFlood floodColor={SHALLOW} floodOpacity={0.55} /><feComposite in2="db" operator="in" result="halo" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={6} result="sb" /><feOffset in="sb" dx={5} dy={8} result="so" /><feFlood floodColor="#06121E" floodOpacity={0.65} /><feComposite in2="so" operator="in" result="shadow" />
          <feMerge><feMergeNode in="halo" /><feMergeNode in="shadow" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="vignette" cx="50%" cy="45%" r="72%"><stop offset="58%" stopColor="#091A2C" stopOpacity={0} /><stop offset="100%" stopColor="#091A2C" stopOpacity={0.48} /></radialGradient>
      </defs>
      {relief && nw && se ? (
        <>
          
                  </>
      ) : parchment ? (
        <>
          <rect width={W} height={H} fill="url(#seaFlat)" />
          <g transform={camTransform(cam)}>
            {[16, 8].map((dy) => <path key={dy} d={geo.landD} transform={`translate(0 ${dy / cam.z})`} fill={dy === 16 ? "rgba(13,31,41,0.35)" : "#9C8558"} />)}
            <path d={geo.landD} fill="#E6D5A8" />
          </g>
        </>
      ) : (
        <><rect width={W} height={H} fill="#071e36" /><g transform={camTransform(cam)}><image href={staticFile("basemap/sat/0_0.jpg")} x={-540} y={-540} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/0_1.jpg")} x={-270} y={-540} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/0_2.jpg")} x={0} y={-540} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/0_3.jpg")} x={270} y={-540} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/1_0.jpg")} x={-540} y={-270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/1_1.jpg")} x={-270} y={-270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/1_2.jpg")} x={0} y={-270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/1_3.jpg")} x={270} y={-270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/2_0.jpg")} x={-540} y={0} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/2_1.jpg")} x={-270} y={0} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/2_2.jpg")} x={0} y={0} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/2_3.jpg")} x={270} y={0} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/3_0.jpg")} x={-540} y={270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/3_1.jpg")} x={-270} y={270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/3_2.jpg")} x={0} y={270} width={270} height={270} preserveAspectRatio="none" /><image href={staticFile("basemap/sat/3_3.jpg")} x={270} y={270} width={270} height={270} preserveAspectRatio="none" /></g></>
      )}
      <g stroke="#7DD3FC" strokeOpacity={0.12} strokeWidth={1}>{[1, 2, 3, 4, 5].map((i) => (i * W) / 6).map((gx) => <line key={gx} x1={gx} y1={0} x2={gx} y2={H} />)}{[1, 2, 3, 4, 5].map((i) => (i * H) / 6).map((gy) => <line key={gy} x1={0} y1={gy} x2={W} y2={gy} />)}</g>
      {!parchment && !relief && <g filter="url(#coast)"><g transform={camTransform(cam)}><path d={geo.landD} fill="#4ce6ff" fillOpacity={0.08} stroke="#4ce6ff" strokeWidth={4} vectorEffect="non-scaling-stroke" /></g></g>}
      <g transform={camTransform(cam)}>
        {!blend && <g clipPath="url(#landClip)">{lit.map(({ h, regs, appear }, i) => <g key={i} opacity={appear} filter="url(#relief)">{regs.map((r, j) => <path key={j} d={r.d} fill={h.fill} />)}</g>)}</g>}
        {rivers && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={rivers} stroke="#0B3A5E" strokeWidth={7} strokeOpacity={0.75} vectorEffect="non-scaling-stroke" /><path d={rivers} stroke="#5CCBFA" strokeWidth={3.5} vectorEffect="non-scaling-stroke" /></g>}
        {borders && <g fill="none" stroke={parchment ? "#5A4A32" : "#fffbe6"} strokeOpacity={parchment ? 0.6 : relief ? 0.28 : 0.45} strokeWidth={1.3} vectorEffect="non-scaling-stroke" clipPath="url(#landClip)">{geo.regions.map((r, i) => <path key={i} d={r.d} vectorEffect="non-scaling-stroke" />)}</g>}
        <path d={geo.landD} fill="none" stroke={relief ? "#CFF6FF" : "#2D2418"} strokeWidth={relief ? 1.6 : 2.2} vectorEffect="non-scaling-stroke" />
        {lit.map(({ h, regs, appear }, i) => <g key={i} clipPath="url(#landClip)" opacity={appear}>{regs.map((r, j) => <path key={j} d={r.d} fill="none" stroke="#141414" strokeWidth={3.4} vectorEffect="non-scaling-stroke" />)}</g>)}
      </g>
      <rect width={W} height={H} fill="url(#vignette)" pointerEvents="none" />
    </svg>
    </>
  );
};
export const MapLabels: React.FC<Props> = ({ geo, cam, highlights }) => {
  const { w: W, h: H } = cam;
  const lit = highlights.map(({ h, t }) => ({ h, regs: geo.regions.filter((r) => regionMatches(r, h)), appear: interpolate(t, [0, 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), t }));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {lit.map(({ h, regs, appear, t }, i) => {
        if (!h.label || regs.length === 0) return null;
        const p = h.labelAt ? toScreen(cam, project(h.labelAt)) : toScreen(cam, regs.reduce((a, b) => (b.d.length > a.d.length ? b : a)).centroid);
        const s = interpolate(t, [0.15, 0.4, 0.55], [0.6, 1.08, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const size = h.labelSize ?? 52;
        return <g key={i} transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={appear}><text textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={size} fill="#fff" stroke="#141414" strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">{h.label}</text></g>;
      })}
    </svg>
  );
};