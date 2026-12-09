// Shared pieces for v-20261209-12 ("Same flag, one country: who gets swallowed?"): the map (Mercator, sea and
// sand), a flag on a pole, a chain link between two places, a tick, and a helper that stands things on [lon, lat].
import React from "react";
import { INK, STROKE } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Alive } from "../../flat/life";

export const SEA = "#3a7ea3";
export const LAND = "#e9dcc1";

export const Map: React.FC<{ w: number; h: number; center: [number, number]; scale: number; colors?: Record<string, Fill>; only?: string[]; children?: React.ReactNode }> = ({ w, h, center, scale, colors = {}, only, children }) => (
  <WorldMap kind="flat" w={w} h={h} center={center} scale={scale} lon0={center[0]} sea={SEA} land={LAND} political={0.35} colors={colors} only={only} detail={scale > 900 ? "50m" : "110m"}>
    {children}
  </WorldMap>
);

export const On: React.FC<{ at: [number, number]; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** A flag on a pole planted at (x, y) (the foot of the pole); `k` raises it, `hit` hops it, `flip` turns the cloth over (0 → 1). */
export const Pole: React.FC<{ name: string; x: number; y: number; w?: number; k?: number; hit?: number; out?: number; flip?: number; pole?: number }> = ({ name, x, y, w = 240, k = 1, hit, out, flip = 0, pole }) => {
  const h = (w * 2) / 3, ph = pole ?? h * 2.1;
  const sy = Math.cos(Math.PI * Math.min(1, Math.max(0, flip)));
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} seed={`pole${name}`} shadow={60}>
      <line x1={x} y1={y} x2={x} y2={y - ph} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - ph} stroke="#8a6a3a" strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={y - ph - 8} r={11} fill="#ffcf3a" stroke={INK} strokeWidth={4} />
      <g transform={`translate(0 ${y - ph + h / 2}) scale(1 ${Math.abs(sy) < 0.02 ? 0.02 : sy}) translate(0 ${-(y - ph + h / 2)})`}>
        <FlagArt name={name} x={x + 4} y={y - ph} w={w} h={h} k={k} />
        <rect x={x + 4} y={y - ph} width={w} height={h} fill="none" stroke={INK} strokeWidth={STROKE * 0.7} />
      </g>
    </Alive>
  );
};

/** A big tick that lands on its word. */
export const Tick: React.FC<{ x: number; y: number; k?: number; size?: number }> = ({ x, y, k = 1, size = 70 }) => (
  <Alive x={x} y={y} k={k} seed={`tick${x}${y}`} ring="#7be07b" ringR={size * 0.6}>
    <path d={`M ${x - size * 0.5} ${y} L ${x - size * 0.12} ${y + size * 0.38} L ${x + size * 0.55} ${y - size * 0.45}`} fill="none" stroke={INK} strokeWidth={size * 0.32} strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M ${x - size * 0.5} ${y} L ${x - size * 0.12} ${y + size * 0.38} L ${x + size * 0.55} ${y - size * 0.45}`} fill="none" stroke="#4cc26a" strokeWidth={size * 0.18} strokeLinecap="round" strokeLinejoin="round" />
  </Alive>
);

/** A chain drawn link by link from a to b (screen px) as k goes 0 → 1. */
export const Chain: React.FC<{ a: [number, number]; b: [number, number]; k: number; t: number }> = ({ a, b, k, t }) => {
  if (k <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const n = Math.floor((len / 46) * Math.min(1, k));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / (len / 46);
        const x = a[0] + dx * u, y = a[1] + dy * u + Math.sin(t / 8 + i) * 2;
        return <ellipse key={i} cx={x} cy={y} rx={26} ry={i % 2 ? 6 : 14} transform={`rotate(${ang} ${x} ${y})`} fill="none" stroke={INK} strokeWidth={11} />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / (len / 46);
        const x = a[0] + dx * u, y = a[1] + dy * u + Math.sin(t / 8 + i) * 2;
        return <ellipse key={`g${i}`} cx={x} cy={y} rx={26} ry={i % 2 ? 6 : 14} transform={`rotate(${ang} ${x} ${y})`} fill="none" stroke="#d8dde4" strokeWidth={5} />;
      })}
    </g>
  );
};

export function camMix(a: { center: [number, number]; scale: number }, b: { center: [number, number]; scale: number }, k: number) {
  const u = Math.max(0, Math.min(1, k));
  const e = u * u * (3 - 2 * u);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * e, a.center[1] + (b.center[1] - a.center[1]) * e] as [number, number],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * e),
  };
}

export const CHAD = "#002664", ROM = "#fcd116";
export const AFRO_EU = { center: [21, 29] as [number, number], scale: 1750 };

const props = { Map, On, Pole, Tick, Chain, camMix };
export default props;

/** The built-up Riviera round Monaco: small roofs on the land above the coast (seeded, never random), streets between. */
export const Rooftops: React.FC<{ k?: number; seed?: string; skip?: number }> = ({ k = 1, seed = "riv", skip = 0.35 }) => {
  const at = useAt();
  if (k <= 0) return null;
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 9973;
  const rnd = (i: number) => { const x = Math.sin(h * 0.37 + i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const out: React.ReactNode[] = [];
  let i = 0;
  for (let lon = 7.2; lon <= 7.66; lon += 0.0045) {
    for (let lat = 43.69; lat <= 43.86; lat += 0.0032) {
      i++;
      const coast = 43.69 + (lon - 7.27) * 0.35;
      if (lat < coast + 0.004 || rnd(i) < skip || (lon > 7.402 && lon < 7.442 && lat < 43.755)) continue;
      const xy = at([lon + (rnd(i + 7) - 0.5) * 0.003, lat + (rnd(i + 3) - 0.5) * 0.002]);
      if (!xy) continue;
      const w = 18 + rnd(i + 5) * 22, hh = 14 + rnd(i + 9) * 16;
      const roof = ["#d98a5f", "#e6b07a", "#c96f4f", "#f1e2c4", "#b9a48a"][Math.floor(rnd(i + 11) * 5)]!;
      out.push(<rect key={i} x={xy[0] - w / 2} y={xy[1] - hh / 2} width={w} height={hh} rx={3} fill={roof} stroke={INK} strokeWidth={2.5} opacity={Math.min(1, k)} />);
    }
  }
  return <g data-probe="skip">{out}</g>;
};
