// The Tehri set's stage and small pieces (first made for v-20261223-72): the daylight stage for the gorge at its 1/20
// drawing scale, a camera key helper that takes metres, boulders that drop from a dump truck into the river and are
// rolled away by the current, a ghost outline of the dam, a pulsing glow inside the bank, a figure board on a post,
// spray where water hits. The models themselves are in tehri.tsx. Pure functions of their props; no figure is typed.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { TS, ts, TH, damUpX, damDownX, ground, gorgeHalf, tunnelPath } from "./tehri";
import type { PathKey } from "./jamnagar";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** a camera key in metres (converted to the stage's units) */
export const K = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos: ts(pos), look: ts(look), fov, ...(glide !== undefined ? { glide } : {}) });

/** the gorge stage: a high Himalayan morning sun from the south-east, haze down the valley; `inside` dims it (a tunnel
 * or the cavern) */
export const TehriWorld: React.FC<{ f: number; look: V3; shadowBox?: number; inside?: boolean; sun?: V3; exposure?: number; children: React.ReactNode }> = ({ f, look, shadowBox = 30, inside = false, sun, exposure, children }) => (
  <Freeze frame={f}>
    <DayStage sun={sun ?? (inside ? [6, 20, 10] : [30, 40, 18])} fog={inside ? { near: 30, far: 160 } : { near: 60, far: 420 }} fogColor={inside ? "#2b2a28" : "#d9e0e3"}
      shadowBox={shadowBox} shadowAt={[look[0], 0, look[2]]} quality="fast" softShadows={0} exposure={exposure ?? (inside ? 1.1 : 1.25)} under={inside}>
      {children}
    </DayStage>
  </Freeze>
);

/** boulders tipped from `from` (metres) at frame `drop`: they fall into the river, splash, then roll and tumble downstream
 * (+x) with the current from frame `wash`, sinking and spreading; `n` of them */
export const Boulders: React.FC<{ f: number; from: V3; drop: number; wash: number; n?: number; surface?: number }> = ({ f, from, drop, wash, n = 14, surface = 6 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#77716a", roughness: 0.9 }), []);
  if (f < drop) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const r = 0.7 + random(`bo${i}`) * 1.2;
        const t = (f - drop - random(`bt${i}`) * 4) / 30;
        if (t < 0) return null;
        // the fall from the truck's tail toward the river's middle
        const fx = from[0] + (random(`bx${i}`) - 0.5) * 4, fz = from[2] + (0 - from[2]) * clamp01(t * 1.4) * (0.6 + random(`bz${i}`) * 0.5);
        const fy = Math.max(surface - r * 0.4, from[1] - 9.8 * 0.5 * Math.pow(t * 1.2, 2) * 20);
        // the current takes them from `wash`: faster and faster downstream, tumbling
        const w = Math.max(0, (f - wash) / 30);
        const x = fx + 9 * w * w * (0.7 + random(`bw${i}`) * 0.6) * 30 * 0.05 * 6;
        const spin = w * (3 + random(`bs${i}`) * 4);
        return (
          <mesh key={i} position={[x, fy + Math.sin(w * 6 + i) * 0.4 * clamp01(w), fz + Math.sin(w * 2 + i) * 3 * clamp01(w)]} rotation={[spin, spin * 0.7, random(`br${i}`) * 3]} scale={r} material={mat} castShadow>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** boulders tipped off a truck's tail at `from` (metres) toward +z from frame `drop`: each leaves the tail a few frames
 * after the last on its own arc (out over the water, real gravity), lands with a ring of white splash and settles half
 * sunk; from frame `wash` the current takes them downstream (+x), slow at first then faster, rolling over and bobbing,
 * the small ones going under first. `toward` the z they fly toward, `surface` the water level */
export const Tumble: React.FC<{ f: number; from: V3; drop: number; wash: number; n?: number; surface?: number; toward?: number; size?: number }> = ({ f, from, drop, wash, n = 16, surface = 6, toward = 0, size = 1 }) => {
  const mat = useMemo(() => [new THREE.MeshStandardMaterial({ color: "#5d5148", roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: "#7a6a58", roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: "#4a4440", roughness: 0.8 })], []);
  if (f < drop) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const r = size * (0.9 + random(`tu${i}`) * 1.6);
        const t0 = drop + i * 1.2 + random(`tt${i}`) * 3;
        const t = (f - t0) / 30;
        if (t < 0) return null;
        // the flight: out off the tail with a spread, gravity pulling it down to the water
        const vz = (toward - from[2]) * (0.45 + random(`tz${i}`) * 0.5), vx = (random(`tx${i}`) - 0.5) * 10, vy = 2 + random(`ty${i}`) * 3;
        const tl = Math.min(t, (vy + Math.sqrt(vy * vy + 2 * 9.8 * Math.max(0.1, from[1] - surface))) / 9.8);
        const land = t > tl;
        const x0 = from[0] + vx * tl, z0 = from[2] + vz * tl;
        const y0 = land ? surface - r * 0.35 - Math.min(0.6, (t - tl) * 2) * r * 0.2 : from[1] + vy * tl - 4.9 * tl * tl;
        // the current: from `wash`, faster and faster downstream; rolling over; the small ones sink first
        const w = Math.max(0, (f - wash - random(`tw${i}`) * 5) / 30);
        const x = x0 + (14 + 10 * random(`tv${i}`)) * w * w * 1.1;
        const sink = clamp01((w - 1.5 - r / size * 0.2) * 1.0) * r * 1.6;
        const bob = Math.sin(w * 7 + i) * 0.5 * clamp01(w * 2);
        const spin = (land ? 0 : t * (4 + random(`ts${i}`) * 6)) + w * w * (5 + random(`tr${i}`) * 3);
        const splash = land ? (t - tl) * 30 : -1;
        return (
          <group key={i}>
            <mesh position={[x, y0 + bob - sink, z0 + Math.sin(w * 2 + i) * 2 * clamp01(w)]} rotation={[random(`ra${i}`) * 3, spin * 0.6, spin + random(`rb${i}`) * 3]} scale={[r, r * 0.8, r * 1.1]} material={mat[i % 3]} castShadow>
              <dodecahedronGeometry args={[1, 1]} />
            </mesh>
            {splash >= 0 && splash < 26 && (
              <mesh position={[x0, surface + 0.2, z0]} rotation-x={-Math.PI / 2} scale={r * (1 + splash * 0.18)}>
                <ringGeometry args={[0.6, 1.2, 20]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.9 * (1 - splash / 26)} depthWrite={false} />
              </mesh>
            )}
            {splash >= 0 && splash < 14 && Array.from({ length: 5 }, (_, j) => {
              const a = random(`sp${i}${j}`) * TAU, u = splash / 14, v = 2 + random(`sv${i}${j}`) * 4;
              return <mesh key={j} position={[x0 + Math.cos(a) * v * u * r * 0.5, surface + v * u * 3 * (1 - u) * r * 0.5, z0 + Math.sin(a) * v * u * r * 0.5]} scale={r * 0.22 * (1 - u * 0.6)}><icosahedronGeometry args={[1, 0]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.9 * (1 - u)} depthWrite={false} /></mesh>;
            })}
          </group>
        );
      })}
    </group>
  );
};

/** a tunnel being bored: a glowing tube along diversion tunnel `i` from its inlet to `u` 0..1 of its length (metres,
 * inside TehriScale), brightest at the moving head; `k` fades it */
export const BoreGlow: React.FC<{ i: number; u: number; k?: number; r?: number; color?: string }> = ({ i, u, k = 1, r = 7, color = "#ffd36a" }) => {
  const path = useMemo(() => tunnelPath(i), [i]);
  const n = Math.max(2, Math.ceil(40 * clamp01(u)));
  const g = useMemo(() => {
    if (u < 0.005) return null;
    const pts = Array.from({ length: n + 1 }, (_, j) => path.getPointAt((j / n) * Math.min(1, u)));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, r, 10, false);
  }, [path, u, n, r]);
  if (!g || k < 0.01) return null;
  const head = path.getPointAt(Math.min(1, u));
  return (
    <group>
      <mesh geometry={g}><meshBasicMaterial color={color} transparent opacity={0.85 * k} toneMapped={false} depthWrite={false} /></mesh>
      {u < 0.995 && <mesh position={head}><sphereGeometry args={[r * 2.2, 16, 12]} /><meshBasicMaterial color="#fff6d8" transparent opacity={0.9 * k} toneMapped={false} depthWrite={false} /></mesh>}
    </group>
  );
};

/** white flecks of foam on the water travelling along a curve from `from` to `to` (metres; flat at `y`), faster near
 * `to`: a river swinging into a tunnel mouth (or, with `out`, pouring out of one and spreading); `k` 0..1 how much
 * water is moving (0 stops them where they are and fades them); `n` flecks, `len` frames for one trip */
export const Inflow: React.FC<{ f: number; from: V3; to: V3; bend?: V3; k?: number; n?: number; len?: number; out?: boolean; spread?: number; size?: number }> = ({ f, from, to, bend, k = 1, n = 36, len = 40, out = false, spread = 10, size = 1 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false }), []);
  if (k < 0.01) return null;
  const c = bend ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, from[2]];
  const P = (u: number): V3 => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; return [a * from[0] + b * c[0] + d * to[0], a * from[1] + b * c[1] + d * to[1], a * from[2] + b * c[2] + d * to[2]]; };
  mat.opacity = 0.85 * clamp01(k);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const ph = random(`if${i}`), off = (random(`io${i}`) - 0.5) * 2;
        const raw = (((f * k) / len + ph) % 1 + 1) % 1;
        const u0 = out ? Math.sqrt(raw) : raw * raw;
        const u = out ? u0 : u0;
        const p0 = P(Math.min(0.999, u)), p1 = P(Math.min(1, u + 0.01));
        const dx = p1[0] - p0[0], dz = p1[2] - p0[2], dl = Math.hypot(dx, dz) || 1;
        const w = spread * (out ? u : 1 - u) * off;
        const pos: V3 = [p0[0] - (dz / dl) * w, p0[1] + 0.25, p0[2] + (dx / dl) * w];
        const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, raw)));
        const L = size * (3 + 5 * (out ? 1 - u : u)) * (0.6 + random(`il${i}`) * 0.8);
        return <mesh key={i} position={pos} rotation={[-Math.PI / 2, 0, -Math.atan2(dz, dx)]} scale={[L, size * (0.5 + random(`iw${i}`) * 0.5) * fade, 1]} material={mat}><planeGeometry args={[1, 1]} /></mesh>;
      })}
    </group>
  );
};

/** the future dam drawn in light across the gorge: stacked glowing layers of its section every `step` metres, from the
 * bed to the crest, flickering in on `k` 0..1 and dissolving from the top as `k` falls */
export const DamHologram: React.FC<{ k: number; f: number; step?: number; color?: string }> = ({ k, f, step = 20, color = "#9fe3ff" }) => {
  if (k < 0.01) return null;
  const n = Math.floor(TH.H / step);
  // the profile: the upstream and downstream slopes drawn as bright edges up each abutment, rising with the layers
  const top = Math.min(TH.H, (k * (n + 2) / (n + 1)) * TH.H);
  const fl0 = 0.8 + 0.2 * Math.sin(f * 0.7);
  const edge = (x0: number, y0: number, x1: number, y1: number, z: number, key: string) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    return <mesh key={key} position={[(x0 + x1) / 2, (y0 + y1) / 2, z]} rotation-z={Math.atan2(y1 - y0, x1 - x0)}><boxGeometry args={[len, 3, 3]} /><meshBasicMaterial color={color} transparent opacity={0.95 * clamp01(k * 3) * fl0} toneMapped={false} depthWrite={false} /></mesh>;
  };
  return (
    <group>
      {top > 4 && [-1, 1].flatMap((sz) => [
        edge(damUpX(0), 0, damUpX(top), top, sz * (gorgeHalf(top / 2) - 3), `u${sz}`),
        edge(damDownX(0), 0, damDownX(top), top, sz * (gorgeHalf(top / 2) - 3), `d${sz}`),
      ])}
      {Array.from({ length: n + 1 }, (_, j) => {
        const y = Math.min(TH.H, j * step);
        const show = clamp01(k * (n + 2) - j);
        if (show < 0.02) return null;
        const x0 = damUpX(y), x1 = damDownX(y), W = 2 * gorgeHalf(y) - 6;
        const fl = 0.75 + 0.25 * Math.sin(f * 0.9 + j * 1.3) * Math.sin(f * 0.37 + j);
        return (
          <group key={j} position={[(x0 + x1) / 2, y, 0]}>
            {[-1, 1].map((sx) => <mesh key={`x${sx}`} position={[(sx * (x1 - x0)) / 2, 0, 0]}><boxGeometry args={[3, 2.4, W]} /><meshBasicMaterial color={color} transparent opacity={0.9 * show * fl} toneMapped={false} depthWrite={false} /></mesh>)}
            {[-1, 1].map((sz) => <mesh key={`z${sz}`} position={[0, 0, (sz * W) / 2]}><boxGeometry args={[x1 - x0, 2.4, 3]} /><meshBasicMaterial color={color} transparent opacity={0.9 * show * fl} toneMapped={false} depthWrite={false} /></mesh>)}
            <mesh><boxGeometry args={[x1 - x0, 0.5, W]} /><meshBasicMaterial color={color} transparent opacity={0.08 * show * fl} toneMapped={false} depthWrite={false} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** white spray and foam bursting at `at` (metres) from frame `hit`, `s` its size */
export const Spray: React.FC<{ f: number; at: V3; hit: number; s?: number; len?: number; color?: string }> = ({ f, at, hit, s = 1, len = 40, color = "#f4f6f4" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.6, transparent: true, depthWrite: false }), [color]);
  const mist = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }), [color]);
  const u = (f - hit) / len;
  if (u < 0 || u > 1.6) return null;
  mat.opacity = 0.9 * (1 - clamp01((u - 0.35) / 1.2));
  mist.opacity = 0.12 * Math.sin(Math.PI * clamp01(u / 1.6));
  const tt = Math.min(u, 1.2);
  // droplets thrown up and out on arcs, small and many; a soft cloud of mist that swells and fades behind them
  return (
    <group position={at}>
      {Array.from({ length: 64 }, (_, i) => {
        const a = random(`sa${i}`) * TAU, v = 3 + random(`sv${i}`) * 10, d = (0.4 + random(`sd${i}`)) * s;
        const p: V3 = [Math.cos(a) * v * tt * 2 * d, Math.max(0, (v * tt * 3 - 30 * tt * tt) * d), Math.sin(a) * v * tt * 2 * d];
        return <mesh key={i} position={p} material={mat} scale={s * (0.25 + random(`ss${i}`) * 0.6) * (1 - 0.4 * tt)}><icosahedronGeometry args={[1, 0]} /></mesh>;
      })}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * TAU + random(`ma${i}`);
        return <mesh key={`m${i}`} position={[Math.cos(a) * 4 * s * tt, (2 + 3 * tt) * s, Math.sin(a) * 4 * s * tt]} material={mist} scale={s * (1.5 + 3 * tt)}><sphereGeometry args={[1, 12, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a see-through outline of the finished dam across the gorge, flickering on `k` 0..1 */
export const GhostDam: React.FC<{ k: number; f: number; hit?: number; bright?: number }> = ({ k, f, hit = 1e9, bright = 1 }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(damUpX(0), 0); s.lineTo(damDownX(0), 0); s.lineTo(damDownX(TH.H), TH.H); s.lineTo(damUpX(TH.H), TH.H); s.lineTo(damUpX(0), 0);
    const W = 2 * gorgeHalf(TH.H) - 40;
    const e = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false });
    e.translate(0, 0, -W / 2);
    return e;
  }, []);
  const edges = useMemo(() => new THREE.EdgesGeometry(g), [g]);
  if (k < 0.01) return null;
  const fl = 0.75 + 0.25 * Math.sin(f * 0.9) * Math.sin(f * 0.37) + (f >= hit && f < hit + 12 ? 0.5 * Math.sin(((f - hit) / 12) * Math.PI) : 0);
  return (
    <group>
      <mesh geometry={g}><meshBasicMaterial color="#bfe6ff" transparent opacity={Math.min(0.6, 0.12 * bright * k * fl)} depthWrite={false} toneMapped={false} /></mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color="#e8f6ff" transparent opacity={0.8 * k * fl} /></lineSegments>
    </group>
  );
};

/** a soft glow inside the left bank (metres), pulsing: something hidden in the rock */
export const BankGlow: React.FC<{ at: V3; k: number; f: number; r?: number; hit?: number }> = ({ at, k, f, r = 40, hit = 1e9 }) => {
  if (k < 0.01) return null;
  const fl = f < hit || f > hit + 16 ? 0 : Math.sin(((f - hit) / 16) * Math.PI);
  const p = 0.6 + 0.4 * Math.sin(f * 0.15) + 0.8 * fl;
  return <mesh position={at}><sphereGeometry args={[r * (0.9 + 0.1 * p), 24, 16]} /><meshBasicMaterial color="#ffd27a" transparent opacity={0.35 * k * p} depthWrite={false} toneMapped={false} /></mesh>;
};

/** the ground height at (x, z) in metres (for standing things on the banks) */
export const groundAt = (x: number, z: number) => ground(x, z);
export { TS };
export default {};
