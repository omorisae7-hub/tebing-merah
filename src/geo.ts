import { geoArea, geoCentroid, geoMercator, geoPath } from "d3-geo";
import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import type { Camera, LonLat } from "./types";
// Lebar "dunia" proyeksi tetap 1080 (tile satelit memakai -540..540); ukuran layar ada di CamState.
const WORLD = 1080;
export const projection = geoMercator().scale(WORLD / (2 * Math.PI)).translate([0, 0]).precision(0.2);
const pathGen = geoPath(projection);
export const project = (p: LonLat): [number, number] => { const r = projection(p); return r ? [r[0], r[1]] : [0, 0]; };
const fixWinding = (geom: any) => {
  if (!geom) return geom;
  const fixPoly = (rings: number[][][]) => geoArea({ type: "Polygon", coordinates: rings } as any) > 2 * Math.PI ? rings.map((r) => [...r].reverse()) : rings;
  if (geom.type === "Polygon") return { ...geom, coordinates: fixPoly(geom.coordinates) };
  if (geom.type === "MultiPolygon") return { ...geom, coordinates: geom.coordinates.map(fixPoly) };
  return geom;
};
export type Region = { name: string; subj: string; partof: string; d: string; centroid: [number, number] };
export type Geo = { landD: string; regions: Region[] };
const cache: Record<string, Promise<Geo>> = {};
const load = (basemap: string, landFile: string): Promise<Geo> => cache[`${basemap}|${landFile}`] ??= (async () => {
  const [land, borders] = await Promise.all([fetch(staticFile(landFile)).then((r) => r.json()), fetch(staticFile(basemap)).then((r) => r.json())]);
  const landD = (land.features ?? [land]).map((f: any) => pathGen({ ...f, geometry: fixWinding(f.geometry) }) ?? "").join(" ");
  const regions: Region[] = (borders.features ?? []).filter((f: any) => f.geometry).map((f: any) => {
    const fixed = { ...f, geometry: fixWinding(f.geometry) };
    return { name: f.properties?.NAME ?? "", subj: f.properties?.SUBJECTO ?? "", partof: f.properties?.PARTOF ?? "", d: pathGen(fixed) ?? "", centroid: project(geoCentroid(fixed) as LonLat) };
  });
  return { landD, regions };
})();
export const useGeo = (basemap: string, landFile = "basemap/land.geojson"): Geo | null => {
  const [geo, setGeo] = useState<Geo | null>(null);
  const [handle] = useState(() => delayRender("Loading map"));
  useEffect(() => { load(basemap, landFile).then((g) => { setGeo(g); continueRender(handle); }).catch((e) => cancelRender(e)); }, [basemap, landFile, handle]);
  return geo;
};
export type Size = { w: number; h: number };
export type CamState = Size & { cx: number; cy: number; z: number; tilt: number; roll: number };
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const camFor = (c: Camera, size: Size): CamState => { const [x, y] = project(c.center); return { ...size, cx: x, cy: y, z: c.zoom, tilt: c.tilt ?? 0, roll: c.roll ?? 0 }; };
export const cameraAt = (prev: Camera | undefined, cur: Camera, tIn: number, len: number, frame: number, size: Size): CamState => {
  const to = camFor(cur, size), move = cur.move ?? 1.1, drift = cur.drift ?? 0.04;
  let s: CamState = { ...to };
  if (prev && tIn < move) {
    const from = camFor(prev, size), p = easeInOut(Math.max(0, Math.min(1, tIn / move)));
    const arc = Math.min(0.55, (Math.hypot(to.cx - from.cx, to.cy - from.cy) * Math.max(from.z, to.z)) / 2600);
    s = { ...size, cx: from.cx + (to.cx - from.cx) * p, cy: from.cy + (to.cy - from.cy) * p, z: Math.exp(Math.log(from.z) + (Math.log(to.z) - Math.log(from.z)) * p - arc * Math.sin(Math.PI * p)), tilt: from.tilt + (to.tilt - from.tilt) * p, roll: from.roll + (to.roll - from.roll) * p };
  }
  s.z *= 1 + drift * Math.max(0, Math.min(1, (tIn - (prev ? move : 0)) / Math.max(0.001, len - (prev ? move : 0))));
  if (cur.shake && tIn < 0.6) { const a = cur.shake * (1 - tIn / 0.6) * 6; s.cx += (Math.sin(frame * 2.3) * a) / s.z; s.cy += (Math.cos(frame * 3.1) * a) / s.z; }
  return s;
};
export const toScreen = (cam: CamState, p: [number, number]): [number, number] => [cam.w / 2 + (p[0] - cam.cx) * cam.z, cam.h * 0.46 + (p[1] - cam.cy) * cam.z];
export const geoToScreen = (cam: CamState, ll: LonLat) => toScreen(cam, project(ll));
export const camTransform = (cam: CamState) => `translate(${cam.w / 2} ${cam.h * 0.46}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`;
export const useLines = (file?: string): string | undefined => {
  const [d, setD] = useState<string>();
  const [handle] = useState(() => delayRender("Memuat sungai"));
  useEffect(() => {
    if (!file) { continueRender(handle); return; }
    fetch(staticFile(file)).then((r) => r.json()).then((j) => { setD(j.features.map((f: any) => pathGen(f) ?? "").join(" ")); continueRender(handle); }).catch((e) => cancelRender(e));
  }, [file, handle]);
  return d;
};
