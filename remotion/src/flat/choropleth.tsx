/**
 * Every country on one map, coloured by a value (2026-12-08, the geography channel's `your_country` Shorts: "Every
 * Country's Longest-Ruling Leader", "What Year Was Your Country the Strongest"). The values come from the script's
 * sourced table (`tables` → `"@table.<name>"` in a beat's params, renderer/timeline/tables.py): Python makes every
 * label (`text`, `bins[].label`), this file only draws. Inside a `WorldMap`:
 *
 *   <Choropleth data={fig.data} k={sweep} />           countries fill in on a sweep (west → east by default)
 *   <Legend data={fig.data} x={60} y={150} k={pop} />   the bins' colours and their code-made labels
 *   <FindYours …/>                                      the whole map plus a camera that pans region by region
 *                                                       (Americas → Europe → Africa → Asia → Oceania), each region's
 *                                                       named countries called out with their value
 *
 * Pure functions of their props and the story clock; no figure typed here.
 */
import React, { useMemo } from "react";
import { geoCentroid } from "d3-geo";
import { INK, STROKE, shade } from "./kit";
import { life, useClock } from "./life";
import { WorldMap, countries, country, useAt, useMap } from "./map";
import { FlagArt, hasFlag } from "./flags";
import { textWidth } from "../design/fit";
import { labelZone } from "./zone";

/** A per-country table as Python hands it over ("@table.<name>"): values, their shown text, bins or categories. */
export type TableData = {
  name?: string; label?: string; unit?: string; source?: string;
  values: Record<string, number | string>;
  text?: Record<string, string>;
  bins?: { lo: number; hi: number; label: string }[];
  cats?: string[];
  rank?: string[];
};

/** Colour ramps: sequential (light → dark) for bins, and distinct colours for categories. */
export const RAMPS: Record<string, string[]> = {
  heat: ["#fde6a6", "#f7c26b", "#ee9150", "#d8603f", "#a8343a", "#6e1f3a", "#3f1430"],
  sea: ["#d7f0f2", "#a6dbe0", "#6fbfcc", "#3f9db5", "#2a7397", "#1d4f75", "#14325a"],
  moss: ["#eef2c2", "#cfe39a", "#a3cf7a", "#6fb262", "#3f8f52", "#246b46", "#164a37"],
  dusk: ["#f3e1f2", "#d9b4dc", "#b88ac7", "#9264b1", "#6c4599", "#4a2d78", "#2d1b52"],
};
export const CATEGORY = ["#e8453c", "#3a7fd5", "#f2b43c", "#3fa66b", "#9a5bc4", "#ef7d3c", "#2fb4b0", "#d15c9b"];

/** The colours for a table: one per bin (from `ramp`, spread over its length) or one per category. */
export function tableColors(data: TableData, ramp: string[] | keyof typeof RAMPS = "heat"): string[] {
  if (data.cats) return data.cats.map((_, i) => CATEGORY[i % CATEGORY.length]!);
  const r = typeof ramp === "string" ? RAMPS[ramp] ?? RAMPS.heat! : ramp;
  const n = Math.max(1, data.bins?.length ?? 1);
  if (n === 1) return [r[Math.floor(r.length / 2)]!];
  // light to dark, leaving the ramp's darkest tone out (it fights the ink borders)
  const top = Math.min(r.length - 2, n + 1);
  return Array.from({ length: n }, (_, i) => r[Math.round((i * top) / (n - 1))]!);
}

/** Which class a country falls in: its bin (numeric) or category index; -1 when it has no value. */
export function classOf(data: TableData, name: string): number {
  const v = data.values[name];
  if (v === undefined) return -1;
  if (typeof v === "string") return data.cats ? data.cats.indexOf(v) : -1;
  const b = data.bins ?? [];
  if (!b.length) return 0;
  for (let i = 0; i < b.length; i++) if (v < b[i]!.hi) return i;
  return b.length - 1;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** Where each country sits on the sweep, 0 (first) .. 1 (last). */
function sweepOrder(names: string[], sweep: "west" | "east" | "north" | "south" | [number, number]): Map<string, number> {
  const pos = names.map((n) => {
    const c = country(n, "110m");
    const [lon, lat] = c ? geoCentroid(c) : [0, 0];
    if (Array.isArray(sweep)) {
      const dl = ((lon - sweep[0] + 540) % 360) - 180;
      return Math.hypot(dl * Math.cos((lat * Math.PI) / 180), lat - sweep[1]);
    }
    return sweep === "west" ? lon : sweep === "east" ? -lon : sweep === "north" ? -lat : lat;
  });
  const lo = Math.min(...pos), hi = Math.max(...pos);
  return new Map(names.map((n, i) => [n, hi > lo ? (pos[i]! - lo) / (hi - lo) : 0]));
}

/**
 * Every country of `data` filled by its class's colour (inside a `WorldMap`). `k` (0 → 1) sweeps the colours on
 * across the map from `sweep` ("west": the Americas first; "north", "east", "south", or a [lon, lat] they spread out
 * from); each country lands with a quick bright edge. `focus` dims every other country by `dim` (0..1) so the named
 * ones read; `hit` (a word's frame) flashes every coloured border once; `out` fades the colours back to the map.
 */
export const Choropleth: React.FC<{
  data: TableData; k?: number; colors?: string[]; ramp?: keyof typeof RAMPS; sweep?: "west" | "east" | "north" | "south" | [number, number];
  spread?: number; focus?: string[]; dim?: number; hit?: number; out?: number; detail?: "110m" | "50m";
}> = ({ data, k = 1, colors, ramp = "heat", sweep = "west", spread = 0.25, focus, dim = 0, hit, out, detail = "110m" }) => {
  const { path } = useMap();
  const { t, fps } = useClock();
  const pal = colors ?? tableColors(data, ramp);
  const names = Object.keys(data.values);
  const order = useMemo(() => sweepOrder(names, sweep), [names.join("|"), Array.isArray(sweep) ? sweep.join(",") : sweep]);   // eslint-disable-line react-hooks/exhaustive-deps
  const byName = useMemo(() => new Map(countries(detail).map((c) => [c.properties.name, c])), [detail]);
  const fade = out !== undefined ? 1 - clamp01((t - out) / (fps * 0.4)) : 1;
  const flash = hit !== undefined && t >= hit ? Math.max(0, 1 - (t - hit) / (fps * 0.5)) : 0;
  const keep = focus ? new Set(focus) : null;
  if (k <= 0 || fade <= 0) return null;
  return (
    <g opacity={fade}>
      {names.map((n) => {
        const c = byName.get(n) ?? country(n, detail);
        const cls = classOf(data, n);
        if (!c || cls < 0) return null;
        const at = order.get(n) ?? 0;
        const kk = clamp01((k * (1 + spread) - at) / spread);
        if (kk <= 0) return null;
        const d = path(c) ?? undefined;
        const dimmed = keep && !keep.has(n) ? dim : 0;
        const edge = kk < 1 ? Math.sin(Math.PI * kk) : 0;
        return (
          <g key={n} opacity={1 - 0.7 * dimmed}>
            <path d={d} fill={pal[cls] ?? pal[0]} opacity={smooth(kk)} stroke={INK} strokeWidth={STROKE * 0.45} strokeLinejoin="round" />
            {edge > 0.02 || flash > 0 ? (
              <path d={d} fill="none" stroke="#fff6c8" strokeWidth={STROKE * (0.9 + 0.6 * flash)} opacity={Math.max(edge * 0.9, flash * 0.8)} strokeLinejoin="round" data-probe="skip" />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/**
 * The legend: a card with the table's title and one swatch per bin (or category) with its code-made label. `k` pops
 * the card in and drops the rows in one by one; `hi` (a class index) lifts that row and rings its swatch; `hit`
 * punches the card; `out` sends it off. Labels at least 44 px. `w` is the card's width; its height follows the rows.
 */
export const Legend: React.FC<{
  data: TableData; x: number; y: number; w?: number; k?: number; title?: string; colors?: string[]; ramp?: keyof typeof RAMPS;
  size?: number; hi?: number; hit?: number; out?: number; bg?: string;
}> = ({ data, x, y, w, k = 1, title, colors, ramp = "heat", size = 44, hi, hit, out, bg = "#fbf4e2" }) => {
  const { t, fps } = useClock();
  const L = life(t, fps, { k, hit, out, idle: 0.4, seed: `legend${x},${y}`, punch: 0.08 });
  if (k <= 0 || L.o <= 0.001) return null;
  const pal = colors ?? tableColors(data, ramp);
  const rows = data.cats ?? (data.bins ?? []).map((b) => b.label);
  const head = title ?? data.label ?? "";
  const rowH = size * 1.45, pad = size * 0.5, sw = size * 1.1;
  const wide = Math.max(textWidth(head, size * 0.82, true) + pad * 2, ...rows.map((r) => textWidth(r, size, false) + sw + pad * 3));
  const W = w ?? Math.min(980, wide);
  const H = pad * 2 + (head ? size * 1.3 : 0) + rows.length * rowH;
  const kk = Math.min(1, k);
  return (
    <g transform={`translate(${x + W / 2 + L.shake} ${y + L.dy}) scale(${L.s * L.sx} ${L.s * L.sy}) rotate(${L.rot * 0.4}) translate(${-(x + W / 2)} ${-y})`} opacity={L.o}>
      <rect x={x + 8} y={y + 10} width={W} height={H} rx={22} fill={INK} opacity={0.28} />
      <rect x={x} y={y} width={W} height={H} rx={22} fill={bg} stroke={INK} strokeWidth={STROKE} />
      {head ? <text x={x + pad} y={y + pad + size * 0.62} fontFamily="Poppins" fontWeight={800} fontSize={size * 0.82 < 44 ? 44 : size * 0.82} fill={INK}>{head}</text> : null}
      {rows.map((r, i) => {
        const rk = clamp01((kk - 0.2 - (i * 0.5) / Math.max(1, rows.length)) / 0.3);
        if (rk <= 0) return null;
        const ry = y + pad + (head ? size * 1.3 : 0) + i * rowH;
        const lift = hi === i ? -6 : 0;
        return (
          <g key={i} opacity={rk} transform={`translate(${(1 - rk) * -30} ${lift})`}>
            <rect x={x + pad} y={ry + (rowH - sw * 0.8) / 2} width={sw} height={sw * 0.8} rx={8} fill={pal[i] ?? pal[0]} stroke={INK} strokeWidth={STROKE * 0.6} />
            {hi === i ? <rect x={x + pad - 8} y={ry + (rowH - sw * 0.8) / 2 - 8} width={sw + 16} height={sw * 0.8 + 16} rx={12} fill="none" stroke="#ffd84a" strokeWidth={6} data-probe="skip" /> : null}
            <text x={x + pad * 2 + sw} y={ry + rowH / 2} fontFamily="Poppins" fontWeight={hi === i ? 800 : 700} fontSize={size} dominantBaseline="central" fill={INK}>{r}</text>
          </g>
        );
      })}
    </g>
  );
};

/** How tall a `Legend` card is (to keep callouts clear of it). */
export function legendHeight(data: TableData, size = 44, title = true): number {
  const rows = (data.cats ?? data.bins ?? []).length;
  return size + (title && data.label ? size * 1.3 : 0) + rows * size * 1.45;
}

// ------------------------------------------------------------------ Find yours

/** A close shot of one region on the "world" map: [lon, lat] looked at and the map's scale (pixels per radian at 1080
 * wide); `box` ([[lon, lat] min, max]) says which countries belong to it (by their middle). */
export type RegionStop = { name: string; center: [number, number]; scale: number; box: [[number, number], [number, number]] };
/** The find-yours tour as close regional shots (owner, 2026-12-08: things shown zoomed in on the place, never one
 * zoomed-out world): the Americas (north, then south), Europe, Africa, Asia (west and south, then east), Oceania. Framed
 * for a Short (1080 × 1920) with the map's middle band clear between the legend and the captions. */
export const REGION_TOUR: RegionStop[] = [
  { name: "North America", center: [-98, 43], scale: 720, box: [[-170, 7], [-50, 85]] },
  { name: "South America", center: [-62, -20], scale: 760, box: [[-95, -60], [-30, 7]] },
  { name: "Europe", center: [14, 51], scale: 1400, box: [[-25, 35], [45, 72]] },
  { name: "Africa", center: [19, 2], scale: 720, box: [[-20, -36], [52, 35]] },
  { name: "West and South Asia", center: [62, 27], scale: 880, box: [[35, 5], [92, 56]] },
  { name: "East Asia", center: [112, 30], scale: 760, box: [[92, -11], [150, 80]] },
  { name: "Oceania", center: [148, -27], scale: 880, box: [[110, -50], [180, -11]] },
];
/** The whole world, only for a brief establishing or payoff moment (`establish` on `findYoursCamera`). */
const WHOLE: { center: [number, number]; scale: number } = { center: [10, 18], scale: 300 };

/** The region a country's middle falls in (the first stop whose box holds it), or -1. */
export function regionOf(name: string, stops: RegionStop[] = REGION_TOUR): number {
  const c = country(name, "110m");
  if (!c) return -1;
  const [lon, lat] = geoCentroid(c);
  return stops.findIndex((s) => lon >= s.box[0][0] && lon <= s.box[1][0] && lat >= s.box[0][1] && lat <= s.box[1][1]);
}

/**
 * The tour's camera at `k` (0 → 1 over the tour): it opens close on the first stop and holds, then glides to each next
 * stop in turn (eased, the scale dipping out a little on the way, like a whip) and holds there. `establish` (a share of
 * the tour, e.g. 0.06; default 0) adds a brief whole-world shot before the first stop and after the last. Returns the
 * WorldMap's `center` and `scale`, which stop is in view (`i`, -1 on the whole world) and how settled the camera is
 * there (`settle`, 0 moving .. 1 holding), for callouts.
 */
export function findYoursCamera(k: number, stops: RegionStop[] = REGION_TOUR, establish = 0, w = 1080, h = 1920): { center: [number, number]; scale: number; i: number; settle: number } {
  // a Short frames each region across its 1080 px width; a long frame (1920 × 1080) holds the same region in its height
  const sc = h > w ? w / 1080 : h / 1080;
  const kk = clamp01(k);
  const views: { center: [number, number]; scale: number; stop: number }[] = [
    ...(establish > 0 ? [{ ...WHOLE, stop: -1 }] : []), ...stops.map((s, i) => ({ center: s.center, scale: s.scale, stop: i })),
    ...(establish > 0 ? [{ ...WHOLE, stop: -1 }] : []),
  ];
  const lens = views.map((v) => (v.stop < 0 ? establish : (1 - 2 * Math.max(0, establish)) / Math.max(1, stops.length)));
  let j = 0, start = 0;
  while (j < views.length - 1 && kk >= start + lens[j]!) { start += lens[j]!; j++; }
  const u = lens[j]! > 0 ? clamp01((kk - start) / lens[j]!) : 1;
  const move = j === 0 ? 0 : 0.32;   // a shot glides in from the one before over its first third (the first one is already there)
  const g = move > 0 ? smooth(u / move) : 1;
  const a = views[Math.max(0, j - 1)]!, b = views[j]!;
  const dl = ((b.center[0] - a.center[0] + 540) % 360) - 180;
  const lon = a.center[0] + dl * g, lat = a.center[1] + (b.center[1] - a.center[1]) * g;
  const ls = Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * g;
  const dip = g < 1 ? 1 - 0.22 * Math.sin(Math.PI * g) : 1;
  return { center: [lon, lat], scale: Math.exp(ls) * dip * sc, i: b.stop, settle: b.stop >= 0 ? smooth((u - move) / 0.1) : 0 };
}

/** A short name for a callout: "United States of America" reads "USA". */
const SHORT: Record<string, string> = {
  "United States of America": "USA", "United Kingdom": "UK", "Dem. Rep. Congo": "DR Congo", "Central African Rep.": "C. African Rep.",
  "Bosnia and Herz.": "Bosnia", "Dominican Rep.": "Dominican Rep.", "United Arab Emirates": "UAE",
};
export const shortName = (n: string) => SHORT[n] ?? n;

/**
 * A callout pinned to a country: a stem from its middle (or `at`) up to a card with its name and its value (`text`,
 * the table's shown string), popping in with `k`, punching on `hit`, leaving on `out`. Kept inside the frame's safe
 * zone (`w`, `h`: the frame; `maxY` keeps it above the captions). Inside a `WorldMap`.
 */
export const Callout: React.FC<{
  name: string; text?: string; at?: [number, number]; k?: number; hit?: number; out?: number; color?: string;
  dx?: number; dy?: number; w?: number; h?: number; minY?: number; maxY?: number; size?: number; flag?: boolean; cardY?: number;
  /** the card's middle x (a column of cards down one side of a long frame); kept inside the frame */
  cardX?: number;
}> = ({ name, text, at, cardY, cardX, k = 1, hit, out, color = "#ffd84a", dx = 0, dy = -170, w = 1080, h = 1920, minY = 140, maxY = 1280, size = 52, flag = true }) => {
  const toXY = useAt();
  const { t, fps } = useClock();
  const c = country(name, "110m");
  const where = at ?? (c ? (geoCentroid(c) as [number, number]) : null);
  const xy = where ? toXY(where) : null;
  const L = life(t, fps, { k, hit, out, idle: 0.5, seed: `co${name}`, punch: 0.12 });
  if (!xy || k <= 0 || L.o <= 0.001) return null;
  const label = shortName(name).toUpperCase();
  const vSize = size * 1.15;
  const fl = flag && hasFlag(name);
  const fw = fl ? size * 1.2 : 0, fgap = fl ? size * 0.3 : 0;
  const cw = Math.max(textWidth(label, size, true) + fw + fgap, text ? textWidth(text, vSize, true) : 0) + size * 1.2;
  const ch = text ? size * 3 : size * 1.6;
  let cx = xy[0] + dx, cy = cardY ?? xy[1] + dy;
  const z = labelZone(w, h);   // a Short: clear of the right-edge buttons and above the captions; a long video: its own
  cx = Math.min(Math.max(cardX ?? cx, z.minX + cw / 2), z.maxX - cw / 2);
  cy = Math.min(Math.max(cy, minY + ch / 2), Math.min(maxY, z.maxY) - ch / 2);
  const kk = Math.min(1, k);
  const tip = [xy[0], xy[1]] as const;
  const base = [cx, cy + (cy < tip[1] ? ch / 2 : -ch / 2)] as const;
  return (
    <g opacity={L.o}>
      <line x1={tip[0]} y1={tip[1]} x2={tip[0] + (base[0] - tip[0]) * kk} y2={tip[1] + (base[1] - tip[1]) * kk} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={tip[0]} y1={tip[1]} x2={tip[0] + (base[0] - tip[0]) * kk} y2={tip[1] + (base[1] - tip[1]) * kk} stroke={color} strokeWidth={4} strokeLinecap="round" />
      <circle cx={tip[0]} cy={tip[1]} r={11} fill={color} stroke={INK} strokeWidth={4} />
      <g transform={`translate(${cx + L.shake} ${cy + L.dy}) scale(${L.s * L.sx} ${L.s * L.sy}) rotate(${L.rot})`}>
        <rect x={-cw / 2 + 7} y={-ch / 2 + 9} width={cw} height={ch} rx={18} fill={INK} opacity={0.3} />
        <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
        <rect x={-cw / 2} y={-ch / 2} width={cw} height={size * 0.32} rx={6} fill={color} />
        {fl ? (() => {
          const lx = -(textWidth(label, size, true) + fw + fgap) / 2, ly = (text ? -size * 0.56 : size * 0.12) - fw / 3;
          return <g><FlagArt name={name} x={lx} y={ly} w={fw} h={(fw * 2) / 3} wave={false} /><rect x={lx} y={ly} width={fw} height={(fw * 2) / 3} fill="none" stroke={INK} strokeWidth={3} /></g>;
        })() : null}
        <text x={fl ? (fw + fgap) / 2 : 0} y={text ? -size * 0.56 : size * 0.12} fontFamily="Poppins" fontWeight={800} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={shade(INK, 0.2)}>{label}</text>
        {text ? <text x={0} y={size * 0.69} fontFamily="Poppins" fontWeight={900} fontSize={vSize} textAnchor="middle" dominantBaseline="central" fill={INK}>{text}</text> : null}
      </g>
    </g>
  );
};

/**
 * The find-yours map, as close regional shots (owner, 2026-12-08; for `your_country` only): the `WorldMap` coloured by
 * `data` (a `Choropleth` swept in over `fill`), its camera moving from region to region as `k` goes 0 → 1
 * (`findYoursCamera`; `establish` adds a brief whole-world shot at each end), and while the camera holds on a region,
 * each of `callouts` that lies in it pops up with its value from `data.text`, the rest of the region dimmed a little.
 * The legend card stays pinned at the top (`legend`: false, or its own place); callouts keep below it. `children` draw
 * over the map (pins, labels) with the same projection.
 */
export const FindYours: React.FC<{
  w: number; h: number; data: TableData; k: number; fill?: number; callouts?: string[]; stops?: RegionStop[]; establish?: number;
  ramp?: keyof typeof RAMPS; colors?: string[]; legend?: boolean | { x: number; y: number; k?: number }; look?: "flat" | "vintage";
  sea?: string; political?: number; children?: React.ReactNode;
}> = ({ w, h, data, k, fill = 1, callouts = [], stops = REGION_TOUR, establish = 0, ramp = "heat", colors, legend = true, look = "flat", sea, political, children }) => {
  const cam = findYoursCamera(k, stops, establish, w, h);
  const wide = w > h;   // a long frame: the legend top left, the callouts in a column down the right
  const pal = colors ?? tableColors(data, ramp);
  const inView = callouts.filter((n) => regionOf(n, stops) === cam.i);
  const lg = legend === true ? { x: 50, y: 120, k: 1 } : legend || null;
  const minY = wide ? 60 : lg ? lg.y + legendHeight(data) + 30 : 140;
  return (
    <g>
      <WorldMap w={w} h={h} center={cam.center} scale={cam.scale} lon0={cam.center[0]} look={look} sea={sea} political={political} detail={cam.scale > 900 ? "50m" : "110m"}>
        <Choropleth data={data} k={fill} colors={pal} detail={cam.scale > 900 ? "50m" : "110m"} focus={inView.length ? inView : undefined} dim={cam.settle * 0.3} />
        {children}
        {inView.map((n, i) => (
          <Callout key={n} name={n} text={data.text?.[n]} k={cam.settle > 0 ? clamp01(cam.settle * 1.6 - i * 0.25) : 0}
            dx={i % 2 ? 80 : -80} cardY={minY + 52 * 1.5 + i * (52 * 3 + 26)} cardX={wide ? w : undefined} w={w} h={h} minY={minY} />
        ))}
      </WorldMap>
      {lg ? <Legend data={data} x={lg.x} y={lg.y} k={lg.k ?? 1} colors={pal} /> : null}
    </g>
  );
};
