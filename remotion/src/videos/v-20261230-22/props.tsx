// Shared bits for v-20261230-22 (how a Singer's rotary hook carries the top thread's loop all the way round a bobbin
// case held still only by a small finger loose in a notch): the three places (the cut-open machine on a wooden table
// under a lamp, at ten times its size so close-ups clear the camera's near plane; an 1850s sewing-machine shop at night;
// a kitchen table today), the light under the needle plate, the machine posed by the loop's progress (the kit's
// `stitchPose`), the camera anchors round the hook, the word camera, and small pieces (the "?" over the finger's
// shadow, a glowing ring on the case, coin stacks, a bobbin). Geometry only: no figures here; every figure comes from
// params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, chrome, cue, glow, Label3D, mat, Motes, paintedMetal, plastic, Stage3D, TECH, wordCamera, xray,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { HOOK, HookAssembly, loopPoints, SEW, SewingMachine, stitchPose, type HookAssemblyProps } from "../../three/Sewing";

type Mat = ReturnType<typeof mat>;

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
/** A value through keyframes [frame, value], eased between them and held outside. */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}
export const linear = (t: number) => t;

// ---- scale and points -------------------------------------------------------------------------------------------

/** The machine is drawn at ten times its size (the kit is in metres; the camera clips at 0.05). */
export const S = 10;
export const W = (v: V3): V3 => [v[0] * S, v[1] * S, v[2] * S];
/** The hook / bobbin case centre (world). */
export const HC: V3 = W(SEW.hookAt);
/** A point in the hook's own frame (metres, axis +x) → world. */
export const hookW = (p: V3): V3 => [HC[0] + p[0] * S, HC[1] + p[1] * S, HC[2] + p[2] * S];
const pol = (x: number, r: number, phi: number): V3 => [x, r * Math.cos(phi), r * Math.sin(phi)];
/** The positioning finger's tip, the notch, the top of the case (world). */
export const FINGER: V3 = hookW(pol(-0.005, HOOK.fingerTipR, HOOK.fingerPhi));
export const NOTCH: V3 = hookW(pol(-0.0046, HOOK.notchBottomR, HOOK.fingerPhi));
export const CASE_TOP: V3 = hookW([-0.0046, HOOK.caseR, 0]);
/** The needle at x = SEW.needleX (world). */
export const NEEDLE_X = SEW.needleX * S;
export const needleTipW = (n: number): number => (SEW.tipTop - SEW.stroke * c01(n)) * S;

// ---- the machine posed by the loop ------------------------------------------------------------------------------

export type Pose = ReturnType<typeof stitchPose>;
/** The stitch count at which the loop has progress `l` (0..1) in stitch `k` (inverse of the kit's stitchPose loop). */
export function sAtLoop(l: number, k = 0): number {
  return l <= 0.9 ? k + 0.48 + l / 1.5 : k + 1.08 + (Math.min(1, l) - 0.9) * 1.2;
}
export const poseAtLoop = (l: number, k = 0): Pose => stitchPose(sAtLoop(l, k));

/** How hard a part acts at frame `f` on its words `hit` (frames): 1 on a word, falling to 0 over `w` frames after. */
export function hitK(f: number, hit: number[] | undefined, w = 9): number {
  let k = 0;
  for (const h of hit ?? []) if (f >= h - 1) k = Math.max(k, 1 - (f - h + 1) / w);
  return Math.max(0, Math.min(1, k));
}

/** The cut-open machine at ten times its size, in a pose. `hook` extra HookAssembly props (finger light, rock, …).
 * `hit` (frames of the words the line says about it) flashes the red top thread and the bobbin's white thread on each. */
export const Machine: React.FC<{
  pose: Pose; cut?: number; glow?: number; hook?: Partial<HookAssemblyProps>; lever?: number; needle?: number; loop?: number | null;
  wind?: { fill: number; spin: number; bare?: boolean }; clothAdd?: number; f?: number; hit?: number[];
}> = ({ pose, cut = 1, glow: gl = 0, hook, lever, needle, loop, wind, clothAdd = 0.036, f = 0, hit }) => {
  const h = hitK(f, hit);
  const bg = (hook?.bobbinGlow ?? 0) + 0.5 * h;
  return (
    <group scale={S}>
      <SewingMachine needle={needle ?? pose.needle} lever={lever ?? pose.lever} cut={cut} cloth={pose.cloth + clothAdd} glow={Math.min(1, gl + 0.6 * h)}
        hook={pose.hook} loop={loop === null ? undefined : loop ?? pose.loop} feed={pose.feed} turn={needle === undefined ? pose.turn : undefined}
        hookProps={{ ...hook, bobbinGlow: Math.min(1, bg) }} wind={wind} />
    </group>
  );
};

// ---- camera -----------------------------------------------------------------------------------------------------

/** Under-plate anchors: low, from the open face's side (-x) and the cut front (+z), so the needle plate never blocks. */
const UND: V3 = [-0.7, 0.1, 0.6];
export const A_UNDER: Record<string, CamAnchor> = {
  /** the hook face, the case, the plate above and the needle line */
  hook: { look: [HC[0] - 0.02, HC[1] + 0.03, HC[2]], dir: UND, d: 1.6 },
  /** frame 0's flash-forward: the loop swinging round the lit case */
  swing: { look: [HC[0] - 0.04, HC[1] - 0.01, HC[2] + 0.01], dir: [-0.86, 0.12, 0.42], d: 1.5 },
  /** the hook's point at the top, under the needle */
  point: { look: [HC[0] - 0.05, HC[1] + 0.11, HC[2] + 0.01], dir: UND, d: 1.5 },
  /** the needle above the case (the gap) */
  needle: { look: [NEEDLE_X + 0.03, HC[1] + 0.12, 0], dir: [-0.7, 0.05, 0.6], d: 1.6 },
  /** round the face (an orbit to the open side) */
  orbit: { look: [HC[0] - 0.02, HC[1], HC[2]], dir: [-0.9, 0.12, 0.25], d: 1.6 },
  /** the loop big beside the case */
  loop: { look: [HC[0] - 0.03, HC[1] - 0.02, HC[2]], dir: [-0.78, 0.06, 0.5], d: 1.7 },
  /** the case face-on */
  case: { look: [HC[0] - 0.04, HC[1] + 0.02, HC[2]], dir: [-0.92, 0.12, 0.3], d: 1.45 },
  /** the finger's corner, in shadow */
  shadow: { look: FINGER, dir: [-0.88, 0.14, 0.38], d: 1.2 },
  finger: { look: FINGER, dir: [-0.92, 0.16, 0.3], d: 0.95 },
  notch: { look: NOTCH, dir: [-0.97, 0.12, 0.12], d: 0.95 },
  gap: { look: NOTCH, dir: [-0.98, 0.1, 0.1], d: 0.95 },
  /** the slack loop and the cloth's underside */
  plate: { look: [HC[0] - 0.03, HC[1] + 0.05, HC[2]], dir: [-0.72, 0.08, 0.6], d: 1.7 },
};
/** The whole machine on its table, three-quarters from the front right (the hook's after-flash framing). */
export const A_MACHINE: CamAnchor = { look: [-0.25, 1.35, 0.1], dir: [0.62, 0.3, 1], d: 12.5 };

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks). Moves glide over up to `glide`
 * frames, never past 3 frames before the next word's move; the last lands inside the beat. */
export function camKeys(p: SceneProps, A: Record<string, CamAnchor>, fov = 30, glide = 30, cams?: WordCam[]): CamKey[] {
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
/** Turn the glide that starts on frame `f` into a hard cut there. */
export function cutAt(ks: CamKey[], f: number): CamKey[] {
  const i = ks.findIndex((k, j) => j > 0 && k.f === f && !k.cut && ks[j + 1] && !ks[j + 1]!.cut);
  if (i < 0) return ks;
  const land = { ...ks[i + 1]!, f, cut: true, ease: undefined };
  return [...ks.slice(0, i), land, ...ks.slice(i + 2)];
}

// ---- pieces -----------------------------------------------------------------------------------------------------

export const Box: React.FC<{ args: V3; position?: V3; rotation?: V3; material: Mat; radius?: number; cast?: boolean }> = ({ args, position, rotation, material, radius = 0.02, cast = true }) => (
  <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

/** A white flash over a cut (k 0..1). */
export const Flash: React.FC<{ k: number; color?: string }> = ({ k, color = "#ffffff" }) =>
  k > 0.02 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: Math.min(0.85, k) }} /> : null;

/** The big "?" over a point. */
export const Ask: React.FC<{ at: V3; start?: number; end?: number; px?: number }> = ({ at, start = 0, end, px = 120 }) => (
  <Label3D at={at} offset={[0, 0.02, 0]} text="?" start={start} end={end} px={px} color={TECH.amber} align="center" dot={0.001} />
);

/** A glowing ring round the bobbin case's rim (world, round the hook axis), `k` 0..1. */
export const CaseRing: React.FC<{ k: number; r?: number; color?: string; at?: V3; f?: number; hit?: number[] }> = ({ k, r = HOOK.faceR * S + 0.008, color = "#ffd9a0", at, f = 0, hit }) => {
  const kq = Math.round(c01(k + hitK(f, hit) * 0.6) * 10) / 10;
  if (kq <= 0) return null;
  const c = at ?? hookW([HOOK.face[0] - 0.0004, 0, 0]);
  return (
    <mesh position={c} rotation={[0, Math.PI / 2, 0]} material={xray(color, 0.3 + 1.2 * kq)} userData={{ noClip: true }}>
      <torusGeometry args={[r, 0.004, 8, 72]} />
    </mesh>
  );
};

/** The red loop's path round the case as a glowing line (world), for a loop progress. */
export function loopPath(l: number, origin: V3 = HC, step = 3): V3[] {
  const pts = loopPoints(l);
  const out: V3[] = [];
  for (let i = 0; i < pts.length; i += step) { const p = pts[i]!; out.push([origin[0] + p[0] * S, origin[1] + p[1] * S, origin[2] + p[2] * S]); }
  return out;
}

/** A stack of `n` gold coins on y = 0 (metres; a coin 3 cm across), rising in on `k` from the bottom. */
export const Coins: React.FC<{ n: number; k: number; position?: V3; r?: number; seed?: number; f?: number; hit?: number[]; t?: number }> = ({ n, k, position, r = 0.016, seed = 0, f = 0, hit, t = 0.0046 }) => {
  const shown = Math.round(n * c01(k));
  const gold = chrome("#d6ab4f");
  const h = hitK(f, hit, 10);
  return (
    <group position={position} scale={[1 + 0.08 * h, 1 - 0.1 * h, 1 + 0.08 * h]}>
      {Array.from({ length: shown }, (_, i) => (
        <mesh key={i} position={[0.0015 * Math.sin(i * 2.3 + seed), t * 0.55 + i * t, 0.0015 * Math.cos(i * 1.7 + seed)]} material={gold} castShadow receiveShadow>
          <cylinderGeometry args={[r, r, t * 0.92, 28]} />
        </mesh>
      ))}
    </group>
  );
};

/** A loose bobbin (world units at the machine's 10×: a steel spool about 0.21 across, axis along x) with `fill` 0..1
 * white thread on it. */
export const Bobbin: React.FC<{ fill?: number; position?: V3; rotation?: V3; glowK?: number; f?: number; hit?: number[] }> = ({ fill = 1, position, rotation, glowK: g0 = 0, f = 0, hit }) => {
  const glowK = Math.min(1, g0 + 0.7 * hitK(f, hit, 12));
  const steelM = chrome("#c9ced6");
  const thread = glowK > 0.05 ? mat("clay", "#f4f1ea", { roughness: 0.8, emissive: "#fff4dc", emissiveIntensity: Math.round(glowK * 10) / 10 }) : mat("clay", "#f4f1ea", { roughness: 0.85 });
  const rw = lerp(0.034, 0.088, c01(fill));
  return (
    <group position={position} rotation={rotation}>
      <group rotation={[0, 0, Math.PI / 2]}>
        {[-0.04, 0.04].map((y) => <mesh key={y} position={[0, y, 0]} material={steelM} castShadow><cylinderGeometry args={[0.096, 0.096, 0.006, 40]} /></mesh>)}
        <mesh material={steelM}><cylinderGeometry args={[0.032, 0.032, 0.086, 24]} /></mesh>
        <mesh material={thread} castShadow><cylinderGeometry args={[rw, rw, 0.074, 40]} /></mesh>
        <mesh material={mat("blackPlastic", "#101114")}><cylinderGeometry args={[0.012, 0.012, 0.09, 12]} /></mesh>
      </group>
    </group>
  );
};

/** The hook, bobbin case and finger alone at ten times their size, centred on `at`; `hit` flashes the bobbin's thread
 * and the finger's amber on each word. */
export const HookAlone: React.FC<HookAssemblyProps & { at: V3; f?: number; hit?: number[] }> = ({ at, f = 0, hit, bobbinGlow = 0, stop = 0, ...h }) => {
  const k = hitK(f, hit);
  return (
    <group position={at} scale={S}>
      <HookAssembly {...h} bobbinGlow={Math.min(1, bobbinGlow + 0.5 * k)} stop={Math.min(1, stop + 0.6 * k)} />
    </group>
  );
};

// ---- the places ---------------------------------------------------------------------------------------------------

const WARM_BACK = { top: "#241a13", bottom: "#070505", glow: "rgba(255,190,120,0.10)" };

/** The workroom table at night (world, the machine at 10×): a walnut top at y = 0 with plank seams, a stack of folded
 * blue cloth and a pin cushion on the left, scissors in front, a brass lamp behind on the left; `under` 0..1 lights the
 * space under the needle plate from the front-left (the bobbin case lit). */
export const TableStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; under?: number; lamp?: number; light?: number }> = ({
  f, overlay, children, dof = 0.35, under = 1, lamp = 1, light = 0.85,
}) => {
  const wood = plastic("#4b2f1d");
  const seam = mat("white", "#1d120b", { roughness: 1 });
  const cloth = mat("clay", "#2f5d9e", { roughness: 1 });
  const brass = chrome("#c9a060");
  const flick = 0.97 + 0.03 * Math.sin(f / 9) * Math.sin(f / 23);
  const uq = Math.round(c01(under) * 20) / 20;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM_BACK} floor={false} shadowBox={6} bloom={0.6} dof={dof} blur={0.6} light={light} keyFrom={[-3, 7, 5]} rim="#8fc4ff" overlay={overlay} threshold={0.92}
        fog={{ color: "#120d0a", near: 14, far: 40 }}>
        <hemisphereLight args={["#ffe6c8", "#1e1712", 0.4]} />
        <pointLight position={[6, 5, 7]} intensity={12} distance={22} color="#a8ccff" />
        <Motes f={f} spec={{ c: [-0.5, 2.0, 0.5], r0: 0.8, r1: 5, size: 0.012, n: 160, color: "#ffd9a8", seed: "sew-dust" }} />
        <Box args={[18, 0.5, 9]} position={[0, -0.25, -0.8]} material={wood} radius={0.06} />
        {[-5.4, -2.7, 2.7, 5.4].map((x) => <mesh key={x} position={[x, 0.002, -0.8]} rotation-x={-Math.PI / 2} material={seam}><planeGeometry args={[0.025, 9]} /></mesh>)}
        {/* folded cloth and a pin cushion on the left, scissors in front */}
        <group position={[-4.6, 0, 1.0]} rotation-y={0.2}>
          {[0, 1, 2].map((i) => <Box key={i} args={[1.8, 0.12, 1.3]} position={[0.03 * i, 0.06 + i * 0.125, 0.02 * i]} material={i === 1 ? mat("clay", "#b9463c", { roughness: 1 }) : cloth} radius={0.05} />)}
        </group>
        <mesh position={[-3.4, 0.22, 2.2]} material={mat("clay", "#a8322c", { roughness: 0.9 })} castShadow><sphereGeometry args={[0.32, 20, 14]} /></mesh>
        <group position={[1.6, 0.02, 2.4]} rotation-y={-0.4}>
          <mesh position={[0.6, 0, 0]} rotation-x={-Math.PI / 2} material={chrome("#d5d9df")}><boxGeometry args={[1.3, 0.08, 0.02]} /></mesh>
          {[-0.12, 0.12].map((z) => <mesh key={z} position={[-0.25, 0.02, z]} rotation-x={-Math.PI / 2} material={mat("blackPlastic", "#151515")}><torusGeometry args={[0.14, 0.035, 8, 20]} /></mesh>)}
        </group>
        {/* the lamp: a round base, a stem, a green-glass shade over a warm bulb */}
        <group position={[-5.2, 0, -3.4]}>
          <mesh position={[0, 0.08, 0]} material={brass} castShadow><cylinderGeometry args={[0.7, 0.8, 0.16, 32]} /></mesh>
          <mesh position={[0, 1.9, 0]} material={brass} castShadow><cylinderGeometry args={[0.06, 0.06, 3.6, 12]} /></mesh>
          <group position={[1.0, 3.7, 0.7]} rotation={[0.35, 0, -0.3]}>
            <mesh material={mat("glossy", "#1f5a3c")} castShadow><cylinderGeometry args={[0.28, 1.1, 0.75, 32, 1, true]} /></mesh>
            <mesh position={[0, -0.2, 0]} material={glow("#ffd9a0", 0.95)}><sphereGeometry args={[0.3, 20, 14]} /></mesh>
          </group>
          <pointLight position={[1.3, 3.1, 1.2]} intensity={34 * lamp * flick} distance={18} color="#ffcf98" castShadow />
        </group>
        {/* the light under the needle plate: a warm work light from the front-left on the case and the hook */}
        {uq > 0 && <pointLight position={[HC[0] - 0.55, HC[1] + 0.04, HC[2] + 0.5]} intensity={1.5 * uq} distance={2.4} color="#ffe2b8" />}
        {uq > 0 && <pointLight position={[HC[0] - 0.3, HC[1] - 0.25, HC[2] + 0.2]} intensity={0.5 * uq} distance={1.4} color="#9fc8ff" />}
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** A dark void with one spot on the hook's axis (the case seen alone). Its centre is `at`. */
export const SpotStage: React.FC<{ f: number; at: V3; overlay?: React.ReactNode; children: React.ReactNode; warm?: number }> = ({ f, at, overlay, children, warm = 1 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#161012", bottom: "#040304", glow: "rgba(255,200,150,0.08)" }} floor={false} shadowBox={2} bloom={0.65} dof={0.3} blur={0.5} light={0.55} keyFrom={[-4, 4, 3]} rim="#8fc4ff" overlay={overlay} threshold={0.9}>
      <hemisphereLight args={["#ffe6c8", "#140f0c", 0.3]} />
      <pointLight position={[at[0] - 0.8, at[1] + 0.3, at[2] + 0.5]} intensity={2.6 * warm} distance={3} color="#ffe2b8" />
      <pointLight position={[at[0] + 0.4, at[1] - 0.5, at[2] - 0.6]} intensity={1.0} distance={2.5} color="#9fc8ff" />
      <Motes f={f} spec={{ c: at, r0: 0.4, r1: 1.6, size: 0.006, n: 90, color: "#ffd9a8", seed: "case-dust" }} />
      {/* inside the machine's bed: the cast-iron wall the hook shaft runs into behind the case, ribs, the bed floor below,
          the underside of the needle plate above, each lit warm from the front and rimmed from behind */}
      <group position={at}>
        <Box args={[0.12, 2.4, 3.2]} position={[0.6, 0.1, -0.2]} material={mat("clay", "#5b5650", { roughness: 0.55, metalness: 0.35 })} radius={0.02} />
        {[-0.55].map((z) => <Box key={z} args={[0.9, 1.6, 0.1]} position={[0.2, 0.1, z - 0.4]} material={mat("clay", "#4a4540", { roughness: 0.6, metalness: 0.3 })} radius={0.02} />)}
        <Box args={[1.1, 0.06, 0.12]} position={[0.2, -0.22, -0.55]} material={mat("clay", "#6a645c", { roughness: 0.5, metalness: 0.4 })} radius={0.01} />
        <Box args={[3, 0.08, 3.2]} position={[0.2, -0.36, -0.2]} material={mat("clay", "#6b5844", { roughness: 0.7, metalness: 0.2 })} radius={0.02} />
        <Box args={[1.6, 0.05, 1.4]} position={[0, 0.27, -0.1]} material={chrome("#9aa0a8")} radius={0.01} />
        <pointLight position={[-0.5, 0.2, 0.7]} intensity={2.2 * warm} distance={3.2} color="#ffd0a0" />
        <pointLight position={[0.45, 0.25, 0.6]} intensity={1.6} distance={1.8} color="#ffb870" />
        <pointLight position={[0.2, 0.15, -0.6]} intensity={1.2} distance={2} color="#8fb8ff" />
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** A kitchen today, morning (world at the machine's 10×): a pale oak table at y = 0, a mug and a fruit bowl, a window
 * with daylight behind on the left, pale cupboards. */
export const KitchenStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, overlay, children }) => {
  const oak = plastic("#b48a5c");
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#3a3530", bottom: "#141210", glow: "rgba(255,230,190,0.10)" }} floor={false} shadowBox={6} bloom={0.5} dof={0.3} blur={0.5} light={1.0} keyFrom={[-5, 6, 3]} rim="#ffe9c8" overlay={overlay} threshold={0.95}
        fog={{ color: "#2a2520", near: 16, far: 45 }}>
        <hemisphereLight args={["#fff1dc", "#3a2e22", 0.55]} />
        <directionalLight position={[-8, 9, 4]} intensity={1.6} color="#fff0d8" castShadow />
        <Motes f={f} spec={{ c: [0, 3, 0], r0: 1, r1: 6, size: 0.012, n: 120, color: "#fff2dc", seed: "kitchen-dust" }} />
        <Box args={[18, 0.4, 9]} position={[0, -0.2, -0.8]} material={oak} radius={0.06} />
        {/* the mug and a fruit bowl */}
        <group position={[-3.6, 0, 1.4]}>
          <mesh position={[0, 0.5, 0]} material={mat("glossy", "#e8e3d8")} castShadow><cylinderGeometry args={[0.42, 0.38, 1.0, 32, 1, true]} /></mesh>
          <mesh position={[0, 0.02, 0]} material={mat("glossy", "#e8e3d8")}><cylinderGeometry args={[0.38, 0.38, 0.04, 32]} /></mesh>
          <mesh position={[0, 0.82, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#3b2416")}><circleGeometry args={[0.39, 32]} /></mesh>
          <mesh position={[0.5, 0.5, 0]} rotation-y={Math.PI / 2} material={mat("glossy", "#e8e3d8")}><torusGeometry args={[0.22, 0.05, 10, 20, Math.PI]} /></mesh>
        </group>
        <group position={[4.4, 0, -1.6]}>
          <mesh position={[0, 0.35, 0]} material={mat("glossy", "#2f4d63")} castShadow><sphereGeometry args={[1.0, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
          {[[-0.3, 0.55, 0.1, "#d43b2a"], [0.3, 0.6, -0.1, "#e0a422"], [0, 0.75, 0.25, "#7fb03a"]].map(([x, y, z, c], i) => (
            <mesh key={i} position={[x as number, y as number, z as number]} material={mat("glossy", c as string)} castShadow><sphereGeometry args={[0.32, 20, 14]} /></mesh>
          ))}
        </group>
        {/* the window behind on the left, the cupboards on the right */}
        <group position={[-4.5, 5, -9]}>
          <mesh material={glow("#f7e6c4", 0.9)}><planeGeometry args={[6, 5]} /></mesh>
          <mesh position={[0, 0, 0.02]} material={paintedMetal("#e9e4da")}><boxGeometry args={[0.18, 5, 0.04]} /></mesh>
          <mesh position={[0, 0, 0.02]} material={paintedMetal("#e9e4da")}><boxGeometry args={[6, 0.18, 0.04]} /></mesh>
        </group>
        <Box args={[8, 6, 0.4]} position={[5, 4.5, -9.2]} material={mat("clay", "#cfc6b4", { roughness: 0.8 })} radius={0.05} />
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** The 1850s sewing-machine shop at night (metres): plank floor at y = 0, a panelled back wall with a shop window onto
 * the dark street, two gas sconces that come up on `lamps`, a wooden counter on the right (top at COUNTER_Y). */
export const COUNTER_Y = 0.92;
export const ShopStage: React.FC<{ f: number; lamps: number; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, lamps, overlay, children }) => {
  const lq = Math.round(c01(lamps) * 20) / 20;
  const flick = 0.95 + 0.05 * Math.sin(f / 5.3) * Math.sin(f / 13);
  const plank = plastic("#5a3a22");
  const wall = mat("clay", "#3a2a22", { roughness: 0.95 });
  const trim = plastic("#2b1a10");
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#14100c", bottom: "#050403", glow: "rgba(255,190,110,0.08)" }} floor={false} shadowBox={3} bloom={0.7} dof={0.3} blur={0.5} light={0.35 + 0.45 * lq} keyFrom={[-2, 4, 3]} rim="#7fa8e0" overlay={overlay} threshold={0.9}
        fog={{ color: "#0d0a08", near: 7, far: 18 }}>
        <hemisphereLight args={["#ffd9a8", "#140e0a", 0.2 + 0.3 * lq]} />
        <Box args={[8, 0.1, 6]} position={[0, -0.05, -0.5]} material={plank} radius={0.01} />
        {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => <mesh key={x} position={[x, 0.001, -0.5]} rotation-x={-Math.PI / 2} material={mat("white", "#24160c", { roughness: 1 })}><planeGeometry args={[0.012, 6]} /></mesh>)}
        {/* the back wall with its wainscot, the shop window onto the night street */}
        <Box args={[8, 3.2, 0.1]} position={[0, 1.6, -1.4]} material={wall} radius={0.01} />
        <Box args={[8, 0.9, 0.06]} position={[0, 0.45, -1.33]} material={trim} radius={0.01} />
        <group position={[-0.55, 1.7, -1.33]}>
          <mesh material={glow("#1d2c46", 0.9)}><planeGeometry args={[1.5, 1.2]} /></mesh>
          {[-0.375, 0, 0.375].map((x) => <mesh key={x} position={[x, 0, 0.01]} material={trim}><boxGeometry args={[0.04, 1.2, 0.03]} /></mesh>)}
          <mesh position={[0, 0, 0.01]} material={trim}><boxGeometry args={[1.5, 0.04, 0.03]} /></mesh>
          <Box args={[1.6, 0.08, 0.1]} position={[0, -0.64, 0.03]} material={trim} radius={0.01} />
        </group>
        {/* gas sconces left and right of the window */}
        {[-1.55, 0.55].map((x) => (
          <group key={x} position={[x, 1.9, -1.3]}>
            <mesh material={chrome("#b98d45")}><cylinderGeometry args={[0.02, 0.03, 0.18, 12]} /></mesh>
            <mesh position={[0, 0.12, 0.08]} material={lq > 0.05 ? glow("#ffcf80", 0.3 + 0.6 * lq) : mat("glass", "#cfc8b8")}><sphereGeometry args={[0.07, 16, 12]} /></mesh>
            {lq > 0 && <pointLight position={[0, 0.12, 0.25]} intensity={2.2 * lq * flick} distance={4.5} color="#ffc070" castShadow={x > 0} />}
          </group>
        ))}
        {/* the counter on the right */}
        <Box args={[0.8, COUNTER_Y, 0.6]} position={[0.97, COUNTER_Y / 2, -0.05]} material={plastic("#4a2c18")} radius={0.02} />
        <Box args={[0.9, 0.04, 0.68]} position={[0.97, COUNTER_Y - 0.02, -0.05]} material={plastic("#3a2212")} radius={0.01} />
        {children}
      </Stage3D>
    </Freeze>
  );
};

export { HOOK, SEW };
export default {};
