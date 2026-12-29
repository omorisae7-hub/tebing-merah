import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY, SERIF } from "./fonts";
import { cameraAt, CamState, geoToScreen, project, toScreen, useGeo, useLines } from "./geo";
import { MapLabels, MapLayer } from "./MapLayer";
import { Chibi } from "./Chibi";
import { Icon } from "./Props";
import { SceneBg } from "./SceneBg";
import type { Badge, Beat, CastMember, CharacterInBeat, Highlight, LonLat, Story } from "./types";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const qPoint = (a: number[], c: number[], b: number[], t: number): [number, number] => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
const qTangent = (a: number[], c: number[], b: number[], t: number) => Math.atan2(2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]), 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]));
const autoControl = (a: number[], b: number[], bend = 0.18): [number, number] => [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend];
const beatAt = (beats: Beat[], t: number) => { let i = beats.findIndex((b) => t >= b.start && t < b.end); return i < 0 ? (t < (beats[0]?.start ?? 0) ? 0 : beats.length - 1) : i; };
const activeHighlights = (beats: Beat[], idx: number, t: number) => {
  const map = new Map<string, { h: Highlight; t0: number }>();
  for (let i = 0; i <= idx; i++) {
    const b = beats[i];
    if (b.clearHighlights === true) map.clear();
    if (Array.isArray(b.clearHighlights)) b.clearHighlights.forEach((k) => map.delete(k));
    for (const h of b.highlights ?? []) {
      const key = h.match.join("|"), prev = map.get(key), t0 = b.start + (h.t ?? 0);
      map.set(key, { h, t0: prev && prev.h.fill === h.fill ? prev.t0 : t0 });
    }
  }
  return [...map.values()].map(({ h, t0 }) => ({ h, t: t - t0 })).filter((x) => x.t >= 0);
};
const prevMapCamera = (beats: Beat[], idx: number) => { for (let i = idx - 1; i >= 0; i--) if ((beats[i].mode ?? "map") === "map" && beats[i].camera) return beats[i].camera; return undefined; };
const RoundelBadge: React.FC<{ x: number; y: number; flag?: string; color: string; r: number; id: string; zoom?: number }> = ({ x, y, flag, color, r, id, zoom = 1 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={2} cy={4} r={r + 2} fill="rgba(0,0,0,0.42)" />
    <circle cx={0} cy={0} r={r + 2} fill="#F8F5EC" />
    <clipPath id={`clip-${id}`}><circle cx={0} cy={0} r={r} /></clipPath>
    <circle cx={0} cy={0} r={r} fill={color} />
    {flag && <image href={staticFile(`flags/${flag}.png`)} x={-r * zoom} y={-r * zoom} width={r * 2 * zoom} height={r * 2 * zoom} preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${id})`} />}
    <circle cx={0} cy={0} r={r + 1.8} fill="none" stroke="#141414" strokeWidth={1.5} />
  </g>
);
const RouteView: React.FC<{ r: NonNullable<Beat["routes"]>[number]; tIn: number; cam: CamState; idx: number; flagZoom?: number }> = ({ r, tIn, cam, idx, flagZoom }) => {
  const a = geoToScreen(cam, r.from), b = geoToScreen(cam, r.to), c = toScreen(cam, r.via ? project(r.via) : autoControl(project(r.from), project(r.to), 0.16));
  const p = easeIO(interpolate(tIn, [r.t0 ?? 0.2, r.t1 ?? 1.8], [0, 1], clamp));
  if (p <= 0) return null;
  const color = r.color ?? "#EF4444", pts = Array.from({ length: 41 }).map((_, i) => qPoint(a, c, b, (i / 40) * p));
  const d = "M " + pts.map((q) => q.join(" ")).join(" L "), [hx, hy] = qPoint(a, c, b, p), ang = qTangent(a, c, b, Math.min(0.999, p));
  const n = r.roundelCount ?? r.count ?? (r.kind === "march" || r.kind === "attack" ? 5 : 3), rad = (r.roundelSize ?? 34) / 2;
  return (
    <g>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={10} strokeLinecap="round" transform="translate(2 4)" />
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeDasharray={r.kind === "line" ? undefined : "16 14"} strokeLinecap="round" />
      <polygon points="0,0 -20,-11 -15,0 -20,11" fill={color} stroke="#141414" strokeWidth={2} transform={`translate(${hx} ${hy}) rotate(${(ang * 180) / Math.PI})`} />
      {r.kind === "ship" || r.kind === "trade"
        ? Array.from({ length: n }).map((_, k) => {
            const pk = Math.max(0, p - k * 0.045), [sx, sy] = qPoint(a, c, b, pk), sang = qTangent(a, c, b, Math.min(0.999, pk));
            return (
              <g key={k} transform={`translate(${sx} ${sy}) rotate(${(sang * 180) / Math.PI}) scale(0.65)`}>
                <polygon points="34,0 12,-14 -28,-12 -34,0 -28,12 12,14" fill="#7C4A21" stroke="#141414" strokeWidth={2.5} />
                {r.sailFlag && <RoundelBadge x={-2} y={0} flag={r.sailFlag} color={color} r={12} zoom={flagZoom} id={`ship-${idx}-${k}`} />}
              </g>
            );
          })
        : Array.from({ length: n }).map((_, k) => {
            const row = Math.floor(k / 2), side = k === 0 ? 0 : k % 2 === 1 ? -1 : 1, pk = Math.max(0, p - row * 0.055);
            const [ux, uy] = qPoint(a, c, b, pk), uang = qTangent(a, c, b, Math.min(0.999, pk));
            return <RoundelBadge key={k} x={ux - Math.sin(uang) * side * 22} y={uy + Math.cos(uang) * side * 22} flag={r.roundelFlag} color={color} r={rad} zoom={flagZoom} id={`unit-${idx}-${k}`} />;
          })}
    </g>
  );
};
const usePortrait = (id: string, explicit?: string) => {
  const [url, setUrl] = useState<string | null>(null);
  const [handle] = useState(() => delayRender(`Potret ${id}`));
  useEffect(() => {
    let alive = true;
    (async () => {
      for (const p of explicit ? [explicit] : [`portraits/${id}.png`, `portraits/${id}.jpg`]) {
        const src = staticFile(p.replace(/^\/?(public\/)?/, ""));
        const ok = await new Promise<boolean>((res) => { const im = new Image(); im.onload = () => res(true); im.onerror = () => res(false); im.src = src; });
        if (ok) { if (alive) setUrl(src); break; }
      }
      continueRender(handle);
    })();
    return () => { alive = false; };
  }, [id, explicit, handle]);
  return url;
};
// Tahan render sampai PNG bendera termuat (<image> SVG tidak menunggu sendiri).
const usePreload = (files: string[]) => {
  const key = files.join("|");
  const [handle] = useState(() => delayRender("Memuat bendera"));
  useEffect(() => {
    Promise.all(files.map((f) => new Promise((res) => { const im = new Image(); im.onload = () => im.decode().then(res, res); im.onerror = res; im.src = staticFile(f); }))).then(() => continueRender(handle));
  }, [key, handle]);
};
const SHIELD_IN = "M 42 95 L 110 80 L 178 95 L 178 175 C 178 215 110 245 110 245 C 110 245 42 215 42 175 Z";
// Titik (0,0) lokal = ujung bawah perisai.
const CharacterBadge: React.FC<{ uid: string; name: string; badge: Badge; imageUrl: string | null }> = ({ uid, name, badge, imageUrl }) => {
  const { role, flagPrimaryColor, flagSecondaryColor = "#D4AF37", flagSymbol, isLeader = false } = badge;
  const rb = role === "attacker" ? { main: "#2B5B8C", fold: "#1B3B5C", stroke: "#9CC2E5" } : { main: "#8F2424", fold: "#5E1414", stroke: "#E5A1A1" };
  return (
    <g transform="translate(-110 -256)">
      <defs>
        <clipPath id={`shield-${uid}`}><path d={SHIELD_IN} /></clipPath>
        <linearGradient id={`metal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#B8C6DB" /><stop offset="50%" stopColor="#5C6E85" /><stop offset="100%" stopColor="#2C3A4B" /></linearGradient>
      </defs>
      <line x1={78} y1={20} x2={95} y2={110} stroke="#2A2E35" strokeWidth={4} strokeLinecap="round" />
      <polygon points="78,12 73,24 83,24" fill="#9AA8B8" stroke="#1E2229" strokeWidth={1.5} />
      <path d="M 80 26 Q 115 18 150 28 L 142 42 L 152 54 Q 115 46 84 54 Z" fill={flagPrimaryColor} stroke={flagSecondaryColor} strokeWidth={2.5} />
      {flagSymbol && <text x={114} y={43} textAnchor="middle" fill={flagSecondaryColor} fontSize={14} fontWeight="bold">{flagSymbol}</text>}
      {isLeader && <polygon points="58,34 62,43 72,44 64,51 66,60 58,55 50,60 52,51 44,44 54,43" fill="#FFD447" stroke="#9E7314" strokeWidth={1.5} />}
      <path d="M 34 90 L 110 73 L 186 90 L 186 178 C 186 224 110 256 110 256 C 110 256 34 224 34 178 Z" fill={`url(#metal-${uid})`} stroke="#1B2430" strokeWidth={3} />
      <path d={SHIELD_IN} fill="#C7B699" />
      {imageUrl && <image href={imageUrl} x={35} y={78} width={150} height={170} preserveAspectRatio="xMidYMid slice" clipPath={`url(#shield-${uid})`} />}
      <path d="M 22 232 L 48 228 L 48 252 L 22 256 L 30 244 Z" fill={rb.fold} stroke="#131922" strokeWidth={2} />
      <path d="M 198 232 L 172 228 L 172 252 L 198 256 L 190 244 Z" fill={rb.fold} stroke="#131922" strokeWidth={2} />
      <path d="M 38 225 Q 110 212 182 225 L 178 252 Q 110 240 42 252 Z" fill={rb.main} stroke={rb.stroke} strokeWidth={2} />
      <text x={110} y={241} textAnchor="middle" fill="#fff" fontSize={14} fontWeight={800} fontFamily="sans-serif" {...(name.length > 16 ? { textLength: 128, lengthAdjust: "spacingAndGlyphs" as const } : {})}>{name}</text>
    </g>
  );
};
const CharacterView: React.FC<{ c: CharacterInBeat; member: CastMember; cam?: CamState; size: { w: number; h: number }; tIn: number; uid: string }> = ({ c, member, cam, size, tIn, uid }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const badge = c.badge ?? member.badge;
  const portrait = usePortrait(c.id, badge?.portrait);
  const enter = c.enter ?? 0;
  if (tIn < enter || (c.exit !== undefined && tIn >= c.exit)) return null;
  const p = c.moveTo ? easeIO(interpolate(tIn, [c.moveStart ?? 0, c.moveEnd ?? (c.moveStart ?? 0) + 1.5], [0, 1], clamp)) : 0;
  let x: number, y: number;
  if (cam) {
    if (!c.at) return null;
    const a = geoToScreen(cam, c.at), b = c.moveTo ? geoToScreen(cam, c.moveTo) : a;
    [x, y] = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  } else {
    const ax = c.x ?? 0.5, ay = c.y ?? 0.78;
    x = (ax + ((c.moveTo?.[0] ?? ax) - ax) * p) * size.w;
    y = (ay + ((c.moveTo?.[1] ?? ay) - ay) * p) * size.h;
  }
  if (p > 0 && p < 1 && c.hop !== false) y -= Math.abs(Math.sin(tIn * 9)) * 18;
  const pop = spring({ frame: (tIn - enter) * fps, fps, config: { damping: 11, stiffness: 170 } }) * (c.size ?? 1);
  const tilt = c.fall === undefined ? 0 : interpolate(tIn, [c.fall, c.fall + 0.4], [0, 90], clamp);
  // Mode map: perisai jika ada badge atau berkas potret; mode scene: selalu Chibi.
  if (cam && (badge || portrait)) {
    const b: Badge = badge ?? { role: "attacker", flagPrimaryColor: "#8B1E1E" };
    // Token: seluruh PNG, ujung bawah di titik lokasi. Jika berkas belum ada, pakai perisai bawaan.
    if (b.token && portrait) return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${pop})`}><image href={portrait} x={-90} y={-220} width={180} height={220} preserveAspectRatio="xMidYMax meet" /></g>;
    return <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${pop * 0.85})`}><CharacterBadge uid={uid} name={member.name} badge={b} imageUrl={portrait} /></g>;
  }
  const state = [...(c.poseAt ?? [])].sort((a, b) => a.t - b.t).filter((s) => tIn >= s.t).reduce((acc, s) => ({ ...acc, ...s }), { t: 0, pose: c.pose, expr: c.expr, hold: c.hold, face: c.face });
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${pop * (cam ? 0.7 : 1.6)}) translate(-120 -318)`}>
      <Chibi costume={member.costume} pose={state.pose} expr={state.expr} face={state.face} hold={state.hold} holdFlag={c.holdFlag} tint={c.tint} frame={frame} />
    </g>
  );
};
const Captions: React.FC<{ story: Story; t: number }> = ({ story, t }) => {
  const { width, height } = useVideoConfig(), wide = width > height;
  const words = story.words ?? [];
  if (!words.length || story.showCaptions === false) return null;
  const chunks: { ws: typeof words; start: number; end: number }[] = [];
  let cur: typeof words = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1], pause = next ? next.start - w.end > 0.25 : true;
    if (cur.length >= 3 || pause || /[.,!?;:]$/.test(w.w)) { chunks.push({ ws: cur, start: cur[0].start, end: next ? Math.min(next.start, w.end + 0.4) : w.end + 0.5 }); cur = []; }
  });
  const ch = chunks.find((c) => t >= c.start && t < c.end);
  if (!ch) return null;
  const pop = interpolate(t - ch.start, [0, 0.08, 0.16], [0.88, 1.05, 1], clamp);
  return (
    <div style={{ position: "absolute", left: wide ? 160 : 60, right: wide ? 160 : 60, top: height * (wide ? 0.8 : 0.77), textAlign: "center", transform: `scale(${pop})` }}>
      {ch.ws.map((w, i) => (
        <span key={i} style={{ fontFamily: DISPLAY, fontSize: wide ? 68 : 86, textTransform: "uppercase", color: w === [...ch.ws].reverse().find((q) => t >= q.start) ? "#FACC15" : "#FFFFFF", WebkitTextStroke: "12px #0F172A", paintOrder: "stroke", marginRight: 20, letterSpacing: 1 }}>
          {w.w.replace(/[.,!?;:"]/g, "")}
        </span>
      ))}
    </div>
  );
};
export const MapVideo: React.FC<{ story: Story }> = ({ story }) => {
  const frame = useCurrentFrame(), { fps, width, height } = useVideoConfig(), size = { w: width, h: height }, t = frame / fps, geo = useGeo(story.basemap, story.land), beats = story.beats, idx = beatAt(beats, t), flags = [...new Set(beats.flatMap((b) => (b.routes ?? []).flatMap((r) => [r.roundelFlag, r.sailFlag])).filter(Boolean))].map((f) => `flags/${f}.png`), beat = beats[idx], tIn = t - beat.start, len = beat.end - beat.start;
  const rivers = useLines(story.rivers);
  usePreload(flags);
  let cam: CamState | undefined;
  if ((beat.mode ?? "map") === "map" && geo) cam = cameraAt(prevMapCamera(beats, idx), beat.camera ?? prevMapCamera(beats, idx) ?? { center: [110, -5] as LonLat, zoom: 5 }, tIn, len, frame, size);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0D253F", overflow: "hidden" }}>
      <AbsoluteFill style={story.tilt ? { transform: `perspective(2600px) rotateX(${story.tilt}deg) scale(1.24)`, transformOrigin: "50% 50%" } : undefined}>
      {geo && cam && <MapLayer relief={story.mapStyle === "relief" && story.reliefImage && story.reliefBounds ? { src: story.reliefImage, bounds: story.reliefBounds } : undefined} parchment={story.mapStyle === "parchment"} geo={geo} cam={cam} highlights={activeHighlights(beats, idx, t)} rivers={rivers} blend={story.highlightBlend} borders={story.showBorders} />}
      {beat.mode === "scene" && <SceneBg frame={Math.round(tIn * fps)} env={beat.env} bgImage={beat.bgImage} />}
      {cam && (story.seaLabels ?? []).filter((l) => cam!.z >= (l.minZoom ?? 0) && cam!.z <= (l.maxZoom ?? 1e9)).map((l, i) => {
        const [x, y] = geoToScreen(cam!, l.at);
        return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${l.rotate ?? 0}deg)`, whiteSpace: "pre", textAlign: "center", fontFamily: "sans-serif", fontWeight: 600, fontSize: l.size ?? 30, letterSpacing: "0.4em", color: "#7EF0FF", textShadow: "0 2px 6px rgba(0,20,40,0.8)" }}>{l.text}</div>;
      })}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {cam && (beat.routes ?? []).map((r, i) => <RouteView key={i} r={r} tIn={tIn} cam={cam!} idx={idx * 10 + i} flagZoom={story.flagZoom} />)}
        {cam && (beat.pins ?? []).map((p, i) => {
          if (tIn < (p.t ?? 0)) return null;
          const [x, y] = geoToScreen(cam!, p.at), s = spring({ frame: (tIn - (p.t ?? 0)) * fps, fps, config: { damping: 10, stiffness: 180 } }) * (p.size ?? 1);
          const localFrame = Math.max(0, Math.round((tIn - (p.t ?? 0)) * fps));
          const label = p.label && <text x={18} y={p.icon ? 40 : 8} fontFamily={SERIF} fontWeight={800} fontSize={36} fill="#FFFFFF" stroke="#0F172A" strokeWidth={7} paintOrder="stroke">{p.label}</text>;
          // Ikon mengatur pop-in sendiri, jadi tidak diberi skala spring.
          if (p.icon) return <g key={i} transform={`translate(${x} ${y})`}><g transform={`scale(${p.size ?? 1})`}><Icon icon={p.icon} frame={localFrame} /></g>{label}</g>;
          return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><circle r={9} fill="#FACC15" stroke="#0F172A" strokeWidth={4} />{label}</g>;
        })}
        {(cam || beat.mode === "scene") && (beat.characters ?? []).map((c, i) => {
          const member = story.cast?.[c.id];
          return member ? <CharacterView key={`${idx}-${c.id}-${i}`} uid={`${idx}-${i}`} c={c} member={member} cam={cam} size={size} tIn={tIn} /> : null;
        })}
      </svg>
      {geo && cam && <MapLabels geo={geo} cam={cam} highlights={activeHighlights(beats, idx, t)} />}
      </AbsoluteFill>
      {(beat.year || beat.title) && (
        <div style={{ position: "absolute", top: height > width ? 90 : 40, left: "50%", transform: "translateX(-50%)", background: "rgba(15, 20, 30, 0.82)", borderBottom: "4px solid #D4AF37", borderRadius: 10, padding: "16px 36px", textAlign: "center", boxShadow: "0 12px 30px rgba(0,0,0,0.45)" }}>
          {beat.year && <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: "#FACC15", letterSpacing: 2 }}>{beat.year}</div>}
          {beat.title && <div style={{ fontFamily: DISPLAY, fontSize: 40, color: "#FFFFFF", letterSpacing: 1.5 }}>{beat.title}</div>}
        </div>
      )}
      {beat.callout && tIn >= (beat.callout.t ?? 0) && (() => {
        const c = beat.callout!;
        const [px, py] = c.at && cam ? geoToScreen(cam, c.at) : [(c.x ?? 0.5) * width, (c.y ?? 0.3) * height];
        const k = spring({ frame: (tIn - (c.t ?? 0)) * fps, fps, config: { damping: 12, stiffness: 170 } });
        return <div style={{ position: "absolute", left: Math.min(width - 330, Math.max(330, px)), top: Math.min(height * 0.7, py), transform: `translate(-50%, -50%) scale(${k})`, maxWidth: 600, width: "max-content", background: "rgba(15, 20, 30, 0.82)", borderBottom: "4px solid #D4AF37", borderRadius: 8, padding: "12px 26px", fontFamily: DISPLAY, fontSize: 46, color: "#fff", textAlign: "center" }}>{c.text}</div>;
      })()}
      <Captions story={story} t={t} />
      {story.voice && <Audio src={staticFile(story.voice)} volume={story.voiceGain ?? 1} />}
      {story.music && <Audio src={staticFile(story.music)} volume={story.musicGain ?? 0.12} loop />}
      {(story.sfx ?? []).map((s, i) => <Sequence key={i} from={Math.round(s.t * fps)} layout="none"><Audio src={staticFile(`sfx/${s.file}`)} volume={s.gain ?? 0.7} /></Sequence>)}
    </AbsoluteFill>
  );
};