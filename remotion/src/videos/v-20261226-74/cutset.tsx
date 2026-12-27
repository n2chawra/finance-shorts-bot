// Pieces for the walk, cut and payoff beats of v-20261226-74 (beach metres, inside the AlangWorld's BeachScale):
// - `XK`, `CUT_FROM`: the bow cut station (the ship's own x) and the hero's `cutFrom` that cuts it there.
// - `BowChunk` + `chunkPoint`: the bow forward of the cut as its own piece: the same AlangShip clipped by the kit's
//   Cutaway to keep only x > XK (its cut faces drawn in rusty steel); it slides off the cut (`slide`), tips forward
//   about its forefoot (`tip`, radians; the lift that keeps it on the mud is worked out from its outline), is dragged
//   landward (`drag`) and sideways toward its winch (`side`). `chunkPoint` gives any of its own points in the beach.
// - `Rope`: a steel wire (or a gas hose) between two points, lying slack on the mud or pulled straight (`taut`).
// - `CUT_WINCH`, `fairlead`: the shore winch at the top of the hero's plot that hauls the bow piece.
// - `Furrow`, `MudBurst`: the groove a dragged piece leaves; clods and a brown cloud where a piece slams down.
// - `KerfLine`: a torch's slit, burnt where old, white-hot at its working end.
// - `YardClock`: a big yard clock on a steel frame over the hero plot's gate (tick bars only, no numerals).
// - `GhostTide`: the high tide as a faint, glinting sheet of water standing over the flat.
// - `Footprints`, `GasCylinder`, `Gang`, `gangFor`, `manAt`: the walking gang with cylinders on their shoulders.
// Built from JSX elements only (no direct three import); pure functions of the props and the frame (seeded random).
// No figure is typed here.
import React from "react";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import { AB, beachY, Worker } from "../../three/daylight/alangbeach";
import { AS, AS_TOP, AlangShip, stemX } from "../../three/daylight/alangship";
import { Cutaway } from "../../three/Cutaway";
import { glowTexture } from "../../three/core";
import { heroPoint, KEEL_STEM_X, type HeroPose } from "./beachset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeIO = (t: number) => { const c = clamp01(t); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
/** three's AdditiveBlending and DoubleSide, by value (this folder does not import three) */
const ADDITIVE = 2;
const DOUBLE = 2;

/** a unit cylinder (along y) from a to b: position, Euler (order YXZ) and length */
export function span(a: V3, b: V3): { pos: V3; rot: [number, number, number, "YXZ"]; len: number } {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const h = Math.hypot(dx, dz), len = Math.hypot(h, dy);
  const el = Math.atan2(dy, h);
  return { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [0, Math.atan2(-dz, dx), -(Math.PI / 2 - el), "YXZ"], len };
}

// ---- the bow cut -------------------------------------------------------------------------------------------------

/** the cut station (ship's own x): just aft of the hawse pipes, so the stem, the bulb and the anchors come away */
export const XK = 86;
/** the hero's cutFrom that puts its cut plane at XK (alangship.tsx cutX) */
export const CUT_FROM = (AS.nose + 0.5 - XK) / (AS.nose + 0.5 - (AS.bulkheads[0]! + 0.5));
/** the forefoot point the bow piece tips over about (ship's own x, y) */
const PIVOT: [number, number] = [91, 0.6];
/** the bow piece's outline (ship's own x, y), for the lift that keeps its lowest point on the mud */
const OUTLINE: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let y = 0; y <= AS_TOP + 0.01; y += 0.8) { out.push([stemX(y), y]); out.push([XK, y]); }
  out.push([AS.nose, 4.4]);
  return out;
})();
const minYAt = (th: number) => {
  const c = Math.cos(th), s = Math.sin(th);
  let m = Infinity;
  for (const [x, y] of OUTLINE) m = Math.min(m, PIVOT[1] - (x - PIVOT[0]) * s + (y - PIVOT[1]) * c);
  return m;
};
const REST_MIN = minYAt(0);

export type ChunkState = { slide: number; tip: number; drag: number; side: number };
/** how far the bow piece rises as it tips so its lowest point stays in the mud (half a metre in once it lies flat) */
export const chunkLift = (tip: number) => Math.max(0, REST_MIN - minYAt(tip) + 0.5 * clamp01(tip / (Math.PI / 2)));

/** a point of the bow piece (ship's own frame) after its moves, still in the ship's frame */
function chunkLocal(p: V3, s: ChunkState): V3 {
  const c = Math.cos(s.tip), sn = Math.sin(s.tip);
  const dx = p[0] - PIVOT[0], dy = p[1] - PIVOT[1];
  return [PIVOT[0] + dx * c + dy * sn + s.slide + s.drag, PIVOT[1] - dx * sn + dy * c + chunkLift(s.tip), p[2] + s.side];
}
/** a point of the bow piece (ship's own frame) in the beach, for the hero's pose */
export const chunkPoint = (p: V3, s: ChunkState, pose: HeroPose): V3 => heroPoint(chunkLocal(p, s), pose);

/** the bow piece forward of XK, drawn as the hero ship clipped (same placement as beachset's HeroShip); its open cut
 * face shows in rusty steel */
export const BowChunk: React.FC<{ pose: HeroPose; s: ChunkState; rust?: number }> = ({ pose, s, rust = 0.55 }) => (
  <group position={pose.stem} rotation-y={Math.PI / 2}>
    <group rotation-z={pose.pitch}>
      <group position={[-KEEL_STEM_X, 0, 0]}>
        <group position={[PIVOT[0] + s.slide + s.drag, PIVOT[1] + chunkLift(s.tip), s.side]}>
          <group rotation-z={-s.tip}>
            <group position={[-PIVOT[0], -PIVOT[1], 0]}>
              <Cutaway normal={[1, 0, 0]} from={-XK} to={-XK} start={0} dur={1} cap="#5b3e2e">
                <AlangShip rust={rust} cutFrom={0} cutGlow={0} />
              </Cutaway>
            </group>
          </group>
        </group>
      </group>
    </group>
  </group>
);

/** where the bow piece's wire is made fast: a padeye on the stem, high up */
export const CHUNK_EYE: V3 = [stemX(12) - 0.25, 12, 0];

// ---- the winch, the wire, the furrow, the slam -------------------------------------------------------------------

/** the shore winch that hauls the bow piece: at the top of the hero's plot, off the hero's port bow */
export const CUT_WINCH: V3 = [12, beachY(12, -188) - 0.4, -188];
/** the winch's fairlead rollers, where its wire leaves toward the beach */
export const fairlead = (at: V3 = CUT_WINCH): V3 => [at[0], at[1] + 1.45, at[2] + 2.1];

/** a steel wire rope (or a hose, with `color`) from a to b: slack it sags and lies along the mud, taut it runs
 * straight (never under the mud), with a little thrum on `t` */
export const Rope: React.FC<{ a: V3; b: V3; taut: number; r?: number; t?: number; n?: number; color?: string }> = ({ a, b, taut, r = 0.07, t = 0, n = 36, color }) => {
  const pts: V3[] = [];
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const px = -(b[2] - a[2]) / (len || 1), pz = (b[0] - a[0]) / (len || 1);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const wob = (1 - taut) * 0.9 * Math.sin(u * 7 + a[0] * 0.3) * Math.sin(u * Math.PI);
    const x = lerp(a[0], b[0], u) + px * wob, z = lerp(a[2], b[2], u) + pz * wob;
    const line = lerp(a[1], b[1], u) - (1 - taut) * Math.max(4, len * 0.45) * Math.sin(u * Math.PI) + taut * 0.03 * Math.sin(t * 1.3 + u * 20) * Math.sin(u * Math.PI);
    pts.push([x, Math.max(beachY(x, z) + r + 0.02, line), z]);
  }
  return (
    <group>
      {pts.slice(1).map((q, i) => {
        const sp = span(pts[i]!, q);
        return (
          <mesh key={i} position={sp.pos} rotation={sp.rot} scale={[r, sp.len + r * 0.6, r]} castShadow>
            <cylinderGeometry args={[1, 1, 1, 6]} />
            {color ? <meshStandardMaterial color={color} roughness={0.7} /> : <meshStandardMaterial color="#403e3a" roughness={0.38} metalness={0.85} />}
          </mesh>
        );
      })}
    </group>
  );
};

/** the dark, wet groove a dragged piece leaves in the mud, from `from` to `to` (x, z), `w` wide: a glossy trough
 * with mud banked up along both lips */
export const Furrow: React.FC<{ from: [number, number]; to: [number, number]; w?: number }> = ({ from, to, w = 7 }) => {
  const dx = to[0] - from[0], dz = to[1] - from[1], l = Math.hypot(dx, dz);
  if (l < 0.3) return null;
  const n = Math.max(1, Math.ceil(l / 2));
  const yaw = Math.atan2(dx, dz);
  const px = -dz / l, pz = dx / l;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n;
        const x = from[0] + dx * u, z = from[1] + dz * u;
        const seg = l / n + 0.2;
        return (
          <group key={i}>
            <mesh position={[x, beachY(x, z) + 0.04, z]} rotation-y={yaw} receiveShadow>
              <boxGeometry args={[w * 0.72, 0.06, seg]} />
              <meshStandardMaterial color="#2f271f" roughness={0.18} metalness={0.05} />
            </mesh>
            {[-1, 1].map((s) => {
              const bx = x + px * w * 0.48 * s, bz = z + pz * w * 0.48 * s;
              return (
                <mesh key={s} position={[bx, beachY(bx, bz) + 0.08, bz]} rotation-y={yaw} scale={[w * 0.12, 0.28, seg * 0.55]} castShadow receiveShadow>
                  <sphereGeometry args={[1, 10, 6]} />
                  <meshStandardMaterial color="#54453a" roughness={0.45} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/** mud slammed up where a heavy piece lands: clods on arcs and a brown cloud from points along `along`, from frame
 * `hit` (`t` the frame) */
export const MudBurst: React.FC<{ along: V3[]; t: number; hit: number; k?: number; seed?: string }> = ({ along, t, hit, k = 1, seed = "mb" }) => {
  const age = t - hit;
  if (age < 0 || age > 70 || along.length === 0) return null;
  const a = age / 30;
  const u = clamp01(age / 70);
  return (
    <group>
      {Array.from({ length: 56 }, (_, i) => {
        const p = along[i % along.length]!;
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const v = (3 + random(`${seed}v${i}`) * 7) * k, up = (3 + random(`${seed}u${i}`) * 7) * k;
        const x = p[0] + Math.cos(ang) * v * a, z = p[2] + Math.sin(ang) * v * a;
        const y = p[1] + 0.4 + up * a - 4.9 * a * a;
        const g = beachY(x, z);
        const s = (0.12 + random(`${seed}s${i}`) * 0.4) * k;
        return (
          <mesh key={i} position={[x, Math.max(g + s * 0.4, y), z]} rotation={[a * 6 + i, a * 4, i]} scale={[s, s * (y > g ? 1 : 0.5), s]} castShadow>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#5a4836" roughness={0.3} metalness={0.05} />
          </mesh>
        );
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const p = along[i % along.length]!;
        const s = (4 + 12 * Math.sqrt(u)) * k;
        const ang = random(`${seed}c${i}`) * Math.PI * 2;
        return (
          <sprite key={`c${i}`} position={[p[0] + Math.cos(ang) * 4 * u, p[1] + 1.2 + 4 * u, p[2] + Math.sin(ang) * 4 * u]} scale={[s, s * 0.7, 1]}>
            <spriteMaterial map={glowTexture()} color={i % 3 ? "#8c7a62" : "#b3a286"} transparent depthWrite={false}
              opacity={0.55 * k * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.5 * u)} />
          </sprite>
        );
      })}
    </group>
  );
};

/** a torch's slit along a run of points: dark burnt where it is old, glowing and white-hot near `hot` (0..1 along the
 * run; -1 none) */
export const KerfLine: React.FC<{ pts: V3[]; hot: number; r?: number }> = ({ pts, hot, r = 0.06 }) => {
  if (pts.length < 2) return null;
  return (
    <group>
      {pts.slice(1).map((b, i) => {
        const sp = span(pts[i]!, b);
        const u = (i + 0.5) / (pts.length - 1);
        const d = hot < 0 ? 9 : Math.abs(u - hot) * (pts.length - 1);
        const rr = d < 2.5 ? r * 1.4 : r;
        return (
          <mesh key={i} position={sp.pos} rotation={sp.rot} scale={[rr, sp.len * 1.05, rr]}>
            <cylinderGeometry args={[1, 1, 1, 6]} />
            {d < 0.8 ? <meshBasicMaterial color="#fff4d0" toneMapped={false} /> : d < 2.5 ? <meshBasicMaterial color="#ffb347" toneMapped={false} /> : <meshStandardMaterial color="#16110d" roughness={0.6} metalness={0.4} />}
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the yard clock -----------------------------------------------------------------------------------------------

/** the yard clock over the hero plot's gate (facing the sea): a round cream dial with sixty tick bars in a black steel
 * rim, on two posts standing on the gate pillar; `hours` the time it shows (hours since midnight, any real number:
 * the hands sweep round as it grows) */
export const YardClock: React.FC<{ hours: number; at?: V3; r?: number; t?: number; hit?: number }> = ({ hours, at = [AB.plots[3]! + 18 + 11.4, AB.yYard + 3.62, AB.zWall], r = 2.6, t = 0, hit }) => {
  const cy = r + 1.4;
  // on its word the sun catches the clock's glass: a glint sweeps across it
  const g = hit === undefined || t < hit || t > hit + 16 ? 0 : Math.sin(((t - hit) / 16) * Math.PI);
  const hA = -((hours % 12) / 12) * Math.PI * 2;
  const mA = -((hours % 1) * Math.PI * 2);
  const sA = -(((hours * 60) % 1) * Math.PI * 2);
  return (
    <group position={at}>
      {/* two steel posts on the pillar cap and a cross bar */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (r * 0.55), cy / 2, -0.25]} castShadow>
          <boxGeometry args={[0.22, cy + 0.6, 0.22]} /><meshStandardMaterial color="#5d6266" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, cy, -0.3]} castShadow><boxGeometry args={[r * 1.3, 0.2, 0.2]} /><meshStandardMaterial color="#5d6266" roughness={0.5} metalness={0.6} /></mesh>
      <group position={[0, cy, 0]}>
        <mesh rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[r + 0.22, r + 0.22, 0.45, 40]} /><meshStandardMaterial color="#1f2023" roughness={0.4} metalness={0.7} /></mesh>
        <mesh position={[0, 0, 0.231]}><circleGeometry args={[r, 48]} /><meshStandardMaterial color="#f1ecdf" roughness={0.55} /></mesh>
        {/* a faint rust stain running down from the rim */}
        <mesh position={[r * 0.35, -r * 0.55, 0.234]}><planeGeometry args={[0.5, r * 0.6]} /><meshStandardMaterial color="#b08a64" roughness={0.8} transparent opacity={0.35} depthWrite={false} /></mesh>
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
          const rr = r * (big ? 0.84 : 0.9);
          return (
            <mesh key={i} position={[Math.sin(a) * rr, Math.cos(a) * rr, 0.24]} rotation-z={-a}>
              <planeGeometry args={[big ? 0.17 : 0.06, big ? r * 0.22 : r * 0.08]} />
              <meshStandardMaterial color="#1c1b19" roughness={0.6} />
            </mesh>
          );
        })}
        {/* hour hand, minute hand, a thin red sweep hand, the boss */}
        <group position={[0, 0, 0.27]} rotation-z={hA}><mesh position={[0, r * 0.28, 0]} castShadow><boxGeometry args={[0.32, r * 0.72, 0.06]} /><meshStandardMaterial color="#141414" roughness={0.45} metalness={0.3} /></mesh></group>
        <group position={[0, 0, 0.32]} rotation-z={mA}><mesh position={[0, r * 0.4, 0]} castShadow><boxGeometry args={[0.2, r * 1.0, 0.05]} /><meshStandardMaterial color="#141414" roughness={0.45} metalness={0.3} /></mesh></group>
        <group position={[0, 0, 0.36]} rotation-z={sA}><mesh position={[0, r * 0.38, 0]}><boxGeometry args={[0.06, r * 1.05, 0.03]} /><meshStandardMaterial color="#b8261d" roughness={0.45} /></mesh></group>
        <mesh position={[0, 0, 0.39]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.18, 0.18, 0.08, 16]} /><meshStandardMaterial color="#141414" roughness={0.45} metalness={0.3} /></mesh>
        {g > 0.01 && (
          <mesh position={[lerp(-r * 0.8, r * 0.8, clamp01((t - (hit ?? 0)) / 16)), 0, 0.42]} rotation-z={-0.6}>
            <planeGeometry args={[0.5, r * 1.6]} />
            <meshBasicMaterial color="#fff6dc" transparent opacity={0.55 * g} depthWrite={false} blending={ADDITIVE} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** a heavy thing settling onto the mud from frame `hit`: it sinks `sink` metres and rocks once as the keel takes
 * the ground, mud squeezing out along `along` (points on the ground) */
export const Settle: React.FC<{ t: number; hit: number; sink?: number; along?: V3[]; children: React.ReactNode }> = ({ t, hit, sink = 0.5, along = [], children }) => {
  const k = smooth(hit, hit + 22, t);
  const rock = t > hit && t < hit + 30 ? 0.004 * Math.sin((t - hit) * 0.4) * (1 - (t - hit) / 30) : 0;
  const age = t - hit;
  return (
    <group>
      <group position-y={-sink * k} rotation-x={rock}>{children}</group>
      {age > 0 && age < 50 && along.map((p, i) => {
        const u = age / 50, s = 2 + 7 * Math.sqrt(u);
        return (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[p[0], p[1] + 0.06, p[2]]} scale={[s, s * 0.6, 1]}>
            <circleGeometry args={[1, 20]} />
            <meshStandardMaterial color="#4a3b2c" roughness={0.2} transparent opacity={0.6 * (1 - u)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the ghost of the high tide ------------------------------------------------------------------------------------

/** the high tide drawn as a ghost: a faint brown-grey sheet at `level` over the flat (x0..x1, z0..z1), glints of sun
 * drifting on it, the old foam line at its top edge; `k` 0..1 how present, `t` the frame */
export const GhostTide: React.FC<{ level: number; k: number; t: number; x0?: number; x1?: number; z0?: number; z1?: number }> = ({ level, k, t, x0 = -160, x1 = 160, z0 = -150, z1 = 120 }) => {
  if (k < 0.01) return null;
  const w = x1 - x0, d = z1 - z0;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, level, (z0 + z1) / 2]}>
        <planeGeometry args={[w, d]} />
        <meshLambertMaterial color="#5a4a36" transparent opacity={0.86 * k} depthWrite={false} side={DOUBLE} />
      </mesh>
      {/* glints: short bright ripples drifting with the wind, each twinkling */}
      {Array.from({ length: 90 }, (_, i) => {
        const gx = x0 + ((random(`gtx${i}`) * w + t * 0.05) % w), gz = z0 + random(`gtz${i}`) * d;
        const tw = Math.max(0, Math.sin(t * (0.15 + random(`gtw${i}`) * 0.2) + i * 1.7));
        return (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[gx, level + 0.03, gz]}>
            <planeGeometry args={[1.6 + random(`gtl${i}`) * 3, 0.12]} />
            <meshBasicMaterial color="#fffaf0" transparent opacity={0.7 * k * tw} depthWrite={false} blending={ADDITIVE} toneMapped={false} />
          </mesh>
        );
      })}
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, level + 0.05, z0 + 0.8]}>
        <planeGeometry args={[w, 1.6]} />
        <meshBasicMaterial color="#f3efe6" transparent opacity={0.5 * k} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---- the gang ---------------------------------------------------------------------------------------------------------

/** an oxygen (black, tall) or LPG (red, short) cylinder with its domed shoulder and brass valve; feet at the origin */
export const GasCylinder: React.FC<{ kind?: "oxy" | "lpg" }> = ({ kind = "oxy" }) => {
  const h = kind === "oxy" ? 1.45 : 0.85, r = kind === "oxy" ? 0.11 : 0.16;
  const col = kind === "oxy" ? "#1e1f21" : "#b3302a";
  return (
    <group>
      <mesh position={[0, (h - r) / 2, 0]} castShadow><cylinderGeometry args={[r, r * 0.95, h - r, 16]} /><meshStandardMaterial color={col} roughness={0.42} metalness={0.35} /></mesh>
      <mesh position={[0, h - r, 0]} scale={[1, 0.8, 1]} castShadow><sphereGeometry args={[r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={col} roughness={0.42} metalness={0.35} /></mesh>
      {kind === "lpg" && <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[r * 0.9, r * 0.9, 0.06, 16]} /><meshStandardMaterial color="#6b6e70" roughness={0.5} metalness={0.6} /></mesh>}
      <mesh position={[0, h - r * 0.2 + 0.05, 0]}><cylinderGeometry args={[0.03, 0.035, 0.12, 8]} /><meshStandardMaterial color="#b08a3a" roughness={0.35} metalness={0.9} /></mesh>
      <mesh position={[0.04, h - r * 0.2 + 0.07, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.012, 0.012, 0.09, 6]} /><meshStandardMaterial color="#b08a3a" roughness={0.35} metalness={0.9} /></mesh>
    </group>
  );
};

export type GangMan = { from: [number, number]; to: [number, number]; arrive: number; start?: number; kind: "oxy" | "lpg"; shirt: string; helmet: string; phase: number };

/** where a walking man is at frame f: feet (on the mud), his heading, and how far along (0..1) */
export function manAt(m: GangMan, f: number): { feet: V3; yaw: number; u: number } {
  const s0 = m.start ?? 0;
  const u = clamp01((f - s0) / Math.max(1, m.arrive - s0));
  // a steady walk that slows into the last steps
  const e = u < 0.85 ? u * 0.94 / 0.85 : 0.94 + 0.06 * Math.sin(((u - 0.85) / 0.15) * Math.PI / 2);
  const x = lerp(m.from[0], m.to[0], e), z = lerp(m.from[1], m.to[1], e);
  return { feet: [x, beachY(x, z) - 0.06, z], yaw: Math.atan2(m.to[0] - m.from[0], m.to[1] - m.from[1]), u };
}

/** footprints behind the walkers: alternating left and right boot prints, wet and shining, back along each path */
export const Footprints: React.FC<{ men: GangMan[]; f: number }> = ({ men, f }) => {
  const prints: { p: V3; yaw: number; key: string }[] = [];
  men.forEach((m, mi) => {
    const now = manAt(m, f);
    const dx = m.to[0] - m.from[0], dz = m.to[1] - m.from[1], l = Math.hypot(dx, dz) || 1;
    const walked = Math.hypot(now.feet[0] - m.from[0], now.feet[2] - m.from[1]);
    const px = -dz / l, pz = dx / l;
    // prints from well before the shot began (the men walked out from the yard)
    for (let d = -14; d < walked - 0.5; d += 0.72) {
      const k = Math.round(d / 0.72);
      const side = k % 2 === 0 ? 1 : -1;
      const x = m.from[0] + (dx / l) * d + px * 0.13 * side, z = m.from[1] + (dz / l) * d + pz * 0.13 * side;
      prints.push({ p: [x, beachY(x, z) + 0.035, z], yaw: now.yaw, key: `${mi}:${k}` });
    }
  });
  return (
    <group>
      {prints.map((q) => (
        <group key={q.key} position={q.p} rotation-y={q.yaw}>
          <mesh rotation-x={-Math.PI / 2} scale={[0.12, 0.26, 1]}>
            <circleGeometry args={[1, 14]} />
            <meshPhysicalMaterial color="#2e261d" roughness={0.08} metalness={0} transparent opacity={0.85} depthWrite={false} polygonOffset polygonOffsetFactor={-3} polygonOffsetUnits={-6} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** rubber gumboots over a walker's boots (black, caked brown with mud to the ankle), and the mud that squelches up
 * as each boot is planted: drops thrown out on arcs and a wet ring spreading round the print. Same stride as the kit's
 * Worker (`walk`: sin(t * 0.25 + phase)); `at(f)` gives the man's feet and heading at any frame */
export const MudBoots: React.FC<{ f: number; phase: number; walking: boolean; at: (f: number) => { feet: V3; yaw: number }; seed: string }> = ({ f, phase, walking, at, seed }) => {
  const now = at(f);
  const st = walking ? Math.sin(f * 0.25 + phase) * 0.28 : 0;
  return (
    <group>
      <group position={now.feet} rotation-y={now.yaw}>
        {[-1, 1].map((s) => {
          const z = s * st;
          // the boot lifts a little as it swings forward
          const lift = walking ? Math.max(0, Math.cos(f * 0.25 + phase) * s) * 0.07 : 0;
          return (
            <group key={s} position={[s * 0.14, lift, z]}>
              <mesh position={[0, 0.075, 0.07]} scale={[0.085, 0.08, 0.17]} castShadow><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#1b1a18" roughness={0.55} /></mesh>
              <mesh position={[0, 0.2, -0.01]} castShadow><cylinderGeometry args={[0.078, 0.085, 0.3, 14]} /><meshStandardMaterial color="#1b1a18" roughness={0.55} /></mesh>
              <mesh position={[0, 0.35, -0.01]}><torusGeometry args={[0.078, 0.012, 6, 16]} /><meshStandardMaterial color="#2a2825" roughness={0.6} /></mesh>
              {/* caked mud on the foot and the ankle, wet and shining */}
              <mesh position={[0, 0.05, 0.06]} scale={[0.095, 0.06, 0.185]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#4e3f30" roughness={0.25} /></mesh>
              <mesh position={[0.02, 0.12, 0.0]} scale={[0.07, 0.05, 0.08]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color="#5a4836" roughness={0.3} /></mesh>
            </group>
          );
        })}
      </group>
      {walking && [-1, 1].map((s) => {
        // each boot plants at the front of its swing: the frames since this foot last struck the mud
        const ph = f * 0.25 + phase - (s > 0 ? Math.PI / 2 : (3 * Math.PI) / 2);
        const age = (((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / 0.25;
        if (age > 12) return null;
        const then = at(f - age);
        const cc = Math.cos(then.yaw), ss = Math.sin(then.yaw);
        const lx = s * 0.14, lz = 0.28 + 0.1;
        const px = then.feet[0] + lx * cc + lz * ss, pz = then.feet[2] - lx * ss + lz * cc;
        const gy = beachY(px, pz);
        const a = age / 30;
        return (
          <group key={`sp${s}`}>
            <mesh rotation-x={-Math.PI / 2} position={[px, gy + 0.04, pz]} scale={[0.12 + age * 0.03, 0.12 + age * 0.03, 1]}>
              <ringGeometry args={[0.7, 1, 18]} />
              <meshStandardMaterial color="#3a2f24" roughness={0.1} transparent opacity={0.7 * (1 - age / 12)} depthWrite={false} />
            </mesh>
            {Array.from({ length: 9 }, (_, i) => {
              const ang = random(`${seed}${s}a${i}`) * Math.PI * 2;
              const v = 0.8 + random(`${seed}${s}v${i}`) * 1.4, up = 1.2 + random(`${seed}${s}u${i}`) * 1.6;
              const y = gy + 0.05 + up * a - 4.9 * a * a;
              if (y < gy) return null;
              const r = 0.015 + random(`${seed}${s}r${i}`) * 0.025;
              return (
                <mesh key={i} position={[px + Math.cos(ang) * v * a, y, pz + Math.sin(ang) * v * a]} scale={r}>
                  <sphereGeometry args={[1, 6, 4]} />
                  <meshStandardMaterial color="#4a3b2c" roughness={0.2} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/** the walking gang: each man walks from `from` to `to` (beach x, z) and arrives on his frame, a cylinder on his
 * shoulder; once there he stoops and stands it on the mud by the hull (`down` frames after arriving), then waits */
export const Gang: React.FC<{ men: GangMan[]; f: number; down?: number }> = ({ men, f, down = 16 }) => (
  <group>
    {men.map((m, i) => {
      const { feet, yaw, u } = manAt(m, f);
      const since = f - m.arrive;
      const set = clamp01((since - 2) / down);
      const pose = u < 1 ? "walk" : since < down + 4 ? "crouch" : "stand";
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const toW = (l: V3): V3 => [feet[0] + l[0] * c + l[2] * s, feet[1] + l[1], feet[2] - l[0] * s + l[2] * c];
      const h = m.kind === "oxy" ? 1.45 : 0.85;
      const bob = u < 1 ? Math.abs(Math.sin(f * 0.25 + m.phase)) * 0.035 : 0;
      // the cylinder: across his right shoulder, then swung down to stand upright beside him toward the hull
      const shoulder: V3 = [-0.2, 1.5 + bob, -h * 0.45];
      const ground: V3 = [-0.35, 0.06, 0.55];
      const sp = easeIO(set);
      const lp: V3 = [lerp(shoulder[0], ground[0], sp), lerp(shoulder[1], ground[1], sp) + 0.5 * Math.sin(sp * Math.PI), lerp(shoulder[2], ground[2], sp)];
      return (
        <group key={i}>
          <Worker feet={feet} yaw={yaw} pose={pose} t={f} phase={m.phase} shirt={m.shirt} helmet={m.helmet} />
          {pose !== "crouch" && <MudBoots f={f} phase={m.phase} walking={pose === "walk"} at={(ff) => manAt(m, ff)} seed={`mb${i}`} />}
          <group position={toW(lp)} rotation-y={yaw}>
            <group rotation-x={(1 - sp) * (Math.PI / 2)}>
              <GasCylinder kind={m.kind} />
            </group>
          </group>
        </group>
      );
    })}
  </group>
);

/** the sun for the walk and the cut: the afternoon light from the sea side and a little west (-x), high enough that the
 * ship's shadow on its port side (+x) ends a few metres off the hull, where the gang walks into it */
export const WALK_SUN: V3 = [-11, 39, 40];
/** where the hull's shadow ends on the mud off the port side (beach x): the deck edge (x = 16, about 17 m over the mud)
 * cast along the sun */
export const SHADOW_X = 16 + 17 * (-WALK_SUN[0] / WALK_SUN[1]);

/** the gang (beach x, z): each walks a few metres to the hull (port side, x about 16 here) and arrives on his frame;
 * the leader starts out in the sun and crosses into the ship's shadow (SHADOW_X) on frame `shade`, the others behind
 * him following him in */
export const gangFor = (paani: number, shade?: number): GangMan[] => {
  const arrive = paani - 4, toX = 17.3;
  let lead = 23.6;
  if (shade !== undefined && shade > 0 && shade < arrive) {
    const u = shade / arrive;
    const e = u < 0.85 ? (u * 0.94) / 0.85 : 0.94 + 0.06 * Math.sin(((u - 0.85) / 0.15) * Math.PI / 2);
    lead = Math.min(30, Math.max(SHADOW_X + 0.6, (SHADOW_X - toX * e) / Math.max(0.05, 1 - e)));
  }
  const d = lead - 23.6;
  return [
    { from: [lead, -59.4], to: [toX, -56.6], arrive, kind: "oxy", shirt: "#3f5f8a", helmet: "#f1c21b", phase: 0 },
    { from: [25.0 + d, -54.2], to: [17.4, -52.9], arrive: paani + 1, kind: "oxy", shirt: "#8a3b2a", helmet: "#ece9e0", phase: 1.7 },
    { from: [25.4 + d, -63.6], to: [17.4, -60.4], arrive: paani + 5, kind: "lpg", shirt: "#4a6b4a", helmet: "#f1c21b", phase: 3.1 },
    { from: [26.8 + d, -57.8], to: [18.6, -58.4], arrive: paani + 9, kind: "oxy", shirt: "#c9a24a", helmet: "#2f6fc0", phase: 0.9 },
    { from: [27.6 + d, -51.0], to: [17.5, -49.4], arrive: paani + 13, kind: "lpg", shirt: "#6b6f72", helmet: "#e8691f", phase: 2.4 },
  ];
};
/** the walk's last framing (high off the port bow, looking aft along the hull), where the cut beat opens */
export const WALK_END = { pos: [36, 17, -116] as V3, look: [16, 2.5, -58] as V3, fov: 44 };

export default {};
