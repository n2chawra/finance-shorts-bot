// Shared pieces for "Karka rekha Bharat ke kitne states se guzarti hai?" (the Tropic of Cancer across India's map).
// Device: the line as a route; each state it crosses paints on its name, the line leaves into Bangladesh and comes back.
// India's official map from flat/india.tsx; neighbours with Neighbour. Every figure comes from params.fig.
import React from "react";
import { Ball, Block, INK, STROKE, Txt } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { INDIA_STATES, IndiaMap, Neighbour, StateTag, frameOf, lerpFrame, stateColours, type StateFx } from "../../flat/india";

export { frameOf, lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const LAT = 23.44;
export const GJ = "Gujarat", RJ = "Rajasthan", MP = "Madhya Pradesh", CG = "Chhattisgarh", JH = "Jharkhand", WB = "West Bengal", TR = "Tripura", MZ = "Mizoram";
export const ON_LINE = [GJ, RJ, MP, CG, JH, WB, TR, MZ];
export const COL: Record<string, string> = {
  [GJ]: "#e8743c", [RJ]: "#e0b23a", [MP]: "#5fae6a", [CG]: "#3d8bd9", [JH]: "#a86bc0", [WB]: "#e05a7a", [TR]: "#2fb3a6", [MZ]: "#f0a03c",
};
/** Where each state's tag stands, near the line ([lon, lat]). */
export const TAG_AT: Record<string, LL> = {
  [GJ]: [71.3, 22.6], [RJ]: [74.3, 25.2], [MP]: [78.0, 23.9], [CG]: [82.2, 22.4], [JH]: [85.4, 23.9], [WB]: [88.0, 22.4], [TR]: [91.7, 23.9], [MZ]: [92.8, 23.0],
};

const lift = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px / f.scale) * (180 / Math.PI)], scale: f.scale });
const fit = (names: string[], pad: number, px = 230): Frame => lift(frameOf(names, 1080, 1360, pad), px);

export const F = {
  india: fit(["India"], 50, 160),
  west: fit([GJ], 110, 230),
  mid: fit([GJ, MP, CG], 60, 230),
  east: fit([JH, WB], 100, 230),
  border: fit([WB, TR], 90, 230),
  ne: fit([TR, MZ], 160, 230),
} satisfies Record<string, Frame>;

/** The map with the neighbours on the east side, Bangladesh lit by `bd` (0..1, its flag in). */
export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; bd?: number; bdLift?: number; names?: boolean; children?: React.ReactNode }> = ({ frame, states = {}, bd = 0, bdLift = 0, names = false, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={0.5} sheet="#f1e6cf" names={names} neighbourNames={names}>
    <Neighbour name="Bangladesh" fill={bd > 0 ? "#2f8f5a" : "#d8cdb6"} flag={bd > 0 ? "Bangladesh" : undefined} flagK={bd} lift={bdLift} />
    {children}
  </IndiaMap>
);

/** States painted (all those in `on` with their colour), with optional lift per state. */
export const paint = (on: string[], extra: Record<string, Partial<StateFx>> = {}): Record<string, StateFx> =>
  Object.fromEntries(on.map((s) => [s, { fill: COL[s]!, lift: 0.25, ...extra[s] }]));

/** The Tropic of Cancer along LAT from `from` to `head` (degrees east): a white-edged red dashed line, a glowing head. */
export const TropicLine: React.FC<{ from?: number; head: number; t: number; label?: number; labelAt?: number; o?: number }> = ({ from = 60, head, t, label = 0, labelAt = 64, o = 1 }) => {
  const toXY = useAt();
  if (head <= from || o <= 0) return null;
  const pts: string[] = [];
  for (let lon = from; lon < head; lon += 0.2) { const xy = toXY([lon, LAT]); if (xy) pts.push(`${xy[0].toFixed(1)},${xy[1].toFixed(1)}`); }
  const h = toXY([head, LAT]);
  if (h) pts.push(`${h[0].toFixed(1)},${h[1].toFixed(1)}`);
  const la = toXY([Math.min(labelAt, head - 1), LAT]);
  return (
    <g opacity={o}>
      <g data-probe="skip">
        <polyline points={pts.join(" ")} fill="none" stroke="#ffffff" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
        <polyline points={pts.join(" ")} fill="none" stroke="#e8453c" strokeWidth={12} strokeLinecap="round" strokeDasharray="26 14" strokeDashoffset={-t * 2} />
        {h ? <circle cx={h[0]} cy={h[1]} r={34 + 6 * Math.sin(t / 4)} fill="#ffd84a" opacity={0.45} /> : null}
        {h ? <Ball x={h[0]} y={h[1]} r={18} fill="#ffd84a" sw={5} shadow={false} /> : null}
      </g>
      {la && label > 0 ? (
        <g transform={`translate(${Math.max(190, Math.min(la[0], 740))} ${la[1] - 80}) scale(${Math.min(1, label)})`} opacity={Math.min(1, label * 2)}>
          <rect x={-170 + 7} y={-46 + 9} width={340} height={92} rx={46} fill={INK} opacity={0.4} />
          <Block x={-170} y={-46} w={340} h={92} r={46} fill="#e8453c" sw={STROKE} shadow={false} />
          <Txt x={0} y={4} size={56} fill="#ffffff" weight={900}>कर्क रेखा</Txt>
        </g>
      ) : null}
    </g>
  );
};

/** Tags for the given states (each `k`). */
export const Tags: React.FC<{ ks: Record<string, number>; size?: number }> = ({ ks, size = 48 }) => (
  <>{Object.entries(ks).map(([s, k]) => (k > 0 ? <StateTag key={s} state={s} at={TAG_AT[s]} k={k} size={size} dy={-30} /> : null))}</>
);

/** A counter board (screen pixels, its middle): a label and a big value. */
export const CountBoard: React.FC<{ x: number; y: number; k: number; label: string; value: string; color?: string; pulse?: number }> = ({ x, y, k, label, value, color = "#1f4f8a", pulse = 0 }) => {
  if (k <= 0) return null;
  const W = 440, H = 240, s = (1 + (1 - Math.min(1, k)) * 0.7) * (1 + 0.06 * pulse);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 10} y={-H / 2 + 12} width={W} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={24} fill={color} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 16} y={-H / 2 + 16} width={W - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-48} size={48} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={58} size={124} fill="#ffd84a" weight={900}>{value}</Txt>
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
      <Txt x={0} y={4} size={r * 1.4} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

/** A chequered finish flag on a pole (screen pixels, its foot); `up` raises it 0..1, `wob` tilts it. */
export const EndFlag: React.FC<{ x: number; y: number; up: number; wob?: number }> = ({ x, y, up, wob = 0 }) => {
  if (up <= 0) return null;
  const h = 220 * Math.min(1, up);
  return (
    <g transform={`translate(${x} ${y}) rotate(${wob})`}>
      <line x1={0} y1={0} x2={0} y2={-h} stroke={INK} strokeWidth={8} />
      <g transform={`translate(0 ${-h})`}>
        <rect x={0} y={0} width={130} height={86} fill="#ffffff" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 12 }, (_, i) => ((i + Math.floor(i / 4)) % 2 ? <rect key={i} x={(i % 4) * 32.5} y={Math.floor(i / 4) * 28.7} width={32.5} height={28.7} fill={INK} /> : null))}
      </g>
    </g>
  );
};

/** A comment bubble at screen (x, y). */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number }> = ({ x, y, w, h, k, text, size = 58 }) => {
  if (k <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2)}>
      <path d={tail} fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
      <rect x={-w * 0.27} y={h / 2 - 10} width={w * 0.2} height={16} fill="#ffffff" />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

/** A fat up or down arrow (screen pixels, its middle). */
export const UpDown: React.FC<{ x: number; y: number; k: number; dir: 1 | -1; color: string }> = ({ x, y, k, dir, color }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * dir})`}>
      <path d="M 0 -90 L 70 -10 L 28 -10 L 28 80 L -28 80 L -28 -10 L -70 -10 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

export default MapView;

const ATLAS = stateColours(["#f4d9a8", "#cfe3c0", "#c9dcef", "#f2c9c0", "#e3d3ee", "#f6e7a6"]);
/** Every state in a pale atlas tint (`k` 0..1), the school-map look of the opening. */
export const atlas = (k: number): Record<string, StateFx> =>
  k <= 0 ? {} : Object.fromEntries(INDIA_STATES.map((s) => [s, { fill: ATLAS[s] ?? "#f4d9a8", k }]));
