// Shared pieces for "School ke map mein Greenland itna bada kyun?" Device: the school's Mercator wall map, where
// Greenland is drawn huge, then Greenland lifted off at true size and laid on India's official map (flat/india.tsx).
// India on the world map is only ever IndiaOutline. Every figure comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift, WorldMap, useAt, type Fill } from "../../flat/map";
import { IndiaMap, IndiaOutline, SeaRipples, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const SAFFRON = "#f2a33a", GL_RED = "#d00c33", RED = "#e8453c";

const WORLD = ["Greenland", "Canada", "Iceland", "Norway", "Sweden", "Finland", "United Kingdom", "Ireland", "France", "Spain", "Portugal",
  "Germany", "Poland", "Italy", "Russia", "Kazakhstan", "Mongolia", "China", "Turkey", "Iran", "Iraq", "Saudi Arabia", "Egypt", "Libya",
  "Algeria", "Morocco", "Afghanistan", "Pakistan", "Nepal", "Bhutan", "Bangladesh", "Myanmar", "Sri Lanka", "Thailand", "Ukraine", "Belarus",
  "Turkmenistan", "Uzbekistan", "Mali", "Niger", "Chad", "Sudan", "Oman", "Yemen"];

/** The wall map's box (screen pixels): the map is drawn inside it, a wooden frame round it. */
export const BOX = { x: 110, y: 470, w: 860, h: 880 };
/** The wall map's Mercator framing: Greenland at the top, India at the bottom. */
export const WALL = { center: [16, 60] as LL, scale: 262 };

/** The school's world wall map (Mercator). `gl` colours Greenland, `india` India's states, `zoom` scales the map
 * about (zx, zy) inside the box. */
export const WallMap: React.FC<{ gl?: Fill; india?: Record<string, string>; indiaK?: number; zoom?: number; zx?: number; zy?: number; kind?: "flat" | "world"; center?: LL; scale?: number; frame?: boolean; children?: React.ReactNode }> = ({
  gl, india = {}, indiaK = 1, zoom = 1, zx = 540, zy = 900, kind = "flat", center = WALL.center, scale = WALL.scale, frame = true, children,
}) => (
  <g>
    <defs>
      <clipPath id="v62box"><rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} /></clipPath>
    </defs>
    {frame ? <rect x={BOX.x - 34 + 12} y={BOX.y - 34 + 16} width={BOX.w + 68} height={BOX.h + 68} rx={18} fill={INK} opacity={0.45} /> : null}
    {frame ? <Block x={BOX.x - 34} y={BOX.y - 34} w={BOX.w + 68} h={BOX.h + 68} r={18} fill="#8a5a32" sw={STROKE} shadow={false} /> : null}
    <g clipPath="url(#v62box)">
      <g transform={`translate(${zx} ${zy}) scale(${zoom}) translate(${-zx} ${-zy})`}>
        <WorldMap w={1080} h={1800} kind={kind} center={center} scale={scale} only={WORLD} detail="110m" land="#e9dcc1" sea="#8ec5e0"
          colors={gl ? { Greenland: gl } : {}}>
          <IndiaOutline sheet="#f1e6cf" fill={india} k={indiaK} lines={false} />
          {children}
        </WorldMap>
      </g>
    </g>
    {frame ? <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="none" stroke={INK} strokeWidth={6} /> : null}
  </g>
);

/** Every India state painted one colour (for IndiaOutline's fill). */
export const ALL_INDIA = (c: string): Record<string, string> => Object.fromEntries([
  "Andaman and Nicobar", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"].map((n) => [n, c]));

/** India's official map, the camera at `frame`. */
export const IndiaView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cf"><SeaRipples t={t} />{children}</IndiaMap>
);

const PX_DEG = 180 / Math.PI;
const upper = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px * PX_DEG) / f.scale], scale: f.scale });
const IND = frameOf(["India"], 1080, 1360, 60);
export const F = {
  india: upper({ center: IND.center, scale: IND.scale * 1.22 }, 90),
  wide: upper({ center: [IND.center[0] - 8, IND.center[1] + 9], scale: IND.scale * 0.5 }, 200),
  close: upper({ center: [IND.center[0], IND.center[1] - 1.5], scale: IND.scale * 1.32 }, 90),
} satisfies Record<string, Frame>;

/** India's middle, where Greenland is laid; the map is equirectangular there, so the lifted shape is stretched 1/cos(lat). */
export const MID: LL = [79.4, 22.6];
export const SX = 1 / Math.cos((MID[1] * Math.PI) / 180);

/** Greenland lifted off its home and laid at `k` of the way to India's middle, at true size, with its flag. */
export const GreenlandLift: React.FC<{ k: number; flagK?: number; dy?: number }> = ({ k, flagK = 1, dy = 0 }) => (
  <Lift name="Greenland" to={[MID[0], MID[1] + dy]} k={k} fill={GL_RED} flag="Greenland" flagK={flagK} sx={SX} />
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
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

/** A board with a label and a big figure (screen pixels, its middle at x, y), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; pulse?: number }> = ({ x, y, k, label, value, bg = "#1f4f8a", w = 760, pulse = 0 }) => {
  if (k <= 0) return null;
  const H = 240, drop = (1 - Math.min(1, k)) * -300, s = 1 + 0.06 * pulse;
  const vs = Math.min(116, (w - 70) / Math.max(1, value.length * 0.58));
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 10} y={-H / 2 + 12} width={w} height={H} rx={24} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-H / 2} w={w} h={H} r={24} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 16} y={-H / 2 + 16} width={w - 32} height={H - 32} rx={14} fill="none" stroke="#ffffff" strokeWidth={5} />
      <Txt x={0} y={-50} size={50} fill="#ffffff" weight={700}>{label}</Txt>
      <Txt x={0} y={54} size={vs} fill="#ffd84a" weight={900}>{value}</Txt>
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
      <Txt x={0} y={4} size={r * 1.4} fill={RED} weight={900}>?</Txt>
    </g>
  );
};

/** A teacher's pointer stick from the lower right toward (x, y), swung in by `k`. */
export const Pointer: React.FC<{ x: number; y: number; k: number; tap?: number }> = ({ x, y, k, tap = 0 }) => {
  if (k <= 0) return null;
  const bx = 1060, by = 1300, q = Math.min(1, k);
  const tx = bx + (x - bx) * q, ty = by + (y - by) * q + tap * 18;
  return (
    <g>
      <line x1={bx + 6} y1={by + 8} x2={tx + 6} y2={ty + 8} stroke={INK} strokeWidth={18} strokeLinecap="round" opacity={0.35} />
      <line x1={bx} y1={by} x2={tx} y2={ty} stroke="#6b4a2f" strokeWidth={16} strokeLinecap="round" />
      <line x1={bx} y1={by} x2={tx} y2={ty} stroke="#a77b4f" strokeWidth={8} strokeLinecap="round" />
      <circle cx={tx} cy={ty} r={12} fill="#e8453c" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A fat two-way arrow pulling sideways (screen pixels), `k` opens it. */
export const Stretch: React.FC<{ x: number; y: number; w: number; k: number }> = ({ x, y, w, k }) => {
  if (k <= 0) return null;
  const hw = (w / 2) * Math.min(1, k);
  return (
    <g data-probe="skip" opacity={Math.min(1, k * 2)}>
      <line x1={x - hw} y1={y} x2={x + hw} y2={y} stroke={INK} strokeWidth={26} strokeLinecap="round" />
      <line x1={x - hw} y1={y} x2={x + hw} y2={y} stroke="#ffd84a" strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${x + hw + 40} ${y} L ${x + hw - 6} ${y - 34} L ${x + hw - 6} ${y + 34} Z`} fill="#ffd84a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${x - hw - 40} ${y} L ${x - hw + 6} ${y - 34} L ${x - hw + 6} ${y + 34} Z`} fill="#ffd84a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** A comment bubble with words. */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; text: string; size?: number; o?: number }> = ({ x, y, w, h, k, text, size = 56, o = 1 }) => {
  if (k <= 0 || o <= 0) return null;
  const tail = `M ${-w * 0.28} ${h / 2 - 4} L ${-w * 0.36} ${h / 2 + 62} L ${-w * 0.1} ${h / 2 - 4} Z`;
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${0.85 + 0.15 * Math.min(1.2, k)})`} opacity={Math.min(1, k * 2) * o}>
      <path d={tail} fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={4} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

/** The same world on a globe: a round window (centre cx, cy, radius r) on the Natural Earth map, shaded like a ball;
 * `open` 0 -> 1 unrolls the round window into the wall map's box. */
export const Globe: React.FC<{ cx: number; cy: number; r: number; open: number; lon: number; gl?: Fill; india?: Record<string, string>; children?: React.ReactNode }> = ({ cx, cy, r, open, lon, gl, india = {}, children }) => {
  const q = Math.max(0, Math.min(1, open));
  const x = cx - r + (BOX.x - (cx - r)) * q, y = cy - r + (BOX.y - (cy - r)) * q;
  const w = 2 * r + (BOX.w - 2 * r) * q, h = 2 * r + (BOX.h - 2 * r) * q, rx = r * (1 - q) + 18 * q;
  return (
    <g>
      <defs>
        <clipPath id="v62globe"><rect x={x} y={y} width={w} height={h} rx={rx} /></clipPath>
        <radialGradient id="v62shade" cx="0.35" cy="0.3" r="0.8"><stop offset="0.5" stopColor="#ffffff" stopOpacity={0} /><stop offset="1" stopColor="#0b1724" stopOpacity={0.55} /></radialGradient>
      </defs>
      <rect x={x + 12} y={y + 16} width={w} height={h} rx={rx} fill={INK} opacity={0.4} />
      <g clipPath="url(#v62globe)">
        <WorldMap w={1080} h={1800} kind="world" center={[lon, 45]} scale={300 + 40 * q} only={WORLD} detail="110m" land="#e9dcc1" sea="#8ec5e0" colors={gl ? { Greenland: gl } : {}}>
          <IndiaOutline sheet="#f1e6cf" fill={india} lines={false} />
          {children}
        </WorldMap>
      </g>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill="url(#v62shade)" opacity={1 - q} />
      <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );
};

export default WallMap;
