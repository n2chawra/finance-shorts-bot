// The sets of v-20261229-72 (the Braganza Ghat bankers past Dudhsagar), shared by its beats.
//
// Two worlds, each a DayStage of its own:
// - the falls (`FallsWorld`): dudhsagar.tsx's falls, viaduct and ledge track in metres inside `DudhsagarScale`
//   (1 unit = 40 m); trains go on it vehicle by vehicle with `FallsTrain` (each on its own point of the curve);
//   cameras are anchors in metres turned into stage units by `fA`.
// - the ghat (`GhatWorld` + `GhatSet`): this video's own place, in metres: the broad-gauge line on a ledge cut into a
//   wet monsoon cliff, climbing toward +x at the ghat's ruling grade (the track group is tilted by `TH`), a rubble
//   retaining wall and a forested slope falling to the valley on the camera's side (+z), hazy forested hills across
//   the valley, mist; a gradient post and a ghat board whose figures are props, a surveyor's cord and levelling staff,
//   and the small ghat halt (a low platform with a shelter, bench, lamp and a railwayman with a flag). `CabGauge`
//   draws the driver's brake gauges on the leading engine's desk (no numbers on the dials).
//
// Trains (`Veh` lists, laid out by `layout`) use banker.tsx's engines and wagons and vandebharat.tsx's coaches, never
// redrawn. Cameras: the beat's params.camera through `wordCamera` (Director.ts) on named anchors (`beatCam`), parked
// between words; an anchor may ride with a train. Pure functions of their props; seeded scatter only; no figure is
// typed here (every figure arrives as a string prop from the beat's params.fig).
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { CamNow } from "../../three/daylight/jamnagar";
import { cameraPose } from "../../three/Camera3D";
import { wordCamera, type CamAnchor, type WordCam } from "../../three/Director";
import type { GradeSpec } from "../../three/grade";
import { BANKER_LEN, BK, Banker, Rake, WAGON } from "../../three/daylight/banker";
import { DD, DS, DudhsagarScale, DudhsagarSet, groundAt, trackAt, trackPoint } from "../../three/daylight/dudhsagar";
import { LOCO, OldCoach, Rails, Sparks } from "../../three/daylight/vandebharat";
import { rockMaterial } from "../../three/daylight/nature";
import { Person } from "../../three/daylight/models";
import { Mist } from "../../three/daylight/dhrhill";
import { mat } from "../../three/daylight/dairy";
import { canvasTexture } from "../../three/textures";
import { glowTexture } from "../../three/core";
import { BevelGeometry } from "../../three/Bevel";

export type { V3 };
export type Pose = { pos: V3; look: V3; fov: number };

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
/** 0 → 1 eased over `len` frames from `a` */
export const k01 = (f: number, a: number, len: number) => smooth(a, a + Math.max(1, len), f);
/** 0 → 1 → 0 over `len` frames from `hit` (a jolt) */
export const kick = (f: number, hit: number, len = 12) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** a count read from a figure string ("3" → 3), `dflt` when it has none */
export const countOf = (fig: string | undefined, dflt: number) => { const m = (fig ?? "").match(/\d+/); return m ? Math.max(1, parseInt(m[0], 10)) : dflt; };

/** story frames before this beat starts (so a train keeps going from one beat into the next) */
export function beatStart(p: SceneProps): number {
  let n = 0;
  for (const b of p.tl.beats) { if (b.id === p.beat.id) break; n += b.frames; }
  return n;
}

// ---- the camera -----------------------------------------------------------------------------------------------------

/** the beat's params.camera, entry i on anchor `on[i]` ("name!" cuts to it), plus code-side keys on further words; parked between words */
export function beatCam(p: SceneProps, on: string[], anchors: Record<string, CamAnchor>, extra: WordCam[] = [], fov = 40): Pose {
  // an anchor name ending in "!" cuts to it (a change of place inside the beat) instead of gliding
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []).map((c, i) => {
    const name = on[i] ?? on[on.length - 1]!;
    return name.endsWith("!") ? { ...c, on: name.slice(0, -1), move: "cut" as const } : { ...c, on: name };
  });
  const keys = wordCamera(p.beat.events, [...cams, ...extra], anchors, p.fps, fov);
  const pose = cameraPose(keys, p.frame);
  return { pos: pose.pos, look: pose.look, fov: pose.fov };
}
/** a pose moved by `d` (a camera riding along with a train) */
export const shift = (pose: Pose, d: V3): Pose => ({ ...pose, pos: add(pose.pos, d), look: add(pose.look, d) });
/** a hand-held shake, `k` 0..1 */
export function shake(pose: Pose, f: number, k: number, amp: number): Pose {
  if (k <= 0) return pose;
  const j = (i: number) => Math.sin(f * 2.9 + i * 1.7) * amp * k;
  return { ...pose, pos: [pose.pos[0] + j(1), pose.pos[1] + j(2), pose.pos[2] + j(3)] };
}

// ---- trains -----------------------------------------------------------------------------------------------------------

export type Veh =
  | { k: "loco"; back?: boolean; slip?: number; brake?: number; smoke?: number; push?: number; headlight?: number }
  | { k: "wagon"; load?: number }
  | { k: "coach"; door?: boolean; film?: number };
export const vehLen = (v: Veh) => (v.k === "loco" ? BANKER_LEN : v.k === "wagon" ? 2 * WAGON.boxn.half : LOCO.coachLen + LOCO.gap);
/** vehicle centres for a train whose front coupler is at `head`, running toward `dir`; `gap(i)` opens joint i (after
 * vehicle i) by that many metres */
export function layout(head: number, vs: Veh[], dir: 1 | -1, gap: (i: number) => number = () => 0): number[] {
  const out: number[] = [];
  let at = head;
  vs.forEach((v, i) => {
    const L = vehLen(v);
    out.push(at - dir * L / 2);
    at -= dir * (L + gap(i));
  });
  return out;
}
export const trainLen = (vs: Veh[]) => vs.reduce((a, v) => a + vehLen(v), 0);
/** n engines, `extra` fields on each */
export const locos = (n: number, extra: Partial<Extract<Veh, { k: "loco" }>> = {}): Veh[] => Array.from({ length: n }, () => ({ k: "loco" as const, ...extra }));
export const wagons = (n: number, load: number): Veh[] => Array.from({ length: n }, () => ({ k: "wagon" as const, load }));

/** the colours of the passenger at the coach door */
const PASSENGER = "#c2462e";

/** one vehicle at its local origin (rail top y = 0.2), `travel` metres moved toward +x (wheels turn with it) */
const VehAt: React.FC<{ v: Veh; travel: number; t: number; dir: 1 | -1 }> = ({ v, travel, t, dir }) => {
  if (v.k === "loco") {
    const back = v.back ?? dir < 0;
    return (
      <Banker x={0} heading={back ? Math.PI : 0} dist={back ? -travel : travel} slip={v.slip ?? 0} push={v.push ?? 1}
        brake={v.brake ?? 0} smoke={v.smoke ?? 0.35} headlight={v.headlight ?? 1} t={t} />
    );
  }
  if (v.k === "wagon") return <Rake from={-WAGON.boxn.half} dir={1} n={1} kind="boxn" dist={travel} load={v.load ?? 1} />;
  return (
    <group>
      <OldCoach x={-LOCO.gap / 2} z={0} roll={travel} />
      {v.door && <CoachDoor t={t} film={v.film ?? 0} />}
    </group>
  );
};

/** an open door at the coach's front end on the +z side, a passenger leaning out of it, filming the view; `film` 0..1
 * raises the phone higher and swings it back toward the falls behind the coach */
const CoachDoor: React.FC<{ t: number; film?: number }> = ({ t, film = 0 }) => {
  const x = LOCO.coachLen / 2 - 1.6;
  const bob = Math.sin(t * 2.1) * 0.015 + 0.3 * film;
  const sw = -0.55 * film;
  return (
    <group>
      <mesh position={[x, 2.3, 1.585]} material={mat("gsdoor", "#0f1214", 0.9, 0)}><BevelGeometry args={[0.95, 1.95, 0.02]} /></mesh>
      <mesh position={[x + 0.52, 2.3, 1.62]} material={mat("gsgrab", "#c9c6bf", 0.3, 0.8)}><cylinderGeometry args={[0.02, 0.02, 1.4, 8]} /></mesh>
      <Person feet={[x, 1.22, 1.3]} yaw={-Math.PI / 2} lean={0.32 + bob} shirt={PASSENGER}
        hands={[[x + 0.5, 2.55, 1.66], [x - 0.15 + sw, 2.35 + bob, 2.15 - 0.15 * film]]} />
      {/* the phone in the raised hand */}
      <mesh position={[x - 0.15 + sw, 2.42 + bob, 2.2 - 0.15 * film]} rotation={[-0.3, 0.9 * film, 0]} material={mat("gsphone", "#16181b", 0.3, 0.4)}><BevelGeometry args={[0.075, 0.15, 0.012]} /></mesh>
    </group>
  );
};

/** the slack running through a train on its word (`hit`, a frame): each vehicle surges a few centimetres in turn,
 * front to back, as its couplers take up (`dir` the way the surge runs) */
const surge = (t: number, hit: number | undefined, i: number) => (hit === undefined ? 0 : 0.09 * kick(t * 30, hit + i * 1.6, 9));

/** a train on the ghat world's straight line (inside `GhatSet`'s tilted group): vehicle centres from `layout`;
 * `hit` (a frame) runs a jolt through it */
export const GhatTrain: React.FC<{ vs: Veh[]; at: number[]; dir: 1 | -1; travel: number; t: number; hit?: number }> = ({ vs, at, dir, travel, t, hit }) => (
  <group>
    {vs.map((v, i) => (
      <group key={i} position={[at[i]! + dir * surge(t, hit, i), 0, 0]}><VehAt v={v} travel={travel} t={t} dir={dir} /></group>
    ))}
  </group>
);

/** a train on the falls track (inside `DudhsagarScale`): each vehicle on its own point of the curve; vehicles past the
 * set's west end or deep in the tunnel are left out */
export const FallsTrain: React.FC<{ vs: Veh[]; at: number[]; dir: 1 | -1; travel: number; t: number; lift?: (i: number) => number; hit?: number }> = ({ vs, at, dir, travel, t, lift, hit }) => (
  <group>
    {vs.map((v, i) => {
      const s = at[i]! + dir * surge(t, hit, i);
      if (s < DD.s0 + 7 || s > DD.portal + DD.tunnel - 6) return null;
      const pose = trackAt(s);
      return (
        <group key={i} position={pose.p} rotation={pose.rot}>
          <group position={[0, -BK.railTop + (lift ? lift(i) : 0), 0]}><VehAt v={v} travel={travel} t={t} dir={dir} /></group>
        </group>
      );
    })}
  </group>
);

// ---- the falls world --------------------------------------------------------------------------------------------------

/** a camera anchor in the falls set: look point and distance in metres, a direction */
export const fA = (look: V3, dir: V3, d: number): CamAnchor => ({ look: [look[0] * DS, look[1] * DS, look[2] * DS], dir, d: d * DS });
/** a point of the falls set in metres → stage units */
export const fP = (p: V3): V3 => [p[0] * DS, p[1] * DS, p[2] * DS];
/** the falls' monsoon light: high sun from front-left through a bright haze */
export const FALLS_SUN: V3 = [-12, 22, 18];

/** the uphill train of the opening: one engine leading empty wagons, three bankers pushing at the back */
export const UPHILL: Veh[] = [{ k: "loco", smoke: 0.55 }, ...wagons(5, 0), ...locos(3, { smoke: 0.7 })];
/** its front at story frame F (walking pace up the line) */
export const UP_S0 = -60, UP_V = 1.3;
export const upHead = (F: number) => UP_S0 + (UP_V * F) / 30;

/** the loaded ore train coming down: five engines leading (cabs downhill), then the heaped wagons */
export const DOWN_LOCOS = 5;
export const downhill = (n: number, wag = 12): Veh[] => [...locos(n, { back: true }), ...wagons(wag, 1)];
/** the hook's first frame and the loop's last: close on heaped ore wagons on the arches, the falls pouring behind */
export const HOOK0_LOOK = trackPoint(14, 0, 2.4);
export const HOOK0: Pose = { pos: fP(add(HOOK0_LOOK, [6, 7.5, 11.5])), look: fP(add(HOOK0_LOOK, [0, -1.2, 0])), fov: 40 };
/** where the ore train's front is in the hook's first frame, and how fast it runs there (m/s, downhill) */
export const FLASH_HEAD = -100, FLASH_V = 11;

export const FallsWorld: React.FC<{
  f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; mist?: number; flow?: number; t0?: number; exposure?: number; forest?: number;
  /** 0..1 the what-if look (cooler, flatter) */
  whatIf?: number;
  children?: React.ReactNode;
}> = ({ f, pose, focus = null, overlay, mist = 1, flow = 1, t0 = 3, exposure = 1.22, whatIf = 0, forest = 0.5, children }) => {
  const d = dist(pose.pos, pose.look);
  const box = Math.min(7, Math.max(0.35, d * 0.75));
  const near = Math.max(10, d * 2.4);
  const w = clamp01(whatIf);
  const grade: GradeSpec = { base: "day", contrast: 0.28 + 0.06 * w, warmth: 0.04 - 0.14 * w, saturation: 1.04 - 0.3 * w };
  return (
    <Freeze frame={f}>
      <DayStage sun={FALLS_SUN} shadowBox={box} shadowAt={pose.look} quality="fast" softShadows={0} exposure={exposure}
        focus={focus} fog={{ near, far: near + 70 }} fogColor="#d3dcd9" grade={grade} overlay={overlay}>
        <CamNow pose={pose} />
        <DudhsagarScale>
          <DudhsagarSet t={t0 + f / 30} mist={mist} flow={flow} forest={forest} />
          {children}
        </DudhsagarScale>
      </DayStage>
    </Freeze>
  );
};

/** a tourist on the viewing ledge west of the bridge, filming, walking up the line at `s` */
export const LedgeTourist: React.FC<{ s: number; t: number }> = ({ s, t }) => {
  const pose = trackAt(s, -6.2);
  const step = Math.sin(t * 6) * 0.04;
  const feet = add(pose.p, [0, -0.93, 0]);
  const yaw = pose.yaw;
  const fwd: V3 = [Math.cos(-yaw), 0, Math.sin(-yaw)];
  const side: V3 = pose.out;
  const hand = (u: number, h: number, o: number): V3 => add(feet, [fwd[0] * u - side[0] * o, h + step, fwd[2] * u - side[2] * o]);
  return (
    <group>
      <Person feet={[feet[0], feet[1] + Math.abs(step) * 0.6, feet[2]]} yaw={yaw} lean={0.06} shirt="#e5b23a"
        hands={[hand(0.25, 1.32, 0.35), hand(0.1, 0.85, -0.25)]} />
      <mesh position={hand(0.28, 1.4, 0.38)} rotation-y={yaw} material={mat("gsphone", "#16181b", 0.3, 0.4)}><BevelGeometry args={[0.012, 0.15, 0.075]} /></mesh>
    </group>
  );
};

/** where the cliff surface is at (x, y) on the falls set: scanning in from the front */
function cliffZ(x: number, y: number): number {
  for (let z = 140; z > -140; z -= 1) if (groundAt(x, z) >= y) return z;
  return -70;
}
/** a painted height mark on the rock beside the falls at its lip: a white band and the figure, painted on with `k` */
export const HeightMark: React.FC<{ text: string; k: number }> = ({ text, k }) => {
  const at = useMemo((): V3 => { const x = 74, y = 286; return [x, y, cliffZ(x, y) + 2.5]; }, []);
  const tex = canvasTexture(`gsh|${text}`, 1024, 320, (g) => {
    g.clearRect(0, 0, 1024, 320);
    g.fillStyle = "rgba(245,243,236,0.95)";
    g.fillRect(40, 18, 944, 30);
    g.font = "700 210px Poppins, Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 512, 196);
  });
  if (k <= 0.01) return null;
  return (
    <group position={at}>
      <mesh position={[-38 + 38 * k, 0, 0]} scale={[Math.max(0.001, k), 1, 1]}>
        <planeGeometry args={[76, 24]} />
        <meshBasicMaterial map={tex} transparent opacity={0.92} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

// ---- the ghat world -----------------------------------------------------------------------------------------------------

/** the ruling grade of the ghat, as a number from the script's figure ("37" → 1 in 37) */
export const gradeOf = (g: string | undefined) => 1 / countOf(g, 37);
/** the track's tilt (the whole line and its trains lean by it); the ghat's ruling grade */
export const G = 1 / 37;
export const TH = Math.atan(G);
/** a point in the tilted track frame → the world */
export const gw = (p: V3): V3 => [p[0] * Math.cos(TH) - p[1] * Math.sin(TH), p[0] * Math.sin(TH) + p[1] * Math.cos(TH), p[2]];
/** the world height of the ground along the line at x */
export const lineY = (x: number) => x * G;
export const GHAT_SUN: V3 = [-16, 26, 22];
export const GHAT_X: [number, number] = [-220, 380];
/** the gradient post beside the line (Grade and Rise) */
export const POST_X = 6;
/** the uphill train in Grade and Rise, one run across both beats: its front passes the post on Rise's "चढ़ती" */
export function gradeHead(p: SceneProps, f: number): number {
  let n = 0, pass = 0;
  for (const b of p.tl.beats) {
    if (b.id === "rise") { pass = n + ((b.events as Record<string, number>)["चढ़ती"] ?? 65); break; }
    n += b.frames;
  }
  return POST_X + (1.5 * (beatStart(p) + f - pass)) / 30;
}
/** the cameras on the post (Grade's last framing, Rise's first), the staff at the end of the cord, the train */
export const riseAnchors = (run: number) => ({
  // the post on the right, the leading engine climbing up behind it on the left, the cliff above
  // from up the line looking back down it: the post in front, the climbing train coming up behind it
  post: { look: gw([POST_X - 2, 2.0, 1.4]), dir: [0.75, 0.16, 0.66] as V3, d: 12 },
  // side-on at the cord's end: the level cord running back to the post, the rail a staff's height above it
  staff: { look: gw([POST_X + 4.3, 1.0, 1.3]), dir: [-0.45, 0.24, 1] as V3, d: 12 },
  train: { look: gw([POST_X + 2, 2.6, 0]), dir: [-0.45, 0.2, 1] as V3, d: 18 },
});

/** the ghat halt: its platform along the line on the valley side */
export const HALT = { x0: 130, x1: 330, z0: 2.25, z1: 7.2, top: 0.76 };

export const GhatWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; overlay?: React.ReactNode; whatIf?: number; exposure?: number; children: React.ReactNode }> = ({
  f, pose, focus = null, overlay, whatIf = 0, exposure = 1.2, children,
}) => {
  const d = dist(pose.pos, pose.look);
  const box = Math.min(40, Math.max(2.2, d * 0.9));
  const near = Math.max(70, d * 2.4);
  const w = clamp01(whatIf);
  const grade: GradeSpec = { base: "day", contrast: 0.3 + 0.06 * w, warmth: 0.02 - 0.14 * w, saturation: 1.02 - 0.3 * w };
  return (
    <Freeze frame={f}>
      <DayStage sun={GHAT_SUN} shadowBox={box} shadowAt={pose.look} quality="fast" softShadows={0} exposure={exposure}
        focus={focus} fog={{ near, far: near + 320 }} fogColor="#d6ddd9" grade={grade} overlay={overlay}>
        <CamNow pose={pose} />
        {children}
      </DayStage>
    </Freeze>
  );
};

const LEAF = ["#3a6427", "#4a7a2f", "#2f5a22", "#56853a", "#2a4d1e", "#618c3b", "#43702b", "#36602a"];
type TreeSpec = { p: V3; h: number; c: number; seed: number };
/** a broadleaf tree of the moist forest: a trunk and a crown of four lumps */
const Crown: React.FC<{ tr: TreeSpec }> = ({ tr }) => {
  const { p, h, c, seed } = tr;
  const leaf = mat(`gsleaf${c}`, LEAF[c]!, 0.88, 0);
  const lumps = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * TAU + seed, r = i === 0 ? 0 : 0.24 * h;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: h * (i === 0 ? 0.78 : 0.62 + 0.08 * random(`gsy${seed}${i}`)), s: h * (i === 0 ? 0.34 : 0.26) };
  });
  return (
    <group position={p}>
      <mesh position={[0, h * 0.3, 0]} material={mat("gsbark", "#4a3d31", 0.95, 0)} castShadow><cylinderGeometry args={[h * 0.025, h * 0.04, h * 0.6, 6]} /></mesh>
      {lumps.map((l, i) => (
        <mesh key={i} position={[l.x, l.y, l.z]} scale={[l.s, l.s * 0.8, l.s]} material={leaf} castShadow receiveShadow>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
};

/** the valley side drops at this angle below the retaining wall */
const SLOPE = 0.62;
/** the retaining wall's outer face across the line at x (wider at the halt) */
const wallZ = (x: number) => (x > HALT.x0 - 4 && x < HALT.x1 + 4 ? HALT.z1 + 0.3 : 3.6);

/** the trees: down the valley slope, along the cliff's crest and in tufts on its ledges, and across the valley */
function forest(): TreeSpec[] {
  const out: TreeSpec[] = [];
  const r = (k: string, i: number) => random(`gsf${k}${i}`);
  for (let i = 0; i < 150; i++) {
    const x = lerp(GHAT_X[0], GHAT_X[1], r("x", i));
    // every crown stays below the line, so a camera beside the train looks down over the canopy, never through it
    const h = 11 + 9 * r("h", i);
    const u = Math.max(4 + 70 * r("u", i) ** 1.3, (h - 3) / Math.sin(SLOPE) + 2);
    const z = wallZ(x) + 1 + u * Math.cos(SLOPE);
    const y = lineY(x) - 6.5 - u * Math.sin(SLOPE);
    out.push({ p: [x, y - 0.5, z], h, c: Math.floor(r("c", i) * LEAF.length), seed: i });
  }
  for (let i = 0; i < 70; i++) {
    const x = lerp(GHAT_X[0], GHAT_X[1], r("cx", i));
    out.push({ p: [x, lineY(x) + 33 + 4 * r("cy", i), -9 - 14 * r("cz", i)], h: 10 + 8 * r("ch", i), c: Math.floor(r("cc", i) * LEAF.length), seed: 300 + i });
  }
  for (let i = 0; i < 40; i++) {
    const x = lerp(GHAT_X[0], GHAT_X[1], r("lx", i));
    out.push({ p: [x, lineY(x) + 8 + 22 * r("ly", i), -6.2 - 1.5 * r("lz", i)], h: 3 + 3 * r("lh", i), c: Math.floor(r("lc", i) * LEAF.length), seed: 500 + i });
  }
  return out;
}

/** the cliff the ledge is cut into: rock buttresses of different depths and heights, leaning back a little */
function buttresses() {
  const out: { x: number; w: number; h: number; d: number; z: number; ry: number; rx: number }[] = [];
  for (let x = GHAT_X[0], i = 0; x < GHAT_X[1]; i++) {
    const w = 9 + 9 * random(`gsbw${i}`);
    out.push({ x: x + w / 2, w: w + 2, h: 30 + 14 * random(`gsbh${i}`), d: 10 + 6 * random(`gsbd${i}`), z: -6.2 - 2 * random(`gsbz${i}`), ry: (random(`gsbr${i}`) - 0.5) * 0.18, rx: -0.06 - 0.06 * random(`gsbx${i}`) });
    x += w;
  }
  return out;
}

/** the gradient post beside the line: a white post, an arm board with the grade painted on with `k` */
export const GradientBoard: React.FC<{ at: V3; text: string; sub?: string; k: number; k2?: number; hit?: number }> = ({ at, text, sub = "", k, k2 = 0, hit = 0 }) => {
  const tex = canvasTexture(`gsg|${text}`, 1024, 300, (g) => {
    g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 1024, 300);
    g.fillStyle = "#151515"; g.font = "700 190px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, 512, 160);
  });
  const tex2 = canvasTexture(`gsg2|${sub}`, 1024, 300, (g) => {
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, 1024, 300);
    g.fillStyle = "#151515"; g.font = "700 180px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(sub, 512, 160);
  });
  const sw = Math.sin(hit * 0.6) * 0.04 * Math.exp(-hit * 0.12) * (hit > 0 ? 1 : 0);
  return (
    <group position={at}>
      <mesh position={[0, 1.6, 0]} material={mat("gspost", "#ece9e0", 0.7, 0)} castShadow><BevelGeometry args={[0.18, 3.2, 0.18]} /></mesh>
      <mesh position={[0, 0.06, 0]} material={mat("gspostfoot", "#8d877b", 0.95, 0)}><BevelGeometry args={[0.5, 0.12, 0.5]} /></mesh>
      <group position={[0, 3.05, 0.12]} rotation-z={sw}>
        <mesh castShadow material={mat("gsboard", "#f4f1ea", 0.6, 0)}><BevelGeometry args={[2.4, 0.8, 0.06]} /></mesh>
        <mesh position={[-1.15 + 1.15 * k, 0, 0.034]} scale={[Math.max(0.001, k), 1, 1]}>
          <planeGeometry args={[2.3, 0.72]} />
          <meshStandardMaterial map={tex} roughness={0.6} />
        </mesh>
      </group>
      {sub && (
        <group position={[0, 2.15, 0.12]}>
          <mesh castShadow material={mat("gsboard2", "#f2c230", 0.6, 0)}><BevelGeometry args={[1.7, 0.6, 0.05]} /></mesh>
          <mesh position={[-0.8 + 0.8 * k2, 0, 0.028]} scale={[Math.max(0.001, k2), 1, 1]}>
            <planeGeometry args={[1.6, 0.54]} />
            <meshStandardMaterial map={tex2} roughness={0.6} />
          </mesh>
        </group>
      )}
    </group>
  );
};

/** a surveyor's level: a taut yellow cord, level in the world, run back downhill from the rail head `len` metres up the
 * line (from `x0 + len`, drawn out toward `x0` with `k`), two pegs, and a red-and-white levelling staff at `x0` that
 * rises from the rail head up to the cord (`up` 0..1): the rail down here is that far below the rail up there */
export const SurveyLevel: React.FC<{ x0: number; len: number; z: number; k: number; up: number; grade: number }> = ({ x0, len, z, k, up }) => {
  const x1 = x0 + len;
  const yr = (x: number) => gw([x, BK.railTop, 0])[1];
  const yc = yr(x1);
  const L = len * clamp01(k);
  const H = yc - yr(x0);
  const rise = H * clamp01(up);
  const segs = Math.max(2, Math.round(H / 0.1));
  return (
    <group>
      {[x0, x1].map((x, i) => (
        <mesh key={i} position={[x, (i ? yc : yr(x0)) - 0.2, z]} material={mat("gspeg", "#8a6a44", 0.9, 0)} castShadow><BevelGeometry args={[0.08, i ? 0.6 : 0.4, 0.08]} /></mesh>
      ))}
      {L > 0.05 && (
        <mesh position={[x1 - L / 2, yc, z]} rotation-z={Math.PI / 2} material={mat("gscord", "#f1c232", 0.5, 0, 1, "#f1c232", 0.35)}>
          <cylinderGeometry args={[0.055, 0.055, L, 8]} />
        </mesh>
      )}
      {rise > 0.01 && Array.from({ length: segs }, (_, i) => {
        const h = H / segs;
        if (i * h > rise) return null;
        const hh = Math.min(h, rise - i * h);
        return (
          <mesh key={i} position={[x0, yr(x0) + i * h + hh / 2, z]} material={mat(`gsstaff${i % 2}`, i % 2 ? "#f3f1ea" : "#c8321f", 0.6, 0)} castShadow>
            <BevelGeometry args={[0.38, hh, 0.08]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** the halt: a low platform with an edge stripe, a shelter on posts with a sloped roof, a bench, a lamp post */
const Halt: React.FC = () => {
  const { x0, x1, z0, z1, top } = HALT;
  const L = x1 - x0, cx = (x0 + x1) / 2;
  return (
    <group>
      <mesh position={[cx, top / 2, (z0 + z1) / 2]} material={mat("gsplat", "#a8a399", 0.92, 0)} receiveShadow castShadow><BevelGeometry args={[L, top, z1 - z0]} /></mesh>
      <mesh position={[cx, top + 0.005, z0 + 0.25]} material={mat("gsplatedge", "#e3ddc9", 0.8, 0)} receiveShadow><BevelGeometry args={[L, 0.02, 0.35]} /></mesh>
      {[200, 214].map((sx, j) => (
        <group key={j} position={[sx, top, z1 - 1.2]}>
          {[-3.5, 3.5].map((dx) => [-0.6, 0.6].map((dz) => (
            <mesh key={`${dx}${dz}`} position={[dx, 1.5, dz]} material={mat("gspostg", "#4f6b5a", 0.6, 0.3)} castShadow><cylinderGeometry args={[0.06, 0.07, 3, 8]} /></mesh>
          )))}
          <mesh position={[0, 3.1, 0]} rotation-x={-0.12} material={mat("gsroof", "#8d4b33", 0.7, 0.1)} castShadow receiveShadow><BevelGeometry args={[8.2, 0.1, 2.4]} /></mesh>
          <mesh position={[0, 0.46, 0.2]} material={mat("gsbench", "#6a4b30", 0.8, 0)} castShadow><BevelGeometry args={[2.6, 0.08, 0.45]} /></mesh>
          {[-1.1, 1.1].map((dx) => <mesh key={dx} position={[dx, 0.22, 0.2]} material={mat("gsbenchleg", "#3f4446", 0.6, 0.5)}><BevelGeometry args={[0.08, 0.44, 0.4]} /></mesh>)}
        </group>
      ))}
      {[160, 245, 300].map((lx) => (
        <group key={lx} position={[lx, top, z1 - 0.5]}>
          <mesh position={[0, 2.4, 0]} material={mat("gslamp", "#3d4446", 0.5, 0.6)} castShadow><cylinderGeometry args={[0.06, 0.09, 4.8, 8]} /></mesh>
          <mesh position={[0, 4.75, -0.35]} material={mat("gslamph", "#3d4446", 0.5, 0.6)}><BevelGeometry args={[0.12, 0.12, 0.8]} /></mesh>
          <mesh position={[0, 4.62, -0.7]} material={mat("gslampg", "#f6efd8", 0.3, 0, 1, "#ffe8b0", 0.4)}><sphereGeometry args={[0.13, 12, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** the railwayman: khaki shirt, a green flag held out in his right hand (it flutters), walking or crouched at a wagon */
export const Railwayman: React.FC<{ x: number; z: number; y?: number; t: number; walk?: number; crouch?: number; reach?: V3; yaw?: number }> = ({
  x, z, y = HALT.top, t, walk = 0, crouch = 0, reach, yaw = Math.PI,
}) => {
  const step = Math.sin(t * 7) * 0.035 * walk;
  const feet: V3 = [x, y + Math.abs(step), z];
  const fx = Math.cos(yaw), fz = -Math.sin(yaw);
  const sx = -fz, sz = fx;
  const flagHand: V3 = [x + fx * 0.35 - sx * 0.45, y + 1.25 - 0.4 * crouch, z + fz * 0.35 - sz * 0.45];
  const other: V3 = reach ?? [x + fx * 0.25 + sx * 0.3, y + 0.85 + step, z + fz * 0.25 + sz * 0.3];
  const wave = Math.sin(t * 9) * 0.25;
  return (
    <group>
      <Person feet={feet} yaw={yaw} lean={0.08 + 0.35 * crouch} crouch={crouch * 2.2} shirt="#b39a64" hands={[flagHand, other]} />
      <group position={flagHand}>
        <mesh position={[0, 0.25, 0]} material={mat("gsstick", "#6b4a2c", 0.8, 0)}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /></mesh>
        <mesh position={[sx * 0.2, 0.47, sz * 0.2]} rotation-y={Math.atan2(-sz, sx) + wave} material={mat("gsflag", "#2f8a3c", 0.8, 0)}>
          <planeGeometry args={[0.4, 0.28, 4, 1]} />
        </mesh>
      </group>
    </group>
  );
};

/** monsoon streams pouring down the cliff face above the line: white ribbons whose water runs down (`t` seconds), a
 * dark wet streak behind each, and spray where each lands on the ledge by the drain */
const CliffStreams: React.FC<{ t: number }> = ({ t }) => {
  const streams = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const x = lerp(GHAT_X[0] + 20, GHAT_X[1] - 20, (i + 0.15 + 0.7 * random(`gscs${i}`)) / 18);
    return { x, w: 2.4 + 2.6 * random(`gscw${i}`), h: 18 + 16 * random(`gsch${i}`), sp: 1.2 + 0.8 * random(`gscv${i}`), i };
  }), []);
  return (
    <group>
      {streams.map((c) => {
        const tex = canvasTexture(`gscs|${c.i}`, 64, 512, (g) => {
          g.clearRect(0, 0, 64, 512);
          for (let k = 0; k < 70; k++) {
            const x0 = 2 + 60 * random(`gsct${c.i}${k}`), w0 = 2 + 5 * random(`gscu${c.i}${k}`);
            const y0 = 512 * random(`gscy${c.i}${k}`), l0 = 60 + 220 * random(`gscl${c.i}${k}`);
            const a = 0.5 + 0.5 * random(`gsca${c.i}${k}`);
            for (const dy of [-512, 0, 512]) {
              const gr = g.createLinearGradient(0, y0 + dy, 0, y0 + dy + l0);
              gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.3, `rgba(250,252,252,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)");
              g.fillStyle = gr; g.fillRect(x0, y0 + dy, w0, l0);
            }
          }
        });
        if (tex.wrapT !== 1000) { tex.wrapT = 1000; tex.needsUpdate = true; }
        tex.offset.y = (t * c.sp * 0.9) % 1;
        const y0 = lineY(c.x) - 0.2;
        return (
          <group key={c.i} position={[c.x, y0, -5.75]} rotation-x={-0.07}>
            <mesh position={[0, c.h / 2, -0.04]} material={mat("gswet", "#2f3530", 0.25, 0.1)}><planeGeometry args={[c.w * 1.25, c.h]} /></mesh>
            <mesh position={[0, c.h / 2, 0]}>
              <planeGeometry args={[c.w, c.h]} />
              <meshStandardMaterial map={tex} transparent depthWrite={false} roughness={0.3} emissive="#eef4f5" emissiveIntensity={0.35} emissiveMap={tex} />
            </mesh>
            <Spray at={[0, 0.1, 0.8]} t={t + c.i * 0.37} k={0.9} r={1.1 * c.w} n={8} seed={`gscsp${c.i}`} alpha={0.45} />
          </group>
        );
      })}
    </group>
  );
};

/** the ghat: the tilted line with its ballast, the ledge, the cliff, the wall and the valley, forest, far hills, mist,
 * the halt; `children` go in the tilted track frame (trains, the post, the people on the platform) */
export const GhatSet: React.FC<{ t: number; children?: React.ReactNode; mist?: number }> = ({ t, children, mist = 1 }) => {
  const trees = useMemo(forest, []);
  const cliff = useMemo(buttresses, []);
  const rock = useMemo(() => rockMaterial({ tint: "#5f5c52", scale: 12, wet: 0.55, cracks: 0.55, dust: 0.05, seed: 7 }), []);
  const rubble = useMemo(() => rockMaterial({ tint: "#77736a", scale: 2.5, wet: 0.35, cracks: 0.8, dust: 0.1, seed: 3 }), []);
  const [a, b] = GHAT_X, L = b - a, cx = (a + b) / 2;
  return (
    <group>
      <group rotation-z={TH}>
        <Rails z={0} x0={a} x1={b} />
        {/* the ledge: packed gravel shoulders either side of the ballast, a drain at the cliff foot */}
        <mesh position={[cx, -0.16, -3.4]} material={mat("gsshoulder", "#7d776b", 0.98, 0)} receiveShadow><BevelGeometry args={[L, 0.2, 3.2]} /></mesh>
        <mesh position={[cx, -0.16, 2.6]} material={mat("gsshoulder", "#7d776b", 0.98, 0)} receiveShadow><BevelGeometry args={[L, 0.2, 1.8]} /></mesh>
        <mesh position={[cx, -0.2, -4.9]} material={mat("gsdrain", "#3d3f37", 0.4, 0)} receiveShadow><BevelGeometry args={[L, 0.12, 0.5]} /></mesh>
        {/* the rubble retaining wall on the valley side, its coping, and the shoulder widened over it at the halt */}
        <mesh position={[cx, -3.6, 3.6 + 0.6]} material={rubble} castShadow receiveShadow><BevelGeometry args={[L, 7, 1.2]} /></mesh>
        <mesh position={[(HALT.x0 + HALT.x1) / 2, -0.17, (3.4 + HALT.z1 + 0.6) / 2]} material={mat("gsshoulder", "#7d776b", 0.98, 0)} receiveShadow><BevelGeometry args={[HALT.x1 - HALT.x0 + 8, 0.2, HALT.z1 + 0.6 - 3.4]} /></mesh>
        <mesh position={[(HALT.x0 + HALT.x1) / 2, -3.6, HALT.z1 + 0.9]} material={rubble} castShadow receiveShadow><BevelGeometry args={[HALT.x1 - HALT.x0 + 8, 7, 1.2]} /></mesh>
        <mesh position={[cx, -0.02, 3.62 + 0.62]} material={mat("gscoping", "#9b968b", 0.9, 0)} castShadow><BevelGeometry args={[L, 0.16, 1.3]} /></mesh>
        {/* the valley slope under the wall */}
        <mesh position={[cx, -7 - 45 * Math.sin(SLOPE), 3.6 + 45 * Math.cos(SLOPE)]} rotation-x={SLOPE} material={mat("gsslope", "#3e5a2b", 1, 0)} receiveShadow>
          <BevelGeometry args={[L, 0.5, 92]} />
        </mesh>
        <Halt />
        {children}
      </group>
      {/* the cliff: buttresses leaning back, the rock wet in the monsoon, bushes on its ledges */}
      {cliff.map((c, i) => (
        <mesh key={i} position={[c.x, lineY(c.x) + c.h / 2 - 1.2, c.z - c.d / 2]} rotation={[c.rx, c.ry, 0]} material={rock} castShadow receiveShadow>
          <BevelGeometry args={[c.w, c.h, c.d]} radius={0.8} />
        </mesh>
      ))}
      {trees.map((tr, i) => <Crown key={i} tr={tr} />)}
      <CliffStreams t={t} />
      {/* the far side of the valley: forested ridges in the haze */}
      {[[-120, 230, 70], [60, 260, 90], [240, 240, 80], [420, 280, 100], [-300, 280, 95]].map(([x, z, h], i) => (
        <mesh key={i} position={[x!, -60 + lineY(x!) * 0.3, z!]} scale={[150, h!, 70]} material={mat(`gsridge${i % 2}`, i % 2 ? "#3b5a35" : "#46663c", 1, 0)}>
          <sphereGeometry args={[1, 24, 12]} />
        </mesh>
      ))}
      <mesh position={[60, -90, 160]} rotation-x={-Math.PI / 2} material={mat("gsvalley", "#355128", 1, 0)} receiveShadow><planeGeometry args={[900, 400]} /></mesh>
      {mist > 0 && (
        <>
          <Mist at={[20, -14, 40]} t={t * 30} k={mist} r={26} n={10} seed="gsm1" />
          <Mist at={[200, -6, 46]} t={t * 30} k={mist * 0.8} r={30} n={10} seed="gsm2" />
          <Mist at={[-110, 30, -12]} t={t * 30} k={mist * 0.5} r={20} n={8} seed="gsm3" />
        </>
      )}
    </group>
  );
};

/** a dial of the driver's brake gauges: bezel, white face with tick marks (no numbers), a needle at `v` 0..1 */
const Dial: React.FC<{ v: number; needle: string }> = ({ v, needle }) => {
  const a = 2.2 - 4.4 * clamp01(v);
  return (
    <group>
      <mesh rotation-x={Math.PI / 2} material={mat("gsbezel", "#2b2d30", 0.35, 0.8)}><cylinderGeometry args={[0.105, 0.11, 0.04, 32]} /></mesh>
      <mesh position={[0, 0, 0.021]} material={mat("gsface", "#f2f0ea", 0.5, 0)}><circleGeometry args={[0.092, 40]} /></mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const ta = 2.2 - 0.44 * i;
        return (
          <mesh key={i} position={[Math.cos(ta + Math.PI / 2) * 0.078, Math.sin(ta + Math.PI / 2) * 0.078, 0.023]} rotation-z={ta} material={mat("gstick", "#1a1a1a", 0.6, 0)}>
            <planeGeometry args={[0.005, i % 5 === 0 ? 0.02 : 0.012]} />
          </mesh>
        );
      })}
      <group position={[0, 0, 0.026]} rotation-z={a}>
        <mesh position={[0, 0.034, 0]} material={mat(`gsneedle${needle}`, needle, 0.4, 0.2)}><planeGeometry args={[0.007, 0.075]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.028]} material={mat("gshub", "#202224", 0.4, 0.6)}><circleGeometry args={[0.009, 16]} /></mesh>
      <mesh position={[0, 0, 0.032]} material={mat("gsglass", "#dfeef4", 0.05, 0.1, 0.18)}><circleGeometry args={[0.094, 40]} /></mesh>
    </group>
  );
};
/** the brake gauges on the leading engine's desk (engine-local metres, cab end at +x): the brake-pipe dial (`pipe`)
 * and the brake-cylinder dial (`cyl`), on a sloped panel facing the driver */
export const CabGauge: React.FC<{ pipe: number; cyl: number }> = ({ pipe, cyl }) => (
  <group position={[7.32, 2.98, 0.55]} rotation-y={-Math.PI / 2}>
    <group rotation-x={-0.55}>
      <mesh position={[0, 0, -0.03]} material={mat("gspanel", "#33373b", 0.7, 0.3)}><BevelGeometry args={[0.6, 0.3, 0.04]} /></mesh>
      <group position={[-0.14, 0, 0]}><Dial v={pipe} needle="#d02a1f" /></group>
      <group position={[0.14, 0, 0]}><Dial v={cyl} needle="#1b1b1b" /></group>
    </group>
    <pointLight position={[0, 0.35, 0.35]} intensity={0.6} distance={2} color="#fff2dc" />
  </group>
);
/** where the gauge panel is, in engine-local metres (for a camera) */
export const GAUGE_AT: V3 = [7.32, 2.98, 0.55];

/** a puff of spray or dust (soft sprites) */
export const Spray: React.FC<{ at: V3; t: number; k: number; r?: number; n?: number; seed?: string; color?: string; hit?: number; alpha?: number; glow?: boolean }> = ({ at, t, k: k0, r: r0 = 2, n = 10, seed = "sp", color = "#f4f6f7", hit, alpha = 0.35, glow = false }) => {
  // `hit` (a frame of the caller's `t` × 30): a burst that swells the spray and settles
  const burst = hit === undefined ? 0 : kick(t * 30, hit, 30);
  const k = Math.min(1, k0 + 0.5 * burst), r = r0 * (1 + 0.5 * burst);
  if (k <= 0.01) return null;
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const ph = (t * 0.6 + random(`${seed}p${i}`)) % 1;
        const a = random(`${seed}a${i}`) * TAU;
        const s = r * (0.6 + ph);
        return (
          <sprite key={i} position={[Math.cos(a) * r * 0.6 * ph, ph * r * 0.8, Math.sin(a) * r * 0.6 * ph]} scale={[s, s, 1]}>
            <spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} blending={glow ? 2 : 1} opacity={Math.min(1, alpha * k * (1 - ph))} />
          </sprite>
        );
      })}
    </group>
  );
};

export { Sparks, BK, BANKER_LEN, WAGON, DD, trackPoint, trackAt };
export default {};
