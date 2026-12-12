// Shared pieces for v-20261212-12 ("Argentina's opposite side is China. Where does yours land?"): the plain political
// map, the camera easer that follows a country flipped to its antipode (flat/antipode.tsx), splash rings where it lands
// in the sea, a shovel and a question mark.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { Alive, Ring } from "../../flat/life";
import { antipodeAt } from "../../flat/antipode";

export const SEA = "#24506e";
export const FILL: Record<string, string> = {
  Argentina: "#74acdf", China: "#de2910", "United States of America": "#3c3b6e", Australia: "#012169", Canada: "#d52b1e",
  Indonesia: "#ce1126", Brazil: "#009c3b", Colombia: "#fcd116", "New Zealand": "#012169", Spain: "#c60b1e", Portugal: "#006600",
  India: "#ff9933", Pakistan: "#01411c", Mexico: "#006847", Japan: "#bc002d", Egypt: "#ce1126", "United Kingdom": "#012169", Antarctica: "#f4f8fb",
};

export const figOf = (p: SceneProps): Record<string, string> => (p.beat.params as { fig?: Record<string, string> }).fig ?? {};

/** The map, every country plain land unless `colors` paints it. */
export const GeoMap: React.FC<{ w: number; h: number; center: [number, number]; scale: number; colors?: Record<string, Fill>; sea?: string; children?: React.ReactNode }> = ({ w, h, center, scale, colors = {}, sea = SEA, children }) => (
  <WorldMap kind="flat" w={w} h={h} center={center} scale={scale} lon0={center[0]} sea={sea} detail={scale > 900 ? "50m" : "110m"} colors={colors}>
    {children}
  </WorldMap>
);

/** A symmetric ease (slow start, slow landing) for a flight across the map. */
export const inOut = (x: number): number => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const linear = (x: number): number => x;

/** Mix two #rrggbb colours, 0 → a, 1 → b. */
export function mixHex(a: string, b: string, k: number): string {
  const u = Math.max(0, Math.min(1, k));
  const ch = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * u).toString(16).padStart(2, "0")).join("");
}

/** A country's own fill with its flag, traced from `at`. */
export const flagged = (name: string, at: number, t: number, extra: Partial<Fill> = {}): Fill => ({
  fill: FILL[name] ?? "#d9483b", flag: name, k: 1, trace: Math.max(0, Math.min(1, (t - at) / 20)), ...extra,
});

/** Stand something on a place on the current map. */
export const On: React.FC<{ at: [number, number]; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** Ease a map camera between two framings; a longitude path is taken the short way round. */
export function camMix(a: { center: [number, number]; scale: number }, b: { center: [number, number]; scale: number }, k: number) {
  const u = Math.max(0, Math.min(1, k));
  const e = u * u * (3 - 2 * u);
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  let lon = a.center[0] + dl * e;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return {
    center: [lon, a.center[1] + (b.center[1] - a.center[1]) * e] as [number, number],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * e),
  };
}

/** The camera riding with a country's middle as it flips: `home` [lon, lat] → its antipode, at a fixed scale. */
export function followFlip(home: [number, number], k: number, scale: number, dy = 0) {
  const at = antipodeAt(home, k);
  return { center: [at[0], at[1] + dy] as [number, number], scale };
}

/**
 * A camera that hops with a country flipping to its antipode: its longitude turns 180° the same way the country does,
 * its latitude glides straight from home to the landing, and it pulls back to `far` half way (a hop, so the world never
 * whips past at a close scale) before settling at `land` scale. `k` is the flip's own 0..1.
 */
export function hopCam(home: [number, number], k: number, near: number, far: number, land = near, dy = 0) {
  const u = Math.max(0, Math.min(1, k));
  let lon = home[0] + 180 * u;
  if (lon > 180) lon -= 360;
  const lat = home[1] + (-home[1] - home[1]) * u + dy;
  const base = Math.exp(Math.log(near) + (Math.log(land) - Math.log(near)) * u);
  const dip = Math.sin(Math.PI * u);
  return { center: [lon, lat] as [number, number], scale: Math.exp(Math.log(base) + (Math.log(far) - Math.log(base)) * dip) };
}

/** Rings spreading on the sea where something lands, from frame `from`. */
export const Splash: React.FC<{ x: number; y: number; r: number; t: number; from: number; color?: string }> = ({ x, y, r, t, from, color = "#d6f3ff" }) => (
  <>
    {[0, 1, 2].map((i) => {
      if (t < from + i * 8) return null;
      const u = ((t - from - i * 8) % 32) / 32;
      return <Ring key={i} x={x} y={y} r={r * (0.7 + 0.8 * u)} k={1} color={color} width={6} glow={false} seed={`sp${i}${Math.round(x)}`} />;
    })}
  </>
);

/** A spade digging: it bites down on `hit`. */
export const Shovel: React.FC<{ x: number; y: number; k?: number; hit?: number; t: number }> = ({ x, y, k = 1, hit, t }) => {
  const dig = hit !== undefined && t >= hit ? Math.sin(Math.min(1, (t - hit) / 10) * Math.PI) * 30 : 0;
  return (
    <Alive x={x} y={y} k={k} hit={hit} seed="shovel" shadow={70}>
      <g transform={`translate(${x} ${y + dig}) rotate(-20)`}>
        <rect x={-9} y={-240} width={18} height={190} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={STROKE} />
        <rect x={-34} y={-262} width={68} height={22} rx={10} fill="#8a5a2b" stroke={INK} strokeWidth={STROKE} />
        <path d="M -50 -55 L 50 -55 L 44 20 Q 0 60 -44 20 Z" fill="#c9ced6" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      </g>
    </Alive>
  );
};

/** A big question mark that drops in and bobs. */
export const QMark: React.FC<{ x: number; y: number; size?: number; k?: number; hit?: number; out?: number; t: number }> = ({ x, y, size = 200, k = 1, hit, out, t }) => (
  <Alive x={x} y={y} k={k} hit={hit} out={out} seed="qmark" ring="#ffd84a" ringR={size * 0.5} shadow={size * 0.6}>
    <g transform={`translate(0 ${Math.sin(t / 9) * 8})`}>
      <text x={x + 6} y={y + 8} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={INK} opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={STROKE}>?</text>
    </g>
  </Alive>
);

export const HOME: Record<string, [number, number]> = {
  Pakistan: [69, 30], Argentina: [-64, -35], "United States of America": [-99, 39], Australia: [134, -25], Canada: [-100, 60], Indonesia: [118, -2],
  "New Zealand": [173, -41], India: [79, 22], Mexico: [-102, 23.5], Japan: [138, 36.5], Egypt: [30, 26.5], "United Kingdom": [-2, 54],
};

const props = { GeoMap, On, Splash, Shovel, QMark, camMix, followFlip, hopCam };
export default props;
