// Shared pieces for "Bharat ka sabse dakshini kona Kanyakumari nahi?": the camera leaves Kanyakumari at the tip of the
// mainland, crosses the Bay of Bengal to the Andaman and Nicobar Islands and lands on Indira Point, the southern tip of
// Great Nicobar, lower on the map than Kanyakumari. Device: two latitude lines across the sea. India on India's
// official map (flat/india.tsx: IndiaMap; the islands' own shapes from its data); every latitude figure comes from
// params.fig.
import React, { useMemo } from "react";
import { INK, STROKE, Txt } from "../../flat/kit";
import { useAt, useMap } from "../../flat/map";
import { IndiaMap, type StateFx } from "../../flat/india";
import data from "../../flat/data/india.json";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

/** Where the places sit (the topic's sourced coordinates; the map only uses them to put the pins). */
export const KANYA: LL = [77.5523, 8.0689];
export const INDIRA: LL = [93.8426, 6.74678];
export const KANYA_LAT = KANYA[1];
export const INDIRA_LAT = INDIRA[1];

export const TN = "#f08a3c";
export const ISLE = "#2fb37a";
export const GN = "#ffc43d";
export const SKY = "#7cc8f0";

/** A framing whose `center` lands `lift` px above the middle of the frame (the captions take the bottom). */
export const frame = (lon: number, lat: number, scale: number, lift = 220): Frame => ({ center: [lon, lat - (lift / scale) * (180 / Math.PI)], scale });
export const lerpF = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * q) };
};

/** India's map with the camera at `f`. */
export const IndiaView: React.FC<{ f: Frame; states?: Record<string, StateFx>; dim?: number; children?: React.ReactNode }> = ({ f, states = {}, dim = 0.4, children }) => (
  <IndiaMap w={1080} h={1920} frame={f} states={states} dim={dim} sheet="#f1e6cf">{children}</IndiaMap>
);

/** Places on the map: children get the screen point of `ll`. */
export const OnMap: React.FC<{ ll: LL; children: (x: number, y: number) => React.ReactNode }> = ({ ll, children }) => {
  const xy = useAt()(ll);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

// ---- the islands, from the Andaman and Nicobar shape of the official map ----
type Pos = number[];
type Geo = { type: string; coordinates: unknown };
type Feat = { type: "Feature"; properties: Record<string, unknown>; geometry: Geo };
const AN = (data as unknown as { states: Feat[] }).states.find((s) => s.properties.name === "Andaman and Nicobar")!;
const AN_POLYS: Pos[][][] = AN.geometry.type === "Polygon" ? [AN.geometry.coordinates as Pos[][]] : (AN.geometry.coordinates as Pos[][][]);
const minLat = (p: Pos[][]) => Math.min(...p[0]!.map((q) => q[1]!));
/** the island groups by latitude: the Andamans north of 10° N, the Nicobars south of it, Great Nicobar the last */
export const GROUPS = { andaman: [10, 15], nicobar: [6, 9.5], great: [6, 7.2] } as const;
const groupOf = (lo: number, hi: number): Feat => ({ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: AN_POLYS.filter((p) => minLat(p) >= lo && minLat(p) < hi) } });
/** the Nicobars one by one, north to south, so they can paint in down the chain */
export const NICOBAR_ONE_BY_ONE: Feat[] = AN_POLYS.filter((p) => minLat(p) < 9.5).sort((a, b) => minLat(b) - minLat(a))
  .map((p) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: p } }));

/** An island group (or one island, `feat`) painted in `fill`: `k` fades and grows it in, `lift` raises it off the sea
 * with a shadow, `trace` runs a bright line round its coast. `min` grows a shape drawn too small to read. */
export const Isles: React.FC<{ group?: keyof typeof GROUPS; feat?: Feat; fill: string; k: number; lift?: number; trace?: number; min?: number }> = ({ group, feat, fill, k, lift = 0, trace = 0, min = 0 }) => {
  const { path } = useMap();
  const f = useMemo(() => feat ?? groupOf(GROUPS[group ?? "andaman"][0], GROUPS[group ?? "andaman"][1]), [feat, group]);
  if (k <= 0) return null;
  const gf = f as unknown as Parameters<typeof path>[0];
  const d = path(gf) ?? "";
  const [[x0, y0], [x1, y1]] = path.bounds(gf as Parameters<typeof path.bounds>[0]);
  const wpx = Math.max(x1 - x0, y1 - y0), grow = min > 0 && wpx < min ? min / Math.max(1, wpx) : 1;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, up = lift * 14, q = Math.min(1, k);
  return (
    <g opacity={q} transform={`translate(${cx} ${cy - up}) scale(${grow * (0.8 + 0.2 * q)}) translate(${-cx} ${-cy})`}>
      {lift > 0 ? <path d={d} fill={INK} opacity={0.35 * lift} transform={`translate(5 ${7 + up * 0.4})`} /> : null}
      <path d={d} fill={fill} stroke={INK} strokeWidth={Math.max(2.5, STROKE * 0.5) / grow} strokeLinejoin="round" />
      {trace > 0 ? (
        <g data-probe="skip">
          <path d={d} fill="none" stroke="#ffd84a" strokeOpacity={0.4} strokeWidth={(STROKE * 3) / grow} strokeLinejoin="round" pathLength={1} strokeDasharray={trace < 1 ? `${trace} 1` : undefined} />
          <path d={d} fill="none" stroke="#fff6c8" strokeWidth={(STROKE * 1.2) / grow} strokeLinejoin="round" pathLength={1} strokeDasharray={trace < 1 ? `${trace} 1` : undefined} />
        </g>
      ) : null}
    </g>
  );
};

/** A latitude line along `lat` from lon `a` to `a + (b - a) * k`: a soft glow and a white dashed line marching with `t`. */
export const LatLine: React.FC<{ lat: number; a: number; b: number; k: number; t: number; color?: string; glow?: number; width?: number }> = ({ lat, a, b, k, t, color = "#ffffff", glow = 0, width = 8 }) => {
  const at = useAt();
  const q = Math.max(0, Math.min(1, k));
  if (q <= 0) return null;
  const p0 = at([a, lat]), p1 = at([a + (b - a) * q, lat]);
  if (!p0 || !p1) return null;
  const d = `M${p0[0].toFixed(1)},${p0[1].toFixed(1)} L${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
  return (
    <g data-probe="skip">
      <path d={d} stroke="#ffd84a" strokeOpacity={0.2 + 0.4 * glow} strokeWidth={width * (2.4 + glow)} strokeLinecap="round" />
      <path d={d} stroke={INK} strokeWidth={width + 5} strokeLinecap="round" opacity={0.5} />
      <path d={d} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${width * 3} ${width * 1.6}`} strokeDashoffset={(b > a ? -1 : 1) * t * 2} />
    </g>
  );
};

/** A dotted sea route through the points (lon/lat), drawn 0 -> 1 with `k`, a boat-like head on its tip. */
export const Route: React.FC<{ pts: LL[]; k: number; t: number }> = ({ pts, k, t }) => {
  const at = useAt();
  const xy = pts.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (k <= 0 || xy.length < 2) return null;
  const seg = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]));
  const total = seg.reduce((s, v) => s + v, 0);
  let left = total * Math.min(1, k);
  const out: [number, number][] = [xy[0]!];
  for (let i = 0; i < seg.length && left > 0; i++) {
    const r = Math.min(1, left / seg[i]!);
    out.push([xy[i]![0] + (xy[i + 1]![0] - xy[i]![0]) * r, xy[i]![1] + (xy[i + 1]![1] - xy[i]![1]) * r]);
    left -= seg[i]!;
  }
  const d = out.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [hx, hy] = out[out.length - 1]!;
  return (
    <g data-probe="skip">
      <path d={d} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.4} />
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 20" strokeDashoffset={-t * 1.5} />
      <g transform={`translate(${hx} ${hy + Math.sin(t / 6) * 3})`}>
        <circle r={30 + 5 * Math.sin(t / 5)} fill="#ffd84a" opacity={0.35} />
        <circle r={17} fill="#ffd84a" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};

/** A white name pill with an ink edge and a stem down to (x, y). */
export const Pill: React.FC<{ x: number; y: number; text: string; k: number; size?: number; dy?: number; dx?: number; bg?: string; fg?: string }> = ({ x, y, text, k, size = 54, dy = -110, dx = 0, bg = "#ffffff", fg = INK }) => {
  if (k <= 0) return null;
  const W = Math.max(150, text.length * size * 0.56 + 60), H = size * 1.5;
  const px = Math.min(Math.max(x + dx, W / 2 + 50), 1080 - 170 - W / 2), py = Math.min(y + dy, 1920 - 600 - H / 2);
  const s = 0.6 + 0.4 * Math.min(1, k);
  return (
    <g opacity={Math.min(1, k * 2)}>
      <line x1={x} y1={y} x2={px} y2={py + H / 2} stroke={INK} strokeWidth={5} />
      <g transform={`translate(${px} ${py}) scale(${s})`}>
        <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={H / 2} fill={bg} stroke={INK} strokeWidth={STROKE * 0.7} />
        <Txt x={0} y={2} size={size} fill={fg} weight={800}>{text}</Txt>
      </g>
    </g>
  );
};

/** A pin dropping in on (x, y) with a pulsing ring. */
export const Pin: React.FC<{ x: number; y: number; k: number; t: number; color?: string; r?: number }> = ({ x, y, k, t, color = "#e8453c", r = 26 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140;
  const ring = (t % 40) / 40;
  return (
    <g transform={`translate(${x} ${y + drop})`} opacity={Math.min(1, k * 2)}>
      <circle cx={0} cy={0} r={r * (0.6 + 1.6 * ring)} fill="none" stroke={color} strokeWidth={5} opacity={0.7 * (1 - ring)} />
      <ellipse cx={0} cy={4} rx={r * 0.7} ry={r * 0.25} fill={INK} opacity={0.35} />
      <path d={`M0,0 C${-r},${-r * 1.4} ${-r},${-r * 2.6} 0,${-r * 2.6} C${r},${-r * 2.6} ${r},${-r * 1.4} 0,0 Z`} fill={color} stroke={INK} strokeWidth={STROKE * 0.7} />
      <circle cx={0} cy={-r * 1.75} r={r * 0.36} fill="#ffffff" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A latitude signpost planted at (x, y): a post with a board showing "<lat>° N"; the board sits at `bx` if given. */
export const LatSign: React.FC<{ x: number; y: number; k: number; lat: string; big?: boolean; glow?: number; t: number; color?: string; pole?: number; bx?: number }> = ({ x, y, k, lat, big = false, glow = 0, t, color = "#ffc43d", pole: poleIn, bx: bxIn }) => {
  if (k <= 0) return null;
  const fs = big ? 100 : 76;
  const text = `${lat}° N`;
  const W = Math.max(300, text.length * fs * 0.6 + 80), H = fs * 1.55, pole = poleIn ?? (big ? 300 : 240);
  const bx = Math.min(Math.max(bxIn ?? x, W / 2 + 50), 1080 - 170 - W / 2);
  const rise = (1 - Math.min(1, k)) * pole;
  const sway = Math.sin(t / 11) * 1.5;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <ellipse cx={x} cy={y + 4} rx={24} ry={8} fill={INK} opacity={0.35} />
      <rect x={x - 7} y={y - pole + rise} width={14} height={pole - rise} fill="#6b5a44" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${bx} ${y - pole + rise - H / 2}) rotate(${sway})`}>
        {glow > 0 ? <rect x={-W / 2 - 18} y={-H / 2 - 18} width={W + 36} height={H + 36} rx={26} fill="#ffd84a" opacity={0.45 * glow} data-probe="skip" /> : null}
        <rect x={-W / 2 + 8} y={-H / 2 + 10} width={W} height={H} rx={18} fill={INK} opacity={0.4} />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={18} fill={color} stroke={INK} strokeWidth={STROKE} />
        <Txt x={0} y={-2} size={fs} fill={INK} weight={900}>{text}</Txt>
      </g>
    </g>
  );
};

/** A big question mark in a white disc at (x, y). */
export const Question: React.FC<{ x: number; y: number; k: number; r?: number; t?: number }> = ({ x, y, k, r = 90, t = 0 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 8) * 6}) rotate(${Math.sin(t / 13) * 5}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

/** A red cross stamped over (x, y): `k` 0..1 springs it in from big. */
export const Cross: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 110 }) => {
  if (k <= 0) return null;
  const s = 1.6 - 0.6 * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(-8) scale(${s})`} opacity={Math.min(1, k * 2.5)}>
      {[45, -45].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <rect x={-r - 4} y={-22} width={2 * r + 8} height={44} rx={22} fill={INK} opacity={0.4} transform="translate(6 8)" />
          <rect x={-r} y={-20} width={2 * r} height={40} rx={20} fill="#e8453c" stroke={INK} strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};

/** A fat arrow at (x, y) pointing at `angle` degrees (0 = right, 90 = down), `k` grows it. */
export const Arrow: React.FC<{ x: number; y: number; k: number; angle?: number; len?: number; color?: string }> = ({ x, y, k, angle = 90, len = 150, color = "#ffd84a" }) => {
  if (k <= 0) return null;
  const L = len * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={Math.min(1, k * 2)}>
      <path d={`M 0 -18 L ${L - 40} -18 L ${L - 40} -42 L ${L} 0 L ${L - 40} 42 L ${L - 40} 18 L 0 18 Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** A lighthouse standing on (x, y), `k` raises it, its beam sweeping with `t`. */
export const Lighthouse: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const sweep = Math.sin(t / 14) * 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q})`} opacity={Math.min(1, k * 2)}>
      <path d={`M 0 -190 L ${-380} ${-250 + sweep} L ${-380} ${-130 + sweep} Z`} fill="#fff6c8" opacity={0.35} data-probe="skip" />
      <path d={`M 0 -190 L 380 ${-250 - sweep} L 380 ${-130 - sweep} Z`} fill="#fff6c8" opacity={0.35} data-probe="skip" />
      <ellipse cx={0} cy={4} rx={70} ry={16} fill={INK} opacity={0.35} />
      <path d="M -46 0 L -28 -160 L 28 -160 L 46 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -42 -36 L 42 -36 L 39 -66 L -39 -66 Z M -34 -100 L 34 -100 L 31 -128 L -31 -128 Z" fill="#e8453c" />
      <rect x={-34} y={-208} width={68} height={48} rx={6} fill="#ffd84a" stroke={INK} strokeWidth={6} />
      <path d="M -42 -208 L 0 -246 L 42 -208 Z" fill="#e8453c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** A school atlas page laid over the map: a paper sheet with a torn bottom edge at screen y `edge`, sliding in with
 * `k` from the left and fluttering with `t`. */
export const SchoolPaper: React.FC<{ edge: number; k: number; t: number; x0?: number; x1?: number }> = ({ edge, k, t, x0 = -40, x1 = 700 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), dx = (1 - q) * -900;
  const teeth = Array.from({ length: 18 }, (_, i) => {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / 18;
    return `L ${x.toFixed(0)} ${(edge + (i % 2 ? 26 : -8) + Math.sin(t / 7 + i) * 4).toFixed(0)}`;
  }).join(" ");
  const d = `M ${x0} -60 L ${x1} -60 L ${x1} ${edge} ${teeth} L ${x0} ${edge} Z`;
  return (
    <g transform={`translate(${dx} 0) rotate(${Math.sin(t / 19) * 0.6} ${x1} 0)`} data-probe="skip">
      <path d={d} fill={INK} opacity={0.3} transform="translate(10 14)" />
      <path d={d} fill="#fbf6e9" opacity={0.6} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1={x0 + 30} x2={x1 - 30} y1={120 + i * 90} y2={120 + i * 90} stroke="#9cc3e6" strokeWidth={3} opacity={0.6} />)}
    </g>
  );
};

/** A comment bubble at (x, y). */
export const Bubble: React.FC<{ x: number; y: number; k: number; text: string }> = ({ x, y, k, text }) => {
  if (k <= 0) return null;
  const s = 0.5 + 0.5 * Math.min(1, k);
  const W = Math.max(260, text.length * 30 + 80), H = 110;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <path d={`M ${-W / 2 + 40} ${H / 2} L ${-W / 2 + 30} ${H / 2 + 46} L ${-W / 2 + 90} ${H / 2} Z`} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.7} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={30} fill="#ffffff" stroke={INK} strokeWidth={STROKE * 0.7} />
      <Txt x={0} y={4} size={54} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

const props = { KANYA, INDIRA };
export default props;

/** The open sea as bold wave bands (2026-11-29, for this video): rows of light crests on the deep blue, drifting with
 * `t`, drawn only outside India and its land neighbours, so the wide Bay of Bengal never reads as an empty sheet. */
const ND = data as unknown as { outline: Feat; neighbours: Feat[] };
export const SeaBands: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => {
  const { path } = useMap();
  if (k <= 0) return null;
  const pd = (f: Feat) => path(f as unknown as Parameters<typeof path>[0]) ?? "";
  return (
    <g data-probe="skip" opacity={0.55 * Math.min(1, k)}>
      <defs>
        <pattern id="v2961sea" patternUnits="userSpaceOnUse" width={240} height={140} patternTransform={`translate(${(t * 0.7) % 240} ${Math.sin(t / 20) * 6})`}>
          <path d="M 0 50 q 30 -28 60 0 t 60 0 t 60 0 t 60 0 L 240 105 q -30 -24 -60 0 t -60 0 t -60 0 t -60 0 Z" fill="#4c97c6" />
          <path d="M 0 50 q 30 -28 60 0 t 60 0 t 60 0 t 60 0" fill="none" stroke="#c4e7f7" strokeWidth={10} strokeLinecap="round" />
        </pattern>
        <mask id="v2961mask" maskUnits="userSpaceOnUse" x={-400} y={-400} width={1880} height={2720}>
          <rect x={-400} y={-400} width={1880} height={2720} fill="#fff" />
          <path d={pd(ND.outline)} fill="#000" stroke="#000" strokeWidth={24} />
          {ND.neighbours.map((n, i) => <path key={i} d={pd(n)} fill="#000" stroke="#000" strokeWidth={10} />)}
        </mask>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill="url(#v2961sea)" mask="url(#v2961mask)" />
    </g>
  );
};
