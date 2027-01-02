export type LonLat = [number, number];
export type Highlight = {
  match: string[];
  by?: "NAME" | "SUBJECTO" | "PARTOF";
  fill: string;
  label?: string;
  labelAt?: LonLat;
  labelSize?: number;
  flag?: string;
  t?: number;
  pulse?: boolean;
};
export type Route = {
  from: LonLat;
  to: LonLat;
  via?: LonLat;
  kind: "attack" | "ship" | "trade" | "march" | "line";
  color?: string;
  t0?: number;
  t1?: number;
  label?: string;
  sailFlag?: string;
  count?: number;
  roundelFlag?: string;
  roundelSize?: number;
  roundelCount?: number;
};
export type Pin = {
  at: LonLat;
  label?: string;
  t?: number;
  size?: number;
  labelSide?: "left" | "right" | "top" | "bottom";
  icon?: PropIcon;
};
export type PropIcon = "battle" | "fire" | "fleet";
export type Costume = {
  skin?: string;
  coat: string;
  vest?: string;
  sash?: string;
  belt?: string;
  hat?: "none" | "bicorne" | "tricorne" | "crown" | "tophat" | "shako" | "turban" | "roman" | "fez" | "pickelhaube" | "kepi" | "viking" | "cap" | "wig" | "laurel" | "headscarf" | "pith" | "mongol" | "jamang" | "gelung";
  hatColor?: string;
  plume?: string;
  hair?: "none" | "short" | "long" | "curly" | "bun" | "wig";
  hairColor?: string;
  beard?: "none" | "full" | "moustache" | "goatee";
  beardColor?: string;
  epaulets?: boolean;
  collar?: "none" | "cravat" | "ruff" | "tie";
};
export type Badge = {
  role: "attacker" | "defender";
  flagPrimaryColor: string;
  flagSecondaryColor?: string;
  flagSymbol?: string;
  isLeader?: boolean;
  token?: boolean; // PNG potret sudah berupa perisai utuh: tampilkan apa adanya
  portrait?: string; // path di dalam public/, mis. "portraits/kubilai.png"
};
export type CastMember = { name: string; costume: Costume; badge?: Badge };
export type Pose = "idle" | "wave" | "point" | "cheer" | "shock" | "hold" | "fight" | "sad" | "shrug" | "think" | "give";
export type Expr = "smile" | "grin" | "open" | "shock" | "jawdrop" | "sad" | "angry" | "dead" | "smug" | "worried";
export type HoldItem = "none" | "sword" | "scroll" | "moneybag" | "baguette" | "flag" | "musket" | "spear" | "map" | "crown" | "goblet" | "briefcase" | "torch" | "dagger" | "pointer" | "coin" | "letter";
export type CharacterInBeat = {
  id: string; // kunci di story.cast
  at?: LonLat; // mode map
  x?: number; // mode scene: 0..1
  y?: number; // mode scene: garis tanah, 0..1
  moveTo?: LonLat; // map: [lon,lat], scene: [x,y]
  moveStart?: number;
  moveEnd?: number;
  hop?: boolean;
  enter?: number;
  exit?: number;
  fall?: number;
  pose?: Pose;
  poseAt?: { t: number; pose?: Pose; expr?: Expr; hold?: HoldItem; face?: "left" | "right" | "front" }[];
  expr?: Expr;
  face?: "left" | "right" | "front";
  hold?: HoldItem;
  holdFlag?: string;
  tint?: string;
  size?: number;
  badge?: Badge; // menimpa badge di cast
};
export type Camera = { center: LonLat; zoom: number; move?: number; drift?: number; shake?: number; tilt?: number; roll?: number };
export type Beat = {
  start: number;
  end: number;
  mode?: "map" | "card" | "scene";
  characters?: CharacterInBeat[];
  camera?: Camera;
  highlights?: Highlight[];
  routes?: Route[];
  pins?: Pin[];
  year?: string;
  title?: string;
  subtitle?: string;
  callout?: { text: string; at?: LonLat; x?: number; y?: number; t?: number };
  clearHighlights?: boolean | string[];
  env?: "palace" | "throne" | "battlefield" | "city" | "forest" | "beach" | "sea" | "night" | "field" | "tent" | "fog" | "fire";
  bgImage?: string;
  note?: string;
};
export type Word = { w: string; start: number; end: number };
export type Sfx = { t: number; file: string; gain?: number };
export type Story = {
  title: string;
  aspect?: "16:9" | "9:16";
  cast?: Record<string, CastMember>;
  fps: number;
  durationSec: number;
  voice?: string;
  voiceGain?: number;
  music?: string;
  musicGain?: number;
  basemap: string;
  mapStyle?: "satellite" | "parchment" | "relief"; // default satellite
  land?: string; // garis pantai, default "basemap/land.geojson"
  flagZoom?: number; // perbesar PNG bendera di dalam roundel (buang bingkai bawaan)
  reliefImage?: string;
  reliefBounds?: [number, number, number, number]; // barat, selatan, timur, utara
  rivers?: string; // GeoJSON garis sungai
  highlightBlend?: "hard-light" | "multiply" | "soft-light" | "normal"; // mode relief
  showBorders?: boolean;
  tilt?: number; // derajat kemiringan peta (perspektif)
  seaLabels?: { text: string; at: LonLat; size?: number; rotate?: number; minZoom?: number; maxZoom?: number }[];
  beats: Beat[];
  words?: Word[];
  sfx?: Sfx[];
  showCaptions?: boolean;
};