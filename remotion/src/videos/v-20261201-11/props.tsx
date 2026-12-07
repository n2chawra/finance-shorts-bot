// Shared pieces for "Why is there a hole in the Sahara below sea level?" (device: zoom from space). North Africa on
// the channel's old map; the Qattara Depression as a dark hollow in Egypt's Western Desert (simplified outline, about
// its real area), the Mediterranean a short canal line to its north, and the things the story puts on that line.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt, shade } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";

export type LL = [number, number];
export const SEA = "#5f9fae", DARK = "#5a3b22", SALT = "#f3efe4", GOLD = "#f2b134", WATER = "#3f86a8";

/** the depression's rim (simplified), west to east along the north side, back along the south */
export const BASIN: LL[] = [[26.24, 29.87], [26.56, 30.15], [27.12, 30.31], [27.76, 30.39], [28.4, 30.47], [28.96, 30.23], [28.88, 29.95], [28.32, 29.75], [27.6, 29.51], [26.96, 29.43], [26.4, 29.55]];
export const LOW: LL = [27.35, 29.82];
export const MID: LL = [27.6, 29.95];
/** the canal route (simplified): the coast near El Alamein to the depression's north rim */
export const COAST: LL = [28.65, 30.9];
export const RIM: LL = [28.42, 30.47];
export const KUWAIT_HOME: LL = [47.6, 29.3];

const ONLY = ["Egypt", "Libya", "Sudan", "Chad", "Niger", "Algeria", "Tunisia", "Morocco", "W. Sahara", "Mauritania", "Mali", "Israel", "Palestine", "Jordan",
  "Saudi Arabia", "Lebanon", "Syria", "Iraq", "Kuwait", "Iran", "Turkey", "Cyprus", "Greece", "Italy", "Malta", "Eritrea", "Ethiopia", "S. Sudan", "Yemen",
  "Central African Rep.", "Nigeria", "Spain", "Portugal", "Albania", "Bulgaria", "Qatar", "United Arab Emirates", "Oman", "Bahrain"];

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixLL = (a: LL, b: LL, k: number): LL => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

/** a map centre that puts `ll` `up` pixels above the middle of the frame at map scale `scale` */
export const frameOn = (ll: LL, scale: number, up = 200): LL => [ll[0], ll[1] - up / (scale * 0.01745 * 1.155)];

export const Map: React.FC<{ center: LL; scale: number; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ center, scale, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={center} scale={scale} kind="flat" look="vintage" political={0.3} detail="50m" only={ONLY} colors={colors}>
    {children}
  </WorldMap>
);

const toD = (xy: [number, number][], close = true) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + (close ? " Z" : "");
export const useXY = (pts: LL[]) => {
  const at = useAt();
  return pts.map((p) => at(p)).filter((p): p is [number, number] => !!p);
};

/** The hollow: `k` darkens it in, `rings` draws its contour steps down to the floor, `trace` runs a light round
 * the rim, `damp` darkens the floor, `salt` scatters salt crust, `dry` 0..1 lightens it back */
export const Basin: React.FC<{ k?: number; rings?: number; trace?: number; damp?: number; salt?: number; glow?: number }> = ({ k = 1, rings = 1, trace = 0, damp = 0, salt = 0, glow = 0 }) => {
  const at = useAt();
  const rim = useXY(BASIN);
  const lo = at(LOW);
  if (rim.length < 3 || !lo || k <= 0) return null;
  const ring = (q: number) => rim.map((p) => [lo[0] + (p[0] - lo[0]) * q, lo[1] + (p[1] - lo[1]) * q] as [number, number]);
  const d = toD(rim);
  const len = rim.reduce((a, p, i) => a + Math.hypot(p[0] - rim[(i + 1) % rim.length]![0], p[1] - rim[(i + 1) % rim.length]![1]), 0);
  const steps = [0.78, 0.56, 0.34, 0.14];
  const flecks = Array.from({ length: 22 }, (_, i) => {
    const r = ring(0.2 + 0.6 * ((i * 37) % 11) / 11);
    const p = r[(i * 5) % r.length]!;
    return [mix(lo[0], p[0], 0.85), mix(lo[1], p[1], 0.85)] as [number, number];
  });
  return (
    <g opacity={Math.min(1, k * 1.5)}>
      {glow > 0 ? <path d={d} fill="none" stroke="#ffd08a" strokeOpacity={0.6 * glow} strokeWidth={46} strokeLinejoin="round" /> : null}
      <path d={d} fill={shade("#c99a5b", -0.15 * k)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {steps.map((q, i) => (i / steps.length < rings ? (
        <path key={i} d={toD(ring(q))} fill={shade("#b5834a", -0.12 * (i + 1) * k)} stroke={shade(DARK, 0.1)} strokeWidth={3} strokeOpacity={0.6} strokeLinejoin="round" />
      ) : null))}
      {damp > 0 ? <path d={toD(ring(0.4))} fill="#4a3424" opacity={0.75 * damp} /> : null}
      {salt > 0 ? flecks.map((p, i) => <ellipse key={i} cx={p[0]} cy={p[1]} rx={10 + (i % 3) * 5} ry={6} fill={SALT} opacity={Math.min(1, salt * 1.4 - i / 40)} />) : null}
      {trace > 0 ? <path d={d} fill="none" stroke="#fff3b0" strokeWidth={10} strokeLinejoin="round" strokeDasharray={`${len * Math.min(1, trace)} ${len}`} /> : null}
    </g>
  );
};

/** The lake inside the hollow, filling to `k` (spreads from the rim where the canal comes in) */
export const Lake: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  const rim = useXY(BASIN);
  const o = at(RIM);
  if (rim.length < 3 || !o || k <= 0) return null;
  const q = Math.min(1, k);
  const pts = rim.map((p, i) => {
    const w = 1 + 0.03 * Math.sin(t / 6 + i * 1.7);
    return [o[0] + (p[0] - o[0]) * q * w * 0.97, o[1] + (p[1] - o[1]) * q * w * 0.97] as [number, number];
  });
  const lo = at(LOW)!;
  return (
    <g>
      <path d={toD(pts)} fill={WATER} stroke="#f4fbfb" strokeWidth={8} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${lo[0] - 160 + i * 60 + 20 * Math.sin(t / 15 + i)},${lo[1] - 40 + i * 45} q30,-16 60,0 q30,-16 60,0`} fill="none" stroke="#e8f6f8" strokeWidth={5} strokeLinecap="round" opacity={0.7 * q} />
      ))}
    </g>
  );
};

/** wave marks drifting on the Mediterranean */
export const SeaWaves: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => {
  const at = useAt();
  const spots: LL[] = [[26.0, 31.9], [27.4, 32.3], [28.8, 31.6], [30.2, 32.1], [25.0, 32.6], [29.4, 32.8], [26.8, 33.2]];
  return (
    <g opacity={k}>
      {spots.map((s, i) => {
        const xy = at(s);
        if (!xy) return null;
        const dx = 14 * Math.sin(t / 18 + i);
        return <path key={i} d={`M${xy[0] - 40 + dx},${xy[1]} q20,-14 40,0 q20,-14 40,0`} fill="none" stroke="#e8f6f8" strokeWidth={6} strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
  );
};

/** A wooden sign on a post: a title and a big value (both ≥ 48 px), sliding up as `k` goes 0 → 1 */
export const Sign: React.FC<{ x: number; y: number; w: number; title: string; value: string; k: number; pulse?: number; tone?: string }> = ({ x, y, w, title, value, k, pulse = 0, tone = "#f4e6c4" }) => {
  if (k <= 0) return null;
  const s = 1 + 0.08 * pulse;
  const dy = (1 - Math.min(1, k)) * 60;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${y + dy}) scale(${s}) translate(${-x} ${-y})`}>
      <Limb a={[x, y + 90]} b={[x, y + 230]} w={16} color="#6b4a2a" sw={4} />
      <Block x={x - w / 2} y={y - 100} w={w} h={200} fill={tone} r={16} />
      <Txt x={x} y={y - 48} size={48} fill="#6b4a2a">{title}</Txt>
      <Txt x={x} y={y + 30} size={84} fill={INK}>{value}</Txt>
    </g>
  );
};

/** A small turbine on the canal bank: a hub on a post, three blades spinning */
export const Turbine: React.FC<{ x: number; y: number; s: number; spin: number; k: number; lit?: number }> = ({ x, y, s, spin, k, lit = 0 }) => {
  if (k <= 0) return null;
  const sc = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      {lit > 0 ? <Glow x={0} y={-s * 1.2} r={s * 1.4} color="#ffe36b" o={0.6 * lit} /> : null}
      <Limb a={[0, 0]} b={[0, -s * 1.2]} w={s * 0.14} color="#e9edf2" sw={4} />
      {[0, 120, 240].map((a) => (
        <g key={a} transform={`translate(0 ${-s * 1.2}) rotate(${a + spin})`}>
          <path d={`M0,0 C${s * 0.15},${-s * 0.2} ${s * 0.12},${-s * 0.7} 0,${-s * 0.85} C${-s * 0.08},${-s * 0.6} ${-s * 0.1},${-s * 0.2} 0,0 Z`} fill="#ffffff" stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <Ball x={0} y={-s * 1.2} r={s * 0.12} fill="#c9d3dd" sw={4} />
      {lit > 0 ? <path d={`M${s * 0.5},${-s * 1.6} l-24,46 h22 l-18,46 l46,-60 h-22 l18,-32 Z`} fill="#ffe36b" stroke={INK} strokeWidth={4} opacity={lit} /> : null}
    </g>
  );
};

/** A mushroom cloud rising from (x, y) as `k` goes 0 → 1, then thinning as `fade` goes 0 → 1 */
export const Cloud: React.FC<{ x: number; y: number; k: number; s?: number; fade?: number }> = ({ x, y, k, s = 1, fade = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const h = 70 * s * q;
  return (
    <g opacity={Math.max(0, 1 - fade)}>
      <Glow x={x} y={y} r={90 * s} color="#ffb347" o={0.7 * (1 - q * 0.6)} />
      <path d={`M${x - 16 * s},${y} L${x - 10 * s},${y - h} L${x + 10 * s},${y - h} L${x + 16 * s},${y} Z`} fill="#c9b49a" stroke={INK} strokeWidth={3} />
      <ellipse cx={x} cy={y - h} rx={(36 + 30 * q) * s} ry={(22 + 16 * q) * s} fill="#e7d7c1" stroke={INK} strokeWidth={4} />
      <ellipse cx={x} cy={y - h + 8 * s} rx={(30 + 20 * q) * s} ry={10 * s} fill="#d9c3a6" />
      <ellipse cx={x} cy={y + 4} rx={(40 + 30 * q) * s} ry={12 * s} fill="#d9c3a6" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** a black bomb marker with a yellow band and a tiny fin */
export const Bomb: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const dy = (1 - Math.min(1, k)) * -140;
  return (
    <g transform={`translate(${x} ${y + dy}) scale(${s})`}>
      <path d="M-10,-58 L10,-58 L16,-74 L-16,-74 Z" fill="#555" stroke={INK} strokeWidth={3} />
      <ellipse cx={0} cy={-30} rx={18} ry={30} fill="#2c2c34" stroke={INK} strokeWidth={4} />
      <rect x={-18} y={-36} width={36} height={9} fill={GOLD} />
    </g>
  );
};

/** points spaced along the canal from the coast (0) to the rim (1) */
export const along = (q: number): LL => mixLL(COAST, RIM, q);

export default Map;
