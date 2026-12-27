// The Darjeeling hillside world (first made for v-20261227-71; the zig-zag set, zigzag.tsx, and the toy train, toytrain.tsx,
// are used as they are).
// Metres in the zig-zag set's own frame (../../three/daylight/zigzag.tsx, not edited): x along the hill (the lower leg
// climbs toward +x), z out of the hill toward the valley, the hill rising toward -z. Here:
// - `HillWorld`: a clear Darjeeling morning (sun from the east over the valley, haze only far away), the camera pose,
//   the hills round the set (`Surround`: the slope running on along the valley, the valley floor and the far ridges, the
//   mountain rising behind the ridge, cedar belts) and the set's children.
// - Routes: `routeUp` (the lower leg, then the headshunt), `routeBack` (out of the headshunt backwards, then the upper
//   leg), `routeGhost` (the what-if: the headshunt, then a straight track straight up the slope), `routeLoop` (the
//   loop round the knoll). A route maps a distance d to a rail-top point.
// - `TrainOn`: the engine and its coaches on a route, each vehicle set on its own two axles/bogies (so coaches follow
//   curves), wheels turned by the distance run, chimney puffs by how hard it works, sparks and steam for wheelspin,
//   passengers in the windows (who can wave).
// - What-if and mark pieces: `GhostTrack`, `LegGlow` (a leg lit along its length), `HillLine` (a line straight up the
//   ground), `ConeHill` (the steep cone the loop circles), `LeadTrack`, `GhostZ`, `Mist`, `Pointsman`.
// - Camera: `view(target, yaw, pitch, dist, fov)` (yaw 0 = from the valley side, +90 = from +x), `K` keys, `camPath`.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import { camPath, CamNow, type PathKey } from "./jamnagar";
import { glowTexture } from "../core";
import { Person } from "./models";
import { coachX, Puff, ToyCoach, ToyEngine, ToyTrack, TT } from "./toytrain";
import {
  BUFFER_FACE_X, GRADE, LEG_LEN, LOOP, LOOP_CROSS, loopPath, Zigzag, RAIL_C, surfaceAt, Y_LEVEL, ZZ, ZZ_BOUNDS, ZZ_POINTS, zigzagPath, type Leg,
} from "./zigzag";

export { camPath, CamNow };
export type { PathKey };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeIO = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const TAU = Math.PI * 2;
const frac = (x: number) => x - Math.floor(x);
const rnd = (k: string) => random(`hs-${k}`);

// ---- the line's lengths and the train's stops --------------------------------------------------------------------

export const LLOW = LEG_LEN.lower;
export const LHS = LEG_LEN.headshunt;
export const LUP = LEG_LEN.upper;
/** the engine's front from its centre, the train's rear from the engine centre (two coaches) */
export const NOSE = TT.front + 0.16;
export const TAIL = -(coachX(1) - TT.coachLen / 2 - 0.16);
/** the engine's centre (routeUp) when it stands at the buffer stop */
export const D_STOP = LLOW + LHS - NOSE - 0.25;
/** the same spot on routeBack, where the reverse starts */
export const D_BACK0 = LHS - (D_STOP - LLOW);
/** where the hook's own shot stops the train (routeUp): the engine past the points, the last coach still on the lower leg */
export const D_HOOK = LLOW + 13;
/** where the what-if slide leaves it (routeUp), ready to run into the headshunt */
export const D_SLID = LLOW + 10;
/** the reverse at the moment of the flash-forward (routeBack): the coaches backing onto the upper leg */
export const D_FLASH = 14.6;
/** the engine's speed (m per story frame) leaving the share beat, which the hook's flash keeps */
export const V_FLASH = 0.25;

// ---- routes -----------------------------------------------------------------------------------------------------

export type Route = (d: number) => V3;
const P = (leg: Leg, s: number): V3 => zigzagPath(leg, s).pos;

/** the lower leg, then the headshunt (forward running) */
export const routeUp: Route = (d) => {
  if (d < 0) return [ZZ.x0 + d, d * GRADE, 0];
  if (d <= LLOW) return P("lower", d);
  if (d <= LLOW + LHS) return P("headshunt", d - LLOW);
  return [BUFFER_FACE_X + (d - LLOW - LHS), Y_LEVEL, 0];
};
/** out of the headshunt from the buffer stop, over the points and up the upper leg (the reverse) */
export const routeBack: Route = (d) => {
  if (d < 0) return [BUFFER_FACE_X - d, Y_LEVEL, 0];
  if (d <= LHS) return P("headshunt", LHS - d);
  if (d <= LHS + LUP) return P("upper", d - LHS);
  const e = P("upper", LUP), q = d - LHS - LUP;
  return [e[0] - q, e[1] + q * GRADE, e[2]];
};

/** the what-if straight track: it leaves the headshunt at GHOST.branch (headshunt s), turns uphill on a tight curve and
 * runs straight up the slope; its rail top follows the ground (smoothed) */
export const GHOST = { branch: 14, r: 4, run: 20 };
const GHOST_ARC = (GHOST.r * Math.PI) / 2;
export const GHOST_LEN = GHOST_ARC + GHOST.run;
export const GHOST_ARC_LEN = GHOST_ARC;
const ghostPlan = (u: number): [number, number] => {
  const xb = ZZ.toeX + GHOST.branch;
  if (u <= GHOST_ARC) { const a = u / GHOST.r; return [xb + GHOST.r * Math.sin(a), -(GHOST.r - GHOST.r * Math.cos(a))]; }
  return [xb + GHOST.r, -GHOST.r - (u - GHOST_ARC)];
};
const GSTEP = 0.25;
let GTAB: V3[] | null = null;
const ghostTable = (): V3[] => {
  if (GTAB) return GTAB;
  const n = Math.ceil(GHOST_LEN / GSTEP) + 1;
  const raw: number[] = [];
  for (let i = 0; i < n; i++) { const [x, z] = ghostPlan(i * GSTEP); raw.push(Math.max(Y_LEVEL, surfaceAt(x, z) + 0.45)); }
  const sm = raw.map((_, i) => {
    let s = 0, c = 0;
    for (let j = -8; j <= 8; j++) { const v = raw[Math.min(n - 1, Math.max(0, i + j))]!; s += v; c++; }
    return s / c;
  });
  GTAB = raw.map((y, i) => {
    const [x, z] = ghostPlan(i * GSTEP);
    // level where it leaves the headshunt, then never under the ground
    const lv = i * GSTEP < GHOST_ARC * 0.6 ? Y_LEVEL : Math.max(sm[i]!, y - 0.1);
    return [x, lv, z] as V3;
  });
  return GTAB;
};
/** a point on the what-if track, u metres from where it leaves the headshunt */
export const ghostAt = (u: number): V3 => {
  if (u <= 0) return P("headshunt", GHOST.branch + u);
  const T = ghostTable(), f = Math.min(u, GHOST_LEN) / GSTEP, i = Math.min(T.length - 2, Math.floor(f)), t = f - i;
  const a = T[i]!, b = T[i + 1]!;
  const p: V3 = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  if (u > GHOST_LEN) { const q = u - GHOST_LEN; p[2] -= q; p[1] += q * 0.4; }
  return p;
};
/** the lower leg, the headshunt to the branch, then the what-if track */
export const routeGhost: Route = (d) => (d <= LLOW + GHOST.branch ? routeUp(d) : ghostAt(d - LLOW - GHOST.branch));
export const D_BRANCH = LLOW + GHOST.branch;

/** the loop: in from the back edge (s = 0), round the knoll, over its own entry on the bridge */
export const routeLoop: Route = (s) => {
  if (s >= 0 && s <= LOOP.len) return loopPath(s).pos;
  const e = s < 0 ? 0 : LOOP.len, q = s - e;
  const p = loopPath(e), hx = Math.cos(p.yaw), hz = -Math.sin(p.yaw);
  return [p.pos[0] + hx * q, p.pos[1] + q * GRADE, p.pos[2] + hz * q];
};

// ---- the vehicles on a route ------------------------------------------------------------------------------------

type Place = { pos: V3; rot: [number, number, number] };
/** a vehicle whose centre is at route distance p, its two axles/bogies `off` either side; `dir` +1 when its +x points
 * toward increasing d */
export function placeOn(route: Route, p: number, off: number, dir: 1 | -1): Place {
  const a = route(p + dir * off), b = route(p - dir * off);
  const vx = a[0] - b[0], vy = a[1] - b[1], vz = a[2] - b[2];
  return { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [0, Math.atan2(-vz, vx), Math.atan2(vy, Math.hypot(vx, vz))] };
}
const BOGIE = TT.coachLen / 2 - 1.3;

/** where the engine is (rail top between its axles) and its heading, for camera aiming */
export function engineAt(route: Route, d: number, dir: 1 | -1 = 1): Place { return placeOn(route, d, TT.ax, dir); }
/** a point given in the engine's own frame (x forward, y up from the rail top), in the set */
export function enginePoint(route: Route, d: number, dir: 1 | -1, local: V3): V3 {
  const e = engineAt(route, d, dir);
  const v = new THREE.Vector3(...local).applyEuler(new THREE.Euler(...e.rot));
  return [e.pos[0] + v.x, e.pos[1] + v.y, e.pos[2] + v.z];
}

const SKIN = ["#8a5a3e", "#9c6a4a", "#7a4e35", "#b07c58", "#6f4630"];
const SHIRTS = ["#c8473a", "#2f6f9a", "#e3b23c", "#6a8f3a", "#f2efe6", "#8a3f7a", "#d8743a", "#3c4f7a"];
const MATS = new Map<string, THREE.Material>();
function cached<T extends THREE.Material>(k: string, make: () => T): T { let m = MATS.get(k) as T | undefined; if (!m) { m = make(); MATS.set(k, m); } return m; }
const rm = (c: string, r = 0.75) => cached(`r${c}${r}`, () => new THREE.MeshStandardMaterial({ color: c, roughness: r }));

/** passengers behind a coach's windows (both sides), in the coach's frame; `wave` 0..1 puts arms out on the valley side */
const Riders: React.FC<{ seed: number; t: number; wave?: number }> = ({ seed, t, wave = 0 }) => {
  const body = TT.coachLen - 1.1, n = 6, pitch = body / n;
  return (
    <group>
      {[1, -1].flatMap((s) => Array.from({ length: n }, (_, i) => {
        const k = `${seed}-${s}-${i}`;
        if (rnd(`rp${k}`) < 0.22) return null;
        const x = -body / 2 + pitch * (i + 0.5) + (rnd(`rx${k}`) - 0.5) * 0.2;
        const z = s * 0.6;
        const skin = rm(SKIN[Math.floor(rnd(`rs${k}`) * SKIN.length)]!, 0.6);
        const shirt = rm(SHIRTS[Math.floor(rnd(`rc${k}`) * SHIRTS.length)]!, 0.9);
        const bob = 0.012 * Math.sin(t * 0.21 + i * 1.7 + seed);
        const waves = wave > 0 && s > 0 && rnd(`rw${k}`) < 0.6;
        const w = waves ? wave : 0;
        const sw = Math.sin(t * 0.45 + i * 2.1) * 0.35;
        return (
          <group key={k} position={[x, bob, z]}>
            <mesh position={[0, 1.55, 0]} material={shirt} castShadow><boxGeometry args={[0.34, 0.42, 0.26]} /></mesh>
            <mesh position={[0, 1.88 + 0.06 * w, s * 0.08 * w]} material={skin} castShadow><sphereGeometry args={[0.115, 14, 10]} /></mesh>
            <mesh position={[0, 1.94 + 0.06 * w, s * 0.08 * w - s * 0.02]} material={rm("#1b1512", 0.7)}><sphereGeometry args={[0.118, 12, 8, 0, TAU, 0, 1.3]} /></mesh>
            {w > 0.02 && (
              <group position={[0.05, 1.68, s * 0.15]} rotation={[s * (1.15 + sw) * w, 0, 0.25 * w]}>
                <mesh position={[0, 0.27, 0]} material={shirt}><cylinderGeometry args={[0.045, 0.05, 0.5, 8]} /></mesh>
                <mesh position={[0, 0.56, 0]} material={skin}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
              </group>
            )}
          </group>
        );
      }))}
    </group>
  );
};

let sparkMat: THREE.SpriteMaterial | null = null;
/** sparks thrown back off slipping wheels, in the engine's frame */
const Sparks: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (k <= 0.01) return null;
  if (!sparkMat) sparkMat = new THREE.SpriteMaterial({ map: glowTexture(), color: "#ffb04a", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  return (
    <group>
      {Array.from({ length: 36 }, (_, i) => {
        const life = frac(t / 9 + rnd(`sp${i}`));
        const ax = (i % 2 ? 1 : -1) * TT.ax, side = i % 4 < 2 ? 1 : -1;
        const vx = -(1.2 + rnd(`sv${i}`) * 1.6), vy = 0.5 + rnd(`sy${i}`) * 0.9, vz = side * (0.2 + rnd(`sz${i}`) * 0.6);
        const tt = life * 0.9;
        const s = 0.07 * (1 - life) * k + 0.01;
        return <sprite key={i} material={sparkMat!} position={[ax + vx * tt, 0.03 + vy * tt - 1.6 * tt * tt, side * TT.railZ + vz * tt]} scale={[s, s, s]} />;
      })}
    </group>
  );
};

/** the engine and `coaches` coaches with the engine's centre at route distance d. `dir` +1: the engine faces increasing
 * d (running forward); -1: it faces back down the route and the coaches lead (the reverse). `work` 0..1 how hard it
 * pulls (puff rate), `spin` extra wheel turn in metres (wheelspin), `sparks` 0..1, `drain` 0..1 cylinder steam. */
export const TrainOn: React.FC<{
  route: Route; d: number; dir?: 1 | -1; t: number; coaches?: number; work?: number; spin?: number; sparks?: number; drain?: number;
  riders?: boolean; wave?: number; scale?: number;
  /** the frame of the word the train acts on: a hard blast from the chimney and the couplings taking up their slack */
  hit?: number;
}> = ({ route, d, dir = 1, t, coaches = 2, work = 0.4, spin = 0, sparks = 0, drain = 0, riders = true, wave = 0, hit = -1e9 }) => {
  const roll = dir * d + spin;
  const eng = placeOn(route, d, TT.ax, dir);
  const since = t - hit;
  const blast = since >= 0 && since < 34 ? since / 34 : -1;
  // each coach jerks a little later than the one before it as the slack runs down the train
  const slack = (i: number) => { const x = since - 3 * (i + 1); return x < 0 || x > 40 ? 0 : 0.09 * Math.exp(-x / 9) * Math.sin(x * 0.8); };
  const period = lerp(38, 8, clamp01(work));
  const puffs = [0, 1, 2].map((j) => frac(t / (3 * period) + j / 3));
  const drains = [0, 1].map((j) => frac(t / 14 + j / 2));
  return (
    <group>
      <group position={eng.pos} rotation={eng.rot}>
        <ToyEngine roll={roll} puff={0} drain={0} />
        {work > 0.03 && puffs.map((p, j) => <Puff key={j} puff={p} at={[TT.chimX, TT.chimTop - 0.05, 0]} />)}
        {blast >= 0 && [0, 0.18, 0.36].map((o) => <Puff key={`b${o}`} puff={Math.min(0.999, blast + o * (1 - blast))} at={[TT.chimX, TT.chimTop - 0.05, 0]} />)}
        {drain > 0.02 && drains.map((p, j) => [1, -1].map((s) => <Puff key={`${j}${s}`} puff={p} at={[TT.cylX0 + 0.2, 0.1, s * (TT.cylZ + 0.1)]} drain />))}
        <Sparks t={t} k={sparks} />
      </group>
      {Array.from({ length: coaches }, (_, i) => {
        const c = placeOn(route, d + dir * (coachX(i) + slack(i)), BOGIE, dir);
        return (
          <group key={i} position={c.pos} rotation={c.rot}>
            <ToyCoach roll={dir * (d + dir * coachX(i))} seed={i} />
            {riders && <Riders seed={i} t={t} wave={wave} />}
          </group>
        );
      })}
    </group>
  );
};

// ---- the world --------------------------------------------------------------------------------------------------

/** a Darjeeling morning: the sun from the east, a little to the valley side and fairly high */
export const HILL_SUN: V3 = [40, 34, 30];
export const HAZE = "#cdd9e2";
export type Pose = { pos: V3; look: V3; fov: number };

/** the camera looking at `target` from `dist` metres: `yaw` degrees round from the valley side (+z; 90 = from +x),
 * `pitch` degrees down */
export function view(target: V3, yaw: number, pitch: number, dist: number, fov = 38): Pose {
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180;
  return { pos: [target[0] + dist * Math.cos(b) * Math.sin(a), target[1] + dist * Math.sin(b), target[2] + dist * Math.cos(b) * Math.cos(a)], look: target, fov };
}
/** a camera key at frame `at` (glide frames to it) */
export const K = (at: number, v: Pose, glide?: number): PathKey => ({ at, pos: v.pos, look: v.look, fov: v.fov, ...(glide !== undefined ? { glide } : {}) });
const dist3 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** the stage for every hillside beat: the camera at `pose`, haze only from twice the subject's distance on */
export const HillWorld: React.FC<{
  f: number; pose: Pose; focus?: V3 | null; exposure?: number; shadowBox?: number; children: React.ReactNode;
}> = ({ f, pose, focus = null, exposure = 1.3, shadowBox, children }) => {
  const d = dist3(pose.pos, pose.look);
  const box = shadowBox ?? (d < 14 ? 10 : d < 45 ? 28 : 60);
  const near = Math.max(140, 2.2 * d);
  return (
    <Freeze frame={f}>
      <DayStage sun={HILL_SUN} shadowBox={box} shadowAt={pose.look} quality="fast" softShadows={0} exposure={exposure}
        focus={focus} bokeh={2.5} fog={{ near, far: near + 420 }} fogColor={HAZE} grade="day">
        <CamNow pose={pose} />
        <Surround />
        {children}
      </DayStage>
    </Freeze>
  );
};

// ---- the hills round the set --------------------------------------------------------------------------------------

const B = ZZ_BOUNDS;
const SUR = { x0: -290, x1: 290, z0: -290, z1: 250, step: 3 };
function surroundH(x: number, z: number): number {
  const inside = x >= B.x0 && x <= B.x1 && z >= B.z0 && z <= B.z1;
  if (inside) {
    const e = Math.min(x - B.x0, B.x1 - x, z - B.z0, B.z1 - z);
    return surfaceAt(x, z) - (e < 4 ? 0.25 : 4);
  }
  const cx = Math.min(B.x1, Math.max(B.x0, x)), cz = Math.min(B.z1, Math.max(B.z0, z));
  let h = surfaceAt(cx, cz);
  const dz = z - cz, o = Math.hypot(x - cx, dz);
  if (dz < 0) { const b = -dz; h += 0.34 * b + 30 * smooth(15, 170, b); }
  if (dz > 0) { h += -0.62 * Math.min(dz, 92) + 0.8 * Math.max(0, dz - 118); }
  h += (2.6 * Math.sin(x * 0.045 + z * 0.021) + 1.9 * Math.cos(x * 0.083 - z * 0.061) + 1.1 * Math.sin(x * 0.17 + z * 0.13)) * smooth(0, 25, o);
  h += 9 * Math.sin(x * 0.012 + 0.7) * Math.cos(z * 0.009) * smooth(30, 120, o);
  return Math.min(h, 95);
}
let SUR_GEO: THREE.BufferGeometry | null = null;
function surroundGeo(): THREE.BufferGeometry {
  if (SUR_GEO) return SUR_GEO;
  const nx = Math.round((SUR.x1 - SUR.x0) / SUR.step) + 1, nz = Math.round((SUR.z1 - SUR.z0) / SUR.step) + 1;
  const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  const tea = new THREE.Color("#6f9a42"), forest = new THREE.Color("#3d5b31"), floor = new THREE.Color("#71804a"), soil = new THREE.Color("#7a6a4e");
  const c = new THREE.Color();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = SUR.x0 + i * SUR.step, z = SUR.z0 + j * SUR.step, h = surroundH(x, z), k = (j * nx + i) * 3;
    pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
    const n = 0.5 + 0.5 * Math.sin(x * 0.11 + Math.cos(z * 0.07) * 2) * Math.cos(z * 0.13 - x * 0.03);
    const back = smooth(-70, -130, z), side = smooth(70, 120, Math.abs(x)), low = smooth(-30, -60, h);
    c.copy(tea).lerp(forest, clamp01(0.35 + 0.5 * n * 0.8 + back * 0.6 + side * 0.3)).lerp(floor, low * 0.7);
    if (n > 0.92 && back < 0.5) c.lerp(soil, 0.35);
    col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
  }
  const idx: number[] = [];
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, cc = a + nx, d = cc + 1;
    idx.push(a, cc, b, b, cc, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  SUR_GEO = g;
  return g;
}
let SUR_MAT: THREE.MeshStandardMaterial | null = null;

type Tree = { x: number; z: number; h: number; c: number };
let SUR_TREES: Tree[] | null = null;
function surroundTrees(): Tree[] {
  if (SUR_TREES) return SUR_TREES;
  const out: Tree[] = [];
  const entry = loopPath(0), ex = Math.cos(entry.yaw), ez = -Math.sin(entry.yaw);
  const add = (x: number, z: number, k: string) => {
    if (x > B.x0 - 1.5 && x < B.x1 + 1.5 && z > B.z0 - 1.5 && z < B.z1 + 1.5) return;
    // keep the loop's line clear where it comes in from beyond the set
    const rx = x - entry.pos[0], rz = z - entry.pos[2], along = rx * ex + rz * ez;
    if (along < 4 && along > -60 && Math.abs(rx * ez - rz * ex) < 5) return;
    const y = surroundH(x, z);
    if (y < -45) return;
    out.push({ x, z, h: 9 + rnd(`th${k}`) * 9, c: rnd(`tc${k}`) });
  };
  // dense belts where the set's ledges and road run out at its ends, so the line goes on into the forest
  for (let i = 0; i < 260; i++) add(lerp(-96, -57.5, rnd(`wx${i}`)), lerp(-22, 18, rnd(`wz${i}`)), `w${i}`);
  for (let i = 0; i < 200; i++) add(lerp(61.5, 96, rnd(`ex${i}`)), lerp(-22, 18, rnd(`ez${i}`)), `e${i}`);
  // the forest above the ridge and round the loop's entry, thinner on the open slopes and down the valley
  for (let i = 0; i < 900; i++) add(lerp(-170, 170, rnd(`bx${i}`)), lerp(-61.5, -170, Math.pow(rnd(`bz${i}`), 0.8)), `b${i}`);
  for (let i = 0; i < 520; i++) {
    const x = lerp(-200, 200, rnd(`sx${i}`)), z = lerp(-60, 150, rnd(`sz${i}`));
    if (rnd(`sk${i}`) < 0.55) add(x, z, `s${i}`);
  }
  SUR_TREES = out;
  return out;
}

/** Japanese cedars: a trunk and a tall layered crown, instanced */
export const Cedars: React.FC<{ trees: Tree[]; id: string }> = ({ trees, id }) => {
  const trunk = useRef<THREE.InstancedMesh>(null), crown = useRef<THREE.InstancedMesh>(null), crown2 = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => ({
    t: new THREE.CylinderGeometry(0.12, 0.2, 1, 6).translate(0, 0.5, 0),
    c: new THREE.ConeGeometry(0.3, 0.72, 9).translate(0, 0.62, 0),
    c2: new THREE.ConeGeometry(0.2, 0.42, 8).translate(0, 0.86, 0),
  }), []);
  const mats = useMemo(() => ({
    t: new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 0.95 }),
    c: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.92 }),
  }), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), base = new THREE.Color("#34512c");
    trees.forEach((tr, i) => {
      const y = tr.h;
      q.setFromEuler(new THREE.Euler(0, tr.c * 6, 0));
      m.compose(new THREE.Vector3(tr.x, (treeY.get(id)?.[i] ?? 0) - 0.03 * y, tr.z), q, new THREE.Vector3(y * 0.55, y, y * 0.55));
      trunk.current?.setMatrixAt(i, m); crown.current?.setMatrixAt(i, m); crown2.current?.setMatrixAt(i, m);
      col.copy(base).offsetHSL((tr.c - 0.5) * 0.05, 0, (tr.c - 0.5) * 0.1);
      crown.current?.setColorAt(i, col); crown2.current?.setColorAt(i, col);
    });
    for (const r of [trunk, crown, crown2]) { if (r.current) { r.current.instanceMatrix.needsUpdate = true; if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true; } }
  }, [trees, id]);
  return (
    <group>
      <instancedMesh ref={trunk} args={[geo.t, mats.t, trees.length]} castShadow />
      <instancedMesh ref={crown} args={[geo.c, mats.c, trees.length]} castShadow receiveShadow />
      <instancedMesh ref={crown2} args={[geo.c2, mats.c, trees.length]} castShadow />
    </group>
  );
};
/** each tree group's ground heights (set once) */
const treeY = new Map<string, number[]>();
export function registerTrees(id: string, trees: Tree[], ground: (x: number, z: number) => number) {
  if (!treeY.has(id)) treeY.set(id, trees.map((t) => ground(t.x, t.z)));
}

/** the slope running on past both ends of the set, the valley below and its far side, the mountain above the ridge */
export const Surround: React.FC = () => {
  if (!SUR_MAT) SUR_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
  const trees = surroundTrees();
  registerTrees("sur", trees, surroundH);
  return (
    <group>
      <mesh geometry={surroundGeo()} material={SUR_MAT} receiveShadow />
      <Cedars trees={trees} id="sur" />
    </group>
  );
};

// ---- what-if and marks --------------------------------------------------------------------------------------------

const ghostMat = (key: string, color: string, emissive: string) =>
  cached(key, () => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1.1, transparent: true, depthWrite: false, roughness: 0.4 }));

/** a see-through track along `pts` (rail top points), drawn out to `k` (0..1 of its length), at opacity `o` */
export const GhostTrack: React.FC<{ pts: (u: number) => V3; len: number; k: number; o: number; color?: string; id: string }> = ({ pts, len, k, o, color = "#bfe8ff", id }) => {
  const L = len * clamp01(k);
  const q = Math.round(L * 4) / 4;
  const geo = useMemo(() => {
    if (q < 0.3) return null;
    const n = Math.max(2, Math.ceil(q / 0.5));
    const centre = Array.from({ length: n + 1 }, (_, i) => pts((q * i) / n));
    const rails = [1, -1].map((s) => {
      const side = centre.map((p, i) => {
        const a = centre[Math.max(0, i - 1)]!, b = centre[Math.min(n, i + 1)]!;
        const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1;
        return new THREE.Vector3(p[0] - (dz / l) * RAIL_C * s, p[1] - 0.03, p[2] + (dx / l) * RAIL_C * s);
      });
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(side), n * 2, 0.04, 5, false);
    });
    const sleepers: { p: V3; yaw: number; pitch: number }[] = [];
    for (let u = 0.3; u < q; u += 0.65) {
      const a = pts(u - 0.2), b = pts(u + 0.2), p = pts(u);
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2];
      sleepers.push({ p: [p[0], p[1] - 0.14, p[2]], yaw: Math.atan2(-vz, vx), pitch: Math.atan2(vy, Math.hypot(vx, vz)) });
    }
    return { rails, sleepers };
  }, [q, pts]);
  if (!geo || o <= 0.01) return null;
  const mat = ghostMat(`g-${id}-${color}`, color, color);
  mat.opacity = 0.7 * clamp01(o);
  const head = pts(L);
  return (
    <group>
      {geo.rails.map((g, i) => <mesh key={i} geometry={g} material={mat} />)}
      {geo.sleepers.map((s, i) => (
        <mesh key={i} position={s.p} rotation={[0, s.yaw, s.pitch]} material={mat}><boxGeometry args={[0.16, 0.07, 1.1]} /></mesh>
      ))}
      {k < 0.995 && <sprite position={[head[0], head[1] + 0.1, head[2]]} scale={[1.4 * o, 1.4 * o, 1]}><spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9 * o} /></sprite>}
    </group>
  );
};

/** a lit band along a path (u from 0 to len), drawn out to `k`, `w` wide, lifted `lift` above the points */
export const LegGlow: React.FC<{ path: (u: number) => V3; len: number; k: number; o?: number; color?: string; w?: number; lift?: number; id: string }> = ({ path, len, k, o = 1, color = "#ffd970", w = 1.15, lift = 0.05, id }) => {
  const q = Math.round(len * clamp01(k) * 2) / 2;
  const geo = useMemo(() => {
    if (q < 0.5) return null;
    const n = Math.max(2, Math.ceil(q / 0.5)), pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const u = (q * i) / n, p = path(u), a = path(Math.max(0, u - 0.3)), b = path(Math.min(len, u + 0.3));
      const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      pos.push(p[0] + (nx * w) / 2, p[1] + lift, p[2] + (nz * w) / 2, p[0] - (nx * w) / 2, p[1] + lift, p[2] - (nz * w) / 2);
      if (i < n) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  }, [q, path, len, w, lift]);
  if (!geo || o <= 0.01) return null;
  const key = `lg-${id}-${color}`;
  const m = cached(key, () => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.opacity = 0.55 * clamp01(o);
  return <mesh geometry={geo} material={m} />;
};

/** big gold arrows lying on the track along `path` (u from 0 to len), pointing and sliding toward +u: which way the
 * train is about to run (first made for v-20261227-71's reverses). `k` fades them in and out, `t` the frame. */
const CHEV_GEO = (() => {
  const sh = new THREE.Shape();
  // a ">" pointing along +x, 1.3 m long, 1.5 m wide, lying flat
  sh.moveTo(0.65, 0); sh.lineTo(-0.25, 0.75); sh.lineTo(-0.65, 0.75); sh.lineTo(0.25, 0); sh.lineTo(-0.65, -0.75); sh.lineTo(-0.25, -0.75); sh.lineTo(0.65, 0);
  return new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
})();
export const Chevrons: React.FC<{ path: (u: number) => V3; len: number; k: number; t: number; gap?: number; speed?: number; color?: string; lift?: number; scale?: number; id: string }> = ({
  path, len, k, t, gap = 2.6, speed = 0.09, color = "#fff6d8", lift = 0.35, scale = 1, id,
}) => {
  if (k <= 0.01) return null;
  const m = cached(`chev-${id}-${color}`, () => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.opacity = 0.95 * clamp01(k);
  const off = frac((t * speed) / gap) * gap;
  const out: React.ReactNode[] = [];
  for (let i = 0, u = off; u < len; i++, u += gap) {
    const a = path(Math.max(0, u - 0.3)), b = path(Math.min(len, u + 0.3)), p = path(u);
    const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    // each arrow brightens toward the head of the run and fades in its first and last metre
    const edge = clamp01(u / 1.2) * clamp01((len - u) / 1.2);
    const sc = scale * (0.7 + 0.3 * edge);
    out.push(<mesh key={i} geometry={CHEV_GEO} material={m} position={[p[0], p[1] + lift, p[2]]} rotation-y={yaw} scale={[sc, 1, sc]} />);
  }
  return <group>{out}</group>;
};

/** a leg of the Z as a path (u metres along it) */
export const legPath = (leg: Leg) => (u: number): V3 => zigzagPath(leg, u).pos;
/** a line laid straight up the ground from (x, z0) to (x, z1), on the surface */
export const hillLine = (x: number, z0: number, z1: number) => (u: number): V3 => {
  const z = z0 - u * Math.sign(z0 - z1);
  return [x, surfaceAt(x, z) + 0.15, z];
};

/** the cone-shaped hill inside the loop (centre LOOP.cx, LOOP.cz): steep sides rising from the knoll to a rounded top */
export const CONE = { r: 10.3, top: 33, slope: 1.85, foot: 9.7 };
export const coneY = (r: number, a = 0): number => {
  const rr = Math.max(0, r);
  let y = CONE.top - CONE.slope * Math.sqrt(rr * rr + 1.6 * 1.6) + CONE.slope * 1.6;
  y += (0.55 * Math.sin(a * 3 + rr * 0.6) + 0.35 * Math.cos(a * 7 - rr)) * smooth(0.5, 3, rr);
  if (rr > CONE.foot) y -= (rr - CONE.foot) * 14;
  return y;
};
let CONE_GEO: THREE.BufferGeometry | null = null;
export const ConeHill: React.FC = () => {
  const geo = useMemo(() => {
    if (CONE_GEO) return CONE_GEO;
    const nr = 34, na = 72, pos: number[] = [], col: number[] = [], idx: number[] = [];
    const g1 = new THREE.Color("#5c8a3a"), g2 = new THREE.Color("#3f6430"), rock = new THREE.Color("#7b705e"), c = new THREE.Color();
    for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) {
      const r = (CONE.r * j) / nr, a = (TAU * i) / na;
      pos.push(LOOP.cx + r * Math.cos(a), coneY(r, a), LOOP.cz + r * Math.sin(a));
      const n = 0.5 + 0.5 * Math.sin(a * 5 + r * 0.9) * Math.cos(a * 2 - r * 0.4);
      c.copy(g1).lerp(g2, n * 0.7);
      if (n > 0.85 && r > 3) c.lerp(rock, 0.45);
      col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i, b = a + 1, cc = a + na + 1, d = cc + 1;
      idx.push(a, b, cc, b, d, cc);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    CONE_GEO = g;
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), []);
  const trees = useMemo(() => Array.from({ length: 14 }, (_, i): Tree => {
    const a = rnd(`ca${i}`) * TAU, r = 1.5 + rnd(`cr${i}`) * 6.5;
    return { x: LOOP.cx + r * Math.cos(a), z: LOOP.cz + r * Math.sin(a), h: 5 + rnd(`ch${i}`) * 5, c: rnd(`cc${i}`) };
  }), []);
  registerTrees("cone", trees, (x, z) => coneY(Math.hypot(x - LOOP.cx, z - LOOP.cz), Math.atan2(z - LOOP.cz, x - LOOP.cx)));
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <Cedars trees={trees} id="cone" />
    </group>
  );
};
/** a point on the cone's surface at radius r, angle a (radians round from +x toward +z), lifted `up` */
export const conePoint = (r: number, a: number, up = 0.2): V3 => [LOOP.cx + r * Math.cos(a), coneY(r, a) + up, LOOP.cz + r * Math.sin(a)];

/** a plain stretch of track along the loop's straight entry (before the loop itself is laid) */
export const LeadTrack: React.FC<{ s0?: number; s1?: number }> = ({ s0 = -8, s1 = LOOP.lead + LOOP.T }) => {
  const p = loopPath(0);
  return (
    <group position={p.pos} rotation={[0, p.yaw, p.pitch]}>
      <ToyTrack x0={s0} x1={s1} />
    </group>
  );
};

/** soft morning mist hanging round a point (sprites), `k` 0..1 how thick */
export const Mist: React.FC<{ at: V3; t: number; k: number; r?: number; n?: number; seed?: string }> = ({ at, t, k, r = 9, n = 14, seed = "m" }) => {
  if (k <= 0.01) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(`${seed}a${i}`) * TAU, rr = r * (0.3 + 0.7 * rnd(`${seed}r${i}`));
        const s = r * (0.9 + rnd(`${seed}s${i}`) * 0.9);
        const dx = Math.sin(t * 0.012 + i) * r * 0.15;
        return (
          <sprite key={i} position={[Math.cos(a) * rr + dx, (rnd(`${seed}y${i}`) - 0.4) * r * 0.35, Math.sin(a) * rr]} scale={[s * 1.6, s, 1]}>
            <spriteMaterial map={glowTexture()} color="#f4f6f8" transparent depthWrite={false} opacity={0.32 * k} fog={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** the pointsman by the ground lever (his hands on its handle) */
export const Pointsman: React.FC<{ throw: number }> = ({ throw: th }) => {
  const [lx, ly, lz] = ZZ_POINTS.lever;
  const feet: V3 = [lx - 0.9, surfaceAt(lx - 0.9, lz + 0.9), lz + 0.9];
  const h: V3 = [lx - 0.35 + 0.5 * clamp01(th), ly + 0.55 - 0.25 * Math.sin(clamp01(th) * Math.PI), lz + 0.05];
  return <Person feet={feet} yaw={-0.6} hands={[h, [h[0], h[1], h[2] + 0.18]]} lean={0.25 + 0.15 * Math.sin(clamp01(th) * Math.PI)} shirt="#2f5f8a" />;
};

/** the set as every hillside beat shows it: the zig-zag (points at `throw`), the cone hill in the loop, the loop's
 * track and bridge (or, before the loop is explained, a plain stretch of track at its entry), the pointsman, and the
 * morning mist hanging round the far bridge */
export const HillSet: React.FC<{ throw?: number; loop?: boolean; t: number; mist?: number }> = ({ throw: th = 0, loop = true, t, mist = 1 }) => (
  <group>
    <Zigzag throw={th} loop={loop} />
    <ConeHill />
    {!loop && <LeadTrack />}
    <Pointsman throw={th} />
    <Mist at={[LOOP_CROSS.x - 2, LOOP_CROSS.yHigh + 3, LOOP_CROSS.z - 3]} t={t} k={mist} r={9} n={12} seed="br" />
  </group>
);

// ---- joints between the beats (where one beat leaves the train and the camera, the next picks them up) --------------

/** the hook's last view: the mountain above the little train, the upper leg empty */
export const HOOK_WIDE: Pose = view([10, 9, -12], 14, 32, 72, 40);
/** the hook ends with the train creeping back this far from D_HOOK */
export const HOOK_END_D = D_HOOK - 2.5;
/** the what-if leaves the train sliding back at `v`; it stops `stop` frames into the promise at D_SLID */
export const SLIDE = { v: 0.58, stop: 12, end: D_SLID + (0.58 * 12) / 2 };
/** the promise leaves the train setting off toward the headshunt */
export const PROMISE_END = { d: D_SLID + 5.4, v: 0.18 };
/** the reverse leaves the train backing up the upper leg at REV_V */
export const REV_END_D = D_BACK0 + 20;
export const REV_V = 0.22;
/** the cone beat leaves the train at the cone's foot */
export const NOSH_END_S = 27;
/** frame 0's flash-forward (and the share beat's last frame): close on the engine backing onto the upper leg */
export function flashView(d: number): Pose {
  return view(enginePoint(routeBack, d, -1, [0.2, 0.9, 0]), 55, 10, 12, 36);
}

/** a cubic between two positions with given speeds (per frame), over `T` frames, at frame x */
export function hermite(p0: number, v0: number, p1: number, v1: number, T: number, x: number): number {
  const t = clamp01(x / Math.max(1, T)), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * v0 * T + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * v1 * T;
}

export default {};
