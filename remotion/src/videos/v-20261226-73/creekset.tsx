// The set for v-20261226-73 (the bullet train's undersea tunnel under Thane creek): the creek cut open at z = 0
// (three/daylight/thanecreek.tsx) with the Mixshield (three/daylight/mixshield.tsx) placed at the bored face, its body
// along -x, cut open toward the camera so only its z <= 0 half shows (the cutterhead stays whole: its +z half stands
// out of the section, the way a museum diorama shows it). Everything is in creek metres inside <CreekScale> (0.1 stage
// units a metre); cameras are given in metres through `CK` and sit at +z. Small shared pieces for the beats: a crack
// opening in the face, a muddy spurt, water filling the bore, the silver air bubble, clods falling off the face, a
// water bead, the machine's work lights. Read-only for the other beats: keep these exports stable.
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { CREEK, CreekScale, ThaneCreek, bedAt, ck, creekFace } from "../../three/daylight/thanecreek";
import { Mixshield, MIXSHIELD } from "../../three/daylight/mixshield";
import type { MixshieldProps } from "../../three/daylight/mixshield";
import { CamNow, camPath } from "../../three/daylight/jamnagar";
import type { PathKey } from "../../three/daylight/jamnagar";
import { Query } from "../../three/daylight/kedarset";
import { k01 } from "../../three/daylight/rack";
import { kickAt } from "../../three/daylight/moteraset";
import { glowTexture } from "../../three/core";
import { canvasTexture } from "../../three/textures";

export { CamNow, camPath, CREEK, ck, bedAt, creekFace, k01, kickAt, Query, MIXSHIELD };
export type { PathKey, V3 };
export { motion } from "../../flat/kit";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** stage units per metre */
export const S = CREEK.S;
/** the bored face (x), the tunnel axis (y), metres */
export const FACE_X = CREEK.faceX;
export const AXIS = CREEK.axis;
/** the clay face stands this far ahead of the cutterhead's face (a thin gap of slurry; the chamber beats' GAP) */
export const GAP = 0.6;
/** the face's centre, metres */
export const FACE: V3 = [FACE_X, AXIS, 0];
/** a point given in the Mixshield's own metres (cutterhead face at x = 0, axis at y = 6.8) in creek metres, for a
 * machine whose face stands at `tunnelTo` */
export const mpt = (p: V3, tunnelTo: number = FACE_X): V3 => [tunnelTo + p[0], AXIS - MIXSHIELD.axis + p[1], p[2]];
/** the air-cushion chamber's top (between the submerged wall and the pressure bulkhead), creek metres */
export const CUSHION = (tunnelTo: number = FACE_X): V3 => mpt([(MIXSHIELD.wallX + MIXSHIELD.bulkX) / 2, MIXSHIELD.axis + 3.4, -1.6], tunnelTo);
/** the excavation chamber's middle (between the cutterhead's back and the submerged wall), creek metres */
export const CHAMBER = (tunnelTo: number = FACE_X): V3 => mpt([(-MIXSHIELD.headDepth + MIXSHIELD.wallX) / 2, MIXSHIELD.axis, -2.2], tunnelTo);
/** the rail top in the bored tunnel (metres) */
export const RAIL_Y = CREEK.axis - CREEK.Ri + CREEK.fillH + 0.645;
/** the far track's centre (z, metres): the one inside the cut-open half */
export const TRACK_Z = -2.55;

/** the crack and its spurt beside the cutterhead's rim (the same as Crack's) */
export const CRACK_AT: [number, number] = [FACE_X + GAP + 0.25, AXIS + 3.1];
export const SPURT_FROM: V3 = [FACE_X + GAP + 0.2, AXIS + 3.1, 0.35];
export const SPURT_DIR: V3 = [-0.85, -0.35, 0.65];
/** the '?' and the glint over the shield's air cushion (chamber.tsx's Glint and Query, in creek metres) */
export const GLINT_AT: V3 = [FACE_X - 3.85, AXIS + 4.3, 0.6];
export const QUERY_AT: V3 = [FACE_X - 3.85, AXIS + 6.0, 0.8];

/** the cutterhead's angle at a frame (one steady turn for every beat) */
export const spinAt = (f: number, rate = 0.022) => f * rate;

/** a camera key in creek metres (stage units inside) */
export const CK = (at: number, pos: V3, look: V3, fov = 40, glide?: number): PathKey => ({
  at, pos: ck(pos), look: ck(look), fov, ...(glide !== undefined ? { glide } : {}),
});

/** named views (metres) the beats share. HOOK_CLOSE: frame 0 and the loop's last frame, close on the cutterhead's
 * face from in front and to the right, the clay face of the section beside it and the open chamber behind */
export const VIEW = {
  HOOK_CLOSE: { pos: [FACE_X + 8.5, AXIS + 2.4, 10.5] as V3, look: [FACE_X - 0.6, AXIS + 0.4, 0.4] as V3, fov: 40 },
  /** medium on the machine's front half in the cut: the cutterhead, the chambers and a little of the shield */
  FRONT_MED: { pos: [FACE_X + 4, AXIS + 4, 34] as V3, look: [FACE_X - 4, AXIS + 0.5, -1] as V3, fov: 40 },
  /** the creek's wide: water and boats on top, the section down to the machine */
  CREEK_WIDE: { pos: [92, 24, 104] as V3, look: [22, AXIS * 0.52, -14] as V3, fov: 44 },
  /** Hook ends, Press opens: medium on the machine in its bore, the tunnel behind it */
  HOOK_END: { pos: [FACE_X + 17, AXIS + 6, 34] as V3, look: [FACE_X - 4, AXIS + 0.3, -1] as V3, fov: 40 },
  /** Press ends, Crack opens: medium on the cutter and the wet face, the bead stopped short */
  PRESS_END: { pos: [FACE_X + 6.5, AXIS + 3.2, 27] as V3, look: [FACE_X + 0.5, AXIS + 1.2, 0] as V3, fov: 40 },
  /** Crack ends, Wall opens (chamber.tsx VIEW.wallStart in creek metres): medium on the cutter and the face */
  CRACK_END: { pos: [FACE_X + 3.0, AXIS + 3.15, 27.0] as V3, look: [FACE_X - 1.4, AXIS + 0.4, -0.5] as V3, fov: 38 },
};

/** the morning sun over the creek (the same as the chamber beats', so the match cuts keep their light); a front fill
 * lights the section */
export const CREEK_SUN: V3 = [-18, 24, -10];

export type CreekProps = { cut?: number; tunnelTo?: number; seep?: number; lights?: number; boats?: boolean; city?: boolean; birds?: boolean };
export type MachineProps = MixshieldProps & { tunnelTo?: number };

/** the Mixshield placed at the face (creek metres): its cutterhead's face at `tunnelTo`, its body along -x; whole by
 * default (`cut` 1 opens its z <= 0 half), no back-up gantries (the creek's own tunnel runs on behind it) */
export const MachineAt: React.FC<MachineProps> = ({ tunnelTo = FACE_X, cut = 0, gantries = 0, trough = false, ...rest }) => (
  <group position={mpt([0, 0, 0], tunnelTo)}>
    <Mixshield cut={cut} gantries={gantries} trough={trough} {...rest} />
  </group>
);

/**
 * The whole world for a beat: the stage (morning light, haze), the camera at `pose`, the creek cut open and the
 * machine at the face. `children` are drawn in creek metres. `creek` null leaves the creek out, `machine` null the
 * machine. The creek's face defaults to FACE_X + GAP, the machine's cutterhead to FACE_X. `t` is the creek's clock
 * (boats, ripples; default f + 40). `focus` a point in metres for the lens.
 */
export const CreekWorld: React.FC<{
  f: number;
  pose: { pos: V3; look: V3; fov: number };
  creek?: CreekProps | null;
  machine?: MachineProps | null;
  t?: number;
  shadowBox?: number;
  focus?: V3 | null;
  bokeh?: number;
  exposure?: number;
  fog?: { near: number; far: number };
  overlay?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ f, pose, creek = {}, machine = {}, t, shadowBox, focus = null, bokeh = 4, exposure, fog, overlay, children }) => {
  const dist = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const box = shadowBox ?? Math.max(3, Math.min(26, dist * 0.7));
  const faceAt = creek?.tunnelTo ?? (machine?.tunnelTo ?? FACE_X) + GAP;
  const machineAt = machine?.tunnelTo ?? FACE_X;
  return (
    <Freeze frame={f}>
      <DayStage sun={CREEK_SUN} fog={fog ?? { near: 70 + dist, far: 520 + dist * 2 }} fogColor="#d3dde3" shadowBox={box} shadowAt={pose.look}
        quality="fast" softShadows={0} exposure={exposure ?? 1.25} focus={focus ? ck(focus) : null} bokeh={bokeh} overlay={overlay}>
        <CamNow pose={pose} />
        <directionalLight position={[0.4 + FACE_X * S, 0.8 + AXIS * S + 3, 4]} intensity={0.75} color="#fff1de" />
        <CreekScale>
          {creek ? <ThaneCreek t={t ?? f + 40} {...creek} tunnelTo={faceAt} /> : null}
          {machine ? <MachineAt {...machine} tunnelTo={machineAt} t={machine.t ?? f / 30} /> : null}
          {children}
        </CreekScale>
      </DayStage>
    </Freeze>
  );
};

// ---- small pieces (creek metres) ---------------------------------------------------------------------------------

/** flat triangles in the plane they are given (positions x, y, z per vertex), facing +z */
const FlatTris: React.FC<{ pos: number[]; children: React.ReactNode; z?: number; order?: number; k?: string }> = ({ pos, children, z = 0, order = 3, k = "" }) => {
  const arr = useMemo(() => new Float32Array(pos), [pos]);
  const nor = useMemo(() => { const n = new Float32Array(pos.length); for (let i = 2; i < n.length; i += 3) n[i] = 1; return n; }, [pos]);
  if (pos.length < 9) return null;
  return (
    <mesh position={[0, 0, z]} renderOrder={order}>
      <bufferGeometry key={`${k}${pos.length}|${pos[0]}|${pos[pos.length - 1]}`}>
        <bufferAttribute attach="attributes-position" args={[arr, 3]} />
        <bufferAttribute attach="attributes-normal" args={[nor, 3]} />
      </bufferGeometry>
      {children}
    </mesh>
  );
};

/** the rotation (Euler, order ZXY) that turns +y onto the direction `d` */
export const alongY = (d: V3): [number, number, number, "ZXY"] => {
  const l = Math.hypot(d[0], d[1], d[2]) || 1;
  const x = d[0] / l, y = d[1] / l, z = d[2] / l;
  return [Math.asin(Math.max(-1, Math.min(1, z))), 0, Math.atan2(-x, y), "ZXY"];
};

/** a jagged crack opening in the section's face (the plane z = 0): from `at` (x, y) along `dir` (radians), `len`
 * metres, with two branches; `k` 0..1 draws it out and widens it; `wet` darkens it and wets its lips */
export const FaceCrack: React.FC<{ at: [number, number]; dir?: number; len?: number; k: number; wet?: number; seed?: string; z?: number }> = ({
  at, dir = -2.2, len = 7, k, wet = 0, seed = "crk", z = 0.07,
}) => {
  const kk = Math.round(clamp01(k) * 40) / 40;
  const { core, lip } = useMemo(() => {
    const core: number[] = [], lip: number[] = [];
    const walk = (x0: number, y0: number, a0: number, L: number, w0: number, key: string, n: number) => {
      const pts: [number, number, number][] = [];
      let x = x0, y = y0, a = a0;
      for (let i = 0; i <= n; i++) {
        pts.push([x, y, w0 * (1 - (i / n) * 0.85)]);
        a += (random(`${seed}${key}${i}`) - 0.5) * 0.9;
        x += Math.cos(a) * (L / n); y += Math.sin(a) * (L / n);
      }
      const shown = Math.max(2, Math.ceil(pts.length * kk));
      for (let i = 0; i < Math.min(pts.length, shown) - 1; i++) {
        const [xa, ya, wa] = pts[i]!, [xb, yb, wb] = pts[i + 1]!;
        const dx = xb - xa, dy = yb - ya, d = Math.hypot(dx, dy) || 1;
        const nx = -dy / d, ny = dx / d;
        for (const [out, s] of [[core, 1], [lip, 2.2]] as [number[], number][]) {
          const ka = wa * (0.25 + 0.75 * kk) * s, kb = wb * (0.25 + 0.75 * kk) * s;
          out.push(xa + nx * ka, ya + ny * ka, 0, xa - nx * ka, ya - ny * ka, 0, xb + nx * kb, yb + ny * kb, 0);
          out.push(xa - nx * ka, ya - ny * ka, 0, xb - nx * kb, yb - ny * kb, 0, xb + nx * kb, yb + ny * kb, 0);
        }
      }
      return pts;
    };
    const main = walk(at[0], at[1], dir, len, 0.32, "m", 14);
    const b1 = main[5]!, b2 = main[9]!;
    if (kk > 0.35) walk(b1[0], b1[1], dir + 0.9, (len * 0.4 * (kk - 0.35)) / 0.65, 0.14, "a", 6);
    if (kk > 0.55) walk(b2[0], b2[1], dir - 0.8, (len * 0.35 * (kk - 0.55)) / 0.45, 0.12, "b", 5);
    return { core, lip };
  }, [kk, at[0], at[1], dir, len, seed]);
  if (kk < 0.01) return null;
  const w = clamp01(wet);
  return (
    <group>
      <FlatTris pos={lip} z={z - 0.01} order={2} k="lip">
        <meshStandardMaterial color="#3e352b" roughness={0.12} transparent opacity={0.45 + 0.3 * w} depthWrite={false} side={2} />
      </FlatTris>
      <FlatTris pos={core} z={z} order={3} k="core">
        <meshStandardMaterial color={w > 0.5 ? "#0b0a09" : "#1d1711"} roughness={0.35} side={2} polygonOffset polygonOffsetFactor={-2} />
      </FlatTris>
    </group>
  );
};

/** a jet of muddy water: `from` (metres), `dir` its direction, `k` 0..1 its strength, `t` the frame (drops stream out
 * and fall), `len` how far the core reaches at full strength */
export const Spurt: React.FC<{ from: V3; dir: V3; k: number; t: number; len?: number; n?: number; seed?: string; color?: string; r?: number }> = ({
  from, dir, k, t, len = 6, n = 70, seed = "sp", color = "#7a6a4e", r = 0.38,
}) => {
  const kk = clamp01(k);
  if (kk < 0.02) return null;
  const d = Math.hypot(...dir) || 1;
  const u: V3 = [dir[0] / d, dir[1] / d, dir[2] / d];
  const L = len * (0.3 + 0.7 * kk);
  const segs = 7;
  const pts: V3[] = Array.from({ length: segs + 1 }, (_, i) => {
    const s = (i / segs) * L;
    const wob = 0.05 * Math.sin(t * 0.9 + i * 1.3);
    return [from[0] + u[0] * s, from[1] + u[1] * s - 0.06 * s * s + wob, from[2] + u[2] * s];
  });
  return (
    <group>
      {pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1]!;
        const v: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const l = Math.hypot(...v);
        const rr = r * kk * (1 + i * 0.18);
        return (
          <mesh key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={alongY(v)}>
            <cylinderGeometry args={[rr * 1.12, rr, l * 1.05, 10, 1, true]} />
            <meshStandardMaterial color={color} roughness={0.12} metalness={0.05} transparent opacity={0.82} />
          </mesh>
        );
      })}
      {Array.from({ length: n }, (_, i) => {
        const ph = (((t * (0.035 + 0.02 * random(`${seed}v${i}`)) + random(`${seed}p${i}`)) % 1) + 1) % 1;
        const s = ph * L * 1.35;
        const spr = 0.5 + ph * 1.2;
        const p: V3 = [from[0] + u[0] * s + (random(`${seed}x${i}`) - 0.5) * spr, from[1] + u[1] * s - 0.09 * s * s + (random(`${seed}y${i}`) - 0.5) * spr, from[2] + u[2] * s + (random(`${seed}z${i}`) - 0.5) * spr];
        const sz = (0.07 + 0.12 * random(`${seed}s${i}`)) * (1 - ph * 0.5) * (0.4 + 0.6 * kk);
        return (
          <mesh key={`d${i}`} position={p} scale={sz}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={color} roughness={0.1} transparent opacity={0.9} />
          </mesh>
        );
      })}
      <sprite position={from} scale={[1.6 * kk + 0.3 * Math.sin(t * 0.7), 1.6 * kk, 1]}>
        <spriteMaterial map={glowTexture()} color="#e9e2d2" transparent opacity={0.5} depthWrite={false} />
      </sprite>
    </group>
  );
};

/** a closed convex cross-section (z, y about the axis) swept along x from 0 to -1: flat-shaded positions and normals */
function prism(poly: [number, number][]): { pos: Float32Array; nor: Float32Array } {
  const pos: number[] = [], nor: number[] = [];
  const tri = (a: V3, b: V3, c: V3, nn: V3) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) nor.push(...nn); };
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const [za, ya] = poly[i]!, [zb, yb] = poly[(i + 1) % n]!;
    const ex = zb - za, ey = yb - ya, l = Math.hypot(ex, ey) || 1;
    const nn: V3 = [0, -ex / l, ey / l];
    tri([0, ya, za], [-1, ya, za], [-1, yb, zb], nn);
    tri([0, ya, za], [-1, yb, zb], [0, yb, zb], nn);
  }
  const [z0, y0] = poly[0]!;
  for (let i = 1; i < n - 1; i++) {
    const [z1, y1] = poly[i]!, [z2, y2] = poly[i + 1]!;
    tri([0, y0, z0], [0, y1, z1], [0, y2, z2], [1, 0, 0]);
    tri([-1, y0, z0], [-1, y2, z2], [-1, y1, z1], [-1, 0, 0]);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor) };
}
const floodCache = new Map<string, { pos: Float32Array; nor: Float32Array }>();

/** muddy water filling the bored tunnel's open half from its floor up to `level` (metres, absolute y), between x0 and
 * x1 (x1 the front end): `k` 0..1 fades it in; foam on top runs with `t` */
export const BoreFlood: React.FC<{ level: number; x0: number; x1: number; k?: number; t: number; r?: number; color?: string }> = ({
  level, x0, x1, k = 1, t, r = CREEK.Ri - 0.08, color = "#6d5c40",
}) => {
  const h = Math.round(Math.max(-r + 0.05, Math.min(r - 0.05, level - AXIS)) * 20) / 20;
  const key = `${h}|${r.toFixed(2)}`;
  let g = floodCache.get(key);
  if (!g) {
    const top = Math.acos(Math.max(-1, Math.min(1, -h / r)));
    const poly: [number, number][] = [[0, -r]];
    const N = 28;
    for (let i = 1; i <= N; i++) { const a = (i / N) * top; poly.push([-r * Math.sin(a), -r * Math.cos(a)]); }
    poly.push([0, h]);
    g = prism(poly);
    floodCache.set(key, g);
  }
  if (k < 0.02 || x1 - x0 < 0.05) return null;
  const L = x1 - x0;
  const halfW = Math.sqrt(Math.max(0, r * r - h * h));
  return (
    <group>
      <mesh position={[x1, AXIS, 0]} scale={[L, 1, 1]} renderOrder={6}>
        <bufferGeometry key={key}>
          <bufferAttribute attach="attributes-position" args={[g.pos, 3]} />
          <bufferAttribute attach="attributes-normal" args={[g.nor, 3]} />
        </bufferGeometry>
        {/* seen through the whole machine and the lining (an x-ray of the flood inside), so the water reads at once */}
        <meshBasicMaterial color={color} transparent opacity={0.62 * clamp01(k)} depthWrite={false} depthTest={false} side={2} toneMapped={false} />
      </mesh>
      {/* the water's surface: a bright rippling line across the section, seen through like the water */}
      <mesh position={[x1 - L / 2, AXIS + h + 0.04 * Math.sin(t * 0.4), 0.3]} scale={[L, 0.22, 0.05]} renderOrder={8}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#d8f0ff" transparent opacity={0.9 * clamp01(k)} depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const u = (((t * 0.02 + i / 6) % 1) + 1) % 1;
        return (
          <mesh key={i} position={[x1 - u * L, AXIS + h + 0.03, -halfW * (0.2 + 0.6 * random(`bf${i}`))]} rotation-x={-Math.PI / 2} scale={[2.5 + 2 * random(`bfl${i}`), 0.25, 1]} renderOrder={7}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#d9cfba" transparent opacity={0.4 * clamp01(k)} depthWrite={false} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** the air cushion's silver bubble: `at` its centre (metres), `r` its radius, `k` 0..1 (it swells in), `glint` 0..1 a
 * flash of light across it, `glow` 0..1 a light from inside, `t` the frame (it breathes) */
export const AirBubble: React.FC<{ at: V3; r?: number; k: number; glint?: number; t: number; glow?: number }> = ({ at, r = 0.75, k, glint = 0, t, glow = 0 }) => {
  const kk = sm(k);
  if (kk < 0.02) return null;
  const br = 1 + 0.04 * Math.sin(t * 0.21) + 0.03 * Math.sin(t * 0.37 + 1);
  const s = r * kk;
  const g = clamp01(glint);
  return (
    <group position={at}>
      <mesh scale={[s * br * 1.25, s * (2 - br) * 0.82, s * br]}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshPhysicalMaterial color="#dfe7ee" metalness={0.75} roughness={0.12} clearcoat={1} clearcoatRoughness={0.05} emissive="#9fb8cf" emissiveIntensity={0.2 + 0.9 * clamp01(glow) + 0.6 * g} />
      </mesh>
      <sprite scale={[s * 3.4, s * 3.4, 1]}>
        <spriteMaterial map={glowTexture()} color="#cfe6ff" transparent opacity={0.25 + 0.5 * clamp01(glow) + 0.3 * g} depthWrite={false} blending={2} />
      </sprite>
      {g > 0.02 && (
        <sprite position={[-s * 0.45, s * 0.35, s * 0.9]} scale={[s * (0.6 + 2.2 * g), s * (0.6 + 2.2 * g), 1]}>
          <spriteMaterial map={glowTexture()} color="#ffffff" transparent opacity={0.9} depthWrite={false} blending={2} />
        </sprite>
      )}
    </group>
  );
};

/** clods of wet clay breaking off the face and falling: each one leaves from a point near `at` (metres) on a frame
 * after `hit`, tumbles down and rests on `floor` (y); `n` of them over `spread` frames; `sink` lets each slump away */
export const Clods: React.FC<{ f: number; hit: number; at: V3; n?: number; spread?: number; floor: number; area?: [number, number]; seed?: string; size?: number; dir?: number; depth?: number; sink?: boolean }> = ({
  f, hit, at, n = 14, spread = 30, floor, area = [1.2, 5], seed = "cl", size = 0.35, dir = -1, depth = 2.5, sink = false,
}) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const t0 = hit + random(`${seed}t${i}`) * spread;
      const u = f - t0;
      if (u < 0) return null;
      const x0 = at[0] + (random(`${seed}x${i}`) - 0.3) * area[0];
      const y0 = at[1] + (random(`${seed}y${i}`) - 0.5) * area[1];
      const z0 = at[2] + random(`${seed}z${i}`) * depth;
      const s = size * (0.5 + random(`${seed}s${i}`));
      const g = 0.018;
      const tl = Math.sqrt(Math.max(0.01, (y0 - floor - s) / g));
      const tt = Math.min(u, tl);
      const y = Math.max(floor + s * 0.6, y0 - g * tt * tt);
      const x = x0 + dir * 0.04 * tt;
      const rot = tt * 0.12 * (random(`${seed}r${i}`) + 0.5);
      const left = sink ? 1 - clamp01((u - tl) / 12) : 1;
      if (left <= 0.02) return null;
      const ss = s * left;
      return (
        <mesh key={i} position={[x, y - (1 - left) * s, z0]} rotation={[rot, rot * 0.7, rot * 0.4]} scale={[ss * 1.3, ss, ss * 0.9]} castShadow>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#6a6253" roughness={0.55} flatShading />
        </mesh>
      );
    })}
  </group>
);

/** a bead of creek water creeping from `from` toward `to` (metres) with `k` 0..1, wobbling once it stops (`stop` 1) */
export const Bead: React.FC<{ from: V3; to: V3; k: number; t: number; r?: number; stop?: number }> = ({ from, to, k, t, r = 0.32, stop = 0 }) => {
  const e = sm(k);
  const p: V3 = [lerp(from[0], to[0], e), lerp(from[1], to[1], e), lerp(from[2], to[2], e)];
  const w = clamp01(stop) * Math.sin(t * 0.8) * 0.12;
  const stretch = 1 + (e > 0 && e < 1 ? 0.35 : 0) - w;
  return (
    <group position={p}>
      <mesh scale={[r * stretch, r * (1 + w), r]}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial color="#8fb6c6" roughness={0.02} metalness={0} transmission={0.6} thickness={0.4} clearcoat={1} transparent opacity={0.92} emissive="#3b6f86" emissiveIntensity={0.25} />
      </mesh>
      <sprite position={[-r * 0.3, r * 0.35, r * 0.8]} scale={[r * 0.7, r * 0.7, 1]}>
        <spriteMaterial map={glowTexture()} color="#ffffff" transparent opacity={0.8} depthWrite={false} blending={2} />
      </sprite>
    </group>
  );
};

/** the machine's work lights coming on: warm lamps along the shield and a light thrown on the face; `k` 0..1 */
export const WorkLights: React.FC<{ k: number; tunnelTo?: number; t: number }> = ({ k, tunnelTo = FACE_X, t }) => {
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  const flick = 0.92 + 0.08 * Math.sin(t * 1.7);
  const lamps: V3[] = ([[-2.2, 11.2, -3.0], [-6.5, 11.6, -2.2], [-10.5, 11.4, -2.8], [-3.8, 3.0, -5.6], [-8.0, 2.4, -5.4]] as V3[]).map((q) => mpt(q, tunnelTo));
  return (
    <group>
      {lamps.map((q, i) => (
        <sprite key={i} position={[q[0], q[1], q[2] + 0.5]} scale={[1.8, 1.8, 1]}>
          <spriteMaterial map={glowTexture()} color="#ffd9a0" transparent opacity={0.85 * kk * flick} depthWrite={false} blending={2} />
        </sprite>
      ))}
      <pointLight position={mpt([-5, MIXSHIELD.axis + 2, -1.5], tunnelTo)} intensity={9 * kk * flick} distance={30} decay={1.6} color="#ffe2b8" />
      <pointLight position={mpt([2.5, MIXSHIELD.axis + 1, 4], tunnelTo)} intensity={5 * kk} distance={18} decay={1.6} color="#ffe9c9" />
    </group>
  );
};

/** a translucent dark wash over the water's section from the left bank up to x = `to` (the creek's weight filling it,
 * bank to bank), `k` its depth of tone */
export const WaterWeight: React.FC<{ to: number; k: number; from?: number }> = ({ to, k, from = -CREEK.water }) => {
  const key = Math.round(to);
  const pos = useMemo(() => {
    const out: number[] = [];
    const x1 = Math.max(from + 1, Math.min(CREEK.water, key));
    const N = 60;
    for (let i = 0; i < N; i++) {
      const xa = lerp(from, x1, i / N), xb = lerp(from, x1, (i + 1) / N);
      const ya = Math.min(-0.05, bedAt(xa, 0) + 0.05), yb = Math.min(-0.05, bedAt(xb, 0) + 0.05);
      out.push(xa, ya, 0, xb, yb, 0, xb, -0.05, 0, xa, ya, 0, xb, -0.05, 0, xa, -0.05, 0);
    }
    return out;
  }, [key, from]);
  if (k < 0.02) return null;
  return (
    <FlatTris pos={pos} z={0.12} order={4} k="ww">
      <meshBasicMaterial color="#0f2a2c" transparent opacity={0.5 * Math.min(1.6, Math.max(0, k))} depthWrite={false} toneMapped={false} side={2} />
    </FlatTris>
  );
};

/** a clay lens bulging out of the face toward the cutterhead in the section plane: `k` 0..1 (0 flat, 1 the full
 * bulge of `depth` metres), `tunnelTo` the face's x */
export const FaceBulge: React.FC<{ k: number; tunnelTo?: number; depth?: number; color?: string }> = ({ k, tunnelTo = FACE_X, depth = 0.9, color = "#857a66" }) => {
  const q = Math.round(clamp01(k) * 30) / 30;
  const pos = useMemo(() => {
    const out: number[] = [];
    const R = CREEK.Rb - 0.3, N = 30, xr = tunnelTo + 0.7;
    const xb = (y: number) => tunnelTo + 0.62 - depth * q * Math.cos((y / R) * (Math.PI / 2));
    for (let i = 0; i < N; i++) {
      const ya = -R + (2 * R * i) / N, yb = -R + (2 * R * (i + 1)) / N;
      out.push(xb(ya), AXIS + ya, 0, xr, AXIS + ya, 0, xr, AXIS + yb, 0, xb(ya), AXIS + ya, 0, xr, AXIS + yb, 0, xb(yb), AXIS + yb, 0);
    }
    return out;
  }, [q, tunnelTo, depth]);
  if (q < 0.02) return null;
  return (
    <FlatTris pos={pos} z={0.09} order={3} k="fb">
      <meshStandardMaterial color={color} roughness={0.4} polygonOffset polygonOffsetFactor={-3} side={2} />
    </FlatTris>
  );
};

/** a silver glint seen through the whole shield (something inside, not yet shown): a four-point star that breathes
 * and flares on `hit`; drawn over what is in front of it; `s` its size in metres */
export const ShellGlint: React.FC<{ at: V3; k: number; f: number; s?: number; hit?: number }> = ({ at, k, f, s = 0.8, hit }) => {
  const kk = clamp01(k);
  if (kk < 0.02) return null;
  const br = 0.75 + 0.25 * Math.sin(f * 0.23) + 0.9 * kickAt(f, hit, 16);
  const c = s * br;
  const mat = (o: number, color: string) => <spriteMaterial map={glowTexture()} color={color} transparent opacity={o} depthWrite={false} depthTest={false} blending={2} />;
  return (
    <group position={at}>
      <sprite scale={[c, c, 1]} renderOrder={12}>{mat(0.85 * kk, "#f4f8ff")}</sprite>
      <sprite scale={[c * 3.2, c * 0.16, 1]} renderOrder={12}>{mat(0.6 * kk, "#cfe2ff")}</sprite>
      <sprite scale={[c * 0.16, c * 3.2, 1]} renderOrder={12}>{mat(0.6 * kk, "#cfe2ff")}</sprite>
    </group>
  );
};

/** a cast net thrown from the small boat (at about `from`, metres on the water) toward `at`: it leaves on `hit`,
 * opens as it flies, lands flat with a splash and sinks */
export const NetThrow: React.FC<{ f: number; hit: number; at: V3; from?: V3; len?: number }> = ({ f, hit, at, from, len = 20 }) => {
  const netTex = canvasTexture("tc73-castnet", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(235,225,200,0.95)"; g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 126 * Math.cos((i / 16) * TAU), 128 + 126 * Math.sin((i / 16) * TAU)); g.stroke(); }
    for (let r = 14; r < 128; r += 12) { g.beginPath(); g.arc(128, 128, r, 0, TAU); g.stroke(); }
    g.lineWidth = 6; g.strokeStyle = "rgba(90,90,90,1)"; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.stroke();
  });
  const u = (f - hit) / len;
  if (u < 0) return null;
  const src: V3 = from ?? [at[0] + 4, 1.8, at[2] - 5];
  const fl = Math.min(1, u);
  const pos: V3 = [lerp(src[0], at[0], fl), lerp(src[1], at[1] + 0.06, fl) + 4.2 * Math.sin(Math.PI * fl) * (1 - fl * 0.3), lerp(src[2], at[2], fl)];
  const r = 0.4 + 2.4 * sm(fl * 1.4);
  const after = Math.max(0, (f - hit - len) / 30);
  const y = u <= 1 ? pos[1] : at[1] + 0.06 - 1.2 * after;
  const tilt = u <= 1 ? (1 - fl) * 0.9 : 0;
  return (
    <group>
      {after < 1 && (
        <mesh position={[pos[0], y, pos[2]]} rotation={[-Math.PI / 2 + tilt, 0, f * 0.05]} scale={[r, r, 1]}>
          <circleGeometry args={[1, 32]} />
          <meshStandardMaterial map={netTex} transparent alphaTest={0.2} side={2} roughness={0.9} />
        </mesh>
      )}
      {u > 1 && after < 1 && (
        <mesh position={[at[0], 0.1, at[2]]} rotation-x={-Math.PI / 2} scale={[2.6 + 5 * after, 2.6 + 5 * after, 1]}>
          <ringGeometry args={[0.92, 1, 48]} />
          <meshBasicMaterial color="#eef0e6" transparent opacity={0.6 * Math.max(0, 1 - after)} depthWrite={false} toneMapped={false} side={2} />
        </mesh>
      )}
      {u > 1 && after < 0.6 && Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * TAU, sp = 1.5 + random(`nd${i}`) * 1.5, tt = after * 30;
        return (
          <sprite key={i} position={[at[0] + Math.cos(a) * (2.6 + sp * tt * 0.08), 0.1 + Math.max(0, 0.22 * tt - 0.012 * tt * tt), at[2] + Math.sin(a) * (2.6 + sp * tt * 0.08)]} scale={[0.35, 0.35, 1]}>
            <spriteMaterial map={glowTexture()} color="#f2f4ee" transparent opacity={0.8} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** the tunnel's wall lamps coming on one after another from the machine back toward the shore: starting on frame
 * `at`, over `len` frames; a bright runner leads */
export const TunnelRun: React.FC<{ f: number; at: number; len?: number; from?: number; to?: number }> = ({ f, at, len = 34, from = FACE_X + GAP - CREEK.machineLen, to = CREEK.start }) => {
  if (f < at) return null;
  const u = clamp01((f - at) / len);
  const runX = lerp(from, to, sm(u));
  const ly = AXIS + 3.1, lz = -Math.sqrt(CREEK.Ri * CREEK.Ri - 3.1 * 3.1) + 0.6;
  const lamps: number[] = [];
  for (let i = 0; CREEK.start + i * CREEK.ringW < from; i += 3) lamps.push(CREEK.start + i * CREEK.ringW + 1);
  return (
    <group>
      {lamps.filter((x) => x >= runX).map((x) => {
        const on = clamp01((x - runX) / 6);
        return (
          <sprite key={x} position={[x, ly, lz]} scale={[1.6 * on + 0.2, 1.6 * on + 0.2, 1]}>
            <spriteMaterial map={glowTexture()} color="#ffe2b0" transparent opacity={0.85} depthWrite={false} blending={2} />
          </sprite>
        );
      })}
      {u < 1 && (
        <sprite position={[runX, ly, lz]} scale={[4.5, 4.5, 1]}>
          <spriteMaterial map={glowTexture()} color="#fff4dc" transparent opacity={0.95} depthWrite={false} blending={2} />
        </sprite>
      )}
    </group>
  );
};

/** the rewind look over the picture (an HTML overlay): faint horizontal tape lines and a cool tint, `k` 0..1 */
export const RewindVeil: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k < 0.02) return null;
  const lines = Array.from({ length: 7 }, (_, i) => (random(`rw${i}`) * 1920 + t * (40 + i * 13)) % 1920);
  // a tape-rewind mark (two solid triangles pointing back) that blinks while the picture runs backward
  const blink = 0.75 + 0.25 * Math.sin(t * 0.6);
  const tri = (x: number) => (
    <div style={{ position: "absolute", left: x, top: 230, width: 0, height: 0, borderTop: "62px solid transparent", borderBottom: "62px solid transparent", borderRight: `96px solid rgba(255,255,255,${0.85 * k * blink})` }} />
  );
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `rgba(90,130,190,${0.22 * k})` }}>
      {lines.map((y, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 3 + (i % 3) * 2, background: `rgba(255,255,255,${0.32 * k})` }} />)}
      {tri(120)}
      {tri(216)}
    </div>
  );
};

export { TAU, clamp01, sm, lerp };
export default {};
