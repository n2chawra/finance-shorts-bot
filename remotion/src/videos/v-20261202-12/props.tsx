// Shared pieces for "Redraw every border by language and one island beats all of Europe" (device: erase and redraw).
// The channel's vintage political map (Mercator); a giant eraser that rubs the borders out; language groups that fuse
// into one colour with the borders between them gone; flags planted on named countries; speech bubbles; signs; a
// crack that splits a country; New Guinea shattering into tiny pieces.
import React, { useId } from "react";
import { Ball, Block, Glow, INK, Limb, Txt, rng } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SPANISH = ["Spain", "Mexico", "Guatemala", "Honduras", "El Salvador", "Nicaragua", "Costa Rica", "Panama", "Cuba", "Dominican Rep.", "Colombia",
  "Venezuela", "Ecuador", "Peru", "Bolivia", "Chile", "Argentina", "Uruguay", "Paraguay", "Puerto Rico"];
export const PORTUGUESE = ["Brazil", "Portugal", "Angola"];
export const ARABIC = ["Morocco", "Algeria", "Tunisia", "Libya", "Egypt", "Sudan", "Mauritania", "Saudi Arabia", "Yemen", "Oman", "United Arab Emirates", "Qatar",
  "Kuwait", "Iraq", "Syria", "Jordan", "Lebanon"];
export const ENGLISH = ["United Kingdom", "Ireland", "United States of America", "Australia", "New Zealand"];
export const SPANISH_C = "#f08a3c", PORT_C = "#3aa35b", ARAB_C = "#d9a441", MAND_C = "#d8463a", ENG_C = "#3f78c9";

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q], scale: a.scale * Math.pow(b.scale / a.scale, q) };
};
export const WORLD: Frame = { center: [12, 12], scale: 172 };
export const NG: Frame = { center: [143.5, -9.5], scale: 3300 };

const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** a colour between two hex colours */
export const blend = (a: string, b: string, k: number) => {
  const q = Math.max(0, Math.min(1, k));
  const A = hex(a), B = hex(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i]! - v) * q).toString(16).padStart(2, "0")).join("");
};

/** a language group fused: every country fills `color` at its own `k`, its border fading into the colour so the group
 * reads as one country; `flags` names the countries that show their flag */
export const fuse = (names: string[], color: string, k: (name: string) => number, flags: string[] = [], flagK = 1): Record<string, Fill> =>
  Object.fromEntries(names.map((n) => {
    const q = k(n);
    return [n, { fill: color, k: q, outline: blend("#4a3218", color, q), ...(flags.includes(n) && flagK > 0 ? { flag: n } : {}) }];
  }));

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; political?: number; border?: string; detail?: "110m" | "50m"; children?: React.ReactNode }> = ({ f, colors = {}, political = 0.5, border, detail, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={political} border={border} detail={detail ?? (f.scale > 900 ? "50m" : "110m")} colors={colors}>
    {children}
  </WorldMap>
);

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** a big pink eraser (screen space), tilted, rubbing back and forth */
export const Eraser: React.FC<{ x: number; y: number; s: number; t: number; k?: number; rub?: number }> = ({ x, y, s, t, k = 1, rub = 1 }) => {
  if (k <= 0) return null;
  const wob = Math.sin(t / 2.2) * 10 * rub;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x + wob} ${y}) rotate(-24)`}>
      <rect x={-s * 0.55 + 10} y={-s * 0.28 + 14} width={s * 1.1} height={s * 0.56} rx={s * 0.08} fill={INK} opacity={0.25} />
      <Block x={-s * 0.55} y={-s * 0.28} w={s * 0.62} h={s * 0.56} fill="#f29bb0" r={s * 0.08} />
      <Block x={s * 0.07} y={-s * 0.28} w={s * 0.48} h={s * 0.56} fill="#4b7fd1" r={s * 0.08} />
    </g>
  );
};

/** crumbs of eraser rubbing left behind */
export const Crumbs: React.FC<{ x: number; y: number; t: number; k: number }> = ({ x, y, t, k }) => {
  if (k <= 0) return null;
  const r = rng("crumbs");
  return <g opacity={k}>{Array.from({ length: 10 }, (_, i) => <Ball key={i} x={x - 120 + 240 * r()} y={y + 60 + 120 * r() + ((t + i * 7) % 30)} r={7 + 6 * r()} fill="#f29bb0" sw={2} shadow={false} />)}</g>;
};

/** a flag on a pole at (x, y), dropping in with `k` */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; w?: number }> = ({ x, y, flag, k, t, w = 110 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -160, top = y - w * 1.5 + drop, h = (w * 2) / 3;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Limb a={[x, y + drop]} b={[x, top]} w={9} color="#6b4a2a" sw={3} />
      <g transform={`translate(${x} ${top}) skewY(${Math.sin(t / 7) * 3}) translate(${-x} ${-top})`}>
        <FlagArt name={flag} x={x} y={top} w={w} h={h} />
        <rect x={x} y={top} width={w} height={h} fill="none" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

/** a speech bubble with three dots, popping with `k` */
export const Bubble: React.FC<{ x: number; y: number; s: number; k: number; t: number; color?: string }> = ({ x, y, s, k, t, color = "#ffffff" }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 9 + x) * 4}) scale(${q})`}>
      <path d={`M${-s * 0.5},${-s * 0.75} h${s} a${s * 0.15},${s * 0.15} 0 0 1 ${s * 0.15},${s * 0.15} v${s * 0.42} a${s * 0.15},${s * 0.15} 0 0 1 ${-s * 0.15},${s * 0.15} h${-s * 0.55} l${-s * 0.25},${s * 0.22} l${s * 0.05},${-s * 0.22} h${-s * 0.25} a${s * 0.15},${s * 0.15} 0 0 1 ${-s * 0.15},${-s * 0.15} v${-s * 0.42} a${s * 0.15},${s * 0.15} 0 0 1 ${s * 0.15},${-s * 0.15} Z`}
        fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-0.25, 0, 0.25].map((d, i) => <circle key={i} cx={s * d} cy={-s * 0.45} r={s * 0.07} fill={INK} />)}
    </g>
  );
};

/** a sign on a post (screen space); `k` drops it in */
export const Sign: React.FC<{ x: number; y: number; w: number; text: string; label?: string; k?: number; size?: number; bg?: string; fg?: string; pulse?: number }> = ({ x, y, w, text, label, k = 1, size = 64, bg = "#f4e6c4", fg = "#3a2a1a", pulse = 0 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140;
  const lh = label ? size * 0.85 : 0;
  const h = size * 1.6 + lh, top = y - 110 - h + drop;
  const s = 1 + 0.07 * pulse;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${top + h / 2}) scale(${s}) translate(${-x} ${-(top + h / 2)})`}>
      <Limb a={[x, y + drop]} b={[x, top + h]} w={14} color="#6b4a2a" sw={3} />
      <Block x={x - w / 2} y={top} w={w} h={h} fill={bg} r={14} />
      {label ? <Txt x={x} y={top + lh * 0.74} size={Math.round(size * 0.72)} fill="#7a5a3a">{label}</Txt> : null}
      <Txt x={x} y={top + lh + size * 1.12} size={size} fill={fg}>{text}</Txt>
    </g>
  );
};

/** a big language name written on the map */
export const Word: React.FC<{ x: number; y: number; text: string; k: number; color: string; size?: number }> = ({ x, y, text, k, color, size = 84 }) => {
  if (k <= 0) return null;
  const n = Math.max(1, Math.round(text.length * Math.min(1, k)));
  return (
    <g>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={color} stroke="#ffffff" strokeWidth={14} paintOrder="stroke" letterSpacing={4}>
        {text.slice(0, n)}
        <tspan fill="none" stroke="none">{text.slice(n)}</tspan>
      </text>
    </g>
  );
};

/** a dashed arc between two [lon, lat] points across the sea, drawn as `k` goes 0 → 1 */
export const Arc: React.FC<{ a: LL; b: LL; k: number; color: string; lift?: number }> = ({ a, b, k, color, lift = 0.35 }) => {
  const at = useAt();
  const p = at(a), q = at(b);
  if (!p || !q || k <= 0) return null;
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 - Math.hypot(q[0] - p[0], q[1] - p[1]) * lift;
  const d = `M${p[0]},${p[1]} Q${mx},${my} ${q[0]},${q[1]}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#ffffff" strokeWidth={16} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" opacity={0.7} />
      <path d={d} fill="none" stroke={color} strokeWidth={9} pathLength={1} strokeDasharray={`${Math.min(1, k)} 1`} strokeLinecap="round" />
    </g>
  );
};

/** a country split by a line of [lon, lat] points: the side above slides up in `north`, below slides down in `south` */
export const Split: React.FC<{ name: string; line: LL[]; k: number; gap: number; north: string; south: string; crack: number }> = ({ name, line, k, gap, north, south, crack }) => {
  const { path } = useMap();
  const at = useAt();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = country(name, "50m");
  const d = c ? path(c) : null;
  const xy = line.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (!d || xy.length < 2) return null;
  const top = `M${xy[0]![0] - 2000},-4000 L${xy[xy.length - 1]![0] + 2000},-4000 L${xy[xy.length - 1]![0] + 2000},${xy[xy.length - 1]![1]} ${xy.slice().reverse().map((p) => `L${p[0]},${p[1]}`).join(" ")} L${xy[0]![0] - 2000},${xy[0]![1]} Z`;
  const bot = `M${xy[0]![0] - 2000},6000 L${xy[xy.length - 1]![0] + 2000},6000 L${xy[xy.length - 1]![0] + 2000},${xy[xy.length - 1]![1]} ${xy.slice().reverse().map((p) => `L${p[0]},${p[1]}`).join(" ")} L${xy[0]![0] - 2000},${xy[0]![1]} Z`;
  const line2 = xy.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
  return (
    <g>
      <defs><clipPath id={`c${uid}`}><path d={d} /></clipPath><clipPath id={`t${uid}`}><path d={top} /></clipPath><clipPath id={`b${uid}`}><path d={bot} /></clipPath></defs>
      <g transform={`translate(0 ${-gap})`}><g clipPath={`url(#t${uid})`}><path d={d} fill={blend("#e8d4a2", north, k)} stroke={INK} strokeWidth={5} /></g></g>
      <g transform={`translate(0 ${gap})`}><g clipPath={`url(#b${uid})`}><path d={d} fill={blend("#e8d4a2", south, k)} stroke={INK} strokeWidth={5} /></g></g>
      {crack > 0 && gap < 2 ? <g clipPath={`url(#c${uid})`}><path d={line2} fill="none" stroke={INK} strokeWidth={8} pathLength={1} strokeDasharray={`${Math.min(1, crack)} 1`} strokeLinecap="round" /></g> : null}
    </g>
  );
};

/** a country cracked into tiny pieces: a jittered grid of cells clipped to its outline, each popping in its own colour
 * as `k` goes 0 → 1 (`n` cells across) */
export const Shards: React.FC<{ name: string; k: number; n: number; t: number; glow?: number }> = ({ name, k, n, t, glow = 0 }) => {
  const { path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = country(name, "50m");
  const d = c ? path(c) : null;
  if (!c || !d || k <= 0) return null;
  const [[x0, y0], [x1, y1]] = path.bounds(c);
  const cw = (x1 - x0) / n, rows = Math.ceil((y1 - y0) / cw);
  const r = rng(`shards${name}`);
  const pts: [number, number][][] = [];
  for (let j = 0; j <= rows; j++) {
    pts.push([]);
    for (let i = 0; i <= n; i++) pts[j]!.push([x0 + i * cw + (i && i < n ? (r() - 0.5) * cw * 0.7 : 0), y0 + j * cw + (j && j < rows ? (r() - 0.5) * cw * 0.7 : 0)]);
  }
  const cols = ["#e8453c", "#f2b134", "#3aa35b", "#3f78c9", "#8e44ad", "#1fa39a", "#f08a3c", "#d94f8a", "#9bc53d", "#5bc0eb"];
  const cells: React.ReactNode[] = [];
  let idx = 0;
  const order = rng(`order${name}`);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const a = pts[j]![i]!, b = pts[j]![i + 1]!, cc = pts[j + 1]![i + 1]!, dd = pts[j + 1]![i]!;
    const when = order();
    idx++;
    const q = Math.max(0, Math.min(1, (k - when * 0.8) / 0.2));
    if (q <= 0) continue;
    const mx = (a[0] + cc[0]) / 2, my = (a[1] + cc[1]) / 2;
    const s = 0.4 + 0.6 * q;
    cells.push(
      <path key={`${i}-${j}`} d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${cc[0]},${cc[1]} L${dd[0]},${dd[1]} Z`} fill={cols[(i * 7 + j * 3 + idx) % cols.length]!}
        stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(${mx} ${my}) scale(${s}) translate(${-mx} ${-my})`} opacity={0.92} />,
    );
  }
  return (
    <g>
      {glow > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={30} opacity={0.5 * glow * (0.8 + 0.2 * Math.sin(t / 6))} /> : null}
      <defs><clipPath id={`s${uid}`}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#s${uid})`}>{cells}</g>
      <path d={d} fill="none" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** a question mark badge */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow x={0} y={0} r={size * 0.8} color="#ffe08a" o={0.5} />
      <Ball x={0} y={0} r={size * 0.45} fill="#f2b134" />
      <text x={0} y={size * 0.17} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.55} textAnchor="middle" fill={INK}>?</text>
    </g>
  );
};

export default Map;
