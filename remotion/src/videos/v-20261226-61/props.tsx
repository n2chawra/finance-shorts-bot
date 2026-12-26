// Shared pieces for "Argentina ya India: kaun bada?" (India Maps; size_battle). Device: Argentina's own outline in its
// flag, lifted at true scale (Lift, equal-area round its own middle) and slid north up India's official map from the
// sea, a meter beside India filling with Argentina's share of India's area (read from params.fig), the part of India
// left bare glowing. India is only ever drawn by IndiaMap. Every figure comes from params.fig.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift, useAt, useMap } from "../../flat/map";
import { Alive } from "../../flat/life";
import { IndiaMap, SeaRipples, frameOf, indiaOutline, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const SKY = "#74acdf", SUN = "#f6b40e", SAFFRON = "#f2a33a", GOLD = "#ffd84a", NAVY = "#1f3b57";
const PX_DEG = 180 / Math.PI;
const IND = frameOf(["India"], 1080, 1500, 70);
/** a framing whose point (lon, lat) lands on screen (sx, sy) */
export const at = (lon: number, lat: number, scale: number, sx = 540, sy = 900): Frame =>
  ({ center: [lon + ((540 - sx) * PX_DEG) / scale, lat - ((960 - sy) * PX_DEG) / scale], scale });

export const F = {
  hook: at(78.5, 14, IND.scale * 0.92, 460, 860),
  india: at(80.5, 21.5, IND.scale * 0.88, 470, 840),
  south: at(77.5, 11, IND.scale * 1.35, 480, 900),
  /** the peninsula close enough to read Kanyakumari, far enough to see Argentina climbing onto it */
  cape: at(77.5, 12.5, IND.scale * 1.12, 470, 860),
  north: at(76.5, 31, IND.scale * 1.25, 470, 820),
  east: at(88.5, 24.5, IND.scale * 1.3, 470, 860),
  wide: at(80.5, 20.5, IND.scale * 0.72, 470, 860),
  /** India with room on its left (the Arabian Sea) for Argentina laid beside it */
  side: at(72, 19, IND.scale * 0.6, 500, 800),
} satisfies Record<string, Frame>;

/** Argentina's middle on India for each stage of its climb: under the sea (start), its north tip over Keralam (the
 * hook), and laid over India (its north end at Kashmir, its tail in the sea off Kanyakumari). */
export const ARG_LON = 77.6;
export const LAT = { sea: -10, hook: 0.5, laid: 22.4 };
/** Argentina's middle when it sits beside India on the Arabian Sea */
export const SIDE: LL = [58.5, 19];
export const KERALAM: LL = [76.3, 10.2], DELHI: LL = [77.2, 28.6], KASHMIR: LL = [74.8, 34.1], KANYA: LL = [77.54, 8.08];

/** Argentina in its flag with its middle at (ARG_LON, lat), stretched east-west for the equirectangular map. */
export const Argentina: React.FC<{ lat: number; lon?: number; lift?: number; o?: number; flagK?: number; hit?: number; idle?: number }> = ({ lat, lon = ARG_LON, lift = 0, o = 0.88, flagK = 1, hit, idle = 0.4 }) => {
  const xy = useAt()([lon, lat]);
  if (o <= 0) return null;
  const sx = 1 / Math.cos((Math.max(-30, Math.min(30, lat)) * Math.PI) / 180);
  const body = (
    <g opacity={Math.min(1, o)} transform={`translate(0 ${-lift * 24})`}>
      <Lift name="Argentina" to={[lon, lat]} k={1} fill={SKY} flag="Argentina" flagK={flagK} sx={sx} />
    </g>
  );
  return xy ? <Alive x={xy[0]} y={xy[1]} hit={hit} idle={idle}>{body}</Alive> : body;
};

/** India's official map, the camera at `frame`. */
export const IndiaView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; t?: number; children?: React.ReactNode }> = ({ frame, states = {}, dim = 0.5, t = 0, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet="#f1e6cf"><SeaRipples t={t} />{children}</IndiaMap>
);

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at: ll, children }) => {
  const xy = useAt()(ll);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** India's official outline lit by a bright line running round it as `k` goes 0 → 1. */
export const Rim: React.FC<{ k: number; color?: string; o?: number }> = ({ k, color = SAFFRON, o = 1 }) => {
  const { path } = useMap();
  if (k <= 0 || o <= 0) return null;
  const d = path(indiaOutline()) ?? undefined;
  const dash = k < 1 ? `${k} 1` : undefined;
  return (
    <g opacity={o} data-probe="skip">
      <path d={d} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={STROKE * 4} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={dash} />
      <path d={d} fill="none" stroke={color} strokeWidth={STROKE * 1.6} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={dash} />
    </g>
  );
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A meter tube on the right of the frame (screen pixels, its bottom at y): a glass tube filling with `color` to `level`
 * (0..1 of India's own total) under India's top mark; `label` over it ("ज़मीन", "लोग"); `text` (from params.fig) on a
 * board riding the level once `textK` > 0; a "?" while `q` > 0; `jolt` 0..1 shakes it when the level stops. */
export const TUBE = { land: 760, people: 890, y: 1420, h: 470 };
export const Meter: React.FC<{ x: number; y?: number; k: number; level: number; t: number; label: string; color?: string; text?: string; textK?: number; q?: number; jolt?: number; h?: number; hit?: number; id: string }> = ({
  x, y = TUBE.y, k, level, t, label, color = SKY, text = "", textK = 0, q = 0, jolt = 0, h = TUBE.h, hit, id,
}) => {
  if (k <= 0) return null;
  const w = 90, drop = (1 - Math.min(1, k)) * -500;
  const lv = Math.max(0, Math.min(1, level)) * (h - 40);
  const shake = jolt > 0 ? Math.sin(t * 1.9) * 9 * jolt : 0;
  const wave = Math.sin(t / 5) * 5;
  return (
    <Alive x={x} y={y - h / 2} hit={hit} idle={0.3}>
      <g transform={`translate(${x + shake} ${y + drop})`} opacity={Math.min(1, k * 2)}>
        <rect x={-w / 2 + 9} y={-h + 11} width={w} height={h} rx={w / 2} fill={INK} opacity={0.35} />
        <rect x={-w / 2} y={-h} width={w} height={h} rx={w / 2} fill="#eaf4fb" stroke={INK} strokeWidth={STROKE} />
        <clipPath id={`tube${id}`}><rect x={-w / 2 + 7} y={-h + 7} width={w - 14} height={h - 14} rx={w / 2 - 7} /></clipPath>
        <g clipPath={`url(#tube${id})`}>
          <path d={`M ${-w / 2} ${-20 - lv + wave} Q 0 ${-20 - lv - wave} ${w / 2} ${-20 - lv + wave} L ${w / 2} 0 L ${-w / 2} 0 Z`} fill={color} />
          <rect x={-w / 2} y={-20 - lv + 16} width={w} height={12} fill="#ffffff" opacity={0.5} />
        </g>
        <line x1={-w / 2 - 20} x2={w / 2 + 20} y1={-h + 26} y2={-h + 26} stroke={SAFFRON} strokeWidth={9} strokeLinecap="round" />
        <rect x={-74} y={-h - 82} width={148} height={64} rx={20} fill={INK} opacity={0.82} />
        <Txt x={0} y={-h - 48} size={44} fill="#ffffff" weight={800}>{label}</Txt>
        {q > 0 ? <Txt x={0} y={-h / 2 + 30} size={96} fill={INK} weight={900}>?</Txt> : null}
        {textK > 0 ? (
          <g transform={`translate(${-w / 2 - 120} ${Math.min(-60, -20 - lv)}) scale(${0.6 + 0.4 * Math.min(1, textK)})`} opacity={Math.min(1, textK * 2)}>
            <rect x={-104} y={-44} width={208} height={88} rx={22} fill={NAVY} stroke={INK} strokeWidth={STROKE} />
            <Txt x={0} y={4} size={60} fill="#ffffff" weight={900}>{text}</Txt>
          </g>
        ) : null}
      </g>
    </Alive>
  );
};

/** A name pill (screen pixels). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; size?: number }> = ({ x, y, k, text, bg = "#ffffff", fg = INK, size = 52 }) => {
  if (k <= 0) return null;
  const w = Math.max(180, text.length * size * 0.62 + 70), hh = size * 1.6;
  const s = 0.7 + 0.3 * Math.min(1, k) + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${clampX(x, w / 2)} ${y}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 7} y={-hh / 2 + 9} width={w} height={hh} rx={hh / 2} fill={INK} opacity={0.4} />
      <rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={hh / 2} fill={bg} stroke={INK} strokeWidth={STROKE} />
      <Txt x={0} y={3} size={size} fill={fg} weight={800}>{text}</Txt>
    </g>
  );
};

/** A board with a label and a big figure (screen pixels), dropping in with `k`. */
export const Board: React.FC<{ x: number; y: number; k: number; label: string; value: string; bg?: string; w?: number; hit?: number }> = ({ x, y, k, label, value, bg = NAVY, w = 640, hit }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  const vs = Math.min(110, (w - 70) / Math.max(1, value.length * 0.6));
  return (
    <Alive x={clampX(x, w / 2)} y={y} hit={hit} idle={0.4}>
      <g transform={`translate(${clampX(x, w / 2)} ${y + drop})`} opacity={Math.min(1, k * 2)}>
        <rect x={-w / 2 + 10} y={-110 + 12} width={w} height={220} rx={26} fill={INK} opacity={0.4} />
        <Block x={-w / 2} y={-110} w={w} h={220} r={26} fill={bg} sw={STROKE} shadow={false} />
        <rect x={-w / 2 + 18} y={-92} width={w - 36} height={184} rx={16} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.8} />
        <Txt x={0} y={-42} size={50} fill="#ffffff" weight={700}>{label}</Txt>
        <Txt x={0} y={50} size={vs} fill="#ffffff" weight={900}>{value}</Txt>
      </g>
    </Alive>
  );
};
export default IndiaView;

/** "85%" → 0.85 (the share a figure from params.fig says). */
export const share = (s: string | undefined): number => {
  const v = parseFloat((s ?? "").replace(/[^0-9.]/g, ""));
  return isFinite(v) ? v / 100 : 0;
};

/** A ruler drawn on the map from a toward b as `k` goes 0 → 1: a thick bar with ticks and end caps. */
export const Ruler: React.FC<{ a: [number, number]; b: [number, number]; k: number; color?: string; ticks?: number; hit?: number; out?: number }> = ({ a, b, k, color = "#ffd84a", ticks = 10, hit, out }) => {
  const proj = useAt();
  const pa = proj(a), pb = proj(b);
  if (!pa || !pb || k <= 0) return null;
  const q = Math.min(1, k), ex = pa[0] + (pb[0] - pa[0]) * q, ey = pa[1] + (pb[1] - pa[1]) * q;
  const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1, nx = -(pb[1] - pa[1]) / len, ny = (pb[0] - pa[0]) / len;
  const marks = Array.from({ length: ticks + 1 }, (_, i) => i / ticks).filter((f) => f <= q);
  return (
    <Alive x={(pa[0] + pb[0]) / 2} y={(pa[1] + pb[1]) / 2} hit={hit} out={out} idle={0}>
      <g data-probe="skip">
        <line x1={pa[0]} y1={pa[1]} x2={ex} y2={ey} stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <line x1={pa[0]} y1={pa[1]} x2={ex} y2={ey} stroke={color} strokeWidth={11} strokeLinecap="round" />
        {marks.map((f, i) => {
          const x = pa[0] + (pb[0] - pa[0]) * f, y = pa[1] + (pb[1] - pa[1]) * f, l = i % 5 === 0 ? 22 : 13;
          return <line key={i} x1={x - nx * l} y1={y - ny * l} x2={x + nx * l} y2={y + ny * l} stroke={INK} strokeWidth={5} strokeLinecap="round" />;
        })}
        <circle cx={pa[0]} cy={pa[1]} r={14} fill={color} stroke={INK} strokeWidth={5} />
        <circle cx={ex} cy={ey} r={14} fill={color} stroke={INK} strokeWidth={5} />
      </g>
    </Alive>
  );
};

/** A football (screen pixels): white with black patches, turning by `rot` degrees; `squash` 0..1 flattens it on a bounce. */
export const Football: React.FC<{ x: number; y: number; r: number; rot?: number; squash?: number; o?: number }> = ({ x, y, r, rot = 0, squash = 0, o = 1 }) => {
  if (o <= 0) return null;
  const pent = (cx: number, cy: number, rr: number) =>
    Array.from({ length: 5 }, (_, i) => { const a = ((i * 72 - 90) * Math.PI) / 180; return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`; }).join(" ");
  const sy = 1 - 0.22 * squash, sxx = 1 + 0.16 * squash;
  return (
    <g opacity={Math.min(1, o)}>
      <ellipse cx={x} cy={y + r * 0.95} rx={r * 0.9} ry={r * 0.22} fill={INK} opacity={0.3} />
      <g transform={`translate(${x} ${y + r * 0.22 * squash}) scale(${sxx} ${sy})`}>
        <circle cx={0} cy={0} r={r} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
        <clipPath id={`fb${Math.round(r)}`}><circle cx={0} cy={0} r={r - 2} /></clipPath>
        <g clipPath={`url(#fb${Math.round(r)})`} transform={`rotate(${rot})`}>
          <polygon points={pent(0, 0, r * 0.36)} fill={INK} />
          {[0, 72, 144, 216, 288].map((a) => {
            const q = ((a - 90) * Math.PI) / 180;
            return <polygon key={a} points={pent(Math.cos(q) * r * 0.95, Math.sin(q) * r * 0.95, r * 0.3)} fill={INK} />;
          })}
        </g>
        <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.22} fill="#ffffff" opacity={0.5} />
      </g>
    </g>
  );
};
