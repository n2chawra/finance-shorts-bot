// Shared pieces for "Tripura: teen taraf Bangladesh, ghar ka darwaza kahan?" (India Maps, borders_strategy):
// India's official map on the north-east, Bangladesh round Tripura under its flag. Tripura's edge is split in code from
// the map's own shapes: the stretch on India's official outline (its border with Bangladesh) and the inland stretch
// (Assam and Mizoram). No figure is typed here: every figure comes from params.fig.
import React from "react";
import { AbsoluteFill } from "remotion";
import { INK, STROKE, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapCtx, useAt } from "../../flat/map";
import { BorderLine, IndiaMap, Neighbour, indiaOutline, stateShape, type StateFx } from "../../flat/india";
import { MapWater } from "../../flat/water";
import { FlagArt } from "../../flat/flags";
import data from "../../flat/data/india.json";
import type { SceneProps } from "../../scenes/kit";

export type LL = [number, number];
export type M = ReturnType<typeof motion>;
export type Cam = { c: LL; ppd: number };

export const BG = "#14283a";
export const TRI = "#f08a3c";      // Tripura, the subject: the brightest tone
export const BDC = "#e9d27a";      // Bangladesh's border light
export const BD_LAND = "#2f8f5f";  // Bangladesh as land: its flag's green, strong behind the orange subject
export const GREEN = "#38d27a";    // the way home: Tripura's inland edge
export const COLOUR: Record<string, string> = {
  Tripura: TRI, Assam: "#3d8bd9", Mizoram: "#b467c9", Meghalaya: "#2fb5a5", "West Bengal": "#e86a9a",
};
type Geo = { properties: { name: string }; geometry: { type: string; coordinates: number[][][] | number[][][][] } };
const bdGeo = (data as unknown as { neighbours: Geo[] }).neighbours.find((n) => n.properties.name === "Bangladesh")!.geometry;
const bdPolys = (bdGeo.type === "MultiPolygon" ? bdGeo.coordinates : [bdGeo.coordinates]) as number[][][][];
/** Bangladesh's main outline as [lon, lat] points (the area the hook's sea fills) */
export const BD_RING: LL[] = bdPolys.reduce((a, p) => (p[0]!.length > a.length ? p[0]! : a), [] as number[][]).map((q) => [q[0]!, q[1]!] as LL);
/** where the sea comes in and goes back: the Bay of Bengal off Bangladesh's coast */
export const BAY: LL = [90.6, 21.9];
export const AGARTALA: LL = [91.28, 23.84];
/** a point just inside Tripura's eastern (inland) edge, where the gate and the door stand */
export const EAST_GATE: LL = [92.08, 24.02];

export const C = {
  hook: { c: [91.55, 23.75], ppd: 560 },
  close: { c: [91.65, 23.78], ppd: 700 },
  north: { c: [91.75, 24.2], ppd: 760 },
  west: { c: [91.35, 23.75], ppd: 760 },
  south: { c: [91.6, 23.25], ppd: 700 },
  east: { c: [92.15, 24.0], ppd: 620 },
  ne: { c: [92.3, 24.4], ppd: 380 },
  wide: { c: [90.6, 24.3], ppd: 175 },
} satisfies Record<string, Cam>;

const lerpCam = (a: Cam, b: Cam, k: number): Cam => {
  const q = Math.max(0, Math.min(1, k));
  return { c: [a.c[0] + (b.c[0] - a.c[0]) * q, a.c[1] + (b.c[1] - a.c[1]) * q], ppd: Math.exp(Math.log(a.ppd) + (Math.log(b.ppd) - Math.log(a.ppd)) * q) };
};
/** The camera through keys [frame, framing, frames to land]: each move eases in from 3 frames before its word. */
export const camAt = (m: M, keys: [number, Cam, number?][]): Cam => {
  let f = keys[0]![1];
  for (let i = 1; i < keys.length; i++) f = lerpCam(f, keys[i]![1], m.lerp([keys[i]![0] - 3, keys[i]![0] + (keys[i]![2] ?? 20)], [0, 1]));
  return { c: [f.c[0] + m.wave(150, 0.012), f.c[1] + m.wave(190, 0.009)], ppd: f.ppd * (1 + m.wave(170, 0.006)) };
};
const toFrame = (cam: Cam): { center: LL; scale: number } => ({ center: [cam.c[0], cam.c[1] - 160 / cam.ppd], scale: cam.ppd * 180 / Math.PI });

export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

export type Params = { fig?: Record<string, string>; labels?: Record<string, string> };
export const paramsOf = (p: SceneProps) => {
  const q = p.beat.params as Params;
  return { fig: q.fig ?? {}, labels: q.labels ?? {} };
};

/** Bangladesh under water (the hook's "island"): the sea fills it from the bay as `k` goes 0 -> 1 and drains back to
 * the bay as it falls, waves lapping Tripura's shore when full. Only outside India's official outline. */
export const BdSea: React.FC<{ m: M; k: number }> = ({ m, k }) => {
  const ctx = React.useContext(MapCtx);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!ctx || k <= 0) return null;
  const outline = ctx.path(indiaOutline()) ?? "";
  return (
    <g data-probe="skip">
      <defs><mask id={`s${uid}`}><rect x={-6000} y={-6000} width={12000} height={12000} fill="#fff" /><path d={outline} fill="#000" /></mask></defs>
      <g mask={`url(#s${uid})`}><MapWater area={BD_RING} from={BAY} k={k} t={m.t} deep="#2f7fb8" shallow="#6fc2e6" seed={3} band={60} /></g>
    </g>
  );
};

/** Bangladesh's flag on a pole planted at (x, y) (its foot), the cloth waving; arrives on `k` with weight. `left` flies
 * the cloth to the left of the pole (the whole flag mirrored, its disc still near the pole). */
export const BdFlag: React.FC<{ x: number; y: number; k: number; hit?: number; out?: number; s?: number; left?: boolean }> = ({ x, y, k, hit, out, s = 1, left }) => {
  if (k <= 0) return null;
  const W = 210 * s, H = 140 * s, P = 300 * s;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.4} shadow={90 * s} ring="#ffffff" ringR={50 * s}>
      <line x1={x} y1={y} x2={x} y2={y - P} stroke={INK} strokeWidth={10 * s} strokeLinecap="round" />
      <circle cx={x} cy={y - P - 6 * s} r={10 * s} fill="#ffd84a" stroke={INK} strokeWidth={4} />
      <g transform={left ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
        <rect x={x + 8} y={y - P + 10} width={W} height={H} fill={INK} opacity={0.3} />
        <FlagArt name="Bangladesh" x={x + 2} y={y - P} w={W} h={H} wave k={Math.min(1, k * 1.2)} />
        <rect x={x + 2} y={y - P} width={W} height={H} fill="none" stroke={INK} strokeWidth={4} />
      </g>
    </Alive>
  );
};

/** Framings shared by neighbouring beats, so a beat starts where the one before it ended. */
export const WHOLE: Cam = { c: [91.62, 23.72], ppd: 600 };
export const CAPITAL: Cam = { c: [91.42, 23.8], ppd: 700 };
export const EASTV: Cam = { c: [92.3, 24.1], ppd: 430 };
/** East pans here (same size) once Mizoram lands, south along its side of Tripura's edge; Turn starts here */
export const SOUTHV: Cam = { c: [92.32, 23.88], ppd: 430 };
export const DOORV: Cam = { c: [92.2, 24.1], ppd: 640 };
export const ROUTEV: Cam = { c: [90.2, 24.85], ppd: 215 };

/** One map beat: Bangladesh as land (its flag's green) or under the hook's sea (`sea`), the camera through `keys`
 * (event names or frames), painted states, things. */
export const MapBeat: React.FC<{
  p: SceneProps; keys: [string | number, Cam, number?][]; states: (m: M) => Record<string, StateFx>;
  sea?: (m: M) => number; flagK?: (m: M) => number; children?: (m: M) => React.ReactNode; over?: (m: M) => React.ReactNode; source?: boolean;
}> = ({ p, keys, states, sea, children, over, source }) => {
  const m = motion(p);
  const cam = camAt(m, keys.map(([e, c, d], i) => [typeof e === "number" ? e : m.at(e, 12 + i * 30), c, d] as [number, Cam, number?]));
  return (
    <AbsoluteFill>
    <Stage p={p} bg={BG} vignette={0.3}>
      <View zoom={1.01 + m.wave(80, 0.006)}>
        <IndiaMap w={1080} h={1920} frame={toFrame(cam)} states={states(m)} dim={0.3} sheet="#efe5cf">
          <Neighbour name="Bangladesh" fill={BD_LAND} flagK={0} />
          {sea ? <BdSea m={m} k={sea(m)} /> : null}
          {children ? children(m) : null}
        </IndiaMap>
      </View>
      {over ? over(m) : null}
    </Stage>
    {/* the source line is HTML: it sits over the Stage's svg, never inside it */}
    {source ? <SourceLine p={p} y={1250} /> : null}
    </AbsoluteFill>
  );
};

/** Tripura's edge, one of its two parts: `bd` its border with Bangladesh (the stretch on India's official outline),
 * `inland` the stretch it shares with Assam and Mizoram. Revealed along the edge as `k` goes 0 -> 1; `box` keeps only
 * the part inside [lon0, lat0, lon1, lat1] (one side of the state); `dash` draws it as dashes (a measured ring). */
export const Edge: React.FC<{ part: "bd" | "inland"; k: number; color: string; width?: number; box?: [number, number, number, number]; dash?: number; glow?: number }> = ({
  part, k, color, width = 14, box, dash, glow = 1,
}) => {
  const ctx = React.useContext(MapCtx);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = stateShape("Tripura");
  if (!ctx || !shape || k <= 0) return null;
  const d = ctx.path(shape) ?? "", outline = ctx.path(indiaOutline()) ?? "";
  const q = Math.min(1, k);
  const b = box ? [ctx.proj([box[0], box[3]]), ctx.proj([box[2], box[1]])] : null;
  return (
    <g data-probe="skip">
      <defs>
        <mask id={`e${uid}`}>
          {part === "bd"
            ? <path d={outline} fill="none" stroke="#fff" strokeWidth={width * 3} strokeLinejoin="round" />
            : <><rect x={-6000} y={-6000} width={12000} height={12000} fill="#fff" /><path d={outline} fill="none" stroke="#000" strokeWidth={width * 3.2} strokeLinejoin="round" /></>}
        </mask>
        <mask id={`r${uid}`}><path d={d} fill="none" stroke="#fff" strokeWidth={width * 6} pathLength={1} strokeDasharray={q < 1 ? `${q} 1` : undefined} /></mask>
        {b && b[0] && b[1] ? <clipPath id={`b${uid}`}><rect x={b[0][0]} y={b[0][1]} width={b[1][0] - b[0][0]} height={b[1][1] - b[0][1]} /></clipPath> : null}
      </defs>
      <g clipPath={b ? `url(#b${uid})` : undefined}><g mask={`url(#e${uid})`}><g mask={`url(#r${uid})`}>
        {glow > 0 ? <path d={d} fill="none" stroke={color} strokeOpacity={0.35 * glow} strokeWidth={width * 2.6} strokeLinejoin="round" strokeLinecap="round" /> : null}
        <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round"
          strokeDasharray={dash ? `${dash} ${dash * 0.55}` : undefined} />
      </g></g></g>
    </g>
  );
};

/** Water rings rolling out from Tripura over the land outside India (Bangladesh round it): an island in a sea. */
export const Rings: React.FC<{ m: M; k: number; from: number; n?: number; color?: string }> = ({ m, k, from, n = 4, color = "#5fb6e8" }) => {
  const ctx = React.useContext(MapCtx);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const shape = stateShape("Tripura");
  if (!ctx || !shape || k <= 0) return null;
  const outline = ctx.path(indiaOutline()) ?? "";
  const [[x0, y0], [x1, y1]] = ctx.path.bounds(shape);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.max(x1 - x0, y1 - y0) * 0.55;
  return (
    <g data-probe="skip" opacity={Math.min(1, k)}>
      <defs><mask id={`w${uid}`}><rect x={-6000} y={-6000} width={12000} height={12000} fill="#fff" /><path d={outline} fill="#000" /></mask></defs>
      <g mask={`url(#w${uid})`}>
        {Array.from({ length: n }, (_, i) => {
          const ph = (((m.t - from) / 54 + i / n) % 1 + 1) % 1;
          const r = R * (0.95 + ph * 0.9);
          return <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 1.05} fill="none" stroke={color} strokeWidth={10 * (1 - ph) + 3} opacity={0.75 * (1 - ph)} />;
        })}
      </g>
    </g>
  );
};

/** A direction sign: an arrow board on a post (its foot at x, y) pointing `dir`, with a word (a direction or a name). */
export const DirSign: React.FC<{ x: number; y: number; text: string; dir: "n" | "w" | "s" | "e"; k: number; hit?: number; out?: number; color?: string; fs?: number }> = ({
  x, y, text, dir, k, hit, out, color = "#1f7a44", fs = 58,
}) => {
  if (k <= 0) return null;
  const w = Math.max(fs * 3.6, text.length * fs * 0.62 + fs * 1.6), h = fs * 1.7, top = y - 170 - h;
  const rot = { n: -90, w: 180, s: 90, e: 0 }[dir];
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.5} shadow={80}>
      <line x1={x} y1={y} x2={x} y2={top + h} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <rect x={x - w / 2 + 8} y={top + 10} width={w} height={h} rx={14} fill={INK} opacity={0.3} />
      <rect x={x - w / 2} y={top} width={w} height={h} rx={14} fill={color} stroke={INK} strokeWidth={STROKE} />
      <g transform={`translate(${x - w / 2 + fs * 0.75} ${top + h / 2}) rotate(${rot})`}>
        <path d={`M${-fs * 0.36} ${-fs * 0.14} L${fs * 0.05} ${-fs * 0.14} L${fs * 0.05} ${-fs * 0.36} L${fs * 0.42} 0 L${fs * 0.05} ${fs * 0.36} L${fs * 0.05} ${fs * 0.14} L${-fs * 0.36} ${fs * 0.14} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} />
      </g>
      {k >= 0.85 ? <Txt x={x + fs * 0.45} y={top + h / 2 + 2} size={fs} fill="#ffffff" weight={800}>{text}</Txt> : null}
    </Alive>
  );
};

/** A border post: a striped pillar with a board on top carrying a length from params.fig (its foot at x, y). */
export const BorderPost: React.FC<{ x: number; y: number; text: string; k: number; hit?: number; out?: number; fs?: number }> = ({ x, y, text, k, hit, out, fs = 70 }) => {
  if (k <= 0) return null;
  const w = Math.max(fs * 4, text.length * fs * 0.6 + fs), h = fs * 1.75, top = y - 240 - h;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.4} shadow={110}>
      <rect x={x - 22} y={top + h - 4} width={44} height={y - top - h + 4} fill="#ffffff" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <rect key={i} x={x - 22} y={top + h + 30 + i * 70} width={44} height={32} fill="#e8453c" />)}
      <rect x={x - w / 2 + 8} y={top + 10} width={w} height={h} rx={14} fill={INK} opacity={0.3} />
      <rect x={x - w / 2} y={top} width={w} height={h} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
      <rect x={x - w / 2} y={top} width={w} height={h * 0.2} rx={8} fill="#e8453c" />
      {k >= 0.9 ? <Txt x={x} y={top + h * 0.58} size={fs} fill={INK} weight={900}>{text}</Txt> : null}
    </Alive>
  );
};

/** A small goods truck seen from the side, facing `face` (1 east, -1 west), its wheels turning with `roll` (px moved). */
export const Truck: React.FC<{ x: number; y: number; s?: number; k: number; face?: 1 | -1; roll?: number; hit?: number; out?: number }> = ({ x, y, s = 1, k, face = 1, roll = 0, hit, out }) => {
  if (k <= 0) return null;
  const a = (roll / (18 * s)) * 57.3;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} shadow={150 * s}>
      <g transform={`translate(${x} ${y}) scale(${s * face} ${s})`}>
        <rect x={-80} y={-92} width={104} height={64} rx={6} fill="#3d8bd9" stroke={INK} strokeWidth={5} />
        <rect x={-72} y={-84} width={88} height={10} fill="#ffffff" opacity={0.5} />
        <path d="M24 -70 L58 -70 L78 -48 L78 -28 L24 -28 Z" fill="#ffd84a" stroke={INK} strokeWidth={5} />
        <path d="M32 -64 L54 -64 L68 -48 L32 -48 Z" fill="#cfeeff" stroke={INK} strokeWidth={3} />
        <rect x={-84} y={-30} width={166} height={10} rx={4} fill={INK} />
        {[-50, 50].map((wx) => (
          <g key={wx} transform={`translate(${wx} -16) rotate(${a})`}>
            <circle r={18} fill={INK} /><circle r={8} fill="#d9d9d9" /><line x1={-8} y1={0} x2={8} y2={0} stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
    </Alive>
  );
};

/** A big question mark that drops and wobbles. */
export const QMark: React.FC<{ x: number; y: number; k: number; hit?: number; out?: number; s?: number; color?: string }> = ({ x, y, k, hit, out, s = 1, color = "#ffd84a" }) => {
  if (k <= 0) return null;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.8} ring="#ffffff" ringR={60 * s}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cx={0} cy={-70} r={62} fill={INK} opacity={0.25} transform="translate(6 8)" />
        <circle cx={0} cy={-70} r={62} fill={color} stroke={INK} strokeWidth={STROKE} />
        <text x={0} y={-68} fontFamily="Poppins" fontWeight={900} fontSize={88} fill={INK} textAnchor="middle" dominantBaseline="central">?</text>
      </g>
    </Alive>
  );
};

/** A door in a frame standing at (x, y) (its foot): the door swings open as `open` goes 0 -> 1, light spilling out. */
export const Door: React.FC<{ x: number; y: number; s?: number; k: number; open: number; hit?: number; out?: number; color?: string }> = ({ x, y, s = 1, k, open, hit, out, color = GREEN }) => {
  if (k <= 0) return null;
  const o = Math.max(0, Math.min(1, open)), W = 120, H = 210;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.3} shadow={170 * s}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x={-W / 2 - 16} y={-H - 16} width={W + 32} height={H + 16} rx={8} fill="#7a4a24" stroke={INK} strokeWidth={5} />
        <rect x={-W / 2} y={-H} width={W} height={H} fill="#fff6c8" />
        <rect x={-W / 2} y={-H} width={W} height={H} fill={color} opacity={0.35 * o} />
        {/* the door leaf, hinged on the left, narrowing as it swings */}
        <path d={`M${-W / 2} ${-H} L${-W / 2 + W * (1 - 0.8 * o)} ${-H + 14 * o} L${-W / 2 + W * (1 - 0.8 * o)} ${-14 * o} L${-W / 2} 0 Z`} fill="#2f9e5f" stroke={INK} strokeWidth={5} />
        <circle cx={-W / 2 + W * (1 - 0.8 * o) - 16} cy={-H / 2} r={7} fill="#ffd84a" stroke={INK} strokeWidth={3} />
      </g>
    </Alive>
  );
};

/** A pill tag (its foot at x, y) with a name or a figure from params. */
export const Pill: React.FC<{ x: number; y: number; text: string; k: number; hit?: number; out?: number; bg?: string; fg?: string; fs?: number; stem?: number }> = ({ x, y, text, k, hit, out, bg = "#ffffff", fg = INK, fs = 56, stem = 60 }) => {
  if (k <= 0 || !text) return null;
  const w = Math.max(fs * 2.4, text.length * fs * 0.58 + fs * 1.1), h = fs * 1.6, top = y - stem - h;
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.4}>
      <line x1={x} y1={y} x2={x} y2={top + h} stroke={INK} strokeWidth={5} />
      <rect x={x - w / 2 + 6} y={top + 8} width={w} height={h} rx={h / 2} fill={INK} opacity={0.28} />
      <rect x={x - w / 2} y={top} width={w} height={h} rx={h / 2} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={x} y={top + h / 2 + 2} size={fs} fill={fg} weight={800}>{text}</Txt>
    </Alive>
  );
};

export const lit = (name: string, extra: Partial<StateFx> = {}): StateFx => ({ fill: COLOUR[name] ?? "#2fb5a5", ...extra });
export { BorderLine };
export default MapBeat;
