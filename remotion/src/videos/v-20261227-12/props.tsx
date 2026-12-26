// Shared pieces for "Dubai isn't a country" (v-20261227-12): the Gulf coast on the channel's vintage map. The seven
// emirates are not countries on Natural Earth's map, so each is the UAE's own outline cut to a simplified [lon, lat]
// ring from the beat's params (params.geo; Abu Dhabi is the UAE minus the other six). Qatar and Bahrain are countries on
// the map. The three flags the kit's table lacks (UAE, Qatar, Bahrain) are drawn here, simplified, and fitted inside a
// country or an emirate. No island the UAE and Iran dispute is drawn as either side's.
import React, { useId } from "react";
import { Ball, Block, INK, Limb, Tag as KitTag, shade } from "../../flat/kit";
import { country, useMap } from "../../flat/map";
import { ringFeature } from "../../flat/history";

export type LL = [number, number];

export const SEA = "#4f93a8";

/** The countries on this stage (50m detail: Bahrain is too small for 110m). */
export const NEAR = ["United Arab Emirates", "Qatar", "Bahrain", "Saudi Arabia", "Oman", "Iran", "Kuwait", "Iraq"];

/** The seven emirates, west to east (their rings are params.geo keys). */
export const EMIRATES = ["abudhabi", "dubai", "sharjah", "ajman", "uaq", "rak", "fujairah"] as const;
export type Emirate = (typeof EMIRATES)[number];
export const NAMES: Record<Emirate, string> = {
  abudhabi: "ABU DHABI", dubai: "DUBAI", sharjah: "SHARJAH", ajman: "AJMAN", uaq: "UMM AL-QUWAIN", rak: "RAS AL-KHAIMAH", fujairah: "FUJAIRAH",
};
/** Each emirate's own tone before the union (sand and ochres, told apart from their neighbours). */
export const TONE: Record<Emirate, string> = {
  abudhabi: "#e0b04a", dubai: "#e8735f", sharjah: "#7fb08a", ajman: "#c3a7cf", uaq: "#8fbfd0", rak: "#d49a6a", fujairah: "#b9c27a",
};
/** Where each emirate's name, skyline or chair sits (its town on the coast). */
export const TOWN: Record<Emirate, LL> = {
  abudhabi: [54.37, 24.45], dubai: [55.27, 25.2], sharjah: [55.42, 25.33], ajman: [55.47, 25.41], uaq: [55.58, 25.54], rak: [55.95, 25.75], fujairah: [56.33, 25.12],
};

export const COL = {
  gold: "#ffd84a", red: "#e8453c", maroon: "#8a1538", grey: "#8d8a84", dark: "#3a4652", cream: "#fff3c4", navy: "#2c4a8a", white: "#ffffff",
  green: "#00843d", uaeRed: "#ce1126", black: "#1a1a1a",
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ------------------------------------------------------------------ flags the kit's table lacks (simplified)
type Box = { x: number; y: number; w: number; h: number };
const serrated = (x: number, y: number, w: number, h: number, band: number, n: number) => {
  // a white hoist band with an n-point zigzag edge (Qatar 9, Bahrain 5)
  const step = h / n, depth = w * 0.09;
  let d = `M${x},${y} L${x + band},${y}`;
  for (let i = 0; i < n; i++) d += ` L${x + band + depth},${y + step * (i + 0.5)} L${x + band},${y + step * (i + 1)}`;
  return d + ` L${x},${y + h} Z`;
};
export const FLAG_DRAW: Record<string, (b: Box) => React.ReactNode> = {
  UAE: ({ x, y, w, h }) => (
    <g>
      <rect x={x} y={y} width={w} height={h / 3 + 0.5} fill={COL.green} />
      <rect x={x} y={y + h / 3} width={w} height={h / 3 + 0.5} fill="#ffffff" />
      <rect x={x} y={y + (2 * h) / 3} width={w} height={h / 3} fill={COL.black} />
      <rect x={x} y={y} width={w / 4} height={h} fill={COL.uaeRed} />
    </g>
  ),
  Qatar: ({ x, y, w, h }) => (
    <g><rect x={x} y={y} width={w} height={h} fill={COL.maroon} /><path d={serrated(x, y, w, h, w * 0.3, 9)} fill="#ffffff" /></g>
  ),
  Bahrain: ({ x, y, w, h }) => (
    <g><rect x={x} y={y} width={w} height={h} fill={COL.uaeRed} /><path d={serrated(x, y, w, h, w * 0.25, 5)} fill="#ffffff" /></g>
  ),
};

/** A flag in a box (on a pole, a sign, a hand): `k` unfurls it from the hoist; it ripples with `t`. */
export const GulfFlag: React.FC<{ name: "UAE" | "Qatar" | "Bahrain"; x: number; y: number; w: number; h: number; k?: number; t?: number }> = ({ name, x, y, w, h, k = 1, t = 0 }) => {
  const u = clamp01(k);
  if (u <= 0) return null;
  const N = 10;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const art = FLAG_DRAW[name]!({ x, y, w, h });
  return (
    <g transform={`translate(${x} ${y + h / 2}) scale(${u} ${0.85 + 0.15 * u}) translate(${-x} ${-(y + h / 2)})`}>
      {Array.from({ length: N }, (_, i) => {
        const f = (i + 0.5) / N, off = 3 * f * Math.sin(t / 5 - f * 3.2);
        return (
          <g key={i}>
            <clipPath id={`gf${uid}${i}`}><rect x={x + (w * i) / N} y={y - 10} width={w / N + 0.6} height={h + 20} /></clipPath>
            <g clipPath={`url(#gf${uid}${i})`}><g transform={`translate(0 ${off.toFixed(2)})`}>{art}</g></g>
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** A flag on a pole standing at (x, y) (the pole's foot), the cloth rising up the pole as `k` goes 0 → 1. */
export const FlagPole: React.FC<{ name: "UAE" | "Qatar" | "Bahrain"; x: number; y: number; k: number; t: number; s?: number }> = ({ name, x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  const H = 260 * s, fw = 150 * s, fh = 100 * s;
  const rise = clamp01(k);
  const top = y - H + (1 - rise) * (H - fh - 20);
  return (
    <g>
      <ellipse cx={x} cy={y + 4} rx={30 * s} ry={8 * s} fill={INK} opacity={0.3} />
      <Limb a={[x, y]} b={[x, y - H - 10]} color="#d9d2c0" w={9 * s} />
      <Ball x={x} y={y - H - 14} r={9 * s} fill={COL.gold} />
      <GulfFlag name={name} x={x + 4} y={top} w={fw} h={fh} k={Math.min(1, rise * 1.6)} t={t} />
    </g>
  );
};

/** A flag fitted inside the land of a country (`country`) or of an emirate (the UAE cut to `ring`, or minus `cuts`). */
export const FlagIn: React.FC<{ name: "UAE" | "Qatar" | "Bahrain"; country: string; ring?: LL[]; cuts?: LL[][]; k: number; opacity?: number; whole?: boolean }> = ({ name, country: cn, ring, cuts = [], k, opacity = 0.92, whole }) => {
  const { path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = country(cn, "50m");
  if (!c || k <= 0) return null;
  const land = path(c) ?? "";
  const rf = ring ? ringFeature(ring) : null;
  const rd = rf ? path(rf) ?? "" : "";
  let [[x0, y0], [x1, y1]] = path.bounds(c);
  // `whole`: one flag across the whole country, each piece showing its own part of it (never a flag per piece)
  if (rf && !whole) {
    const [[a, b], [cc, d]] = path.bounds(rf);
    x0 = Math.max(x0, a); y0 = Math.max(y0, b); x1 = Math.min(x1, cc); y1 = Math.min(y1, d);
  }
  const bw = x1 - x0, bh = y1 - y0;
  // the UAE's bands keep the flag's 1:2; Qatar's and Bahrain's serrated flags are stretched over the land's own box, so
  // their white hoist always shows on the land (a tall island would otherwise show only the red)
  const stretch = name !== "UAE";
  const fw = stretch ? bw * 1.04 : bw / bh > 2 ? bw : bh * 2, fh = stretch ? bh * 1.04 : fw / 2;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const reveal = clamp01(k);
  return (
    <g opacity={opacity * Math.min(1, reveal * 2)}>
      <defs>
        <clipPath id={`fl${uid}`}><path d={land} /></clipPath>
        {rd ? <clipPath id={`fr${uid}`}><path d={rd} /></clipPath> : null}
        <mask id={`fm${uid}`}><rect x={-5000} y={-5000} width={10000} height={10000} fill="#fff" />{cuts.map((r, i) => <path key={i} d={path(ringFeature(r)) ?? ""} fill="#000" />)}</mask>
        <clipPath id={`fw${uid}`}><rect x={cx - fw / 2} y={cy - fh / 2} width={fw * reveal} height={fh} /></clipPath>
      </defs>
      <g clipPath={`url(#fl${uid})`}>
        <g clipPath={rd ? `url(#fr${uid})` : undefined}>
          <g mask={`url(#fm${uid})`} clipPath={`url(#fw${uid})`}>{FLAG_DRAW[name]!({ x: cx - fw / 2, y: cy - fh / 2, w: fw, h: fh })}</g>
        </g>
      </g>
    </g>
  );
};

/** A dashed outline round a country (the union's outline, a hidden piece). */
export const Dashed: React.FC<{ name: string; color?: string; width?: number; t?: number; o?: number }> = ({ name, color = COL.gold, width = 7, t = 0, o = 1 }) => {
  const { path } = useMap();
  const c = country(name, "50m");
  if (!c || o <= 0) return null;
  return <path d={path(c) ?? ""} fill="none" stroke={color} strokeWidth={width} strokeDasharray="18 12" strokeDashoffset={-t * 1.5} strokeLinejoin="round" opacity={o} data-probe="skip" />;
};

/** A hidden piece: the country dark under a dashed outline (name unknown yet). */
export const Hidden: React.FC<{ name: string; k: number; t: number; glow?: number }> = ({ name, k, t, glow = 0 }) => {
  const { path } = useMap();
  const c = country(name, "50m");
  if (!c || k <= 0) return null;
  const d = path(c) ?? "";
  return (
    <g opacity={clamp01(k)}>
      {glow > 0 ? <path d={d} fill="none" stroke="#fff6c8" strokeWidth={26} opacity={0.5 * glow} strokeLinejoin="round" /> : null}
      <path d={d} fill={COL.dark} opacity={0.85} />
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={6} strokeDasharray="14 10" strokeDashoffset={-t} strokeLinejoin="round" />
    </g>
  );
};

/** A big gold ? bobbing at (x, y). */
export const QMark: React.FC<{ x: number; y: number; size?: number; t: number; swing?: number; o?: number }> = ({ x, y, size = 150, t, swing = 6, o = 1 }) => (
  o > 0 ? (
    <text x={x} y={y + Math.sin(t / 10) * 6} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={COL.gold} stroke={INK} strokeWidth={size * 0.09}
      paintOrder="stroke" opacity={o} transform={`rotate(${Math.sin(t / 14) * swing} ${x} ${y - size * 0.35})`}>?</text>
  ) : null
);

/** A dashed tether from the union's edge to a hidden piece; `snap` (0..1) breaks it in the middle and the ends recoil. */
export const Tether: React.FC<{ a: [number, number]; b: [number, number]; k: number; snap?: number; t: number }> = ({ a, b, k, snap = 0, t }) => {
  if (k <= 0) return null;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const sag = 40 + Math.sin(t / 12) * 6;
  if (snap <= 0) {
    const ex = a[0] + (b[0] - a[0]) * clamp01(k), ey = a[1] + (b[1] - a[1]) * clamp01(k);
    return <path d={`M${a[0]},${a[1]} Q${(a[0] + ex) / 2},${(a[1] + ey) / 2 + sag} ${ex},${ey}`} fill="none" stroke={COL.gold} strokeWidth={7} strokeDasharray="16 12" strokeLinecap="round" data-probe="skip" />;
  }
  const r = clamp01(snap);
  const ax = a[0] + (mx - a[0]) * (1 - r), ay = a[1] + (my - a[1]) * (1 - r) + sag * r;
  const bx = b[0] + (mx - b[0]) * (1 - r), by = b[1] + (my - b[1]) * (1 - r) + sag * r;
  return (
    <g opacity={1 - r * 0.6} data-probe="skip">
      <path d={`M${a[0]},${a[1]} L${ax},${ay}`} stroke={COL.gold} strokeWidth={7} strokeDasharray="16 12" />
      <path d={`M${b[0]},${b[1]} L${bx},${by}`} stroke={COL.gold} strokeWidth={7} strokeDasharray="16 12" />
    </g>
  );
};

// ------------------------------------------------------------------ things on the map
type P = { x: number; y: number; s?: number; t?: number };

/** Dubai's skyline: towers rising (`k`), the tallest a needle, windows lit (`lit` 0..1). */
export const Skyline: React.FC<P & { k: number; lit?: number }> = ({ x, y, s = 1, t = 0, k, lit = 0.6 }) => {
  const T: [number, number, number][] = [[-130, 120, 40], [-85, 190, 36], [-40, 150, 34], [0, 330, 30], [40, 170, 38], [85, 230, 34], [130, 140, 40]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={170} ry={18} fill={INK} opacity={0.3 * clamp01(k)} />
      {T.map(([bx, bh, bw], i) => {
        const h = bh * clamp01(k * 2.2 - i * 0.16);
        if (h <= 0) return null;
        const needle = i === 3;
        return (
          <g key={i}>
            {needle ? (
              <path d={`M${bx - bw / 2},0 L${bx - bw / 4},${-h * 0.7} L${bx},${-h} L${bx + bw / 4},${-h * 0.7} L${bx + bw / 2},0 Z`} fill="#b8c4d6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            ) : (
              <rect x={bx - bw / 2} y={-h} width={bw} height={h} fill={shade("#6c7c9a", 0.06 * (i % 3))} stroke={INK} strokeWidth={5} />
            )}
            {Array.from({ length: Math.floor((h * (needle ? 0.6 : 1)) / 26) }, (_, j) => (
              <rect key={j} x={bx - (needle ? 5 : 9)} y={-h * (needle ? 0.6 : 1) + 10 + j * 26} width={needle ? 10 : 18} height={9} fill="#ffe08a"
                opacity={clamp01(lit + 0.3 * Math.sin(t / 7 + i * 2 + j))} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** A dune buggy (bouncing on its springs, wheels turning, a dust plume). */
export const Buggy: React.FC<P & { a?: number }> = ({ x, y, s = 1, t = 0, a = 0 }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(t / 3)) * -4}) rotate(${a}) scale(${s})`}>
    {[0, 1, 2].map((i) => <circle key={i} cx={-70 - i * 26} cy={-10 - i * 6} r={14 + i * 7} fill="#e8d4a2" opacity={0.6 - i * 0.16} />)}
    <path d="M-50,-20 L-30,-50 L30,-50 L50,-20 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Block x={-55} y={-26} w={110} h={20} fill="#e0352b" />
    {[-36, 36].map((cx) => (
      <g key={cx} transform={`translate(${cx} 0) rotate(${(t * 14) % 360})`}>
        <circle r={18} fill="#2a2a2a" stroke={INK} strokeWidth={4} />
        <path d="M-18,0 L18,0 M0,-18 L0,18" stroke="#9a9a9a" strokeWidth={4} />
      </g>
    ))}
  </g>
);

/** A British warship seen from the side, the Union flag on its stern mast (the flag drawn by the caller). */
export const Warship: React.FC<P & { flip?: boolean }> = ({ x, y, s = 1, t = 0, flip }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 8) * 4}) scale(${(flip ? -1 : 1) * s} ${s}) rotate(${Math.sin(t / 11) * 1.5})`}>
    {[0, 1, 2].map((i) => <path key={i} d={`M${110 + i * 40 + ((t * 2) % 40)},${12 + i * 4} q14,-8 28,0`} stroke="#e8f4f6" strokeWidth={5} fill="none" opacity={0.7 - i * 0.2} />)}
    <path d="M-120,-10 L130,-10 L105,22 L-100,22 Z" fill="#6f7b88" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <Block x={-60} y={-46} w={90} h={36} fill="#9aa6b2" />
    <Block x={-30} y={-78} w={44} h={32} fill="#b6c0ca" />
    <Limb a={[-8, -78]} b={[-8, -130]} color={INK} w={5} />
    <Limb a={[60, -10]} b={[60, -40]} color={INK} w={8} />
    {[0, 1].map((i) => <circle key={i} cx={-4 - i * 14} cy={-150 - i * 22 - ((t * 1.2) % 22)} r={12 + i * 5} fill="#d8d8d8" opacity={0.6 - i * 0.2} />)}
  </g>
);

/** A long meeting table seen from above at an angle, with chairs (`seats`, each { x, y, color?, k }). */
export const Table: React.FC<{ x: number; y: number; w: number; k: number }> = ({ x, y, w, k }) => {
  if (k <= 0) return null;
  const ww = w * clamp01(k);
  return (
    <g>
      <ellipse cx={x} cy={y + 40} rx={ww * 0.55} ry={34} fill={INK} opacity={0.25} />
      <rect x={x - ww / 2} y={y - 50} width={ww} height={100} rx={40} fill="#8a5a32" stroke={INK} strokeWidth={6} />
      <rect x={x - ww / 2 + 16} y={y - 38} width={Math.max(0, ww - 32)} height={20} rx={10} fill="#a8743f" />
    </g>
  );
};

/** A chair with a name card on the table edge: `card` the name ("" while face down, a ? shown), `flip` 0..1 turns it over. */
export const Chair: React.FC<{ x: number; y: number; color: string; k: number; card?: string; flip?: number; tip?: number; empty?: boolean; t?: number; wob?: number }> = ({
  x, y, color, k, card, flip = 1, tip = 0, t = 0, wob = 0,
}) => {
  if (k <= 0) return null;
  const sc = 0.4 + 0.6 * clamp01(k);
  const fx = Math.abs(Math.cos(Math.PI * clamp01(flip)));
  const shownFace = flip >= 0.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc}) rotate(${-tip * 40})`} opacity={Math.min(1, k * 2)}>
      <rect x={-34} y={-90} width={68} height={70} rx={12} fill={color} stroke={INK} strokeWidth={6} />
      <rect x={-40} y={-24} width={80} height={24} rx={8} fill={shade(color, -0.18)} stroke={INK} strokeWidth={6} />
      <Limb a={[-30, 0]} b={[-30, 34]} color={INK} w={6} />
      <Limb a={[30, 0]} b={[30, 34]} color={INK} w={6} />
      {card !== undefined ? (
        <g transform={`translate(0 -132) rotate(${Math.sin(t / 3) * wob * 8}) scale(${Math.max(0.05, fx)} 1)`}>
          <rect x={-60} y={-26} width={120} height={52} rx={8} fill={shownFace ? "#fbf3dc" : "#3a4652"} stroke={INK} strokeWidth={5} />
          {!shownFace ? <text x={0} y={2} fontFamily="Poppins" fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" fill={COL.gold} data-probe="skip">?</text> : null}
        </g>
      ) : null}
    </g>
  );
};

/** A stadium bowl rising out of the ground (`k`), its rim lights twinkling. */
export const Stadium: React.FC<P & { k: number }> = ({ x, y, s = 1, t = 0, k }) => {
  if (k <= 0) return null;
  const h = 90 * clamp01(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={170} ry={36} fill={INK} opacity={0.3} />
      <path d={`M-160,0 Q-160,${-h} 0,${-h - 20} Q160,${-h} 160,0 Z`} fill="#e9d9b0" stroke={INK} strokeWidth={6} />
      <ellipse cx={0} cy={-h * 0.55} rx={110} ry={26} fill="#3fa34d" stroke={INK} strokeWidth={5} />
      <path d={`M-150,${-h * 0.3} Q0,${-h * 0.95} 150,${-h * 0.3}`} fill="none" stroke="#c9a46a" strokeWidth={5} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={-140 + i * 35} cy={-h * 0.35 - Math.sin((i / 8) * Math.PI) * h * 0.55} r={6} fill="#fff6c8" opacity={0.5 + 0.5 * Math.sin(t / 4 + i)} />
      ))}
    </g>
  );
};

/** A gold cup (a trophy shape, no logo). */
export const Cup: React.FC<P & { k: number; glow?: number }> = ({ x, y, s = 1, k, glow = 0 }) => (
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * clamp01(k))})`} opacity={Math.min(1, k * 2)}>
      {glow > 0 ? <circle cx={0} cy={-80} r={120} fill="#ffe27a" opacity={0.35 * glow} /> : null}
      <path d="M-50,-150 L50,-150 Q50,-70 10,-55 L10,-30 L34,-14 L-34,-14 L-10,-30 L-10,-55 Q-50,-70 -50,-150 Z" fill="#f2c230" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-50,-136 Q-90,-130 -66,-92 M50,-136 Q90,-130 66,-92" fill="none" stroke={INK} strokeWidth={8} />
      <rect x={-44} y={-16} width={88} height={18} rx={4} fill="#a8743f" stroke={INK} strokeWidth={5} />
    </g>
  ) : null
);

/** A wall calendar whose pages tear off one after another as `k` goes 0 → `pages`. */
export const Calendar: React.FC<P & { k: number; flips: number }> = ({ x, y, s = 1, k, flips }) => {
  if (k <= 0) return null;
  const pages = Math.max(0, Math.min(4, flips));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * clamp01(k))})`} opacity={Math.min(1, k * 2)}>
      <rect x={-70} y={-90} width={140} height={150} rx={10} fill="#fbf3dc" stroke={INK} strokeWidth={6} />
      <rect x={-70} y={-90} width={140} height={36} rx={10} fill={COL.red} stroke={INK} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-56 + (i % 4) * 30} y={-40 + Math.floor(i / 4) * 30} width={22} height={18} fill="#d8cdb0" />)}
      {[0, 1, 2, 3].map((i) => {
        const u = clamp01(pages - i);
        if (u <= 0 || u >= 1) return null;
        return <rect key={i} x={-70} y={-54} width={140} height={114} fill="#fff9e8" stroke={INK} strokeWidth={4}
          transform={`translate(${u * 60} ${-u * 140}) rotate(${u * 50} -70 -54)`} opacity={1 - u} />;
      })}
    </g>
  );
};

/** A ballot card with one tick (`tear` 0..1 rips it in two halves that fall apart). */
export const Ballot: React.FC<P & { k: number; tear: number }> = ({ x, y, s = 1, k, tear }) => {
  if (k <= 0) return null;
  const e = clamp01(tear);
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * e * 50} ${e * e * 90}) rotate(${side * e * 24})`} opacity={1 - e * 0.7}>
      <clipPath id={`bc${side}`}><rect x={side < 0 ? -80 : 0} y={-110} width={80} height={220} /></clipPath>
      <g clipPath={`url(#bc${side})`}>
        <rect x={-70} y={-90} width={140} height={170} rx={8} fill="#fbf3dc" stroke={INK} strokeWidth={6} />
        <rect x={-46} y={-50} width={40} height={40} fill="none" stroke={INK} strokeWidth={5} />
        <path d="M-40,-30 L-28,-18 L-10,-46" fill="none" stroke="#2f8a55" strokeWidth={8} strokeLinecap="round" />
        {[0, 1, 2].map((i) => <line key={i} x1={6} y1={-44 + i * 14} x2={50} y2={-44 + i * 14} stroke="#9b8b6a" strokeWidth={5} />)}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - (1 - clamp01(k)) * 200}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {half(-1)}{half(1)}
    </g>
  );
};

/** A treaty scroll unrolling from its middle as `k` goes 0 → 1. */
export const Scroll: React.FC<P & { k: number; w?: number }> = ({ x, y, s = 1, k, w = 520 }) => {
  if (k <= 0) return null;
  const ww = w * clamp01(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-ww / 2} y={-60} width={ww} height={120} fill="#fbf3dc" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <line key={i} x1={-ww / 2 + 40} y1={-28 + i * 24} x2={ww / 2 - 40} y2={-28 + i * 24} stroke="#9b8b6a" strokeWidth={5} opacity={clamp01(k * 2 - 1)} />)}
      {[-1, 1].map((sd) => <rect key={sd} x={sd * ww / 2 - 16} y={-72} width={32} height={144} rx={14} fill="#c9a46a" stroke={INK} strokeWidth={6} />)}
    </g>
  );
};

/** A gate across a road: two posts and a bar that swings up as `open` goes 0 → 1. */
export const Gate: React.FC<P & { k: number; open: number }> = ({ x, y, s = 1, k, open }) => (
  k > 0 ? (
    <g transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * clamp01(k))})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={6} rx={140} ry={14} fill={INK} opacity={0.25} />
      <Block x={-130} y={-110} w={30} h={110} fill="#c9b48a" />
      <Block x={100} y={-110} w={30} h={110} fill="#c9b48a" />
      <g transform={`rotate(${-80 * clamp01(open)} -115 -80)`}>
        <rect x={-115} y={-92} width={230} height={24} rx={6} fill="#ffffff" stroke={INK} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-105 + i * 46} y={-92} width={22} height={24} fill={COL.red} />)}
      </g>
    </g>
  ) : null
);

/** The Hajar's peaks rising out of the ground (`k`). */
export const Peaks: React.FC<P & { k: number }> = ({ x, y, s = 1, k }) => {
  if (k <= 0) return null;
  const P0: [number, number, number][] = [[-160, 120, 110], [-60, 190, 130], [50, 150, 120], [150, 210, 130], [250, 130, 100]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {P0.map(([px, ph, pw], i) => {
        const h = ph * clamp01(k * 1.8 - i * 0.15);
        return h > 0 ? (
          <g key={i}>
            <path d={`M${px - pw / 2},0 L${px},${-h} L${px + pw / 2},0 Z`} fill="#9c7a52" stroke="#4a3218" strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${px},${-h} L${px + pw / 2},0 L${px + pw / 6},0 Z`} fill="#7a5a3a" opacity={0.6} />
          </g>
        ) : null;
      })}
    </g>
  );
};

/** A passenger jet seen from the side, nose to the right, tilted by `a`. */
export const Jet: React.FC<P & { a?: number }> = ({ x, y, s = 1, a = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M-110,-6 Q-110,-22 -90,-22 L90,-22 Q130,-16 140,0 Q130,10 90,10 L-90,10 Q-110,10 -110,-6 Z" fill="#f4f4f0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-20,-4 L40,-4 L-10,50 L-40,50 Z" fill="#d8dde4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-110,-14 L-120,-60 L-90,-60 L-70,-20 Z" fill={COL.uaeRed} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-70 + i * 20} cy={-8} r={5} fill="#6fa8dc" />)}
  </g>
);

/** A suitcase on wheels. */
export const Suitcase: React.FC<P> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Limb a={[0, -70]} b={[0, -120]} color={INK} w={6} />
    <Block x={-34} y={-70} w={68} h={62} fill="#2f63c8" />
    <circle cx={-22} cy={-2} r={8} fill={INK} /><circle cx={22} cy={-2} r={8} fill={INK} />
  </g>
);

const props = { COL, NEAR, EMIRATES };
export default props;

/** A name tag centred on (x, y): the kit's Tag sized to its text (at least 48 px). */
export const NameTag: React.FC<{ x: number; y: number; text: string; size?: number; bg?: string; fg?: string; k?: number; hit?: number; out?: number; rot?: number }> = ({
  x, y, text, size = 50, bg = "#ffc43d", fg = INK, k = 1, hit, out, rot = -3,
}) => {
  const w = text.length * size * 0.68 + 44, h = size * 1.5;
  return <KitTag x={x - w / 2} y={y - h / 2} w={w} h={h} text={text} size={size} bg={bg} fg={fg} k={k} hit={hit} out={out} rot={rot} />;
};
