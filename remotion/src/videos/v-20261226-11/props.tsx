// Shared pieces for "Which countries were in the EU first?" (v-20261226-11), from the Poland Short (v-20261224-11) and our long video L-20261211-11. One stage, the map
// of central and eastern Europe on the channel's vintage look; the director's rings and lines come from each beat's
// params (params.geo), its colours by name below, its figures from params.fig. The small things drawn on the map
// (castles, crowns, treaty tables, carts, a ship) are built from the flat kit's shapes.
import React from "react";
import { Ball, Block, INK, Limb, shade } from "../../flat/kit";
import { country, useMap, type Fill } from "../../flat/map";
import { ringFeature } from "../../flat/history";

export type LL = [number, number];

export const SEA = "#4f93a8";

/** Named colours: params name them, so no colour code sits in the script. */
export const COL: Record<string, string> = {
  pl: "#d23a3a", plo: "#e8735f", lt: "#e0b23a", com: "#c8463a", ru: "#4f8a4a", pr: "#4a5f9a", at: "#d9a227", de: "#5a6a8a",
  su: "#6f8f4a", gain: "#e8a23a", lost: "#8a5aa8", free: "#7fb0c8", gold: "#ffd84a",
  red: "#ff5a4a", blue: "#5b9bff", green: "#3fd27a", river: "#4fb3e8", rail: "#3b2f2a", navy: "#2c4a8a", pale: "#cfe6ff",
  eu: "#2f63c8", grey: "#b9b3a2",
  cream: "#fff3c4", mint: "#c8ffd8", brown: "#7a5a3a", slate: "#3a5a7a", olive: "#5a7a3a", amber: "#e0a030", white: "#ffffff", ink: "#1e1a2e",
};
export const col = (name?: string, dflt = "#ffffff"): string => (name ? COL[name] ?? dflt : dflt);

/** Each country's own flag when a beat shows it (the flag table's names). */
export const FLAGS: Record<string, Fill> = {
  poland: { fill: "#d23a3a", flag: "Poland" },
  lithuania: { fill: "#e0b23a", flag: "Lithuania" },
  germany: { fill: "#5a6a8a", flag: "Germany" },
  russia: { fill: "#4f8a4a", flag: "Russia" },
  austria: { fill: "#d9a227", flag: "Austria" },
  ukraine: { fill: "#3a78c0", flag: "Ukraine" },
  belarus: { fill: "#c8313e", flag: "Belarus" },
  soviet: { fill: "#6f8f4a", flag: "Soviet Union" },
  france: { fill: "#2f63c8", flag: "France" },
  greece: { fill: "#2f63c8", flag: "Greece" },
  spain: { fill: "#2f63c8", flag: "Spain" },
  portugal: { fill: "#2f63c8", flag: "Portugal" },
  bulgaria: { fill: "#2f63c8", flag: "Bulgaria" },
  romania: { fill: "#2f63c8", flag: "Romania" },
  croatia: { fill: "#2f63c8", flag: "Croatia" },
  denmark: { fill: "#2f63c8", flag: "Denmark" },
  uk: { fill: "#2f63c8", flag: "United Kingdom" },
};
export const flagOf = (name: string): string | undefined => (name === "Soviet Union" ? FLAGS.soviet?.flag : name);

/** The countries drawn on this stage (a regional map at 50m detail). */
export const NEAR = ["Poland", "Germany", "Lithuania", "Latvia", "Estonia", "Belarus", "Ukraine", "Russia", "Czechia", "Slovakia",
  "Hungary", "Romania", "Moldova", "Austria", "Denmark", "Sweden", "Finland", "Norway", "Netherlands", "Belgium", "Luxembourg", "France",
  "Switzerland", "Italy", "Slovenia", "Croatia", "Serbia", "Bosnia and Herz.", "Bulgaria", "Turkey", "Georgia", "Kosovo", "Montenegro",
  "Albania", "Macedonia", "Greece", "United Kingdom", "Ireland", "Iceland", "Greenland", "Spain", "Portugal", "Cyprus", "N. Cyprus", "Malta",
  "Morocco", "Algeria", "Tunisia", "Libya", "Egypt", "Syria", "Lebanon", "Israel", "Jordan", "Iraq", "Armenia", "Azerbaijan", "Kazakhstan",
  "Canada", "W. Sahara"];
/** Every country that is or was in the union on this map (realms are drawn on their land). */
export const MEMBERS = ["Belgium", "France", "Germany", "Italy", "Luxembourg", "Netherlands", "United Kingdom", "Ireland", "Denmark", "Greenland",
  "Greece", "Spain", "Portugal", "Austria", "Finland", "Sweden", "Cyprus", "Czechia", "Estonia", "Hungary", "Latvia", "Lithuania", "Malta",
  "Poland", "Slovakia", "Slovenia", "Bulgaria", "Romania", "Croatia"];
/** The land itself (every country on the stage): rings that run out to sea paint the land alone. */
export const LAND = NEAR;

/** Children drawn only on the land of `names` (a ring that runs out to sea paints the land alone). */
export const LandClip: React.FC<{ names: string[]; id: string; rings?: LL[][]; children: React.ReactNode }> = ({ names, id, rings = [], children }) => {
  const { path } = useMap();
  const ds = names.map((n) => country(n, "110m") ?? country(n, "50m")).filter(Boolean).map((c) => path(c!) ?? "");
  const rs = rings.map((r, i) => path(ringFeature(r, `${id}r${i}`)) ?? "");
  return (
    <g>
      <defs><clipPath id={id}>{ds.map((d, i) => <path key={i} d={d} />)}{rs.map((d, i) => <path key={`r${i}`} d={d} />)}</clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** A [lon, lat] ring's path on the current map. */
export const useRingPath = () => {
  const { path } = useMap();
  return (ring: LL[]) => path(ringFeature(ring)) ?? "";
};

// ------------------------------------------------------------------ small things on the map
type P = { x: number; y: number; s?: number; t?: number };

export const Wagon: React.FC<P> = ({ x, y, s = 1, t = 0 }) => {
  const r = (a: number) => (t * 6 + a) % 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill={INK} opacity={0.25} />
      <Block x={-55} y={-48} w={110} h={30} fill="#8a5a32" />
      <path d="M-58,-48 C-58,-110 58,-110 58,-48 Z" fill="#f4ecd8" stroke={INK} strokeWidth={5} />
      <path d="M-30,-48 C-30,-96 -26,-100 -20,-102 M0,-48 L0,-104 M30,-48 C30,-96 26,-100 20,-102" stroke="#c9bfa5" strokeWidth={4} fill="none" />
      {[-35, 35].map((cx) => (
        <g key={cx} transform={`translate(${cx} -12) rotate(${r(cx)})`}>
          <circle r={18} fill="#5b3a1e" stroke={INK} strokeWidth={5} />
          <path d="M-18,0 L18,0 M0,-18 L0,18" stroke="#c9a46a" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};


export const Fort: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={80} ry={10} fill={INK} opacity={0.25} />
    <Block x={-70} y={-50} w={140} h={50} fill="#d9b98a" />
    {[-70, -35, 0, 35].map((bx) => <Block key={bx} x={bx} y={-62} w={20} h={14} fill="#d9b98a" />)}
    <rect x={-14} y={-30} width={28} height={30} fill="#5b3a1e" stroke={INK} strokeWidth={3} />
    {[-50, 40].map((wx) => <rect key={wx} x={wx} y={-34} width={12} height={10} fill="#3a2a1a" />)}
    <Limb a={[60, -50]} b={[60, -110]} color={INK} w={4} />
    <path d={`M60,-110 L95,${-102 + Math.sin(t / 8) * 3} L60,-94 Z`} fill="#e0352b" stroke={INK} strokeWidth={3} />
  </g>
);





export const Mill: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={80} ry={10} fill={INK} opacity={0.25} />
    <Block x={-60} y={-70} w={100} h={70} fill="#a8743f" />
    <path d="M-68,-70 L-10,-108 L48,-70 Z" fill="#6b4a2a" stroke={INK} strokeWidth={4} />
    <g transform={`translate(58 -30) rotate(${t * 4})`}>
      <circle r={34} fill="none" stroke="#5b3a1e" strokeWidth={8} />
      {[0, 45, 90, 135].map((a) => <Limb key={a} a={[-34 * Math.cos((a * Math.PI) / 180), -34 * Math.sin((a * Math.PI) / 180)]} b={[34 * Math.cos((a * Math.PI) / 180), 34 * Math.sin((a * Math.PI) / 180)]} color="#5b3a1e" w={5} />)}
    </g>
    <path d={`M30,2 q20,${4 + 3 * Math.sin(t / 5)} 40,0 t40,0`} stroke="#8ed0f0" strokeWidth={7} fill="none" />
  </g>
);


export const Treaty: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={90} ry={12} fill={INK} opacity={0.25} />
    <Block x={-80} y={-26} w={160} h={22} fill="#7a4a26" />
    <Limb a={[-66, -4]} b={[-66, 30]} color="#5b3a1e" w={8} />
    <Limb a={[66, -4]} b={[66, 30]} color="#5b3a1e" w={8} />
    <g transform={`rotate(${-6 + Math.sin(t / 20) * 1.5} 0 -60)`}>
      <rect x={-48} y={-112} width={96} height={86} fill="#fbf3dc" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-34} y1={-96 + i * 13} x2={i === 4 ? 4 : 34} y2={-96 + i * 13} stroke="#9b8b6a" strokeWidth={4} />)}
      <path d="M8,-42 q10,-10 18,0 t16,-4" stroke="#1d2a6b" strokeWidth={4} fill="none" />
      <circle cx={-26} cy={-40} r={10} fill="#c0392b" stroke={INK} strokeWidth={3} />
    </g>
  </g>
);

export const Paper: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-4 + Math.sin(t / 18) * 2})`}>
    <rect x={-44} y={-110} width={88} height={110} fill="#fbf3dc" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={-30} y1={-92 + i * 13} x2={i === 5 ? 0 : 30} y2={-92 + i * 13} stroke="#9b8b6a" strokeWidth={4} />)}
    <path d="M0,-18 q10,-10 18,0 t16,-4" stroke="#1d2a6b" strokeWidth={4} fill="none" />
  </g>
);



export const Coins: React.FC<P & { k: number }> = ({ x, y, s = 1, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={12} fill={INK} opacity={0.25 * Math.min(1, k)} />
    {[[-34, 0], [0, 0], [34, 0], [-17, -18], [17, -18], [0, -36]].map(([cx, cy], i) => {
      const kk = Math.max(0, Math.min(1, k * 6 - i));
      if (kk <= 0) return null;
      return (
        <g key={i} transform={`translate(${cx} ${cy! - (1 - kk) * 120})`}>
          <ellipse rx={26} ry={10} fill="#e8b62c" stroke={INK} strokeWidth={4} />
          <ellipse cy={-4} rx={26} ry={10} fill="#f6d04d" stroke={INK} strokeWidth={4} />
        </g>
      );
    })}
  </g>
);

export const Chest: React.FC<P & { open: number }> = ({ x, y, s = 1, open }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={12} fill={INK} opacity={0.25} />
    <Block x={-60} y={-60} w={120} h={60} fill="#8a5a32" />
    <rect x={-50} y={-50} width={100} height={20} fill="#3a2414" />
    <g transform={`rotate(${-70 * open} -60 -60)`}><Block x={-60} y={-84} w={120} h={24} fill="#a8743f" /></g>
    <Ball x={0} y={-30} r={8} fill="#d6a43a" />
  </g>
);

export const Skyline: React.FC<P & { k: number }> = ({ x, y, s = 1, k }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-60, 70], [-30, 120], [0, 90], [30, 150], [60, 80]].map(([bx, bh], i) => {
      const h = bh! * Math.max(0, Math.min(1, k * 4 - i * 0.6));
      return h > 0 ? (
        <g key={i}>
          <rect x={bx! - 14} y={-h} width={28} height={h} fill={shade("#5c6b8a", 0.05 * i)} stroke={INK} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 22) }, (_, j) => <rect key={j} x={bx! - 7} y={-h + 8 + j * 22} width={14} height={8} fill="#ffe08a" />)}
        </g>
      ) : null;
    })}
  </g>
);

export const Train: React.FC<{ x: number; y: number; a: number; s?: number; t?: number }> = ({ x, y, a, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <Block x={-70} y={-40} w={90} h={36} fill="#2d2d3a" />
    <Block x={10} y={-64} w={40} h={60} fill="#3a3a4a" />
    <Block x={-60} y={-60} w={14} h={22} fill="#2d2d3a" />
    <path d="M-70,-4 L-90,6 L-70,6 Z" fill="#c0392b" stroke={INK} strokeWidth={3} />
    {[-50, -20, 20].map((wx) => <circle key={wx} cx={wx} cy={0} r={13} fill="#c0392b" stroke={INK} strokeWidth={4} />)}
    {[0, 1, 2].map((i) => <circle key={i} cx={-53 + 10 * i} cy={-74 - i * 18 - ((t * 1.5) % 18)} r={10 + i * 4} fill="#e8e8e8" opacity={0.7 - i * 0.18} />)}
  </g>
);

export const Ship: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 8) * 3}) scale(${s})`}>
    <path d="M-60,0 L60,0 L44,24 L-44,24 Z" fill="#6b4a2a" stroke={INK} strokeWidth={5} />
    <Limb a={[0, 0]} b={[0, -90]} color={INK} w={5} />
    <path d={`M4,-86 Q${40 + Math.sin(t / 7) * 4},-50 4,-10 Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
    <path d={`M-4,-80 Q${-34 - Math.sin(t / 7) * 4},-50 -4,-20 Z`} fill="#f4ecd8" stroke={INK} strokeWidth={4} />
  </g>
);


/** Wave crests drifting on the sea, in screen space (they sit under the land, which covers them). */
export const SeaMarks: React.FC<{ t: number; o?: number }> = ({ t, o = 0.35 }) => {
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 20; r++) for (let c = 0; c < 32; c++) {
    const x = c * 64 + (r % 2) * 32 + ((t * 0.4) % 64) - 50, y = r * 58 - 30 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  const { path } = useMap();
  const land = NEAR.map((n) => country(n, "50m")).filter(Boolean).map((c) => path(c!) ?? "");
  return (
    <g data-probe="skip">
      <defs><mask id="seaonly"><rect x={-500} y={-500} width={3000} height={2200} fill="#fff" />{land.map((d, i) => <path key={i} d={d} fill="#000" stroke="#000" strokeWidth={14} />)}</mask></defs>
      <g fill="none" stroke="#e8f4f2" strokeWidth={5} strokeLinecap="round" opacity={o} mask="url(#seaonly)">{marks}</g>
    </g>
  );
};

// The real ranges and rivers of central and eastern Europe, drawn on every frame as on an old atlas (decoration only:
// borders never come from these). Approximate crest and river lines from Natural Earth's physical map.
const RANGES: LL[][] = [
  [[18.4, 49.5], [19.2, 49.45], [19.9, 49.25], [20.8, 49.35], [21.8, 49.25], [22.6, 49.0], [23.4, 48.7], [24.2, 48.3], [24.9, 47.8], [25.4, 47.2]],   // Carpathians
  [[14.9, 50.9], [15.6, 50.75], [16.3, 50.45], [16.9, 50.2]],                                                                                       // Sudetes
  [[13.0, 47.4], [14.0, 47.3], [15.0, 47.4]],                                                                                                       // eastern Alps
];
const RIVERS: LL[][] = [
  [[18.98, 49.6], [19.5, 50.0], [19.94, 50.05], [20.8, 50.25], [21.6, 50.6], [21.85, 51.4], [21.4, 51.9], [21.0, 52.25], [20.3, 52.45], [19.7, 52.55],
    [18.6, 53.0], [18.75, 53.5], [18.95, 54.35]],                                                                                                  // Vistula
  [[17.6, 49.75], [18.2, 50.1], [17.9, 50.67], [17.04, 51.11], [16.1, 51.65], [15.5, 51.95], [14.6, 52.35], [14.3, 53.0], [14.6, 53.45], [14.3, 53.9]],   // Oder
  [[15.0, 50.8], [14.95, 51.15], [14.75, 51.6], [14.65, 52.05]],                                                                                  // Neisse
  [[24.8, 49.8], [24.2, 50.6], [23.9, 51.5], [23.65, 52.1], [22.6, 52.5], [21.5, 52.5], [21.05, 52.42]],                                         // Bug
  [[26.8, 53.6], [25.6, 53.55], [23.9, 53.7], [23.95, 54.9], [22.5, 55.05], [21.3, 55.3]],                                                       // Neman
  [[32.05, 54.8], [30.4, 54.5], [30.33, 53.9], [30.4, 52.4], [30.55, 50.45], [32.06, 49.44], [34.0, 48.6], [35.0, 48.4], [33.4, 46.8], [32.5, 46.6]],   // Dnieper
  [[30.2, 55.2], [28.8, 55.5], [26.5, 55.87], [25.4, 56.3], [24.1, 57.0]],                                                                       // Daugava
  [[23.0, 49.4], [24.7, 48.95], [26.5, 48.65], [27.8, 48.4], [28.8, 47.9], [29.6, 47.0], [30.2, 46.4]],                                          // Dniester
  [[22.8, 49.1], [22.2, 49.6], [22.75, 49.78], [22.3, 50.4], [21.8, 50.75]],                                                                     // San
];

/** Mountains (a little peak every half degree along each range) and rivers, sized to the map's zoom. */
export const Terrain: React.FC<{ scale: number }> = ({ scale }) => {
  const { proj } = useMap();
  const s = Math.max(0.55, Math.min(1.6, scale / 6400));
  const peaks: React.ReactNode[] = [];
  RANGES.forEach((r, ri) => {
    for (let i = 0; i < r.length - 1; i++) {
      const [a, b] = [r[i]!, r[i + 1]!];
      const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5));
      for (let j = 0; j < n; j++) {
        const u = j / n, jig = ((ri * 31 + i * 7 + j * 13) % 7) / 7 - 0.5;
        const xy = proj([a[0] + (b[0] - a[0]) * u + jig * 0.35, a[1] + (b[1] - a[1]) * u - jig * 0.25]) as [number, number] | null;
        if (!xy) continue;
        const hh = (26 + ((ri + i + j) % 3) * 8) * s, ww = hh * 0.95;
        peaks.push(<g key={`${ri}-${i}-${j}`} transform={`translate(${xy[0]} ${xy[1]})`}>
          <path d={`M${-ww},0 L0,${-hh} L${ww},0 Z`} fill="#9c7a52" stroke="#4a3218" strokeWidth={3 * s} strokeLinejoin="round" opacity={0.75} />
          <path d={`M${-ww * 0.32},${-hh * 0.66} L0,${-hh} L${ww * 0.32},${-hh * 0.66} Z`} fill="#f4efe4" opacity={0.85} />
        </g>);
      }
    }
  });
  return (
    <g data-probe="skip">
      {RIVERS.map((r, i) => {
        const P = r.map((p) => proj(p) as [number, number] | null).filter(Boolean) as [number, number][];
        const d = "M" + P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
        return <path key={i} d={d} fill="none" stroke="#3f8fc0" strokeWidth={4 * s} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />;
      })}
      {peaks}
    </g>
  );
};

export const Castle: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={90} ry={12} fill={INK} opacity={0.25} />
    <Block x={-70} y={-60} w={140} h={60} fill="#d8c3a0" />
    {[-70, -42, -14, 14, 42].map((bx) => <Block key={bx} x={bx} y={-74} w={18} h={14} fill="#d8c3a0" />)}
    <Block x={-92} y={-110} w={36} h={110} fill="#cdb48c" />
    <Block x={56} y={-110} w={36} h={110} fill="#cdb48c" />
    <path d="M-98,-110 L-74,-150 L-50,-110 Z" fill="#b5452e" stroke={INK} strokeWidth={4} />
    <path d="M50,-110 L74,-150 L98,-110 Z" fill="#b5452e" stroke={INK} strokeWidth={4} />
    <rect x={-16} y={-40} width={32} height={40} rx={14} fill="#4a3020" stroke={INK} strokeWidth={3} />
    <Limb a={[74, -150]} b={[74, -190]} color={INK} w={4} />
    <path d={`M74,-190 L112,${-182 + Math.sin(t / 8) * 3} L74,-170 Z`} fill="#ffffff" stroke={INK} strokeWidth={3} />
    <path d={`M74,-180 L112,${-172 + Math.sin(t / 8) * 3} L74,-170 Z`} fill="#dc143c" />
  </g>
);

export const Crown: React.FC<P> = ({ x, y, s = 1, t = 0 }) => (
  <g transform={`translate(${x} ${y - Math.abs(Math.sin(t / 14)) * 6}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={60} ry={9} fill={INK} opacity={0.2} />
    <path d="M-56,0 L-56,-50 L-30,-24 L0,-64 L30,-24 L56,-50 L56,0 Z" fill="#f2c230" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-60} y={-6} width={120} height={18} rx={6} fill="#e0a52a" stroke={INK} strokeWidth={5} />
    {[-30, 0, 30].map((cx) => <circle key={cx} cx={cx} cy={3} r={6} fill="#c0392b" stroke={INK} strokeWidth={2} />)}
    {[-56, 0, 56].map((cx, i) => <circle key={cx} cx={cx} cy={i === 1 ? -66 : -52} r={7} fill="#fff3c4" stroke={INK} strokeWidth={3} />)}
  </g>
);

export const Hall: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={90} ry={11} fill={INK} opacity={0.25} />
    <Block x={-80} y={-70} w={160} h={70} fill="#efe1c4" />
    <path d="M-90,-70 L0,-118 L90,-70 Z" fill="#7a8a9a" stroke={INK} strokeWidth={4} />
    {[-56, -28, 0, 28, 56].map((cx) => <rect key={cx} x={cx - 7} y={-62} width={14} height={62} fill="#fbf3dc" stroke={INK} strokeWidth={3} />)}
  </g>
);

export const Cart: React.FC<P> = ({ x, y, s = 1, t = 0 }) => {
  const r = (a: number) => (t * 6 + a) % 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={60} ry={9} fill={INK} opacity={0.25} />
      <Block x={-50} y={-44} w={100} h={28} fill="#9a6a3a" />
      {[[-30, -62, "#c9a46a"], [0, -66, "#a8743f"], [26, -60, "#d7b98a"]].map(([bx, by, c], i) => <rect key={i} x={(bx as number) - 14} y={by as number} width={28} height={20} rx={4} fill={c as string} stroke={INK} strokeWidth={3} />)}
      {[-30, 30].map((cx) => (
        <g key={cx} transform={`translate(${cx} -10) rotate(${r(cx)})`}>
          <circle r={16} fill="#5b3a1e" stroke={INK} strokeWidth={4} />
          <path d="M-16,0 L16,0 M0,-16 L0,16" stroke="#c9a46a" strokeWidth={3} />
        </g>
      ))}
      <Limb a={[50, -30]} b={[80, -20]} color="#5b3a1e" w={5} />
    </g>
  );
};

const THINGS: Record<string, React.FC<P>> = { wagon: Wagon, fort: Fort, treaty: Treaty, paper: Paper, castle: Castle, crown: Crown, hall: Hall, cart: Cart, mill: Mill };
export const thingOf = (kind: string): React.FC<P> | undefined => THINGS[kind];

/** Each chapter's light: its sea and a wash over the paper (morning for the first Poland, gold for the union, a grey
 * dusk for the partitions, a clear dawn for the return, a cold wash for the war years and the slide west, a clear day
 * for today). */
export const LOOKS = {
  hook: { sea: "#4f93a8", tint: "#fff4dc", tintO: 0.0 },
  first: { sea: "#5a9fb0", tint: "#ffe6b8", tintO: 0.12 },
  union: { sea: "#4f8fa6", tint: "#f2cf7a", tintO: 0.14 },
  partitions: { sea: "#4a7f96", tint: "#b8b0c8", tintO: 0.16 },
  return: { sea: "#58a0b8", tint: "#ffe9c8", tintO: 0.1 },
  west: { sea: "#4a8098", tint: "#c8d4e0", tintO: 0.16 },
  today: { sea: "#5aa6bd", tint: "#ffffff", tintO: 0.0 },
};

/** The chapters, in order (the promise names them all). */
export const CHAPTERS = ["THE FIRST POLAND", "THE UNION", "THE PARTITIONS", "THE RETURN", "THE SLIDE WEST", "TODAY"];

/** Where the viewer is: the current chapter's name on a tab at the top, a dot per chapter (past ones filled). */
export const ChapterBar: React.FC<{ i: number; W: number; k?: number; children?: React.ReactNode }> = ({ i, W, k = 1, children }) => {
  if (k <= 0 || i < 0) return null;
  const name = CHAPTERS[i] ?? "";
  const fs = 32;
  const w = Math.max(name.length * fs * 0.66 + 60, 6 * 34 + 40);
  const x = W / 2 - w / 2, y = 26;
  return (
    <g opacity={Math.min(1, k * 2)} data-probe="skip">
      <rect x={x + 5} y={y + 6} width={w} height={96} rx={20} fill={INK} opacity={0.3} />
      <rect x={x} y={y} width={w} height={96} rx={20} fill="#fff6e2" stroke={INK} strokeWidth={5} />
      <text x={W / 2} y={y + 36} fontFamily="Poppins" fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central" fill={INK}>{name}</text>
      {CHAPTERS.map((_, j) => (
        <circle key={j} cx={W / 2 + (j - 2.5) * 34} cy={y + 74} r={9} fill={j < i ? "#d23a3a" : j === i ? "#ffd84a" : "#fff6e2"} stroke={INK} strokeWidth={4} />
      ))}
      {children}
    </g>
  );
};

const props = { COL, FLAGS, NEAR, LOOKS };
export default props;
