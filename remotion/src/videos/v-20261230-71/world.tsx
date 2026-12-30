// The world of v-20261230-71 (Zojila): one stage for every beat, the camera on the words, and the two places the story
// stands in: the Zojila block (the pass on top, the tunnels far below, zojila.tsx) with the BRO snow cutter working on the
// pass road (snowcutter.tsx, in metres inside the block's scale), and the tunnel face deep in the rock (jumbo.tsx).
// Pure functions of the frame; no figure is typed here.
import React from "react";
import { Freeze, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { CamNow } from "../../three/daylight/jamnagar";
import { cameraPose } from "../../three/Camera3D";
import { wordCamera, type CamAnchor, type WordCam } from "../../three/Director";
import { ZojilaMountain, ZojilaScale, ZJ, zj, passPoint, chuteX, surfaceAt } from "../../three/daylight/zojila";
import { SnowCutter } from "../../three/daylight/snowcutter";
import { DrillJumbo } from "../../three/daylight/jumbo";
import { Snowfall } from "../../three/daylight/kashmir";
import { Debris } from "../../three/daylight/nature";
import { canvasTexture } from "../../three/textures";

export type { V3 };
export type Pose = { pos: V3; look: V3; fov: number };
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
/** 0 → 1 eased over `len` frames from `a` */
export const k01 = (f: number, a: number, len: number) => sm(a, a + Math.max(1, len), f);
/** 0 → 1 → 0 over `len` frames from `hit` */
export const kick = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
export const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---- where the cutter works: the pass road at the foot of the avalanche chute -------------------------------------

/** the pass-road point the snow cutter stands on (metres in the block) and the direction the road runs there */
export const CUT_K = 0.83;
/** a point on the pass road at `k` (passPoint's 0..1), `lat` metres to its side and `up` above it, and the road's yaw there */
export function roadAt(k: number, lat = 0, up = 0): { p: V3; yaw: number } {
  const a = passPoint(k), b = passPoint(k + 0.006);
  const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  return { p: [a[0] + lat * Math.sin(yaw), a[1] + up, a[2] + lat * Math.cos(yaw)], yaw };
}
/** where the avalanche's deposit lies across the road (zojila.tsx: k 0.757 to 0.815), and a stretch before it */
export const DEP_K = 0.786;
export const QUEUE_K = 0.72;
export const CUT_AT: V3 = passPoint(CUT_K);
const AHEAD: V3 = passPoint(CUT_K + 0.012);
export const CUT_YAW = Math.atan2(-(AHEAD[2] - CUT_AT[2]), AHEAD[0] - CUT_AT[0]);
/** a point on the road `dx` metres ahead of the cutter (behind it when negative), `dy` up, `dz` across (metres → stage) */
export function onRoadM(dx: number, dy = 0, dz = 0): V3 {
  const c = Math.cos(CUT_YAW), s = Math.sin(CUT_YAW);
  return [CUT_AT[0] + dx * c + dz * s, CUT_AT[1] + dy, CUT_AT[2] - dx * s + dz * c];
}
export const onRoad = (dx: number, dy = 0, dz = 0): V3 => zj(onRoadM(dx, dy, dz));
const M = 1 / ZJ.S; // one stage unit in metres
/** a direction `al` along the road (toward where the cutter heads), `up`, `ac` across it */
export function rd(al: number, up: number, ac: number): V3 {
  const c = Math.cos(CUT_YAW), s = Math.sin(CUT_YAW);
  return [al * c + ac * s, up, -al * s + ac * c];
}

// ---- camera anchors (stage units) ----------------------------------------------------------------------------------

export const A: Record<string, CamAnchor> = {
  // on the pass, at the cutter (a truck is about 0.5 stage units long); directions along / up / across the road
  drum: { look: onRoad(4.6, 1.2), dir: rd(1, 0.4, 0.08), d: 0.8 },
  cutter: { look: onRoad(0, 2), dir: rd(0.7, 0.5, 0.12), d: 1.3 },
  behind: { look: zj(roadAt(DEP_K, 0, 3).p), dir: rd(1, 0.85, 0.15), d: 3.2 },
  truck: { look: zj(roadAt(DEP_K, 0, 3).p), dir: rd(0.8, 0.55, 0.15), d: 1.6 },
  beacon: { look: zj(roadAt(DEP_K, 0, 4).p), dir: rd(0.7, 0.6, 0.15), d: 1.0 },
  queue: { look: zj(roadAt(QUEUE_K, 0, 2).p), dir: rd(-0.7, 0.8, 0.3), d: 1.6 },
  queueC: { look: zj(roadAt(QUEUE_K + 0.004, 2.5, 1.2).p), dir: rd(-0.3, 0.5, 1), d: 0.6 },
  // the whole block
  block: { look: [0, ZJ.size[1] * 0.32, -ZJ.size[2] * 0.3], dir: [0.12, 0.42, 1], d: 22 },
  pass: { look: zj(roadAt(QUEUE_K - 0.03, 0, 10).p), dir: rd(-0.6, 0.55, 0.6), d: 6 },
  sink: { look: zj([40, 60, -2]), dir: [0.05, 0.25, 1], d: 7 },
  // inside the rock: the main tunnel along its length, the cross passage at the right face, inside the tube
  tube: { look: zj([40, 20, -10]), dir: [0.05, 0.18, 1], d: 9 },
  tubeLong: { look: zj([-40, 4, -3]), dir: [0.6, 0.12, 1], d: 3.6 },
  inside: { look: zj([62, 4 * ZJ.K, -5 * ZJ.K]), dir: [-36, 7.5, 50], d: 3.7 },
  truckIn: { look: zj([20, 4 * ZJ.K, -5 * ZJ.K]), dir: [-36, 7.5, 50], d: 2.6 },
  fireC: { look: zj([24, 4 * ZJ.K, -5 * ZJ.K]), dir: [-30, 9, 50], d: 2.2 },
  face: { look: zj([ZJ.X, 3 * ZJ.K, -12 * ZJ.K]), dir: [26, 8, 20], d: 5.1 },
  door: { look: zj([ZJ.X, 2.5 * ZJ.K, -9 * ZJ.K]), dir: [26, 6, 20], d: 3.0 },
  // the tunnel face (jumbo.tsx metres, the face at x = 0, the tunnel back toward -x, cut along z = 0)
  rock: { look: [-0.4, 3.6, -1], dir: [-1, 0.12, 0.55], d: 5.5 },
  rig: { look: [-6, 3.2, -1.5], dir: [-0.3, 0.25, 1], d: 10 },
  rods: { look: [-1.2, 3.4, -1], dir: [-0.6, 0.15, 1], d: 9 },
  roof: { look: [-5.5, 7.6, -2], dir: [-0.4, -0.35, 1], d: 4.2 },
  spray: { look: [-8.4, 5.6, -2.6], dir: [0.6, -0.15, 1], d: 4.4 },
  // ---- the animator's framings (stage units on the pass and in the block; metres at the face) ----
  // the pass from its downhill (front, +z) side, looking back at the slope 20-25 degrees down
  drumF: { look: onRoad(4.2, 1.5), dir: rd(1, 0.36, 0.22), d: 0.62 },
  cutterF: { look: onRoad(-14, 4), dir: rd(1, 0.2, 0.1), d: 2.3 },
  passW: { look: zj([92, 194, -62]), dir: [1, 0.2, 0.15], d: 4.6 },
  slideW: { look: zj([66, 199, -64]), dir: [-1, 0.13, 0.06], d: 5.2 },
  slideM: { look: zj([62, 194, -60]), dir: [-1, 0.15, 0.05], d: 4.1 },
  slideC: { look: zj([59, 191, -57]), dir: [-1, 0.19, 0.05], d: 3.3 },
  // the cut block: the tube along its length, seen obliquely from in front of the cut
  blockW: { look: [0, ZJ.size[1] * 0.42, -ZJ.size[2] * 0.35], dir: [0.1, 0.33, 1], d: 40 },
  tubeM: { look: zj([-160, 40, -12]), dir: [0.55, 0.28, 1], d: 11 },
  tubeC: { look: zj([-158, 13, -12]), dir: [0.45, 0.14, 1], d: 5.4 },
  portalM: { look: zj([-246, 12, -12]), dir: [-0.15, 0.3, 1], d: 4.6 },
  fireW: { look: zj([10, 18, -12]), dir: [-0.55, 0.24, 1], d: 7.5 },
  fireM: { look: zj([30, 10, -11]), dir: [-0.62, 0.2, 1], d: 3.6 },
  runM: { look: zj([-4, 7, -10]), dir: [-0.75, 0.18, 1], d: 3.5 },
  dryW: { look: zj([62, 165, -50]), dir: [0.12, 0.14, 1], d: 26 },
  dryM: { look: zj([60, 95, -30]), dir: [0.14, 0.16, 1], d: 19 },
  dryIn: { look: zj([60, 9, -9]), dir: [0.75, 0.16, 1], d: 3.4 },
  dryPass: { look: zj([80, 199, -66]), dir: [-1, 0.14, 0.08], d: 4.6 },
  // the escape: the cross passage between the tubes, cut open at the right face
  passC: { look: zj([ZJ.X - 7, 2.4 * ZJ.K, -30]), dir: [26, 9, 22], d: 2.6 },
  // the payoff: the hairpins from the front, the tunnel sign over the lane
  hairW: { look: zj([-160, 120, -66]), dir: [0.12, 0.22, 1], d: 11.5 },
  hairM: { look: zj([-128, 124, -40]), dir: [0.1, 0.2, 1], d: 6.2 },
  signIn: { look: zj([4, 10, -9]), dir: [-0.7, 0.16, 1], d: 3.9 },
  signInC: { look: zj([8, 11.5, -7]), dir: [-0.6, 0.14, 1], d: 2.7 },
  // the share: the queue at the barrier, seen along the road from below it
  queueW: { look: zj([14, 189, -58]), dir: [-1, 0.24, 0.12], d: 2.7 },
  bikerC: { look: zj([15, 187.5, -56]), dir: [-1, 0.24, 0.1], d: 0.8 },
  tabW: { look: zj([70, 199, -64]), dir: [-1, 0.16, 0.08], d: 4.3 },
  // the tunnel face (metres): the side cut like the model sheet, the rods at the face, the bare roof by the face
  sideW: { look: [-9, 4.4, -2], dir: [0.06, 0.2, 1], d: 21 },
  rear34: { look: [-4, 4.4, -2], dir: [-1, 0.34, 0.85], d: 15 },
  rear34C: { look: [-1.6, 4.4, -2.2], dir: [-1, 0.3, 0.8], d: 9.5 },
  rigM: { look: [-4.5, 4.8, -2], dir: [-0.05, 0.12, 1], d: 12.5 },
  slabM: { look: [-3.2, 5.6, -2], dir: [-0.15, 0.05, 1], d: 10.5 },
  faceB: { look: [-1.8, 4, -2], dir: [-0.45, 0.16, 1], d: 10.5 },
  faceM: { look: [-1.6, 3.6, -2], dir: [-0.4, 0.14, 1], d: 7.5 },
  faceX: { look: [-0.4, 3.4, -1.8], dir: [-0.62, 0.08, 1], d: 3.6 },
  roofC: { look: [-2.2, 7.7, -2.2], dir: [-0.3, -0.5, 1], d: 5.2 },
  roofM: { look: [-3.2, 6.6, -2.2], dir: [-0.15, -0.25, 1], d: 8.5 },
  sprayM: { look: [-7.5, 6.2, -2.4], dir: [0.25, -0.2, 1], d: 7 },
  // the tunnel face, from behind the jumbo and the cut side
  blastV: { look: [-1.4, 4.2, -2], dir: [-1, 0.3, 0.8], d: 11 },
};

/** the beat's params.camera on its words, each entry on the anchor named in `on` (the last name for the rest), with a slow
 * push and a hand-held sway so the camera never parks dead */
export function shot(p: SceneProps, f: number, on: string[], push = 0.05): Pose {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []).map((c, i) => ({ ...c, on: on[i] ?? on[on.length - 1] }));
  const keys = wordCamera(p.beat.events as unknown as Record<string, number>, cams, A, 30, 40);
  const q = cameraPose(keys, f);
  const k = push * clamp01(f / Math.max(30, p.beat.frames));
  const d = Math.hypot(q.pos[0] - q.look[0], q.pos[1] - q.look[1], q.pos[2] - q.look[2]);
  const sw = (j: number) => (Math.sin(f * 0.05 + j * 1.7) * 0.004 + Math.sin(f * 0.13 + j) * 0.002) * d;
  return {
    pos: [q.pos[0] + (q.look[0] - q.pos[0]) * k + sw(1), q.pos[1] + (q.look[1] - q.pos[1]) * k + sw(2), q.pos[2] + (q.look[2] - q.pos[2]) * k + sw(3)],
    look: q.look, fov: q.fov ?? 40,
  };
}
export const poseOf = (a: CamAnchor, k: number): Pose => {
  const l = Math.hypot(...a.dir);
  return { pos: [a.look[0] + (a.dir[0] / l) * a.d * k, a.look[1] + (a.dir[1] / l) * a.d * k, a.look[2] + (a.dir[2] / l) * a.d * k], look: a.look, fov: 40 };
};


/** an anchor's pose at `size` times its distance */
export const view = (a: CamAnchor, size = 1): Pose => poseOf(a, size);
type Key = { f: number; pose: Pose; len?: number };
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** the camera through `keys` (each move starts on its frame and lands `len` frames later, eased in and out, the look
 * gliding and the distance changing in log space so a zoom reads even), with a slow drift and a little hand-held sway */
export function glide(f: number, keys: Key[], drift = 0.04): Pose {
  let cur = keys[0]!.pose;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!;
    if (f <= k.f) break;
    const u = easeIO(clamp01((f - k.f) / (k.len ?? 30)));
    const a = cur, b = k.pose;
    const oa: V3 = [a.pos[0] - a.look[0], a.pos[1] - a.look[1], a.pos[2] - a.look[2]];
    const ob: V3 = [b.pos[0] - b.look[0], b.pos[1] - b.look[1], b.pos[2] - b.look[2]];
    const da = Math.hypot(...oa), db = Math.hypot(...ob);
    const dir = mixV([oa[0] / da, oa[1] / da, oa[2] / da], [ob[0] / db, ob[1] / db, ob[2] / db], u);
    const dl = Math.hypot(...dir) || 1;
    const d = Math.exp(Math.log(da) + (Math.log(db) - Math.log(da)) * u);
    const look = mixV(a.look, b.look, u);
    cur = { pos: [look[0] + (dir[0] / dl) * d, look[1] + (dir[1] / dl) * d, look[2] + (dir[2] / dl) * d], look, fov: a.fov + (b.fov - a.fov) * u };
  }
  const d = Math.hypot(cur.pos[0] - cur.look[0], cur.pos[1] - cur.look[1], cur.pos[2] - cur.look[2]);
  const k = 1 - drift * clamp01(f / 150);
  const sw = (j: number) => (Math.sin(f * 0.05 + j * 1.7) * 0.003 + Math.sin(f * 0.13 + j) * 0.0015) * d;
  return { pos: [cur.look[0] + (cur.pos[0] - cur.look[0]) * k + sw(1), cur.look[1] + (cur.pos[1] - cur.look[1]) * k + sw(2), cur.look[2] + (cur.pos[2] - cur.look[2]) * k + sw(3)], look: cur.look, fov: cur.fov };
}

// ---- the stage ------------------------------------------------------------------------------------------------------

/** a cold high-mountain morning: the sun low from the south-east, blue shade on the snow */
const SUN: V3 = [26, 22, 18];
const GRADE = { base: "day" as const, contrast: 0.24, warmth: -0.08, saturation: 0.98 };

/** `hit`: the frame of the line's impact word (a slab landing, a blast, a fire catching): the camera takes the jolt */
export const World: React.FC<{ f: number; pose: Pose; focus?: V3 | null; under?: boolean; overlay?: React.ReactNode; hit?: number; children: React.ReactNode }> = ({ f, pose: pose0, focus = null, under = false, overlay, hit = -99, children }) => {
  const d = Math.hypot(pose0.pos[0] - pose0.look[0], pose0.pos[1] - pose0.look[1], pose0.pos[2] - pose0.look[2]);
  const j = kick(f, hit, 12) * 0.012 * d;
  const pose: Pose = { ...pose0, pos: [pose0.pos[0] + j * Math.sin(f * 2.1), pose0.pos[1] + j * Math.cos(f * 2.7), pose0.pos[2]], look: [pose0.look[0] + j * 0.5 * Math.sin(f * 1.7), pose0.look[1], pose0.look[2]] };
  const near = Math.max(30, d * 2.6);
  return (
    <Freeze frame={f}>
      <DayStage sun={SUN} shadowBox={Math.min(30, Math.max(1.2, d * 1.1))} shadowAt={[pose.look[0], 0, pose.look[2]]} quality="fast" softShadows={0}
        exposure={1.12} focus={focus} under={under} fog={{ near, far: near + 220 }} fogColor={under ? "#2d2a27" : "#dfe8f1"} grade={GRADE} overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

/** the powder cloud that rolls down the chute ahead of the avalanche and hangs over the road after it (metres): soft
 * white billows, so the slide reads as snow from far away; `s` the avalanche's slide (0..0.9) */
const PowderRun: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  if (s <= 0.02) return null;
  const front = sm(0.02, 0.42, s);
  const thin = 1 - 0.75 * sm(0.5, 0.9, s);
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: 44 }, (_, i) => {
        const r = random(`pw${i}`), q = random(`pwq${i}`), w = random(`pww${i}`);
        const u = clamp01(front * 1.12 - r * 0.38);
        if (u <= 0.001) return null;
        const z = -150 + (-57 - -150) * u;
        const x = chuteX(z) + (q - 0.5) * 26 * (0.45 + u);
        const size = (5 + 9 * w) * (0.55 + 0.6 * u) * (1 + 0.04 * Math.sin(t * 0.8 + i));
        const y = surfaceAt(x, z) + size * 0.55 + 2 + 3 * u * (1 - r);
        return (
          <mesh key={i} position={[x, y, z]} scale={size}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#f4f7fb" emissive="#dfe6ef" emissiveIntensity={0.35} transparent opacity={0.5 * thin * Math.min(1, u * 4)} depthWrite={false} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the mountain with the cutter on its pass ------------------------------------------------------------------------

/** powder hanging in the air over the avalanche's deposit on `slide` (metres in the block) */
const RoadBury: React.FC<{ t: number; slide: number }> = ({ t, slide }) => {
  if (slide <= 0.3) return null;
  return <Snowfall c={roadAt(DEP_K, 0, 6).p} t={t * 30} n={Math.round(260 * Math.min(1, (slide - 0.3) * 2))} box={[60, 14, 30]} size={0.22} speed={0.1} seed="powder" clear={0} />;
};

export const Mountain: React.FC<{
  t: number; cut?: number; slide?: number; trucks?: number; lights?: number; cutter?: boolean; run?: number; blow?: number;
  /** 0..1 the avalanche coming down the chute onto the cleared road behind the cutter (zojila.tsx `slide`, 0.9 at most) */
  bury?: number; snow?: boolean; traffic?: boolean; children?: React.ReactNode;
}> = ({ t, cut = 0, slide = 0, trucks, lights = 1, cutter = true, run = 1, blow = 1, bury = 0, snow = true, traffic = true, children }) => (
  <>
    <ZojilaMountain t={t} cut={cut} slide={Math.max(slide, 0.9 * bury)} trucks={trucks} lights={lights} traffic={traffic} />
    <ZojilaScale>
      {cutter && (
        <group position={CUT_AT} rotation-y={CUT_YAW}>
          <SnowCutter t={t} run={run} blow={blow} chute={0.15} deflect={0.25} />
        </group>
      )}
      <RoadBury t={t} slide={Math.max(slide, 0.9 * bury)} />
      <PowderRun s={Math.max(slide, 0.9 * bury)} t={t} />
      {snow && <Snowfall c={[CUT_AT[0], CUT_AT[1] + 8, CUT_AT[2]]} t={t * 30} n={500} box={[60, 18, 40]} size={0.05} speed={0.05} seed="zfall" clear={0} />}
      {children}
    </ZojilaScale>
  </>
);
void M;

// ---- the tunnel face -------------------------------------------------------------------------------------------------

/** the jumbo at the face; `blast` seconds since the round went off (rock bursting toward the camera, dust), `fall` seconds
 * since a slab dropped from the bare roof */
export const Face: React.FC<{ t: number; drill?: number; spray?: number; blast?: number; fall?: number; jumbo?: boolean; children?: React.ReactNode }> = ({
  t, drill = 0.6, spray = 0.8, blast = -1, fall = -1, jumbo = true, children,
}) => (
  <>
    {jumbo ? <DrillJumbo t={t} drill={drill} spray={spray} /> : <DrillJumbo t={t} drill={drill} spray={spray} />}
    {blast >= 0 && <Debris kind="rock" tint="#7d756b" at={[-0.6, 3.6, -1.2]} t={blast} area={[1.2, 5, 6]} size={0.32} count={70} push={[-9, 1.5, 0.5]} spread={2.2} floorY={0} stagger={0.12} dust={1.2} seed={11} />}
    {fall >= 0 && <Debris kind="rock" tint="#857b70" at={[-5.5, 8.2, -1.8]} t={fall} area={[2.2, 0.5, 2]} size={0.45} count={14} spread={0.6} floorY={0} stagger={0.05} dust={0.8} seed={17} />}
    {children}
  </>
);

// ---- small pieces of this video --------------------------------------------------------------------------------------

function signTex(kind: "road" | "tunnel", label: string, value: string) {
  return canvasTexture(`zjSign:${kind}|${label}|${value}`, 1024, 640, (g) => {
    const bg = kind === "road" ? "#1f6a3c" : "#174a8c";
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "#f3f6f2"; g.lineWidth = 18; g.strokeRect(26, 26, 972, 588);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff";
    g.font = "bold 120px 'Noto Sans Devanagari', Poppins, Arial, sans-serif"; g.fillText(label, 512, 170);
    let fs = 300; g.font = `800 ${fs}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`;
    while (g.measureText(value).width > 900 && fs > 90) { fs -= 10; g.font = `800 ${fs}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`; }
    g.fillText(value, 512, 430);
  });
}
/** a sign on posts (`kind` road: green, standing by the pass road; tunnel: blue, hung over the lane), metres; `k` 0..1 its
 * drop-in, `hit` the frame it punches */
export const Sign: React.FC<{ at: V3; yaw?: number; w?: number; kind?: "road" | "tunnel"; label: string; value: string; k?: number; f?: number; hit?: number }> = ({
  at, yaw = 0, w = 3.2, kind = "road", label, value, k = 1, f = 0, hit = -99,
}) => {
  const tex = signTex(kind, label, value);
  const h = w * 0.625;
  const punch = 1 + 0.08 * kick(f, hit, 10);
  const drop = (1 - k) * h;
  const post = kind === "road" ? 2.2 : 0;
  return (
    <group position={at} rotation-y={yaw}>
      {kind === "road" && [-1, 1].map((s) => <mesh key={s} position={[s * w * 0.36, post / 2 + 0.4, -0.08]} castShadow><cylinderGeometry args={[0.06, 0.07, post + 0.8, 10]} /><meshStandardMaterial color="#8f969c" metalness={0.6} roughness={0.45} /></mesh>)}
      <group position={[0, post + h / 2 + drop, 0]} scale={punch * Math.max(0.001, k)}>
        <mesh position={[0, 0, -0.04]} castShadow><boxGeometry args={[w + 0.1, h + 0.1, 0.06]} /><meshStandardMaterial color="#5b6066" metalness={0.5} roughness={0.5} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.4} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={kind === "tunnel" ? 0.55 : 0.12} /></mesh>
        {kind === "road" && <mesh position={[0, h / 2 + 0.06, 0.02]} scale={[w * 0.5, 0.08, 0.2]}><sphereGeometry args={[1, 12, 6]} /><meshStandardMaterial color="#ffffff" roughness={0.95} /></mesh>}
      </group>
    </group>
  );
};

/** a truck fire in the tunnel (metres): flames licking out of the cab and dark smoke rolling along the crown both ways,
 * `t` seconds since it caught; `k` 0..1 how much of it is there (fades back on a what-if reset) */
export const TunnelFire: React.FC<{ at: V3; t: number; k?: number; crown?: number }> = ({ at, t, k = 1, crown = 7.5 }) => {
  if (t < 0 || k <= 0.01) return null;
  const grow = Math.min(1, t / 1.2) * k;
  const flames = Array.from({ length: 9 }, (_, i) => {
    const ph = t * (6 + random(`ff${i}`) * 5) + i;
    const h = (2.2 + 1.6 * Math.abs(Math.sin(ph))) * grow;
    return { p: [at[0] + (random(`fx${i}`) - 0.5) * 2.4, at[1] + 1.4 + h * 0.5, Math.min(-0.6, at[2] + (random(`fz${i}`) - 0.5) * 1.6)] as V3, h, r: 0.45 + random(`fr${i}`) * 0.4 };
  });
  const puffs = Array.from({ length: 46 }, (_, i) => {
    const born = random(`sb${i}`) * 6;
    const age = ((t - born) % 6 + 6) % 6;
    const dir = i % 2 ? 1 : -1;
    const along = Math.min(age * 2.6, 30) * dir * grow;
    const y = at[1] + 3 + Math.min(age * 1.8, crown - 3.5);
    return { p: [at[0] + along, y, Math.min(-0.9, at[2] - 1.2 + (random(`sz${i}`) - 0.5) * 4)] as V3, s: Math.min(1.9, 0.7 + age * 0.35) * grow, o: 0.8 * (1 - age / 7) };
  });
  return (
    <group userData={{ noClip: true }}>
      {flames.map((fl, i) => <mesh key={`f${i}`} position={fl.p} rotation-z={0.15 * Math.sin(t * 9 + i)}><coneGeometry args={[fl.r, fl.h, 10]} /><meshBasicMaterial color={i % 3 ? "#ff8a1f" : "#ffd34d"} transparent opacity={0.85} depthWrite={false} toneMapped={false} /></mesh>)}
      {flames.map((fl, i) => i % 2 === 0 && <mesh key={`c${i}`} position={[fl.p[0], fl.p[1] - fl.h * 0.25, fl.p[2]]} scale={fl.r * (1.3 + 0.3 * Math.sin(t * 13 + i))}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff1a8" transparent opacity={0.8} depthWrite={false} toneMapped={false} /></mesh>)}
      <pointLight position={[at[0], at[1] + 3, at[2]]} intensity={10 * grow} distance={34} color="#ff8a33" />
      <mesh position={[at[0], at[1] + 2.2, Math.min(-0.8, at[2])]} scale={[2.2 * grow, 1.6 * grow, 1.4 * grow]}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#ff7a1a" transparent opacity={0.35 * grow} depthWrite={false} toneMapped={false} /></mesh>
      {puffs.map((s, i) => s.s > 0.02 && <mesh key={`s${i}`} position={s.p} scale={s.s}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#2c2a2a" transparent opacity={Math.max(0, s.o) * k} roughness={1} depthWrite={false} /></mesh>)}
    </group>
  );
};

/** the barrier before the pass: a red-and-white boom on a post, down (`up` 0) or lifting */
export const Barrier: React.FC<{ at: V3; yaw?: number; up?: number; len?: number }> = ({ at, yaw = 0, up = 0, len = 7 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, 0.6, 0]} castShadow><boxGeometry args={[0.4, 1.2, 0.4]} /><meshStandardMaterial color="#d9d4c8" roughness={0.7} /></mesh>
    <group position={[0, 1.05, 0]} rotation-x={-up * 1.35}>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0, (i + 0.5) * (len / 7)]} castShadow><boxGeometry args={[0.14, 0.14, len / 7]} /><meshStandardMaterial color={i % 2 ? "#f2f2ee" : "#c4282b"} roughness={0.55} /></mesh>)}
    </group>
  </group>
);

/** an amber roof beacon glowing through the snow that buried its truck (metres): drawn over the snow, pulsing */
export const BuriedBeacon: React.FC<{ at: V3; f: number; k: number }> = ({ at, f, k }) => {
  if (k <= 0.01) return null;
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.55);
  return (
    <group position={at} userData={{ noClip: true }}>
      <mesh renderOrder={5}><sphereGeometry args={[0.45, 14, 10]} /><meshBasicMaterial color="#ffb53a" transparent opacity={k * (0.55 + 0.45 * pulse)} depthTest={false} toneMapped={false} /></mesh>
      <mesh renderOrder={4} scale={1.6 + 1.2 * pulse}><sphereGeometry args={[0.6, 14, 10]} /><meshBasicMaterial color="#ff9a1f" transparent opacity={k * 0.22 * (0.4 + 0.6 * pulse)} depthTest={false} depthWrite={false} toneMapped={false} /></mesh>
      <pointLight intensity={3 * k * pulse} distance={14} color="#ffa63a" />
    </group>
  );
};

/** avalanche snow heaping over a buried thing (metres): lumps that roll in and settle, `k` 0..1 how much has come down */
export const SnowHeap: React.FC<{ at: V3; yaw?: number; k: number; t: number; size?: V3 }> = ({ at, yaw = 0, k, t, size = [13, 10, 8] }) => {
  if (k <= 0.01) return null;
  const lumps = Array.from({ length: 11 }, (_, i) => {
    const a = random(`sh${i}`) * Math.PI * 2, r = 0.25 + 0.6 * random(`shr${i}`);
    const late = random(`shl${i}`) * 0.45;
    const u = Math.min(1, Math.max(0, (k - late) / (1 - late)));
    const e = 1 - (1 - u) * (1 - u);
    const roll = (1 - e) * 9;
    return { p: [Math.cos(a) * r * size[0] * 0.8, (0.2 + 0.4 * random(`shy${i}`)) * size[1] * e + roll * 0.5, Math.sin(a) * r * size[2] * 0.8 - roll] as V3, s: (0.45 + 0.35 * random(`shs${i}`)) * e, spin: (1 - e) * t * 3 };
  });
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, -size[1] * 0.25, 0]} scale={[size[0], size[1] * (0.2 + 0.85 * k), size[2]]} castShadow receiveShadow>
        <sphereGeometry args={[1, 28, 18]} /><meshStandardMaterial color="#f7f9fc" emissive="#c9d3e0" emissiveIntensity={0.25} roughness={0.92} />
      </mesh>
      {lumps.map((l, i) => l.s > 0.02 && (
        <mesh key={i} position={l.p} rotation={[l.spin, l.spin * 0.6, 0]} scale={[l.s * size[0] * 0.45, l.s * size[1] * 0.38, l.s * size[2] * 0.45]} castShadow receiveShadow>
          <icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={i % 3 ? "#f6f8fb" : "#e8edf3"} emissive="#c9d3e0" emissiveIntensity={0.2} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};

/** the roof's height above the tunnel floor at `z` across (jumbo.tsx: crown arc radius 5 centred 3.5 m up), metres */
export const roofY = (z: number) => 3.5 + Math.sqrt(Math.max(0, 25 - z * z));
/** a rock bolt driven up into the bare roof (metres): `u` 0..1 how far it has gone in; the rod slides up out of the boom's
 * feed into the rock, its domed plate and nut ending tight on the surface */
export const DriveBolt: React.FC<{ x: number; z: number; u: number; f: number }> = ({ x, z, u, f }) => {
  if (u <= 0) return null;
  const ys = roofY(z) + 0.12;
  const L = 2.4;
  const e = 1 - Math.pow(1 - Math.min(1, u), 3);
  const bottom = ys - L * (1 - e) - 0.06;
  const spin = f * 0.9 * (1 - e);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, bottom + L / 2, 0]} rotation-y={spin} castShadow><cylinderGeometry args={[0.07, 0.07, L, 12]} /><meshStandardMaterial color="#b8bec5" metalness={0.75} roughness={0.3} /></mesh>
      <mesh position={[0, bottom, 0]} rotation-y={Math.PI / 4}><cylinderGeometry args={[0.34, 0.38, 0.07, 4]} /><meshStandardMaterial color="#c3c8ce" metalness={0.7} roughness={0.35} /></mesh>
      <mesh position={[0, bottom - 0.06, 0]}><cylinderGeometry args={[0.07, 0.07, 0.08, 6]} /><meshStandardMaterial color="#6c7177" metalness={0.8} roughness={0.35} /></mesh>
    </group>
  );
};

export default {};
