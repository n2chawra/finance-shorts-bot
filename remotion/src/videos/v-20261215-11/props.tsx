// Shared pieces for "What if the Soviet Union had never broken up?" (device: erase and redraw, a thought experiment).
// The channel's vintage map drawn as the kit's equal-area view looking down on the North Pole ("arctic", lon0 100: the
// former Soviet land below the pole, North America above it), so the United States and Canada laid on it compare at
// their true areas. The fifteen former republics are always drawn as one `Union` (no line inside it): glued in red,
// or broken in pale land with each republic's flag on a pole. Glue bottle, tape measure, share meter, question mark.
import React from "react";
import { useCurrentFrame } from "remotion";
import { INK, STROKE, Txt, shade } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";
import { Union } from "../../flat/union";
import { PlantedFlag } from "../../flat/polar";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };

export const SEA = "#4f8fa6";
export const RED = "#c8282e";
export const PALE = "#e9dcbc";
export const US = "United States of America";
export const US_FILL = "#3d6fc2", CA_FILL = "#f6f1e6";
/** Each republic's own colour once the union has split (west to east, the REPUBLICS order). */
export const OWN = ["#4891d9", "#a0526a", "#e6b23c", "#6aa84f", "#e07b39", "#f2cf3a", "#d9534f", "#ef8a5a", "#4bb3a0", "#8a6cc4", "#58a55c", "#3fa7d6", "#00afca", "#c94f7c", "#e85d4a"];

/** The fifteen republics, west to east (the order the glue spreads), each with the point its flag stands on (its
 * capital; Russia's in Siberia, so the west isn't crowded). */
export const REPUBLICS: { name: string; at: LL }[] = [
  { name: "Estonia", at: [24.75, 59.2] }, { name: "Latvia", at: [24.6, 56.9] }, { name: "Lithuania", at: [24.3, 55.2] },
  { name: "Belarus", at: [27.9, 53.6] }, { name: "Moldova", at: [28.6, 47.2] }, { name: "Ukraine", at: [31.5, 49.6] },
  { name: "Georgia", at: [43.6, 42.2] }, { name: "Armenia", at: [44.9, 40.2] }, { name: "Azerbaijan", at: [48.2, 40.5] },
  { name: "Russia", at: [92, 63] }, { name: "Turkmenistan", at: [58.6, 39.2] }, { name: "Uzbekistan", at: [64, 41.5] },
  { name: "Kazakhstan", at: [67.5, 48.5] }, { name: "Tajikistan", at: [71, 38.7] }, { name: "Kyrgyzstan", at: [74.5, 41.6] },
];
export const NAMES = REPUBLICS.map((r) => r.name);
/** All but the two the split beat names (they show their own flags there). */
export const OTHERS = NAMES.filter((n) => n !== "Estonia" && n !== "Kazakhstan");
export const MOSCOW: LL = [37.62, 55.75];

// frames (arctic map, lon0 100)
export const WHOLE: Cam = { center: [100, 62], scale: 640 };
export const WEST: Cam = { center: [42, 54], scale: 1350 };
export const BALTIC: Cam = { center: [28, 55], scale: 2200 };
export const KAZ: Cam = { center: [62, 46], scale: 1700 };
export const SIBERIA: Cam = { center: [108, 60], scale: 1050 };
export const POLE: Cam = { center: [150, 84], scale: 560 };

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
export const camMix = (a: Cam, b: Cam, k: number): Cam => {
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  return { center: [a.center[0] + dl * Math.max(0, Math.min(1, k)), mix(a.center[1], b.center[1], k)], scale: Math.exp(mix(Math.log(a.scale), Math.log(b.scale), k)) };
};

const NEAR = [...NAMES, "Canada", US, "Greenland", "Iceland", "Norway", "Sweden", "Finland", "Poland", "Romania", "Turkey", "Iran",
  "Afghanistan", "China", "Mongolia", "Japan", "North Korea", "South Korea", "Pakistan", "India", "Germany", "Denmark", "Slovakia",
  "Hungary", "Czechia", "Austria", "Bulgaria", "Serbia", "Iraq", "Syria", "United Kingdom", "Ireland", "Mexico"];

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.4 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The map looking down on the pole, `cam` framing it. */
export const PMap: React.FC<{ cam: Cam; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ cam, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} kind="arctic" lon0={100} clip={62} center={cam.center} scale={cam.scale} look="vintage" political={0.3}
    sea={SEA} only={NEAR} detail={cam.scale > 1600 ? "50m" : "110m"} colors={colors}>
    <SeaMarks />
    {children}
  </WorldMap>
);

/** The former Soviet land as one: pale underneath always (so no line between republics shows), red glued over it as
 * `red` goes 0 → 1 (west to east, republic by republic), a gold trace round the outside. */
export const Soviet: React.FC<{ red?: number; redO?: number; trace?: number; hit?: number; label?: string; names?: string[] }> = ({ red = 1, redO = 1, trace = 0, hit, label, names = NAMES }) => (
  <>
    <Union names={names} fill={PALE} k={1} />
    {red > 0 && redO > 0 ? <Union names={names} fill={RED} k={red} trace={trace} hit={hit} label={label} labelSize={64} opacity={redO} /> : null}
  </>
);

/** Each republic's flag on its pole; `kOf(i)` how far each is up (0 down, 1 up). */
export const Flags: React.FC<{ kOf: (i: number) => number; s?: number; apart?: number }> = ({ kOf, s = 0.55, apart = 0 }) => {
  const t = useCurrentFrame();
  const off = useShardOffsets(apart);
  return <>{REPUBLICS.map((r, i) => <PlantedFlag key={r.name} at={r.at} name={r.name} k={kOf(i)} s={r.name === "Russia" ? s * 1.4 : s} t={t + i * 7} dx={off[r.name]?.[0] ?? 0} dy={off[r.name]?.[1] ?? 0} />)}</>;
};

/** How far each republic has drifted from the union's middle (screen px) when it is `apart` (0 together, 0.1 a tenth
 * of its distance from the middle). */
export const useShardOffsets = (apart: number): Record<string, [number, number]> => {
  const { path } = useMap();
  const out: Record<string, [number, number]> = {};
  if (apart === 0) return out;
  const cs: { n: string; x: number; y: number }[] = [];
  for (const n of NAMES) {
    const f = country(n, "110m");
    if (!f) continue;
    const [x, y] = path.centroid(f) as [number, number];
    if (Number.isFinite(x) && Number.isFinite(y)) cs.push({ n, x, y });
  }
  const gx = cs.reduce((a, c) => a + c.x, 0) / cs.length, gy = cs.reduce((a, c) => a + c.y, 0) / cs.length;
  for (const c of cs) out[c.n] = [(c.x - gx) * apart, (c.y - gy) * apart];
  return out;
};

/** The fifteen republics as separate pieces: each drifts `apart` from the union's middle with a shadow under it, its
 * colour going from red (`own` 0) to its own colour (`own` 1). The pieces' gaps show the sea-dark seams of a break. */
/** A polygon of Russia's Natural Earth shape that is the Crimean peninsula (by its first ring's middle). */
const isCrimea = (poly: number[][][]): boolean => {
  const ring = poly[0] ?? [];
  if (!ring.length) return false;
  const lon = ring.reduce((a, p) => a + p[0]!, 0) / ring.length, lat = ring.reduce((a, p) => a + p[1]!, 0) / ring.length;
  return lon > 32 && lon < 36.8 && lat > 44.2 && lat < 46.3;
};

/** Today's Russia without the disputed Crimean peninsula (shown as a neutral dashed patch instead), hatched, a white
 * line running round it as `trace` goes 0 → 1. */
export const RussiaToday: React.FC<{ o?: number; trace?: number }> = ({ o = 1, trace = 0 }) => {
  const { path } = useMap();
  const ru = country("Russia", "110m");
  const g = ru?.geometry;
  if (!g || g.type !== "MultiPolygon" || o <= 0) return null;
  const mk = (coords: number[][][][]) => path({ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: coords } } as never) ?? "";
  const d = mk(g.coordinates.filter((p) => !isCrimea(p))), dc = mk(g.coordinates.filter(isCrimea));
  const tr = Math.max(0, Math.min(1, trace));
  return (
    <g>
      <defs><pattern id="v1215ru" patternUnits="userSpaceOnUse" width={26} height={26} patternTransform="rotate(40)"><rect width={26} height={26} fill="#f08a8e" /><rect width={11} height={26} fill="#e0464c" /></pattern></defs>
      <path d={d} fill="url(#v1215ru)" opacity={o} />
      {tr > 0 ? <path d={d} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={tr < 1 ? `${tr} 1` : undefined} data-probe="skip" /> : null}
      {dc ? <path d={dc} fill="#d9d2c0" stroke={INK} strokeWidth={3} strokeDasharray="8 6" /> : null}
    </g>
  );
};

export const Shards: React.FC<{ apart: number; own?: number; ownOf?: (i: number) => number; lift?: number; detail?: "110m" | "50m" }> = ({ apart, own = 0, ownOf, lift = 1, detail = "110m" }) => {
  const { path } = useMap();
  const off = useShardOffsets(apart);
  return (
    <g>
      {(() => {
        // Crimea (disputed): never part of either side's piece; a neutral dashed patch that stays put
        const ru = country("Russia", detail);
        const g = ru?.geometry;
        if (!g || g.type !== "MultiPolygon") return null;
        const cr = g.coordinates.filter(isCrimea);
        const d = cr.length ? path({ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: cr } } as never) ?? "" : "";
        return d ? <path d={d} fill="#d9d2c0" stroke={INK} strokeWidth={3} strokeDasharray="8 6" /> : null;
      })()}
      {NAMES.map((n, i) => {
        const f0 = country(n, detail);
        const f = f0 && n === "Russia" && f0.geometry.type === "MultiPolygon"
          ? { ...f0, geometry: { type: "MultiPolygon" as const, coordinates: f0.geometry.coordinates.filter((p) => !isCrimea(p)) } } : f0;
        const d = f ? path(f as never) ?? "" : "";
        if (!d) return null;
        const [dx, dy] = off[n] ?? [0, 0];
        const o = ownOf ? ownOf(i) : own;
        const col = o <= 0 ? RED : o >= 1 ? OWN[i]! : mixHex(RED, OWN[i]!, o);
        return (
          <g key={n} transform={`translate(${dx} ${dy})`}>
            <path d={d} fill={INK} opacity={0.3 * lift} transform="translate(7 10)" />
            <path d={d} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            {o > 0 && o < 1 ? <path d={d} fill="#fff6c8" opacity={0.6 * Math.sin(Math.PI * o)} data-probe="skip" /> : null}
          </g>
        );
      })}
    </g>
  );
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b), kk = Math.max(0, Math.min(1, k));
  return `#${A.map((v, i) => Math.round(v + (B[i]! - v) * kk).toString(16).padStart(2, "0")).join("")}`;
};

/** Draw something at a map point (inside the map). */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Points along a parallel from lon a to lon b (for a route that follows the land). */
export const along = (lat: number, a: number, b: number, n = 40): LL[] => Array.from({ length: n + 1 }, (_, i) => [a + ((b - a) * i) / n, lat] as LL);

/** A glue bottle at (x, y), tipped `tip` degrees, a red stream running from its nozzle while `flow` > 0. */
export const GlueBottle: React.FC<{ x: number; y: number; s?: number; tip?: number; flow?: number; k?: number }> = ({ x, y, s = 1, tip = 0, flow = 0, k = 1 }) => {
  if (k <= 0) return null;
  const t = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)}) rotate(${tip})`}>
      {flow > 0 ? (
        <path d={`M0,-150 C ${-14 + Math.sin(t / 3) * 6},-230 ${10 + Math.sin(t / 4) * 6},-300 0,${-150 - 260 * flow}`} transform="rotate(180)" fill="none" stroke={RED} strokeWidth={22} strokeLinecap="round" opacity={0.95} />
      ) : null}
      <rect x={-62} y={-40} width={124} height={210} rx={34} fill="#fbfaf4" stroke={INK} strokeWidth={STROKE} />
      <rect x={-62} y={30} width={124} height={86} fill="#f2b134" stroke={INK} strokeWidth={STROKE * 0.7} />
      <Txt x={0} y={86} size={44} fill={INK} weight={900} deco>GLUE</Txt>
      <path d="M-40,-40 L-24,-110 L24,-110 L40,-40 Z" fill="#e8453c" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <path d="M-10,-110 L-4,-150 L4,-150 L10,-110 Z" fill="#e8453c" stroke={INK} strokeWidth={STROKE * 0.8} />
      <rect x={-46} y={-30} width={18} height={150} rx={9} fill="#ffffff" opacity={0.6} />
    </g>
  );
};

/** A glue bottle pouring onto (tx, ty): it swings in from above on `k`, tips over to `tip` (0 upright, 1 nozzle down),
 * squeezes while it pours, and a red stream falls from its nozzle in an arc onto the target (`flow` 0 → 1), with a
 * splash where it lands. `away` lifts it off the top of the frame. */
export const Pour: React.FC<{ tx: number; ty: number; k: number; tip: number; flow: number; away?: number; s?: number; dir?: 1 | -1 }> = ({ tx, ty, k, tip, flow, away = 0, s = 1, dir = 1 }) => {
  const t = useCurrentFrame();
  if (k <= 0 || away >= 1) return null;
  const ang = 150 * tip * dir + (flow <= 0 && tip > 0.2 ? Math.sin(t / 5) * 7 : 0);
  const a = (ang * Math.PI) / 180;
  // the bottle hangs up and to the left of the target; its nozzle (local 0,-150) ends above the target
  const bx = tx - 150 * s * Math.sin(a) - 40 * dir, by = ty - 520 * s + 150 * s * Math.cos(a) - 900 * away - 500 * (1 - Math.min(1, k));
  const nx = bx + 150 * s * Math.sin(a), ny = by - 150 * s * Math.cos(a);
  const squeeze = flow > 0 && flow < 1.01 ? 0.06 * Math.sin(t / 2.5) : 0;
  const end = ny + (ty - ny) * Math.min(1, flow * 1.4);
  const wob = Math.sin(t / 3) * 10;
  return (
    <g>
      {flow > 0 ? <>
        <path d={`M${nx},${ny} C ${nx + 30 * dir + wob},${ny + 80} ${tx - 10 - wob},${(ny + end) / 2} ${tx},${end}`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d={`M${nx},${ny} C ${nx + 30 * dir + wob},${ny + 80} ${tx - 10 - wob},${(ny + end) / 2} ${tx},${end}`} fill="none" stroke={RED} strokeWidth={20} strokeLinecap="round" />
        {flow * 1.4 >= 1 ? [0, 1, 2, 3, 4].map((i) => {
          const ph = ((t + i * 5) % 18) / 18;
          const ax = Math.cos(-0.3 - i * 0.6) * 70 * ph, ay = -Math.abs(Math.sin(-0.3 - i * 0.6)) * 50 * ph * (1 - ph) * 3;
          return <circle key={i} cx={tx + ax} cy={ty + ay} r={10 * (1 - ph) + 3} fill={RED} stroke={INK} strokeWidth={3} />;
        }) : null}
        {flow * 1.4 >= 1 ? <ellipse cx={tx} cy={ty + 6} rx={46 + 8 * Math.sin(t / 4)} ry={18} fill={RED} stroke={INK} strokeWidth={4} /> : null}
      </> : null}
      <g transform={`translate(${bx} ${by}) rotate(${ang}) scale(${s * (1 - squeeze)} ${s * (1 + squeeze)})`}>
        <rect x={-62} y={-40} width={124} height={210} rx={34} fill="#fbfaf4" stroke={INK} strokeWidth={STROKE} />
        <rect x={-62} y={30} width={124} height={86} fill="#f2b134" stroke={INK} strokeWidth={STROKE * 0.7} />
        <Txt x={0} y={86} size={50} fill={INK} weight={900} deco>GLUE</Txt>
        <path d="M-40,-40 L-24,-110 L24,-110 L40,-40 Z" fill="#e8453c" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        <path d="M-10,-110 L-4,-150 L4,-150 L10,-110 Z" fill="#e8453c" stroke={INK} strokeWidth={STROKE * 0.8} />
        <rect x={-46} y={-30} width={18} height={150} rx={9} fill="#ffffff" opacity={0.6} />
      </g>
    </g>
  );
};

/** A tape measure: its case at the first point, the yellow tape run along `pts` (screen points) up to `k`. */
export const Tape: React.FC<{ pts: [number, number][]; k: number }> = ({ pts, k }) => {
  if (pts.length < 2 || k <= 0) return null;
  const n = Math.max(1, Math.round((pts.length - 1) * Math.min(1, k)));
  const shown = pts.slice(0, n + 1);
  const d = shown.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  const head = shown[shown.length - 1]!;
  const [x0, y0] = pts[0]!;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#ffd84a" strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="3 22" strokeLinejoin="round" />
      <rect x={head[0] - 9} y={head[1] - 22} width={18} height={44} rx={4} fill="#9aa3ad" stroke={INK} strokeWidth={4} />
      <rect x={x0 - 62} y={y0 - 62} width={124} height={124} rx={30} fill="#f2b134" stroke={INK} strokeWidth={STROKE} />
      <circle cx={x0} cy={y0} r={30} fill={shade("#f2b134", -0.25)} stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A share meter: a glass tube at (x, y) (top-left), w × h, filled by `layers` bottom up, each with its share text
 * (from params) on a tag beside its top. */
export const Meter: React.FC<{ x: number; y: number; w: number; h: number; layers: { level: number; color: string; text?: string; ink?: string }[]; k?: number; punch?: number }> = ({ x, y, w, h, layers, k = 1, punch = 0 }) => {
  if (k <= 0) return null;
  const t = useCurrentFrame();
  let base = 0;
  return (
    <g transform={`translate(${x + w / 2} ${y + h}) scale(${Math.min(1, k) * (1 + 0.06 * punch)}) translate(${-x - w / 2} ${-y - h})`}>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={w / 2} fill={INK} opacity={0.3} />
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill="#2a3644" stroke={INK} strokeWidth={STROKE} />
      <clipPath id="v1215meter"><rect x={x} y={y} width={w} height={h} rx={w / 2} /></clipPath>
      <g clipPath="url(#v1215meter)">
        {layers.map((l, i) => {
          const hh = h * Math.max(0, Math.min(1, l.level));
          const top = y + h - (base + hh);
          base += hh;
          return hh > 0 ? <g key={i}>
            <rect x={x} y={top} width={w} height={hh + 1} fill={l.color} />
            <path d={`M${x},${top} q${w / 4},${-8 + Math.sin(t / 5) * 4} ${w / 2},0 t${w / 2},0`} fill={shade(l.color, 0.25)} />
          </g> : null;
        })}
      </g>
      {[0.25, 0.5, 0.75].map((q) => <line key={q} x1={x} x2={x + w * 0.3} y1={y + h * (1 - q)} y2={y + h * (1 - q)} stroke={INK} strokeWidth={4} />)}
      {(() => {
        let b = 0;
        return layers.map((l, i) => {
          b += h * Math.max(0, Math.min(1, l.level));
          if (!l.text || l.level <= 0.02) return null;
          const ty = y + h - b + 10;
          return <g key={`t${i}`}>
            <rect x={x - 230} y={ty - 40} width={200} height={84} rx={16} fill={l.color} stroke={INK} strokeWidth={STROKE * 0.8} />
            <text x={x - 130} y={ty + 2} fontFamily="Poppins" fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central" fill={l.ink ?? "#ffffff"} stroke={l.ink ? "none" : INK} strokeWidth={8} paintOrder="stroke">{l.text}</text>
          </g>;
        });
      })()}
    </g>
  );
};

/** A big question mark at (x, y), dropping in on `k` and wobbling. */
export const QMark: React.FC<{ x: number; y: number; k: number; size?: number }> = ({ x, y, k, size = 220 }) => {
  if (k <= 0) return null;
  const t = useCurrentFrame();
  const drop = (1 - Math.min(1, k)) * -200;
  return (
    <g transform={`translate(${x} ${y + drop}) rotate(${Math.sin(t / 6) * 8}) scale(${Math.min(1.1, k)})`}>
      <text x={6} y={10} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={INK} opacity={0.3}>?</text>
      <text x={0} y={0} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill="#ffd84a" stroke={INK} strokeWidth={12} paintOrder="stroke">?</text>
    </g>
  );
};

/** Jagged cracks running out from (x, y) as `k` goes 0 → 1, closing again as `seal` goes 0 → 1. */
export const Cracks: React.FC<{ x: number; y: number; k: number; seal?: number; r?: number }> = ({ x, y, k, seal = 0, r = 420 }) => {
  if (k <= 0 || seal >= 1) return null;
  const arms = [[-160, 1], [-110, 0.8], [-40, 1.1], [20, 0.9], [80, 1], [150, 0.7]] as const;
  return (
    <g opacity={1 - seal} data-probe="skip">
      {arms.map(([a, len], i) => {
        const pts: string[] = [`M${x},${y}`];
        const n = 6;
        for (let j = 1; j <= n; j++) {
          const rr = (r * len * j) / n * Math.min(1, k);
          const aa = ((a + (j % 2 ? 9 : -9)) * Math.PI) / 180;
          pts.push(`L${x + Math.cos(aa) * rr},${y + Math.sin(aa) * rr}`);
        }
        return <g key={i}>
          <path d={pts.join(" ")} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
          <path d={pts.join(" ")} fill="none" stroke="#ffe9a8" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        </g>;
      })}
    </g>
  );
};
export default Soviet;
