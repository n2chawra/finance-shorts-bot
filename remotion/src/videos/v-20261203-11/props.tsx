// Shared pieces for "How did two kingdoms become one Spain?" (device: timeline). The channel's vintage map of Iberia,
// the old kingdoms of 1469 drawn as simplified regions clipped to Spain's outline (Castile, Aragon with its islands,
// Granada, Navarre), Portugal as itself, Spain's flag that fills the outline, a year sign, and small figures on their spots.
import React from "react";
import { Ball, Block, Glow, INK, Limb, STROKE, Txt } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const RED = "#b8333a";
export const GOLD = "#e9b949";

export const MADRID: LL = [-3.7, 40.42];
export const VALLADOLID: LL = [-4.72, 41.65];
export const ZARAGOZA: LL = [-0.88, 41.65];
export const GRANADA: LL = [-3.6, 37.18];
export const PAMPLONA: LL = [-1.64, 42.81];
export const LISBON: LL = [-9.14, 38.72];
export const VALENCIA: LL = [-0.38, 39.47];
export const BARCELONA: LL = [2.17, 41.39];

export type KId = "castile" | "aragon" | "granada" | "navarre";

/** The kingdoms of 1469, simplified (maps simplified, as the description says): rings that run out into the sea,
 * clipped to Spain's outline. */
export const KINGDOMS: Record<KId, { ring: LL[]; color: string; label: string; at: LL }> = {
  castile: { ring: [[-10.5, 44.6], [-2.45, 44.6], [-2.45, 42.6], [-2.1, 42.3], [-1.85, 41.9], [-2.1, 41.4], [-1.7, 40.8], [-1.2, 40.0], [-1.5, 39.5], [-1.15, 38.9], [-1.0, 38.3], [-0.65, 37.9], [0.6, 37.9], [0.6, 36.9], [-1.62, 36.9], [-1.62, 37.4], [-2.3, 37.9], [-3.2, 37.75], [-4.2, 37.45], [-4.9, 37.0], [-5.45, 36.6], [-5.45, 35.5], [-10.5, 35.5]], color: RED, label: "CASTILE", at: [-4.4, 40.4] },
  aragon: { ring: [[-0.75, 43.0], [-0.75, 44.6], [5.0, 44.6], [5.0, 37.9], [-0.65, 37.9], [-1.0, 38.3], [-1.15, 38.9], [-1.5, 39.5], [-1.2, 40.0], [-1.7, 40.8], [-2.1, 41.4], [-1.85, 41.9], [-1.4, 42.1], [-1.0, 42.6]], color: GOLD, label: "ARAGON", at: [-0.4, 40.9] },
  granada: { ring: [[-5.45, 35.5], [-1.62, 35.5], [-1.62, 37.4], [-2.3, 37.9], [-3.2, 37.75], [-4.2, 37.45], [-4.9, 37.0], [-5.45, 36.6]], color: "#4f9a6a", label: "GRANADA", at: [-3.4, 37.0] },
  navarre: { ring: [[-2.45, 44.6], [-0.75, 44.6], [-0.75, 43.0], [-1.0, 42.6], [-1.4, 42.1], [-1.85, 41.9], [-2.1, 42.3], [-2.45, 42.6]], color: "#3f6fb5", label: "NAVARRE", at: [-1.65, 42.75] },
};
export const ORDER: KId[] = ["castile", "aragon", "granada", "navarre"];
/** the old border between Castile and Aragon, north to south */
export const SEAM: LL[] = [[-1.0, 42.6], [-1.4, 42.1], [-1.85, 41.9], [-2.1, 41.4], [-1.7, 40.8], [-1.2, 40.0], [-1.5, 39.5], [-1.15, 38.9], [-1.0, 38.3], [-0.72, 37.88]];

export const IBERIA: Frame = { center: [-3.6, 37.6], scale: 4100 };
export const NORTHF: Frame = { center: [-2.0, 41.6], scale: 8200 };
export const SOUTHF: Frame = { center: [-3.6, 36.6], scale: 8600 };
export const MIDF: Frame = { center: [-2.6, 39.8], scale: 6200 };

const NEAR = ["Spain", "Portugal", "France", "Andorra", "Morocco", "Algeria", "Italy", "Switzerland", "Tunisia", "Gibraltar"];

export const mix = (a: Frame, b: Frame, k: number): Frame => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} detail="50m" only={NEAR} colors={colors}>
    {children}
  </WorldMap>
);

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a: string, b: string, k: number): string => {
  const x = hex(a), y = hex(b), q = Math.max(0, Math.min(1, k));
  return "#" + x.map((v, i) => Math.round(v + (y[i]! - v) * q).toString(16).padStart(2, "0")).join("");
};

const ringPath = (at: (p: LL) => [number, number] | null, via: LL[], close = true) => {
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  return xy.length < 2 ? "" : xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");
};

/** Spain's outline as a path on the current map. */
const useSpain = (): string => {
  const { path } = useMap();
  const c = country("Spain", "50m");
  return c ? path(c as never) ?? "" : "";
};

export type KLook = { k?: number; to?: string; join?: number; lift?: number; trace?: number; glow?: number };

/** The old kingdoms. `st` gives each its look: `k` shows it, `to` + `join` blend it to another colour, `lift` raises
 * it, `trace` runs a bright line round it, `glow` lights it. `apart` pulls Castile and Aragon away from each other. */
export const Old: React.FC<{ st: Partial<Record<KId, KLook>>; apart?: number; seam?: number }> = ({ st, apart = 0, seam = 1 }) => {
  const at = useAt();
  const spain = useSpain();
  if (!spain) return null;
  const ids = ORDER.filter((id) => (st[id]?.k ?? 0) > 0);
  return (
    <g>
      <defs><clipPath id="es-clip"><path d={spain} /></clipPath></defs>
      {ids.map((id) => {
        const s = st[id]!, K = KINGDOMS[id];
        const dx = (id === "aragon" ? 1 : id === "castile" ? -1 : 0) * 26 * apart;
        const lift = (s.lift ?? 0) * 14;
        const d = ringPath(at, K.ring);
        const fill = blend(K.color, s.to ?? K.color, s.join ?? 0);
        return (
          <g key={id} transform={`translate(${dx},${-lift})`} opacity={Math.min(1, s.k ?? 0)}>
            {lift > 0 ? <g clipPath="url(#es-clip)" transform={`translate(0,${lift + 6})`}><path d={d} fill="#000" opacity={0.25} /></g> : null}
            <g clipPath="url(#es-clip)">
              <path d={d} fill={fill} />
              {s.glow ? <path d={d} fill="#fff6c8" opacity={0.35 * s.glow} /> : null}
              <path d={d} fill="none" stroke={INK} strokeWidth={5 * seam} strokeLinejoin="round" opacity={seam} />
              {s.trace ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={12} pathLength={1} strokeDasharray={`${Math.min(1, s.trace)} 1`} strokeLinejoin="round" strokeLinecap="round" /> : null}
            </g>
          </g>
        );
      })}
      <path d={spain} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" opacity={apart > 0.05 ? 0 : 1} />
    </g>
  );
};

/** The border between Castile and Aragon as a bright line drawn on with `k` (0..1), rubbed out from the north with `erase`. */
export const Seam: React.FC<{ k: number; erase?: number; color?: string; width?: number }> = ({ k, erase = 0, color = "#ffe08a", width = 12 }) => {
  const at = useAt();
  const d = ringPath(at, SEAM, false);
  if (!d || k <= 0) return null;
  const e = Math.min(1, Math.max(0, erase));
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 8} pathLength={1} strokeDasharray={`${Math.min(1, k) - e} 1`} strokeDashoffset={-e} strokeLinecap="round" strokeLinejoin="round" opacity={e >= 1 ? 0 : 1} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} pathLength={1} strokeDasharray={`${Math.min(1, k) - e} 1`} strokeDashoffset={-e} strokeLinecap="round" strokeLinejoin="round" opacity={e >= 1 ? 0 : 1} />
    </g>
  );
};

/** A point along the seam at `u` (0 north .. 1 south), for the eraser. */
export const seamAt = (u: number): LL => {
  const n = SEAM.length - 1, q = Math.max(0, Math.min(1, u)) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i;
  const a = SEAM[i]!, b = SEAM[i + 1]!;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};

/** Spain's flag filling Spain's outline at `k`. */
export const SpainFlag: React.FC<{ k: number; trace?: number }> = ({ k, trace = 0 }) => {
  const { path } = useMap();
  const c = country("Spain", "50m");
  if (!c || (k <= 0 && trace <= 0)) return null;
  const d = path(c as never) ?? "";
  const [[x0, y0], [x1, y1]] = path.bounds(c as never);
  const fw = Math.max(x1 - x0, (y1 - y0) * 1.5), fh = fw / 1.5;
  return (
    <g>
      <defs><clipPath id="es-flag"><path d={d} /></clipPath></defs>
      <g clipPath="url(#es-flag)" opacity={Math.min(1, k)}>
        <FlagArt name="Spain" x={(x0 + x1) / 2 - fw / 2} y={(y0 + y1) / 2 - fh / 2} w={fw} h={fh} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" opacity={Math.min(1, k)} />
      {trace > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={12} pathLength={1} strokeDasharray={`${Math.min(1, trace)} 1`} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** A royal figure on the map (their real head on our body; they never speak). */
export const Royal: React.FC<{ who: "isabella" | "ferdinand" | "philip-v"; x: number; y: number; s: number; armL?: [number, number]; armR?: [number, number]; step?: number; k?: number }> = ({ who, x, y, s, armL, armR, step = 0, k = 1 }) => {
  if (k <= 0) return null;
  const look = who === "isabella" ? { top: "#7a1f2b", pants: "#7a1f2b" } : who === "ferdinand" ? { top: "#c9a03a", pants: "#3a2a1a" } : { top: "#2a3a6b", pants: "#2a2a3a" };
  return (
    <g opacity={Math.min(1, k * 2)}>
      <Char x={x} y={y + Math.abs(Math.sin(step)) * -6} s={s * Math.min(1, 0.6 + 0.4 * k)} photo={who} top={look.top} pants={look.pants} outfit="suit" armL={armL} armR={armR} />
    </g>
  );
};

/** Two gold rings, dropping together with `k` and glowing with `glow`. */
export const Rings: React.FC<{ x: number; y: number; s: number; k: number; glow?: number }> = ({ x, y, s, k, glow = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), off = (1 - q) * s * 0.9;
  return (
    <g transform={`translate(${x},${y - (1 - q) * 60})`} opacity={Math.min(1, k * 2)}>
      <Glow x={0} y={0} r={s * 1.2} color="#ffe08a" o={0.3 + 0.4 * glow} />
      <circle cx={-s * 0.28 - off} cy={0} r={s * 0.42} fill="none" stroke={INK} strokeWidth={s * 0.16} />
      <circle cx={-s * 0.28 - off} cy={0} r={s * 0.42} fill="none" stroke="#f2b134" strokeWidth={s * 0.09} />
      <circle cx={s * 0.28 + off} cy={0} r={s * 0.42} fill="none" stroke={INK} strokeWidth={s * 0.16} />
      <circle cx={s * 0.28 + off} cy={0} r={s * 0.42} fill="none" stroke="#f2b134" strokeWidth={s * 0.09} />
    </g>
  );
};

/** A castle (Castile's sign), standing up with `k`. */
export const Castle: React.FC<{ x: number; y: number; s: number; k: number; color?: string }> = ({ x, y, s, k, color = "#e8c86a" }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const tower = (cx: number, h: number) => (
    <g key={cx}>
      <Block x={cx - s * 0.13} y={-h} w={s * 0.26} h={h} fill={color} r={2} sw={4} />
      {[-1, 0, 1].map((i) => <rect key={i} x={cx - s * 0.13 + (i + 1) * s * 0.09} y={-h - s * 0.07} width={s * 0.07} height={s * 0.07} fill={color} stroke={INK} strokeWidth={3} />)}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(1,${q})`}>
      <Block x={-s * 0.4} y={-s * 0.4} w={s * 0.8} h={s * 0.4} fill={color} r={2} sw={4} />
      {tower(-s * 0.32, s * 0.62)}{tower(0, s * 0.8)}{tower(s * 0.32, s * 0.62)}
      <path d={`M${-s * 0.09},0 v${-s * 0.2} a${s * 0.09},${s * 0.09} 0 0 1 ${s * 0.18},0 v${s * 0.2} Z`} fill="#3a2a1a" />
    </g>
  );
};

/** The Alhambra on its hill: red walls and towers, rising with `k`. */
export const Alhambra: React.FC<{ x: number; y: number; s: number; k: number; banner?: number; t?: number }> = ({ x, y, s, k, banner = 0, t = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(1,${q})`}>
      <path d={`M${-s * 0.75},0 Q0,${-s * 0.35} ${s * 0.75},0 Z`} fill="#8a9a5a" stroke={INK} strokeWidth={4} />
      <Block x={-s * 0.55} y={-s * 0.42} w={s * 1.1} h={s * 0.28} fill="#c87a4a" r={2} sw={4} />
      {[-0.5, -0.15, 0.25, 0.5].map((u, i) => <Block key={i} x={u * s - s * 0.08} y={-s * (0.62 + (i % 2) * 0.12)} w={s * 0.16} h={s * (0.3 + (i % 2) * 0.12)} fill="#b8663c" r={2} sw={4} />)}
      {banner > 0 ? (
        <g transform={`translate(${s * 0.25},${-s * 0.74})`}>
          <Limb a={[0, 0]} b={[0, -s * 0.55 * Math.min(1, banner)]} w={5} color="#6b4a2a" sw={2} />
          <g transform={`translate(2,${-s * 0.55 * Math.min(1, banner)}) skewY(${3 * Math.sin(t / 7)})`}><rect width={s * 0.4} height={s * 0.26} fill={RED} stroke={INK} strokeWidth={3} /><rect x={s * 0.2} width={s * 0.2} height={s * 0.26} fill={GOLD} stroke={INK} strokeWidth={3} /></g>
        </g>
      ) : null}
    </g>
  );
};

/** A banner on a pole in a kingdom's colours, planting with `k`. */
export const Banner: React.FC<{ x: number; y: number; s: number; k: number; colors: [string, string]; t: number; down?: number }> = ({ x, y, s, k, colors, t, down = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y - (1 - q) * 80}) rotate(${down * 70})`} opacity={Math.min(1, k * 2)}>
      <Limb a={[0, 0]} b={[0, -s]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(3,${-s}) skewY(${3 * Math.sin(t / 7)})`}>
        <rect width={s * 0.6} height={s * 0.4} fill={colors[0]} stroke={INK} strokeWidth={4} />
        <rect y={s * 0.13} width={s * 0.6} height={s * 0.14} fill={colors[1]} />
        <rect width={s * 0.6} height={s * 0.4} fill="none" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** A border post with a striped barrier that drops with `drop` (0 up .. 1 down). */
export const Post: React.FC<{ x: number; y: number; s: number; k: number; drop: number }> = ({ x, y, s, k, drop }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), a = -70 * (1 - Math.min(1, drop));
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <Block x={-s * 0.22} y={-s * 0.7} w={s * 0.44} h={s * 0.7} fill="#f4e6c4" r={4} sw={4} />
      <path d={`M${-s * 0.3},${-s * 0.7} L0,${-s * 0.95} L${s * 0.3},${-s * 0.7} Z`} fill={RED} stroke={INK} strokeWidth={4} />
      <g transform={`translate(${s * 0.22},${-s * 0.4}) rotate(${a})`}>
        <rect x={0} y={-s * 0.05} width={s * 1.1} height={s * 0.1} fill="#fff" stroke={INK} strokeWidth={3} />
        {[0.2, 0.55, 0.9].map((u) => <rect key={u} x={u * s} y={-s * 0.05} width={s * 0.15} height={s * 0.1} fill={RED} />)}
      </g>
    </g>
  );
};

/** A book of laws, dropping with `k`, torn in two with `tear`. */
export const LawBook: React.FC<{ x: number; y: number; s: number; k: number; tear?: number }> = ({ x, y, s, k, tear = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), tq = Math.min(1, tear);
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * tq * s * 0.25},${tq * tq * s * 0.6}) rotate(${side * tq * 25})`} opacity={1 - Math.max(0, tear - 1)}>
      <Block x={side < 0 ? -s * 0.5 : 0} y={-s * 0.35} w={s * 0.5} h={s * 0.7} fill="#7a2a2a" r={6} sw={4} />
      <Block x={side < 0 ? -s * 0.42 : s * 0.04} y={-s * 0.27} w={s * 0.38} h={s * 0.54} fill="#f4ecd8" r={2} sw={2} shadow={false} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={side < 0 ? -s * 0.36 : s * 0.1} y={-s * 0.18 + i * s * 0.1} width={s * 0.26} height={s * 0.025} fill="#8a7a6a" />)}
    </g>
  );
  return (
    <g transform={`translate(${x},${y - (1 - q) * 90})`} opacity={Math.min(1, k * 2)}>
      {half(-1)}{half(1)}
      {tear <= 0.05 ? <Txt x={0} y={-s * 0.45} size={Math.max(44, s * 0.2)} fill="#3a2a1a" weight={900}>LAWS</Txt> : null}
    </g>
  );
};

/** A stack of coins clinking down with `k`. */
export const Coins: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const n = Math.max(0, Math.min(5, Math.floor(k * 5.99)));
  return (
    <g transform={`translate(${x},${y})`}>
      {Array.from({ length: n }).map((_, i) => (
        <g key={i}><ellipse cx={0} cy={-i * s * 0.14} rx={s * 0.42} ry={s * 0.14} fill="#d9a43a" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={-i * s * 0.14 - s * 0.03} rx={s * 0.3} ry={s * 0.08} fill="#f2c94c" /></g>
      ))}
    </g>
  );
};

/** A small parliament hall with columns, standing up with `k`. */
export const Hall: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(1,${q})`}>
      <Block x={-s * 0.55} y={-s * 0.1} w={s * 1.1} h={s * 0.1} fill="#e8dcc0" r={2} sw={4} />
      {[-0.4, -0.13, 0.13, 0.4].map((u) => <Block key={u} x={u * s - s * 0.06} y={-s * 0.55} w={s * 0.12} h={s * 0.45} fill="#f4ecd8" r={2} sw={3} shadow={false} />)}
      <path d={`M${-s * 0.6},${-s * 0.55} L0,${-s * 0.85} L${s * 0.6},${-s * 0.55} Z`} fill="#e8dcc0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

/** A snowy mountain peak, rising with `k`. */
export const Peak: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(1,${q})`}>
      <path d={`M${-s * 0.6},0 L0,${-s} L${s * 0.6},0 Z`} fill="#8a7a6a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${-s * 0.2},${-s * 0.67} L0,${-s} L${s * 0.2},${-s * 0.67} L${s * 0.07},${-s * 0.6} L${-s * 0.05},${-s * 0.7} Z`} fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** A puff of battle smoke growing with `k`. */
export const Smoke: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y - q * s * 0.3 - (t % 60) * 0.3})`} opacity={0.75 * q}>
      {[[-0.3, 0, 0.35], [0.1, -0.15, 0.45], [0.4, 0.05, 0.3]].map(([u, v, r], i) => <circle key={i} cx={u! * s} cy={v! * s} r={r! * s * q} fill="#e8e4dc" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};

/** An empty throne with a crown on it. */
export const Throne: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <Glow x={0} y={-s * 0.6} r={s} color="#ffe08a" o={0.35} />
      <Block x={-s * 0.35} y={-s * 1.2} w={s * 0.7} h={s * 0.8} fill="#7a1f2b" r={10} sw={4} />
      <Block x={-s * 0.45} y={-s * 0.45} w={s * 0.9} h={s * 0.18} fill="#c9a03a" r={4} sw={4} />
      <Limb a={[-s * 0.38, -s * 0.28]} b={[-s * 0.38, 0]} w={s * 0.08} color="#c9a03a" sw={3} />
      <Limb a={[s * 0.38, -s * 0.28]} b={[s * 0.38, 0]} w={s * 0.08} color="#c9a03a" sw={3} />
    </g>
  );
};

/** An eraser rubbing along (a pink block with a sleeve). */
export const Eraser: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x + Math.sin(t / 2) * 8},${y}) rotate(-25)`} opacity={Math.min(1, k * 3)}>
      <Block x={-s * 0.3} y={-s * 0.5} w={s * 0.6} h={s * 0.32} fill="#f2a0b0" r={8} sw={4} />
      <Block x={-s * 0.3} y={-s * 0.9} w={s * 0.6} h={s * 0.42} fill="#3f6fb5" r={6} sw={4} />
    </g>
  );
};

/** The year sign hanging at the top of the frame (outside the camera), flipping on `flip`. */
export const YearSign: React.FC<{ text: string; k?: number; flip?: number; label?: string }> = ({ text, k = 1, flip = 0, label = "YEAR" }) => {
  if (k <= 0) return null;
  const x = 620, y = 250, w = 300, h = 170;
  const sy = Math.abs(Math.cos(flip * Math.PI));
  return (
    <g transform={`translate(${x + w / 2},${y - 40 + 40 * Math.min(1, k)})`} opacity={Math.min(1, k)}>
      <Limb a={[-w * 0.3, -70]} b={[-w * 0.3, 0]} w={6} color="#6b4a2a" sw={2} />
      <Limb a={[w * 0.3, -70]} b={[w * 0.3, 0]} w={6} color="#6b4a2a" sw={2} />
      <g transform={`scale(1,${Math.max(0.05, sy)})`}>
        <Block x={-w / 2} y={0} w={w} h={h} fill="#f4e6c4" r={14} />
        <Txt x={0} y={42} size={30} fill="#7a5a32" weight={800} deco>{label}</Txt>
        <Txt x={0} y={110} size={84} fill="#3a2a1a" weight={900}>{text}</Txt>
      </g>
    </g>
  );
};

/** A small soldier (a dot-sized figure for the map), coat `coat`, hat `hat`, marching with `step`. */
export const Soldier: React.FC<{ x: number; y: number; s: number; coat: string; hat?: string; step?: number; face?: -1 | 1 }> = ({ x, y, s, coat, hat = INK, step = 0, face = 1 }) => {
  const sw = Math.sin(step) * s * 0.14;
  return (
    <g transform={`translate(${x},${y}) scale(${face},1)`}>
      <Limb a={[0, -s * 0.45]} b={[-sw, 0]} w={s * 0.13} color="#2a2a3a" sw={2} />
      <Limb a={[0, -s * 0.45]} b={[sw, 0]} w={s * 0.13} color="#2a2a3a" sw={2} />
      <Block x={-s * 0.2} y={-s * 1.0} w={s * 0.4} h={s * 0.6} fill={coat} r={s * 0.1} sw={3} />
      <Limb a={[s * 0.15, -s * 0.85]} b={[s * 0.3, -s * 1.45]} w={s * 0.05} color="#5a4a3a" sw={2} />
      <Ball x={0} y={-s * 1.2} r={s * 0.18} fill="#e0b48a" sw={3} shadow={false} />
      <rect x={-s * 0.18} y={-s * 1.48} width={s * 0.36} height={s * 0.2} rx={s * 0.05} fill={hat} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A crown, popping in with `k`. */
export const Crown: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <Glow x={0} y={-s * 0.3} r={s * 0.9} color="#ffe08a" o={0.4} />
      <path d={`M${-s * 0.5},0 L${-s * 0.5},${-s * 0.55} L${-s * 0.25},${-s * 0.3} L0,${-s * 0.7} L${s * 0.25},${-s * 0.3} L${s * 0.5},${-s * 0.55} L${s * 0.5},0 Z`} fill="#f2b134" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-0.5, 0, 0.5].map((u) => <circle key={u} cx={u * s} cy={u === 0 ? -s * 0.72 : -s * 0.57} r={s * 0.07} fill="#c8102e" stroke={INK} strokeWidth={2} />)}
    </g>
  );
};

/** A tally board on a post: a big figure. */
export const Tally: React.FC<{ x: number; y: number; label: string; value: string; k: number; pulse?: number }> = ({ x, y, label, value, k, pulse = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * (1 + 0.08 * pulse);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <Limb a={[0, 0]} b={[0, 200]} w={14} color="#6b4a2a" sw={3} />
      <Block x={-190} y={-200} w={380} h={210} fill="#f4e6c4" r={16} />
      <Txt x={0} y={-150} size={44} fill="#7a5a32" weight={800}>{label}</Txt>
      <Txt x={0} y={-50} size={120} fill="#3a2a1a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A gold star (the capital), stamping in with `k`. */
export const Star: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  const q = k < 1 ? 1.6 - 0.6 * k : 1;
  const d = Array.from({ length: 10 }).map((_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ") + " Z";
  return (
    <g transform={`translate(${x},${y}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Glow x={0} y={0} r={r * 1.8} color="#ffe08a" o={0.5} />
      <path d={d} fill="#f2b134" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** A question mark sign, popping on `k`. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Ball x={0} y={0} r={size * 0.45} fill="#f2b134" />
      <text x={0} y={size * 0.17} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.55} textAnchor="middle" fill={INK}>?</text>
    </g>
  );
};

/** A flag on a pole, waving with `t`. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; s?: number; lower?: number }> = ({ x, y, flag, k, t, s = 1, lower = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const fy = -150 * s + 95 * s * lower;
  return (
    <g transform={`translate(${x},${y}) scale(${q * s})`}>
      <Limb a={[0, 0]} b={[0, -160]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(4,${fy / s}) skewY(${3 * Math.sin(t / 7)})`}>
        <FlagArt name={flag} x={0} y={0} w={96} h={64} />
      </g>
    </g>
  );
};

/** A broken sword falling onto the map. */
export const Sword: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -120;
  return (
    <g transform={`translate(${x},${y + drop}) rotate(-30)`}>
      <Limb a={[0, -s * 0.15]} b={[0, -s * 0.6]} w={s * 0.1} color="#d9d9e0" sw={3} />
      <Limb a={[s * 0.12, -s * 0.72]} b={[s * 0.2, -s * 1.0]} w={s * 0.1} color="#d9d9e0" sw={3} />
      <Limb a={[-s * 0.2, -s * 0.12]} b={[s * 0.2, -s * 0.12]} w={s * 0.08} color="#c9a03a" sw={3} />
      <Limb a={[0, -s * 0.1]} b={[0, s * 0.15]} w={s * 0.08} color="#6b4a2a" sw={3} />
    </g>
  );
};

export default Map;
