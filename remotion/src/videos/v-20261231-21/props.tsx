// Shared bits for v-20261231-21 (how Bagger 288, a bucket-wheel excavator, digs a hillside without ever stopping to
// lift): the terraced open-pit mine at dawn with the machine in it (the kit's `Bagger`, at a tenth of its size in world
// units so the stage's light rig fits), the wheel's steady turn and the belts' speed, the camera anchors on the
// machine, the word camera, and small pieces (the "?" on the boom's casing, a flash over a cut, a light streak).
// Geometry only: no figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, Label3D, Motes, Stage3D, TECH, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { BAG, baggerPoint, Belt, bucketAngle, GROUND_BELT, MineFace, PitFloor, type Bite } from "../../three/Bagger";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** A value through keyframes [frame, value], eased between them and held outside. */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}
/** How hard a part acts at frame `f` on its words `hit`: 1 on a word, falling to 0 over `w` frames. */
export function hitK(f: number, hit: number[], w = 10): number {
  let k = 0;
  for (const h of hit) if (f >= h - 1) k = Math.max(k, 1 - (f - h + 1) / w);
  return c01(k);
}

// ---- scale, motion ----------------------------------------------------------------------------------------------------

/** World units are ten metres. */
export const S = 0.1;
/** Metres (machine frame) → world, round the beat's centre `c` (metres). */
export const W = (p: V3, c: V3): V3 => [(p[0] - c[0]) * S, (p[1] - c[1]) * S, (p[2] - c[2]) * S];

/** The wheel's turn: about 2.6 turns a minute (rad a frame); a bucket passes the face every 1.3 s. */
export const OMEGA = 0.009;
/** The belts: about 5 m a second (over 11 mph), in metres a frame. */
export const BELT_V = 0.17;
/** The wheel angle at the hook's frame 0 (bucket 0 tipping at the top); the loop ends on it. */
export const HOOK_W0 = (112 * Math.PI) / 180;
/** The index of the bucket at angle `theta` (closest) for wheel angle `w`. */
export function bucketAt(theta: number, w: number): number {
  let best = 0, bd = Infinity;
  for (let i = 0; i < BAG.buckets; i++) {
    let d = (bucketAngle(i, w) - theta) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
  }
  return best;
}

/** The fresh pocket the wheel stands in at slew 0 (θ is the face's angle from +x toward +z). */
export const POCKET: Bite = { a0: -0.03, a1: 0.13, depth: 2.2 };

// ---- camera ---------------------------------------------------------------------------------------------------------

/** An anchor from a look point in metres, a direction and a medium distance in world units. */
export const anc = (look: V3, c: V3, dir: V3, d: number): CamAnchor => ({ look: W(look, c), dir, d });

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). Moves glide over up to `glide`
 * frames, never past 3 frames before the next word's move; the last lands inside the beat. */
export function camKeys(p: SceneProps, A: Record<string, CamAnchor>, fov = 34, glide = 28, cams?: WordCam[]): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const ks = wordCamera(p.beat.events, list, A, 30, fov);
  for (let i = 2; i < ks.length; i += 2) {
    const start = ks[i - 1]!, land = ks[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = ks[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + glide, next !== undefined ? next - 3 : start.f + glide));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return ks;
}

// ---- the place --------------------------------------------------------------------------------------------------------

const FAR_SIDE: [number, number][] = [[175, -0.5], [180, 22], [210, 22.5], [216, 46], [250, 46.5], [256, 70], [320, 71], [700, 74]];
const DAWN = { top: "#16203a", bottom: "#c7814e", glow: "rgba(255,186,120,0.16)" };

/** The open-pit mine at dawn. `c` (metres) is moved to the stage's origin (where the shadows are sharpest). Children in
 * metres (the machine's frame); `world` children in world units (camera, focus, labels). `bite` the fresh slice in the
 * lowest face; `ground` metres the bench conveyor has run (heaps on it), `groundFront` how far its soil has reached,
 * `groundLit` glows it. */
export const MineStage: React.FC<{
  f: number; c: V3; children?: React.ReactNode; world?: React.ReactNode; overlay?: React.ReactNode; bite?: Bite | null; shadow?: number;
  dof?: number; fog?: { near: number; far: number }; ground?: number; groundFront?: number; groundLit?: number; sun?: number;
}> = ({ f, c, children, world, overlay, bite = POCKET, shadow = 6, dof = 0.3, fog = { near: 24, far: 90 }, ground = 0, groundFront, groundLit = 0, sun = 1 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={DAWN} floor={false} shadowBox={shadow} bloom={0.6} dof={dof} blur={0.6} light={0.55} keyFrom={[-5, 6, 6]} rim="#9cc4ff" overlay={overlay} threshold={0.92}
      fog={{ color: "#a7795a", ...fog }}>
      <hemisphereLight args={["#ffd8b0", "#3a2a1e", 0.55]} />
      {/* the low dawn sun from the left, warm, with its own long shadows */}
      <directionalLight position={[-9, 5, 7]} intensity={2.6 * sun} color="#ffc48c" castShadow
        shadow-mapSize={[4096, 4096]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-shadow * 1.4} shadow-camera-right={shadow * 1.4} shadow-camera-top={shadow * 1.4} shadow-camera-bottom={-shadow * 1.4}
        shadow-camera-near={0.5} shadow-camera-far={80} />
      <directionalLight position={[6, 3, -6]} intensity={0.9} color="#8fb4ff" />
      <Motes f={f} spec={{ c: [0, 1.2, 0], r0: 0.8, r1: 10, size: 0.02, n: 420, color: "#ffd3a0", seed: "bagger-dust" }} />
      <group scale={S} position={[-c[0] * S, -c[1] * S, -c[2] * S]}>
        <PitFloor />
        {/* the working face ahead and to the boom's left; to its right (+z, where the cameras stand) the bench runs on to a
            far terraced wall */}
        <MineFace a0={-1.05} a1={0.17} bite={bite} cap="both" />
        <MineFace a0={1.25} a1={2.1} profile={FAR_SIDE} taper={0.15} />
        <Belt path={GROUND_BELT} width={2.0} travel={ground} front={groundFront} lit={groundLit} seed={11} stands={8} />
        {children}
      </group>
      {world}
    </Stage3D>
  </Freeze>
);

// ---- pieces ----------------------------------------------------------------------------------------------------------

/** A white flash over a cut (k 0..1). */
export const Flash: React.FC<{ k: number; color?: string }> = ({ k, color = "#ffffff" }) =>
  k > 0.02 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: Math.min(0.85, k) }} /> : null;

/** The "?" on the boom's casing where the belt is hidden (world). */
export const CASING_ASK = (c: V3, slew = 0): V3 => {
  const p = baggerPoint("beltStart", { slew });
  return W([p[0] - 9, p[1] + 2.4, p[2] + 1.2], c);
};
export const Ask: React.FC<{ at: V3; start?: number; end?: number; px?: number }> = ({ at, start = 0, end, px = 120 }) => (
  <Label3D at={at} offset={[0, 0.25, 0]} text="?" start={start} end={end} px={px} color={TECH.amber} align="center" dot={0.02} />
);

/** Points along the boom belt (metres, slew 0), from the wheel toward the body: `u` 0 at the wheel, 1 at the body. */
export function boomBeltAt(u: number): V3 {
  const a = baggerPoint("beltStart"), b = baggerPoint("boomBase");
  return lerpV(a, b, c01(u));
}

export { BAG };
export default {};

/** Frames since a bucket last passed angle `theta` (the bite at the bottom-front), for wheel angle w0 + f·OMEGA. */
export function sinceBucket(f: number, w0: number, theta = -0.7): number {
  const step = (Math.PI * 2) / BAG.buckets;
  const x = (((w0 + f * OMEGA - theta) % step) + step) % step;
  return x / OMEGA;
}
/** Where the wheel bites the face (metres, slew 0): the lower front of the wheel. */
export const BITE_AT: V3 = [BAG.hub[0] + 10.2 * Math.cos(-0.6), BAG.hub[1] + 10.2 * Math.sin(-0.6), BAG.hub[2]];
