// Shared pieces for "Southeast Asia ke aath desh India mein samayenge?" (India Maps; device: India's official outline
// as a tank, the eight countries flying in one by one and pouring into it as coloured bands by area, IndiaFill).
// Every figure comes from params.fig; fill levels are read from those figures.
import React from "react";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { Lift, useAt, useMap } from "../../flat/map";
import { IndiaMap, frameOf, indiaOutline, lerpFrame, type StateFx } from "../../flat/india";
import { IndiaFill, indiaLevelLat, indiaLevelY, type FillBand } from "../../flat/indiafill";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

const PX_DEG = 180 / Math.PI;
export const upper = (focus: string[], pad = 90, lift = 110): Frame => {
  const f = frameOf(focus, 1080, 1640, pad);
  return { center: [f.center[0], f.center[1] - (lift * PX_DEG) / f.scale], scale: f.scale };
};
export const F = {
  region: { center: [95, 9], scale: 1200 } as Frame,
  india: upper(["India"], -30, 80),
  wideIndia: { center: [87, 17], scale: 1550 } as Frame,
  /** the hook's last frame: India and the mainland eight side by side (Indonesia opens on it) */
  medium: { center: [91, 15], scale: 1380 } as Frame,
  north: upper(["Jammu and Kashmir", "Ladakh", "Himachal Pradesh"], 150),
  east: { center: [93, 19], scale: 1900 } as Frame,
} satisfies Record<string, Frame>;

/** India's middle, where every country is poured in. */
export const IN: LL = [79.5, 22.5];
/** Just above the tank's level at share `frac`: where a country lands to pour into its own band. */
export const surface = (frac: number, lon = 79.5): LL => [lon, indiaLevelLat(frac) + 1.6];

/** The eight, in the order they are poured in: home middle (for the projection stretch), colour, Devanagari name. */
export const C = {
  Indonesia: { home: [118, -2] as LL, fill: "#d9443b", hi: "इंडोनेशिया" },
  Cambodia: { home: [104.9, 12.7] as LL, fill: "#2f5fb3", hi: "कंबोडिया" },
  Laos: { home: [102.5, 18.5] as LL, fill: "#7a4fc9", hi: "लाओस" },
  Philippines: { home: [122.5, 12] as LL, fill: "#f2b53a", hi: "फ़िलीपींस" },
  Malaysia: { home: [109.5, 3.8] as LL, fill: "#2c9c8f", hi: "मलेशिया" },
  Vietnam: { home: [106.3, 16] as LL, fill: "#e86a2c", hi: "वियतनाम" },
  Thailand: { home: [101, 15.2] as LL, fill: "#3b7dd8", hi: "थाईलैंड" },
  Myanmar: { home: [96.5, 21] as LL, fill: "#4fa35a", hi: "म्यांमार" },
} as const;
export type Name = keyof typeof C;
export const EIGHT = Object.keys(C) as Name[];

/** "58%" → 0.58 (the share a figure from params.fig says). */
export const share = (s: string | undefined): number => {
  const v = parseFloat((s ?? "").replace(/[^0-9.]/g, ""));
  return isFinite(v) ? v / 100 : 0;
};

/** The tank's bands after each pour: Indonesia to its share, the next three in even steps to the four-country share,
 * Malaysia to the five-country share, Vietnam to full. `k(name)` is how far that pour has risen (0..1). */
export const bands = (indo: number, four: number, five: number, k: (n: Name) => number, splash: (n: Name) => number = () => 0): FillBand[] => {
  const step = (four - indo) / 3;
  const b = (n: Name, to: number): FillBand => ({ to, fill: C[n].fill, k: k(n), label: C[n].hi, splash: splash(n) });
  return [
    b("Indonesia", indo), b("Cambodia", indo + step), b("Laos", indo + 2 * step), b("Philippines", four), b("Malaysia", five), b("Vietnam", 1),
  ];
};
export const Tank: React.FC<{ indo: number; four: number; five: number; k: (n: Name) => number; t: number; o?: number; splash?: (n: Name) => number; labels?: boolean }> = ({ indo, four, five, k, t, o, splash, labels = true }) => (
  <IndiaFill bands={bands(indo, four, five, k, splash).map((b) => (labels ? b : { ...b, label: undefined }))} t={t} o={o} />
);

export const MapView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; dim?: number; sheet?: string; children?: React.ReactNode }> = ({ frame, states, dim = 0.45, sheet, children }) => (
  <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={dim} sheet={sheet}>{children}</IndiaMap>
);

/** A country flying from home (k 0) to `to` (k 1) at true scale, with its flag, lifted on a shadow while it flies.
 * `melt` 0 → 1 pours it once landed: it sinks, spreads and squashes flat into the tank's level. */
export const Ctry: React.FC<{ name: Name; k: number; to?: LL; o?: number; flagK?: number; lift?: number; melt?: number }> = ({ name, k, to = IN, o = 1, flagK = 0.75, lift = 0, melt = 0 }) => {
  const at = useAt();
  const { path } = useMap();
  const clip = `melt${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (o <= 0) return null;
  const c = C[name];
  const q = Math.max(0, Math.min(1, k));
  const lat = c.home[1] + (to[1] - c.home[1]) * q;
  const sx = 1 / Math.cos((lat * Math.PI) / 180);
  const mq = Math.max(0, Math.min(1, melt));
  const xy = mq > 0 ? at(to) : null;
  const squash = xy ? `translate(${xy[0]} ${xy[1] + 90 * mq}) scale(${1 + 0.06 * mq} ${1 - 0.85 * mq}) translate(${-xy[0]} ${-xy[1]})` : "";
  const body = (op: number) => (
    <g opacity={op} transform={`${squash} translate(0 ${-lift * 26})`}>
      <Lift name={name} to={to} k={q} fill={c.fill} flag={name} flagK={flagK} sx={sx} />
    </g>
  );
  const op = Math.max(0, Math.min(1, o));
  if (mq <= 0) return body(op);
  // pouring: what lies outside India's rim fades first, what is inside sinks into the level
  return (
    <g>
      {body(op * Math.max(0, 1 - 3 * mq))}
      <g clipPath={`url(#${clip})`}>{body(op * (1 - mq * mq))}</g>
      <defs><clipPath id={clip}><path d={path(indiaOutline()) ?? undefined} /></clipPath></defs>
    </g>
  );
};

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** A sign board in screen space (a title over a big value), dropping in with `k` and punching on `hit` (0..1 pulse). */
export const Board: React.FC<{ x: number; y: number; k: number; title: string; value: string; bg?: string; fg?: string; w?: number; hit?: number }> = ({
  x, y, k, title, value, bg = "#1f3b57", fg = "#ffffff", w = 640, hit = 0,
}) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -260;
  const vs = Math.min(96, (w - 70) / Math.max(1, value.length * 0.6));
  const s = 1 + 0.08 * hit;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2 + 10} y={-110 + 12} width={w} height={220} rx={26} fill={INK} opacity={0.4} />
      <Block x={-w / 2} y={-110} w={w} h={220} r={26} fill={bg} sw={STROKE} shadow={false} />
      <rect x={-w / 2 + 18} y={-92} width={w - 36} height={184} rx={16} fill="none" stroke={fg} strokeWidth={5} opacity={0.8} />
      <Txt x={0} y={-42} size={50} fill={fg} weight={700}>{title}</Txt>
      <Txt x={0} y={46} size={vs} fill={fg} weight={900}>{value}</Txt>
    </g>
  );
};

/** A name pill in screen space. */
export const Pill: React.FC<{ x: number; y: number; k: number; text: string; bg: string; size?: number }> = ({ x, y, k, text, bg, size = 48 }) => {
  if (k <= 0) return null;
  if (k < 0.3) return null;
  const w = text.length * size * 0.62 + 60;
  const cx = Math.max(w / 2 + 40, Math.min(1080 - 170 - w / 2, x));
  const s = 1 + 0.12 * Math.sin(Math.min(1, k) * Math.PI);
  return (
    <g transform={`translate(${cx} ${y}) scale(${s})`} opacity={Math.min(1, k)}>
      <rect x={-w / 2 + 6} y={-size * 0.8 + 8} width={w} height={size * 1.6} rx={size * 0.8} fill={INK} opacity={0.35} />
      <rect x={-w / 2} y={-size * 0.8} width={w} height={size * 1.6} rx={size * 0.8} fill={bg} stroke={INK} strokeWidth={6} />
      <Txt x={0} y={4} size={size} fill="#ffffff" weight={800}>{text}</Txt>
    </g>
  );
};

/** A round badge with a big question mark (or short text), popping in with `k`. */
export const Badge: React.FC<{ x: number; y: number; k: number; text: string; r?: number; bg?: string; fg?: string }> = ({ x, y, k, text, r = 86, bg = "#ffffff", fg = "#e8453c" }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * q + 0.15 * Math.sin(q * Math.PI)})`} opacity={Math.min(1, k * 2)}>
      <circle r={r} fill={bg} stroke={INK} strokeWidth={8} />
      <Txt x={0} y={4} size={r * (text.length > 1 ? 0.75 : 1.4)} fill={fg} weight={900}>{text}</Txt>
    </g>
  );
};

/** India's official outline lit by a bright line running round it as `k` goes 0 → 1 (the tank's rim). */
export const Rim: React.FC<{ k: number; color?: string; o?: number }> = ({ k, color = "#ffd84a", o = 1 }) => {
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
export default MapView;

/** The tank's level as a meter mark: a dashed line across India at share `frac` with the share figure (from params.fig)
 * on a tag at its east end, riding up as the level rises. Hidden where it would sit in the captions or under the board. */
export const LevelTag: React.FC<{ frac: number; text: string; k: number; color?: string }> = ({ frac, text, k, color = "#ffffff" }) => {
  const { proj } = useMap();
  if (k <= 0 || frac <= 0) return null;
  const y = indiaLevelY(proj, Math.min(0.999, frac));
  if (y > 1360 || y < 440) return null;
  const xl = proj([68, 22])?.[0] ?? 0, xr = proj([97.5, 22])?.[0] ?? 1080;
  const q = Math.min(1, k);
  return (
    <g opacity={q} data-probe="skip">
      <line x1={xl} x2={xl + (xr - xl) * q} y1={y} y2={y} stroke={color} strokeWidth={6} strokeDasharray="22 14" strokeLinecap="round" />
      <Pill x={Math.min(xr + 20, 830)} y={y - 2} k={q} text={text} bg={INK} size={50} />
    </g>
  );
};
