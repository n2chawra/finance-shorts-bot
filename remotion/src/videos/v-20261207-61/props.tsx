// Shared pieces for "Australia itna bada, phir bhi khaali kyun?" Device: Australia and India side by side at true scale
// on a night globe, Australia lifted and laid on India's official map (flat/india.tsx), then glowing people dots that
// pour into India and barely mark Australia's coast. India is only ever drawn by flat/india.tsx. Figures from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt, rng } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Lift, WorldMap, useAt, type Fill } from "../../flat/map";
import { IndiaMap, IndiaOutline, INDIA_STATES, SeaRipples, StateUnion, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const SAFFRON = "#f2a33a", AUS = "#d9452f", GOLD = "#ffd84a", DOT = "#ffe9a8", NIGHT = "#0d1b2a", SEA = "#1f4f73", LAND = "#5a7186";
export const STATES = [...INDIA_STATES];

const WORLD = ["Australia", "Papua New Guinea", "Indonesia", "Malaysia", "Thailand", "Myanmar", "Bangladesh", "Nepal", "Bhutan",
  "Sri Lanka", "Pakistan", "China", "Afghanistan", "Iran", "Vietnam", "Laos", "Cambodia", "Philippines", "New Zealand", "Oman",
  "Saudi Arabia", "Yemen", "Mongolia", "Japan", "Timor-Leste", "Somalia", "Ethiopia", "Kenya", "Madagascar", "Tanzania"];

/** The night globe: Australia and India side by side on the Natural Earth map (both at their true share of the world).
 * `aus` colours Australia; `india` paints India's states. */
export const NightWorld: React.FC<{ center: LL; scale: number; aus?: Fill; india?: Record<string, string>; t?: number; children?: React.ReactNode }> = ({ center, scale, aus, india = {}, t = 0, children }) => (
  <g>
  <SeaWaves t={t} />
  <WorldMap w={1080} h={1920} kind="world" lon0={110} center={center} scale={scale} only={WORLD} detail="110m" land={LAND} sea="none"
    colors={aus ? { Australia: aus } : {}}>
    <IndiaOutline sheet="#3b4c5e" fill={india} lines={false} />
    {children}
  </WorldMap>
  </g>
);

/** The night sea: a deep fill with rows of drifting wave marks, drawn under the map's land. */
export const SeaWaves: React.FC<{ t: number }> = ({ t }) => {
  const rows: React.ReactNode[] = [];
  let i = 0;
  for (let y = -60; y < 2000; y += 64) {
    for (let x = -80; x < 1180; x += 96) {
      i += 1;
      const j = Math.sin(i * 12.9898) * 43758.5453, r = j - Math.floor(j);
      const dx = x + ((y / 64) % 2) * 48 + 10 * Math.sin(t / 30 + r * 6);
      rows.push(<path key={i} d={`M ${dx} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#5b93bd" strokeWidth={6} strokeLinecap="round" opacity={0.55 + 0.2 * r} />);
    }
  }
  return <g data-probe="skip"><rect x={-400} y={-400} width={1880} height={2720} fill={SEA} />{rows}</g>;
};

/** Both countries in one frame: the hook's and the loop's camera. */
export const W = {
  both: { center: [113, -6] as LL, scale: 640 },
  aus: { center: [134, -28] as LL, scale: 1050 },
  close: { center: [134, -26] as LL, scale: 1150 },
};

export const ALL_INDIA = (c: string): Record<string, string> => Object.fromEntries(STATES.map((n) => [n, c]));

/** India's official map at night, the camera at `frame`. */
export const IndiaView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; t?: number; sheet?: string; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.45, t = 0, sheet = "#3b4c5e", children }) => (
  <g>
    <SeaWaves t={t} />
    <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet={sheet}><SeaRipples t={t} color="#8fc0e0" />{children}</IndiaMap>
  </g>
);

const PX_DEG = 180 / Math.PI;
const upper = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px * PX_DEG) / f.scale], scale: f.scale });
const IND = frameOf(["India"], 1080, 1360, 60);
/** India's middle, where Australia is laid; the India map is equirectangular there, so a lifted shape is stretched 1/cos(lat). */
export const MID: LL = [79.4, 22.6];
export const SX = 1 / Math.cos((MID[1] * Math.PI) / 180);
export const F = {
  india: upper({ center: IND.center, scale: IND.scale * 1.15 }, 90),
  over: upper({ center: [MID[0], MID[1] - 3], scale: IND.scale * 0.62 }, 60),
  far: upper({ center: [MID[0] + 24, MID[1] - 20], scale: IND.scale * 0.45 }, 0),
} satisfies Record<string, Frame>;

/** Australia lifted off its home and laid at `k` of the way to India's middle, at true size. */
export const AusLift: React.FC<{ k: number; fill?: string }> = ({ k, fill = AUS }) => (
  <Lift name="Australia" to={MID} k={k} fill={fill} sx={SX} />
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** Glowing people dots poured into India on its map, masked by India's own states; `k` 0..1 how many have fallen. */
export const IndiaDots: React.FC<{ k: number; t: number; seed?: string; n?: number; spread?: [number, number, number, number] }> = ({ k, t, seed = "in", n = 900, spread = [68, 6, 98, 37] }) => {
  const r = rng(seed);
  const pts: { lon: number; lat: number; d: number }[] = [];
  for (let i = 0; i < n; i++) {
    // denser on the Ganga plain: half the dots crowd 76-89 E, 22-29 N
    const plain = r() < 0.45;
    const lon = plain ? 76 + r() * 13 : spread[0] + r() * (spread[2] - spread[0]);
    const lat = plain ? 22 + r() * 7 : spread[1] + r() * (spread[3] - spread[1]);
    pts.push({ lon, lat, d: plain ? r() * 0.5 : 0.25 + r() * 0.75 });
  }
  return (
    <g>
      <defs>
        <mask id={`v61mask${seed}`}><StateUnion names={STATES} fill="#ffffff" /></mask>
      </defs>
      <g mask={`url(#v61mask${seed})`}>
        {pts.map((p, i) => (p.d <= k ? <DotAt key={i} at={[p.lon, p.lat]} r={8 + 2 * Math.sin(t / 9 + i)} o={Math.min(1, (k - p.d) * 8)} drop={(1 - Math.min(1, (k - p.d) * 6)) * 40} /> : null))}
      </g>
    </g>
  );
};

export const DotAt: React.FC<{ at: LL; r: number; o?: number; drop?: number }> = ({ at, r, o = 1, drop = 0 }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return (
    <g opacity={o}>
      <circle cx={xy[0]} cy={xy[1] - drop} r={r * 2.2} fill={DOT} opacity={0.25} />
      <circle cx={xy[0]} cy={xy[1] - drop} r={r} fill={DOT} stroke="#1d1a2b" strokeWidth={1.5} />
    </g>
  );
};

/** Australia's people: a thin string of dots on the south-east coast and a few round the rim. */
export const COAST: LL[] = [[151.2, -33.9], [150.9, -34.4], [152.0, -32.5], [153.0, -27.5], [153.4, -28.0], [145.0, -37.8], [144.4, -38.1],
  [149.1, -35.3], [138.6, -34.9], [115.9, -32.0], [147.3, -42.9], [146.8, -19.3], [145.8, -16.9], [130.8, -12.5], [152.9, -31.4], [150.6, -23.4]];

/** A small waving flag on a pole planted at (x, y) (screen pixels), grown in by `k`. */
export const FlagPin: React.FC<{ name: string; x: number; y: number; k: number; w?: number }> = ({ name, x, y, k, w = 130 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), h = w / 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * q})`} opacity={Math.min(1, k * 2)}>
      <line x1={0} y1={0} x2={0} y2={-h - 60} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={-h - 60} stroke="#d9d4c7" strokeWidth={5} strokeLinecap="round" />
      <g transform={`translate(4 ${-h - 56})`}><rect x={3} y={5} width={w} height={h} fill={INK} opacity={0.35} /><FlagArt name={name} w={w} h={h} wave /><rect width={w} height={h} fill="none" stroke={INK} strokeWidth={4} /></g>
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A name tag pill (screen pixels). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 56 }) => {
  if (k <= 0) return null;
  const w = Math.max(200, text.length * size * 0.62 + 70), h = size * 1.6;
  const s = 0.7 + 0.3 * Math.min(1, k) + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 7} y={-h / 2 + 9} width={w} height={h} rx={h / 2} fill={INK} opacity={0.4} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={3} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** A signboard on a post with a label and a big figure (screen pixels, its middle at x, y), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; pulse?: number; post?: number }> = ({ x, y, k, label, value, bg = "#1f4f8a", w = 720, pulse = 0, post = 0 }) => {
  if (k <= 0) return null;
  const H = 240, drop = (1 - Math.min(1, k)) * -300, s = 1 + 0.06 * pulse;
  const vs = Math.min(120, (w - 70) / Math.max(1, value.length * 0.58));
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {post > 0 ? <rect x={-14} y={H / 2 - 4} width={28} height={post} fill="#6b4a2f" stroke={INK} strokeWidth={5} /> : null}
      <rect x={-w / 2 + 10} y={-H / 2 + 12} width={w} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-H / 2} w={w} h={H} r={24} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 16} y={-H / 2 + 16} width={w - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-50} size={50} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={54} size={vs} fill={GOLD} weight={900}>{value}</Txt>
    </g>
  );
};

export const Question: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 80 }) => {
  if (k <= 0) return null;
  const s = 0.6 + 0.4 * Math.min(1, k) + 0.15 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <circle cx={6} cy={8} r={r} fill={INK} opacity={0.35} />
      <circle r={r} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * 1.4} fill={AUS} weight={900}>?</Txt>
    </g>
  );
};

/** A tumbleweed rolling across (screen pixels): a tangle of brown loops turning as it rolls. */
export const Tumbleweed: React.FC<{ x: number; y: number; r: number; t: number; o?: number }> = ({ x, y, r, t, o = 1 }) => {
  if (o <= 0) return null;
  const rot = (t * 9) % 360, hop = Math.abs(Math.sin(t / 7)) * r * 0.5;
  return (
    <g transform={`translate(${x} ${y - hop})`} opacity={o} data-probe="skip">
      <ellipse cx={0} cy={hop + r * 0.95} rx={r * 0.9} ry={r * 0.18} fill={INK} opacity={0.35} />
      <g transform={`rotate(${rot})`}>
        {[0, 40, 80, 120, 160].map((a) => <ellipse key={a} rx={r} ry={r * 0.55} transform={`rotate(${a})`} fill="none" stroke="#b8894f" strokeWidth={7} />)}
        <circle r={r * 0.95} fill="none" stroke="#8a6234" strokeWidth={8} />
      </g>
    </g>
  );
};

/** A person icon (screen pixels). */
export const Person: React.FC<{ x: number; y: number; s: number; k: number; color?: string }> = ({ x, y, s, k, color = DOT }) => {
  if (k <= 0) return null;
  const q = 0.6 + 0.4 * Math.min(1, k) + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q})`} opacity={Math.min(1, k * 2)}>
      <circle cx={0} cy={-46} r={28} fill={color} stroke={INK} strokeWidth={6} />
      <path d="M -46 40 Q -46 -12 0 -12 Q 46 -12 46 40 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** A fat arrow pointing out from (x, y) at angle `a` degrees, grown by `k`. */
export const OutArrow: React.FC<{ x: number; y: number; a: number; k: number; len?: number }> = ({ x, y, a, k, len = 140 }) => {
  if (k <= 0) return null;
  const L = len * Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={Math.min(1, k * 2)}>
      <line x1={0} y1={0} x2={L} y2={0} stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <line x1={0} y1={0} x2={L} y2={0} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${L + 40} 0 L ${L - 6} -34 L ${L - 6} 34 Z`} fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** A comment bubble with words. */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number }> = ({ x, y, w, h, k, text, size = 56 }) => {
  if (k <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2)}>
      <path d={tail} fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

/** A square-km grid hatch for a country's fill (put `<GridDefs/>` in the Stage's defs). */
export const GridDefs: React.FC<{ id: string; color: string; line: string; gap?: number }> = ({ id, color, line, gap = 34 }) => (
  <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
    <rect width={gap} height={gap} fill={color} />
    <path d={`M ${gap} 0 L 0 0 0 ${gap}`} fill="none" stroke={line} strokeWidth={3} />
  </pattern>
);

export default NightWorld;
