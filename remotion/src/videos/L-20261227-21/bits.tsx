// bits: this video's own small things, shared by its places (the Blackbird followed nose to tail). A question mark, a
// tick, a measuring line, a dial, a skin overlay for the plane (titanium silver, heat red, a bright outline), the route
// board, a work light, a stand, a bike pump and a kitchen oven. Geometry only: no figures here (they come from params.fig).
import React from "react";
import { BB, glow, mat, paintedMetal, steel, TECH, xray, type V3 } from "../../three/index";
import { q } from "./kit";

type Group = React.JSX.IntrinsicElements["group"];

export const HOT = "#ff8a3d";
export const AMBER = "#ffb340";
export const CYAN = "#38e1ff";
export const RED = "#ff4a3d";
export const GREEN = "#5ee08a";
export const MET = { metalness: 0.25, roughness: 0.6, envMapIntensity: 0.25 };

/** A see-through tint for a big volume, as a mesh child. */
export const Tint: React.FC<{ c: string; o: number }> = ({ c, o }) => <meshBasicMaterial color={c} transparent opacity={q(o)} depthWrite={false} toneMapped={false} />;

/** A glowing question mark, upright facing +z, rising and growing with k. */
export const QMark: React.FC<Group & { k: number; s?: number; color?: string }> = ({ k, s = 1, color = TECH.amber, ...g }) => (k <= 0.02 ? null : (
  <group {...g} scale={q(k) * s}>
    <mesh position={[0, 0.25, 0]} rotation-z={-0.5} material={glow(color, 1)}><torusGeometry args={[0.35, 0.08, 8, 24, Math.PI * 1.35]} /></mesh>
    <mesh position={[0.02, -0.28, 0]} material={glow(color, 1)}><boxGeometry args={[0.14, 0.34, 0.1]} /></mesh>
    <mesh position={[0.02, -0.68, 0]} material={glow(color, 1)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
  </group>
));

/** A green tick that draws on with k. */
export const Tick: React.FC<Group & { k: number; s?: number }> = ({ k, s = 1, ...g }) => (k <= 0.02 ? null : (
  <group {...g} scale={s}>
    <mesh position={[-0.22, -0.05, 0]} rotation-z={-0.8} material={glow(GREEN, 1)}><boxGeometry args={[0.45 * Math.min(1, k * 2), 0.12, 0.06]} /></mesh>
    {k > 0.5 && <mesh position={[0.18, 0.2, 0]} rotation-z={0.9} material={glow(GREEN, 1)}><boxGeometry args={[0.9 * (k - 0.5) * 2, 0.12, 0.06]} /></mesh>}
  </group>
));

/** A glowing rod a→b, drawn on to share k from a. */
export const Rod: React.FC<{ a: V3; b: V3; k?: number; r?: number; color?: string; o?: number }> = ({ a, b, k = 1, r = 0.03, color = CYAN, o = 1 }) => {
  const kk = q(k, 40);
  if (kk <= 0.01 || o <= 0.01) return null;
  const e: V3 = [a[0] + (b[0] - a[0]) * kk, a[1] + (b[1] - a[1]) * kk, a[2] + (b[2] - a[2]) * kk];
  const d: V3 = [e[0] - a[0], e[1] - a[1], e[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  if (L < 1e-4) return null;
  const th = Math.acos(Math.max(-1, Math.min(1, d[1] / L)));
  const ph = Math.atan2(d[0], d[2]);
  return (
    <mesh position={[(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2]} rotation={[th, ph, 0, "YXZ"]} material={glow(color, q(o))}>
      <cylinderGeometry args={[r, r, L, 8, 1, true]} />
    </mesh>
  );
};

/** A measuring line a→b with an end post at each end, drawing on with k. */
export const DimLine: React.FC<{ a: V3; b: V3; k: number; color?: string; o?: number; post?: number }> = ({ a, b, k, color = TECH.amber, o = 1, post = 0.35 }) => (k <= 0.02 ? null : (
  <group>
    <Rod a={a} b={b} k={k} r={0.035} color={color} o={o} />
    <mesh position={[a[0], a[1] + post / 2, a[2]]} material={glow(color, q(o))}><boxGeometry args={[0.05, post, 0.05]} /></mesh>
    {k > 0.97 && <mesh position={[b[0], b[1] + post / 2, b[2]]} material={glow(color, q(o))}><boxGeometry args={[0.05, post, 0.05]} /></mesh>}
  </group>
));

/** A round dial facing +z; the needle sweeps 270 degrees with k. `k2` adds a second, amber needle. */
export const Dial: React.FC<Group & { k: number; k2?: number; r?: number; color?: string; lit?: number }> = ({ k, k2, r = 0.8, color = TECH.amber, lit = 1, ...g }) => {
  const a0 = -Math.PI * 0.75;
  const ang = (v: number) => a0 + Math.PI * 1.5 * Math.max(0, Math.min(1, v));
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#0b1020")}><cylinderGeometry args={[r, r, 0.08, 40]} /></mesh>
      <mesh position={[0, 0, 0.045]} material={glow(color, q(0.4 + 0.6 * lit))}><ringGeometry args={[r * 0.9, r, 48]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const t = a0 + (Math.PI * 1.5 * i) / 10;
        return <mesh key={i} position={[Math.sin(t) * r * 0.76, Math.cos(t) * r * 0.76, 0.05]} rotation-z={-t} material={glow(TECH.white, 0.7)}><boxGeometry args={[r * 0.04, r * 0.12, 0.01]} /></mesh>;
      })}
      <group position={[0, 0, 0.07]} rotation-z={-ang(k)}>
        <mesh position={[0, r * 0.34, 0]} material={glow(RED, 1)}><boxGeometry args={[r * 0.06, r * 0.68, 0.02]} /></mesh>
      </group>
      {k2 !== undefined && k2 > 0.01 && (
        <group position={[0, 0, 0.075]} rotation-z={-ang(k2)}>
          <mesh position={[0, r * 0.28, 0]} material={glow(AMBER, 1)}><boxGeometry args={[r * 0.05, r * 0.56, 0.02]} /></mesh>
        </group>
      )}
      <mesh position={[0, 0, 0.08]} material={glow(TECH.white, 1)}><sphereGeometry args={[r * 0.07, 10, 8]} /></mesh>
    </group>
  );
};

type Mat = ReturnType<typeof glow>;
/** The plane's wing half (the Blackbird kit's outline, x forward, z out along the span) as a flat fan of triangles. */
const WING: [number, number][] = [[1.4, 0.3], [-3.9, 3.25], [-4.4, 3.4], [-4.9, 3.3], [-5.5, 0.9], [-5.7, 0.3]];
const WingSheet: React.FC<{ m: Mat; side: 1 | -1; y?: number }> = ({ m, side, y = 0.045 }) => {
  const arr = React.useMemo(() => {
    const pts: number[] = [];
    for (let i = 1; i < WING.length - 1; i++) for (const j of [0, i, i + 1]) pts.push(WING[j]![0], 0, WING[j]![1]);
    return new Float32Array(pts);
  }, []);
  const nrm = React.useMemo(() => { const n = new Float32Array(arr.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; return n; }, [arr]);
  return (
    <group scale={[1, 1, side]} position={[0, y, 0]}>
      <mesh material={m}><bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /><bufferAttribute attach="attributes-normal" args={[nrm, 3]} /></bufferGeometry></mesh>
    </group>
  );
};

/** An overlay over the kit's Blackbird (same frame: nose +x, wing in y = 0): a colour laid on its skin. `o` 0..1;
 * `from`/`to` limit it along x (a glow that spreads from the nose back). */
export const SkinCoat: React.FC<{ color: string; o: number; from?: number; to?: number; glowing?: boolean }> = ({ color, o, from = BB.nose, to = BB.tail - 1, glowing = true }) => {
  if (o <= 0.02) return null;
  const m = glowing ? xray(color, q(o)) : mat("glossy", color, { transparent: true, opacity: q(o) });
  const x0 = Math.min(from, to), x1 = Math.max(from, to);
  const R = BB.r * 1.06;
  const bx0 = Math.max(x0, -5.8), bx1 = Math.min(x1, 3.2);
  return (
    <group>
      {bx1 > bx0 && <mesh position={[(bx0 + bx1) / 2, 0.05, 0]} rotation-z={Math.PI / 2} material={m}><cylinderGeometry args={[R, R, bx1 - bx0, 28, 1, true]} /></mesh>}
      {x1 > 3.2 && <mesh position={[3.2 + (Math.min(x1, BB.nose) - 3.2) / 2, 0.05, 0]} rotation-z={-Math.PI / 2} material={m}><cylinderGeometry args={[0.02, R, Math.min(x1, BB.nose) - 3.2, 28, 1, true]} /></mesh>}
      {x0 < 1.4 && [1, -1].map((s) => <WingSheet key={s} m={m as Mat} side={s as 1 | -1} />)}
      {x0 < 1.4 && [1, -1].map((s) => <mesh key={`p${s}`} position={[BB.lipX - 3, 0.02, s * BB.podZ]} rotation-z={Math.PI / 2} material={m}><cylinderGeometry args={[0.43, 0.43, 6.2, 24, 1, true]} /></mesh>)}
    </group>
  );
};

/** A bright outline running along the plane's centreline, chines and wing edges, drawn on with k (nose first). */
export const BirdOutline: React.FC<{ k: number; color?: string; parts?: ("body" | "chine" | "wing" | "pods")[] }> = ({ k, color = CYAN, parts = ["body", "chine", "wing", "pods"] }) => {
  if (k <= 0.02) return null;
  const y = 0.12;
  const segs: [V3, V3][] = [];
  if (parts.includes("body")) segs.push([[BB.nose, 0.1, 0], [BB.tail - 0.6, 0.1, 0]]);
  if (parts.includes("chine")) for (const s of [1, -1]) segs.push([[BB.nose - 0.3, y, 0.02 * s], [1.4, y, 0.9 * s]]);
  if (parts.includes("wing")) for (const s of [1, -1]) { segs.push([[1.4, y, 0.3 * s], [-3.9, y, 3.25 * s]]); segs.push([[-3.9, y, 3.25 * s], [-5.5, y, 0.9 * s]]); }
  if (parts.includes("pods")) for (const s of [1, -1]) segs.push([[BB.lipX + 0.6, 0.45, BB.podZ * s], [BB.lipX - 6.2, 0.45, BB.podZ * s]]);
  return <group>{segs.map(([a, b], i) => <Rod key={i} a={a} b={b} k={Math.min(1, k * 1.2)} r={0.03} color={color} />)}</group>;
};

/** The route board: dark plate with `n` slots; slot i shows when shown[i] > 0. The words come from Words (labels). */
export const RouteBoard: React.FC<Group & { shown: number[]; w?: number; h?: number }> = ({ shown, w = 7.2, h = 4.4, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0, -0.08]} material={mat("brushed", "#151a24", MET)}><boxGeometry args={[w, h, 0.1]} /></mesh>
    <mesh position={[0, h / 2 + 0.05, -0.05]} material={glow(CYAN, 0.9)}><boxGeometry args={[w, 0.06, 0.02]} /></mesh>
    {shown.map((s, i) => (s <= 0.02 ? null : (
      <group key={i} position={[-w / 2 + 0.5, h / 2 - 0.55 - i * ((h - 0.6) / shown.length), 0]}>
        <mesh material={glow(i === shown.length - 1 ? AMBER : CYAN, q(s))}><circleGeometry args={[0.16, 20]} /></mesh>
      </group>
    )))}
  </group>
);

/** A hangar work light: a lamp head on a cable that glows with k. */
export const WorkLight: React.FC<Group & { k: number }> = ({ k, ...g }) => (
  <group {...g}>
    <mesh position={[0, 1.4, 0]} material={steel("#55606e")}><cylinderGeometry args={[0.02, 0.02, 2.8, 6]} /></mesh>
    <mesh rotation-x={Math.PI} material={mat("brushed", "#2c333d", MET)}><coneGeometry args={[0.55, 0.4, 20, 1, true]} /></mesh>
    <mesh position={[0, -0.12, 0]} rotation-x={Math.PI / 2} material={glow("#fff1d6", q(0.15 + 0.85 * k))}><circleGeometry args={[0.45, 20]} /></mesh>
  </group>
);

/** A jack stand under the plane, from the floor (y = 0) up to `h`. */
export const JackStand: React.FC<Group & { h: number }> = ({ h, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.06, 0]} material={paintedMetal("#c9a227")}><cylinderGeometry args={[0.45, 0.55, 0.12, 20]} /></mesh>
    <mesh position={[0, h / 2, 0]} material={paintedMetal("#d8b232")}><cylinderGeometry args={[0.09, 0.14, h, 12]} /></mesh>
    <mesh position={[0, h, 0]} material={steel("#8c949e")}><boxGeometry args={[0.4, 0.06, 0.4]} /></mesh>
  </group>
);

/** A bike pump standing on the floor: barrel, handle pushed down by `push` 0..1, barrel glowing warm with `hot`. */
export const BikePump: React.FC<Group & { push: number; hot: number }> = ({ push, hot, ...g }) => (
  <group {...g}>
    <mesh position={[0, 0.05, 0]} material={mat("brushed", "#30353e", MET)}><boxGeometry args={[1.1, 0.1, 0.4]} /></mesh>
    <mesh position={[0, 1.0, 0]} material={hot > 0.04 ? mat("brushed", "#b0472c", { emissive: HOT, emissiveIntensity: q(hot * 0.8) }) : paintedMetal("#c23b2b")}><cylinderGeometry args={[0.16, 0.16, 1.8, 20]} /></mesh>
    <group position={[0, 2.1 - 0.8 * push, 0]}>
      <mesh position={[0, -0.3, 0]} material={steel("#c6ccd4")}><cylinderGeometry args={[0.04, 0.04, 0.8, 8]} /></mesh>
      <mesh rotation-z={Math.PI / 2} material={paintedMetal("#22252b")}><cylinderGeometry args={[0.08, 0.08, 0.9, 12]} /></mesh>
    </group>
    <mesh position={[0.35, 0.35, 0]} rotation-z={0.9} material={paintedMetal("#22252b")}><torusGeometry args={[0.3, 0.03, 6, 20, Math.PI]} /></mesh>
  </group>
);

/** A kitchen oven: a box with a window that glows with `glowK` and a knob turned by `knob` 0..1. */
export const Oven: React.FC<Group & { glowK: number; knob: number }> = ({ glowK, knob, ...g }) => (
  <group {...g}>
    <mesh position={[0, 1.1, 0]} material={mat("glossy", "#d9dde3")}><boxGeometry args={[2.0, 2.2, 1.6]} /></mesh>
    <mesh position={[0, 1.0, 0.81]} material={mat("glossy", "#101318")}><boxGeometry args={[1.5, 1.1, 0.02]} /></mesh>
    <mesh position={[0, 1.0, 0.83]} material={glow(HOT, q(0.15 + 0.6 * glowK))}><planeGeometry args={[1.3, 0.9]} /></mesh>
    <mesh position={[0, 1.75, 0.83]} material={steel("#9aa2ac")}><boxGeometry args={[1.4, 0.06, 0.04]} /></mesh>
    {[-0.5, 0, 0.5].map((x, i) => (
      <group key={i} position={[x, 2.0, 0.82]} rotation-z={i === 1 ? -knob * Math.PI * 1.4 : 0}>
        <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#2a2e36")}><cylinderGeometry args={[0.1, 0.1, 0.06, 16]} /></mesh>
        <mesh position={[0, 0.06, 0.035]} material={glow(TECH.white, 0.9)}><boxGeometry args={[0.02, 0.08, 0.01]} /></mesh>
      </group>
    ))}
  </group>
);

/** Air lines streaming along +x past y = 0 (a few rods sliding along), bent outward round a body of radius `bulge`
 * near x = `at`, red when `red`. */
export const AirLines: React.FC<{ f: number; k: number; x0: number; x1: number; n?: number; bulge?: number; at?: number; red?: number; z?: number; spread?: number }> = ({ f, k, x0, x1, n = 9, bulge = 0, at = 0, red = 0, z = 0, spread = 1.6 }) => {
  if (k <= 0.02) return null;
  const L = x1 - x0;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const y0 = (i / (n - 1) - 0.5) * 2 * spread;
        const segs = 14;
        return Array.from({ length: segs }, (_, j) => {
          const u = (((j / segs) + f * 0.02) % 1);
          const x = x0 + u * L;
          const near = Math.exp(-((x - at) ** 2) / 1.2);
          const y = y0 + Math.sign(y0 || 1) * bulge * near * (1 - Math.min(1, Math.abs(y0) / (spread * 1.2)));
          const c = red > 0.3 && near > 0.3 ? RED : "#cfe8ff";
          return <mesh key={`${i}-${j}`} position={[x, y, z]} material={glow(c, q(k * 0.8))}><boxGeometry args={[L / segs * 0.45, 0.025, 0.025]} /></mesh>;
        });
      })}
    </group>
  );
};

/** Drops falling from `at` (fuel), `t` frames since the start; `n` drops. */
export const Drops: React.FC<{ at: V3; t: number; n?: number; h?: number; color?: string }> = ({ at, t, n = 6, h = 3, color = AMBER }) => (t < 0 ? null : (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const u = ((t / 26 + i / n) % 1);
      return <mesh key={i} position={[at[0] + (i % 3 - 1) * 0.25, at[1] - u * h, at[2]]} scale={[1, 1.5, 1]} material={glow(color, q(1 - 0.5 * u))}><sphereGeometry args={[0.07, 10, 8]} /></mesh>;
    })}
  </group>
));

export default QMark;
