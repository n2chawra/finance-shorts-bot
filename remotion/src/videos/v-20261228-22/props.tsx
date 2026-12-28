// Shared bits for v-20261228-22 (how the V-22 Osprey turns from a helicopter into a plane): the desert at dusk with
// the Osprey always at the origin (the ground moves under it: down when it climbs, back when it flies), the camera
// anchors on the aircraft's named points for a nacelle angle, the word camera, and small pieces (the "?", glowing
// arrows, the protractor arc on the wingtip, the illustration tag, the hidden-bar patch). No figures typed here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  cue, DesertPad, DesertRun, glow, Label3D, OSP, Osprey, ospreyPoint, Stage3D, TECH, wordCamera,
  type CamAnchor, type CamKey, type OspreyProps, type V3, type WordCam,
} from "../../three/index";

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
/** Distance covered by frame f at a speed (m/frame) that follows keyframes (summed frame by frame: deterministic). */
export function travelled(f: number, speed: (g: number) => number): number {
  let s = 0;
  for (let g = 0; g < Math.floor(f); g++) s += speed(g);
  return s + speed(Math.floor(f)) * (f - Math.floor(f));
}
/** Rotor angle by frame f for a speed factor over time (1 = flight rpm). */
export const ROTOR = 0.36;
export function rotorAngle(f: number, factor: (g: number) => number = () => 1): number {
  return travelled(f, (g) => ROTOR * factor(g));
}

// ---- camera ----------------------------------------------------------------------------------------------------

/** The point `u` metres along the right (sd 1) or left nacelle's axis from its pivot, for a nacelle angle. */
export function onPod(sd: 1 | -1, tilt: number, u: number): V3 {
  const p = OSP.pivot, a = (tilt * Math.PI) / 180;
  return [p[0] + Math.cos(a) * u, p[1] + Math.sin(a) * u, sd * p[2]];
}
/** The plate on the right nacelle's top in plane mode (where the horsepower figure is painted). */
export const PLATE: V3 = [OSP.pivot[0] + 0.9, OSP.pivot[1] + 0.9, OSP.pivot[2]];
/** The patch of the right wing where the hidden bar shows through (span z range). */
export const PATCH: [number, number] = [1.1, 4.3];
/** Where the '?' over the hidden bar sits. */
export const BAR_Q: V3 = [OSP.shaftX(2.7), OSP.shaftY + 0.35, 2.7];

/** Camera anchors on the Osprey at the origin, for a nacelle angle `tilt` (the camera on the right, +z, side). */
export function anchors(tilt = 90): Record<string, CamAnchor> {
  const wm = ospreyPoint("wingMidR", tilt);
  return {
    /** the right nacelle and its rotor, from outboard and a little ahead (close = the pod fills the middle) */
    nacelle: { look: onPod(1, tilt, 1.2), dir: [0.55, 0.22, 1], d: 30 },
    /** the whole aircraft from the front right, a little above */
    whole: { look: [0.4, 3.7, 0], dir: [0.55, 0.3, 1], d: 46 },
    /** flight: a chase view from the right (wide = the aircraft over the desert) */
    flight: { look: [0.4, 3.2, 0], dir: [0.38, 0.3, 1], d: 17 },
    /** the right wing from above and inboard, the span running up the frame to the nacelle at the top */
    wing: { look: [wm[0] - 0.2, wm[1], wm[2] - 0.4], dir: [0.12, 1, -0.42], d: 15 },
    /** inside the right wing at the hidden bar */
    wing_inside: { look: [OSP.shaftX(2.7), OSP.shaftY, 2.7], dir: [0.12, 1, -0.42], d: 14 },
    /** the right wingtip pivot and its arc, seen from outboard */
    pivot: { look: [OSP.pivot[0] + 0.9, OSP.pivot[1] + 1.1, OSP.pivot[2] + 0.8], dir: [0.18, 0.12, 1], d: 17 },
    arc: { look: [OSP.pivot[0] + 1.3, OSP.pivot[1] + 1.5, OSP.pivot[2] + 0.8], dir: [0.18, 0.12, 1], d: 17 },
    /** the right pod and rotor in plane mode, from the front right */
    pod: { look: onPod(1, tilt, 2.2), dir: [0.7, 0.22, 1], d: 17 },
    /** the right rotor disc from above and outboard */
    rotor: { look: onPod(1, tilt, 2.6), dir: [0.45, 0.6, 1], d: 24 },
    /** the cabin through the cut wall */
    cabin: { look: [0.6, 2.05, 0.6], dir: [0.22, 0.2, 1], d: 18 },
    /** head-on, the whole span */
    front: { look: [2, 3.4, 0], dir: [1, 0.32, 0.08], d: 31 },
    /** the left engine with the cabin beside it, from the front left */
    left: { look: [1.6, 3.4, -4.2], dir: [1, 0.3, -0.7], d: 22 },
    /** the whole wing from above and to the right, the near (right) wing receding to the left pod */
    shaft: { look: [0.8, OSP.shaftY, 1.2], dir: [0.3, 0.8, 1], d: 26 },
    /** the plate on the right nacelle, from above */
    plate: { look: PLATE, dir: [0.3, 0.8, 1], d: 14 },
    /** the whole aircraft from above and behind the right wing */
    wingAll: { look: [0.6, 3.4, 0], dir: [-0.35, 0.85, 0.6], d: 17 },
    /** the wing section (the cut at z = 3.18), side-on */
    section: { look: [OSP.shaftX(3.18) + 0.6, OSP.wingY + 0.3, 3.18], dir: [0.05, 0.14, 1], d: 13 },
  };
}

/** A camera key on an anchor at a size factor (1 = the anchor's own distance), optionally turned `yaw` radians round it. */
export function shot(a: CamAnchor, f: number, s = 1, opt: { yaw?: number; fov?: number; ease?: (t: number) => number; lift?: number } = {}): CamKey {
  const l = Math.hypot(a.dir[0], a.dir[1], a.dir[2]) || 1;
  const [x, y, z] = [a.dir[0] / l, a.dir[1] / l, a.dir[2] / l];
  const yaw = opt.yaw ?? 0, c = Math.cos(yaw), sn = Math.sin(yaw), d = a.d * s;
  return { f, pos: [a.look[0] + (x * c + z * sn) * d, a.look[1] + y * d + (opt.lift ?? 0), a.look[2] + (-x * sn + z * c) * d], look: a.look, fov: opt.fov ?? 38, ease: opt.ease };
}

/** Frames a framing change glides over. */
export const GLIDE = 32;
/** params.camera (or the beat's own list) → Camera3D keys: the kit's word camera, each glide given room. */
export function camKeys(p: SceneProps, A: Record<string, CamAnchor>, own?: WordCam[], fov = 38): CamKey[] {
  const cams = own ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const ks = wordCamera(p.beat.events, cams, A, 30, fov);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  const last = ks[ks.length - 1];
  if (last && last.f > p.beat.frames - 3 && ks.length > 1) last.f = Math.max(ks[ks.length - 2]!.f + 6, p.beat.frames - 3);
  return ks;
}

// ---- the stage ----------------------------------------------------------------------------------------------------

const DUSK = { top: "#2b3d6e", bottom: "#f3a96b", glow: "rgba(255,200,140,0.14)" };

export type Ground =
  | { kind: "pad"; y: number; x?: number }
  | { kind: "run"; y: number; travel: number };
export type Att = { pitch?: number; roll?: number; dy?: number };

/** The desert at dusk: a low warm key from the front right, a cool sky fill, an orange rim from behind, the sun low
 * on the far horizon; the ground (the pad or the endless run) placed under the Osprey at the origin. */
export const Dusk3D: React.FC<{
  f: number; jet: OspreyProps; ground: Ground; att?: Att; children?: React.ReactNode; inJet?: React.ReactNode;
  overlay?: React.ReactNode; dof?: number; bob?: number; wrapJet?: (el: React.ReactNode) => React.ReactNode;
  /** the spoken words' frames the aircraft punches on */
  hit?: number | number[];
}> = ({ f, jet, ground, att = {}, children, inJet, overlay, dof = 0.08, bob = 0.08, wrapJet, hit }) => {
  const dy = (att.dy ?? 0) + bob * Math.sin(f / 19);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={0.4} dof={dof} blur={0.5} light={0.7} threshold={1} exposure={1.0}
        grade={{ base: "day", contrast: 0.5, saturation: 1.15 }} vignette={0.3} fog={{ color: "#e0a77c", near: 110, far: 420 }} overlay={overlay} shadowBox={18}>
        <directionalLight position={[34, 30, 40]} intensity={2.3} color="#ffd2a4" castShadow />
        <directionalLight position={[-40, 12, -50]} intensity={1.1} color="#ff9a5c" />
        <hemisphereLight args={["#9fb8e8", "#7a5232", 0.42]} />
        <mesh position={[-180, 26, -380]}><sphereGeometry args={[14, 24, 16]} /><meshBasicMaterial color="#ffe3b0" fog={false} toneMapped={false} /></mesh>
        <mesh position={[-180, 26, -381]}><circleGeometry args={[34, 32]} /><meshBasicMaterial color="#ffc27a" transparent opacity={0.22} fog={false} depthWrite={false} toneMapped={false} /></mesh>
        {ground.kind === "pad"
          ? <group position={[ground.x ?? 0, ground.y, 0]}><DesertPad f={f} /></group>
          : <group position={[0, ground.y, 0]}><DesertRun travel={ground.travel} f={f} /></group>}
        <group position={[0, dy, 0]} rotation-z={att.pitch ?? 0} rotation-x={att.roll ?? 0}>
          {wrapJet ? wrapJet(<Osprey f={f} hit={hit} {...jet} />) : <Osprey f={f} hit={hit} {...jet} />}
          {inJet}
        </group>
        {children}
      </Stage3D>
    </Freeze>
  );
};

// ---- small pieces ------------------------------------------------------------------------------------------------

/** The big "?" over a point. */
export const Ask: React.FC<{ at: V3; start?: number; end?: number; px?: number; color?: string }> = ({ at, start = 0, end, px = 120, color = TECH.amber }) => (
  <Label3D at={at} offset={[0, 0.02, 0]} text="?" start={start} end={end} px={px} color={color} align="center" dot={0.001} />
);

/** The wing patch where the hidden bar shows through (see 0..1 inside PATCH), for `wingSee`. */
export const patchSee = (k: number) => (z: number) => (z > PATCH[0] && z < PATCH[1] ? 0.55 * k : 0);

/** A glowing arrow from `from` along `dir` (unit-ish), `len` metres (0 hides it). */
export const Arrow: React.FC<{ from: V3; dir: V3; len: number; color?: string; r?: number }> = ({ from, dir, len, color = TECH.cyan, r = 0.12 }) => {
  if (len < 0.05) return null;
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  const d: V3 = [dir[0] / l, dir[1] / l, dir[2] / l];
  // rotate +y onto d: yaw about y then pitch
  const pitch = Math.acos(Math.max(-1, Math.min(1, d[1])));
  const yaw = Math.atan2(d[0], d[2]);
  const head = Math.min(len * 0.4, r * 4.5);
  return (
    <group position={from} rotation-y={yaw}>
      <group rotation-x={pitch}>
        <mesh position={[0, (len - head) / 2, 0]} material={glow(color, 0.95)} userData={{ noClip: true }}><cylinderGeometry args={[r, r, Math.max(0.01, len - head), 12]} /></mesh>
        <mesh position={[0, len - head / 2, 0]} material={glow(color, 1)} userData={{ noClip: true }}><coneGeometry args={[r * 2.6, head, 16]} /></mesh>
      </group>
    </group>
  );
};

/** The protractor arc painted on the outboard face of the right wingtip round the pivot: ticks every 10°, the arc lit
 * over the angles the nacelle has swept (from `needle`° up to the sky end at 97°, once `swept`), the sky end (`sky`
 * glow) and the ahead end (`ahead`), and a needle along the nacelle at `needle`°. */
export const TipArc: React.FC<{ k: number; swept?: boolean; needle: number; sky?: number; ahead?: number; r?: number }> = ({ k, swept = true, needle, sky = 0, ahead = 0, r = 4.3 }) => {
  if (k < 0.02) return null;
  const p = OSP.pivot;
  const z = p[2] + 0.8;
  const a0 = (Math.max(0, Math.min(needle, 97)) * Math.PI) / 180;
  const a1 = swept ? (97 * Math.PI) / 180 - a0 : 0;
  const op = Math.round(c01(k) * 10) / 10;
  return (
    <group position={[p[0], p[1], z]}>
      <mesh userData={{ noClip: true }}><ringGeometry args={[r - 0.06, r + 0.06, 64, 1, 0, (97 * Math.PI) / 180]} /><meshBasicMaterial color="#7d8da0" transparent opacity={0.5 * op} depthWrite={false} side={2} toneMapped={false} /></mesh>
      {a1 > 0.01 && <mesh userData={{ noClip: true }}><ringGeometry args={[r - 0.12, r + 0.12, 64, 1, a0, a1]} /><meshBasicMaterial color={TECH.amber} transparent opacity={0.95 * op} depthWrite={false} side={2} toneMapped={false} /></mesh>}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (Math.min(i * 10, 97) * Math.PI) / 180, big = i % 3 === 0;
        const r0 = r + 0.15, r1 = r + (big ? 0.75 : 0.45);
        return (
          <mesh key={i} position={[Math.cos(a) * (r0 + r1) / 2, Math.sin(a) * (r0 + r1) / 2, 0]} rotation-z={a} userData={{ noClip: true }}>
            <planeGeometry args={[r1 - r0, 0.07]} /><meshBasicMaterial color="#e8eef5" transparent opacity={0.85 * op} depthWrite={false} side={2} toneMapped={false} />
          </mesh>
        );
      })}
      {/* the two ends: the sky end (97°) and the ahead end (0°) */}
      <mesh position={[Math.cos((97 * Math.PI) / 180) * r, Math.sin((97 * Math.PI) / 180) * r, 0.01]} material={glow("#9fe6ff", 0.4 + 0.6 * c01(sky))} userData={{ noClip: true }}><circleGeometry args={[0.22 + 0.18 * c01(sky), 20]} /></mesh>
      <mesh position={[r, 0, 0.01]} material={glow("#ffe08a", 0.4 + 0.6 * c01(ahead))} userData={{ noClip: true }}><circleGeometry args={[0.22 + 0.18 * c01(ahead), 20]} /></mesh>
      {/* the needle along the nacelle */}
      <group rotation-z={(needle * Math.PI) / 180}>
        <mesh position={[(r + 0.5) / 2, 0, 0.02]} material={glow(TECH.amber, 1)} userData={{ noClip: true }}><planeGeometry args={[r + 0.5, 0.1]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.02]} material={glow("#ffffff", 0.9)} userData={{ noClip: true }}><circleGeometry args={[0.16, 18]} /></mesh>
    </group>
  );
};

const FONT = "Poppins, sans-serif";
/** "ILLUSTRATION" pill at the top. */
export const IllTag: React.FC<{ top?: number; text?: string }> = ({ top = 250, text = "ILLUSTRATION" }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.55)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: FONT, fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      {text}
    </div>
  </div>
);

/** The hover over the pad: the dust ring under the rotors, both downwash columns (`k` 0..1), the pad `h` below. */
export { SandRing, LiftJet } from "../../three/index";
export { OSP, ospreyPoint };
export default {};
