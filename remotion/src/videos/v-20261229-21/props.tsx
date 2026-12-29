// Shared bits for v-20261229-21 (the C-5 Galaxy kneels, lifts its nose and becomes a drive-through tunnel): the desert
// air base at dawn with the Galaxy at the origin (nose +x, the camera on its right, +z, side), camera anchors on its
// named parts, the word camera, where a vehicle sits on the ramps and the floor, and small pieces (the illustration
// tag, glowing strips). No figures typed here: the beats read them from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, glow, Stage3D, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { Apron, GAL, galOffset, rampDown, rampToes } from "../../three/Galaxy";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A value through keyframes [frame, value], eased between them and held outside. */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}
/** Distance covered by frame f at a speed that follows the frame (summed frame by frame: deterministic). */
export function travelled(f: number, speed: (g: number) => number): number {
  let s = 0;
  for (let g = 0; g < Math.floor(f); g++) s += speed(g);
  return s + speed(Math.floor(f)) * (f - Math.floor(f));
}

/** The world y the Galaxy's things sit at for a kneel: the body's drop. */
export const dropAt = (kneel: number) => galOffset(kneel);
/** The cargo floor's height at a kneel. */
export const floorAt = (kneel: number) => GAL.floorY + dropAt(kneel);
/** The truck-bed mark on the height pole (where the knelt floor lands). */
export const BED_MARK = GAL.floorY - GAL.drop;

/** A vehicle's height and the surface tilt (rotation-z, apply before the vehicle's own yaw) at x along the jet's centreline when both ramps are down (knelt at `kneel`):
 * on the apron ahead of the front ramp, up the ramp, along the floor, down the rear ramp, back on the apron. */
export function onRamps(x: number, kneel = 1, rear = true): { y: number; pitch: number } {
  const fy = floorAt(kneel);
  const toes = rampToes(kneel);
  if (x > toes.front) return { y: 0, pitch: 0 };
  if (x > GAL.front) { const a = rampDown(GAL.frontRamp, kneel); return { y: fy * (toes.front - x) / (toes.front - GAL.front), pitch: -a }; }
  if (x > GAL.rearX || !rear) return { y: fy, pitch: 0 };
  if (x > toes.rear) { const a = rampDown(GAL.rearRamp, kneel); return { y: fy * (x - toes.rear) / (GAL.rearX - toes.rear), pitch: a }; }
  return { y: 0, pitch: 0 };
}

// ---- camera ----------------------------------------------------------------------------------------------------

/** Camera anchors on the Galaxy at the origin (distances are the medium size; close is half, wide 2.1 times). */
export function anchors(kneel = 1): Record<string, CamAnchor> {
  const d = dropAt(kneel);
  return {
    /** frame 0: low beside the right main gear pod, looking forward along the fuselage to the nose (close) */
    gearlow: { look: [22, 4.6 + d, 0.5], dir: [-28, -3.1, 9.0], d: 59 },
    /** the whole jet from the front right, a little above */
    whole: { look: [5, 5.5 + d, 0], dir: [0.85, 0.3, 1], d: 84 },
    /** the right main gear pod and its bogies (close = the pod fills the middle) */
    gear: { look: [0.2, 1.7 + d * 0.5, 4.2], dir: [0.4, 0.16, 1], d: 22 },
    /** the front opening and its floor lip from the right front */
    floor: { look: [29, 2.2 + d, 1.5], dir: [0.6, 0.18, 1], d: 30 },
    /** deadend: the x-ray jet from above and behind the right side */
    ghost: { look: [4, 3, 0], dir: [-0.62, 0.95, 0.7], d: 50 },
    front: { look: [20, 3.2, 0], dir: [-0.55, 0.95, 0.62], d: 34 },
    /** the nose from the front right (wide = the whole jet behind it) */
    front34: { look: [18, 6 + d, 0], dir: [1, 0.22, 0.72], d: 36 },
    visor: { look: [32.5, 8.6 + d, 0], dir: [1, 0.2, 0.62], d: 30 },
    hinge: { look: [31.2, 10.2 + d, 0], dir: [1, 0.28, 0.75], d: 26 },
    /** the side cut through the front section: the flight deck over the bay */
    deck: { look: [25, 6.0 + d, 0], dir: [0.22, 0.08, 1], d: 22 },
    pilots: { look: [27.9, GAL.deckY + 1.0 + d, 0.6], dir: [0.3, 0.08, 1], d: 12 },
    bay: { look: [16, 4.2 + d, 0], dir: [0.3, 0.12, 1], d: 30 },
    /** inside the bay, from just behind the front opening looking aft */
    inbay: { look: [-6, 3.0 + d, 0], dir: [33, 1.0, 1.6], d: 33 },
    /** high over the apron beside the jet (wide) */
    side: { look: [8, 2 + d, 7], dir: [0.25, 1.0, 0.8], d: 44 },
    /** the tail from the right rear */
    tail: { look: [-17, 4.2 + d, 0], dir: [-0.55, 0.16, 1], d: 36 },
    /** nose-on, looking straight into the open front at floor height (close) */
    through: { look: [0, 2.7 + d, 0], dir: [44, 0.6, 0.6], d: 88 },
    /** the front ramp and the apron in front of it */
    noseramp: { look: [33.5, 2.0, 1], dir: [0.75, 0.32, 1], d: 30 },
    /** over the see-through jet from above the right side */
    over: { look: [4, 2, 0], dir: [1.0, 0.95, 0.4], d: 34 },
    overbay: { look: [8, 1.6 + d, 0], dir: [1.0, 0.9, 0.22], d: 30 },
    /** the share beat: the pickup by the fence, and the jet beyond */
    trailer: { look: [-24, 1.4, 45], dir: [0.45, 0.32, 1], d: 17 },
    beyond: { look: [-14, 4, 28], dir: [0.22, 0.3, 1], d: 52 },
  };
}

/** Frames a framing change glides over. */
export const GLIDE = 30;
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
  return ks;
}
/** A camera key looking at `look` from direction `dir`, `d` metres away (the animator's own framings). */
export function shot(look: V3, dir: V3, d: number, f: number, o: Partial<CamKey> = {}): CamKey {
  const l = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  return { f, pos: [look[0] + (dir[0] / l) * d, look[1] + (dir[1] / l) * d, look[2] + (dir[2] / l) * d], look, fov: 38, ...o };
}
/** The hero framing: the whole kneeling jet from the front right, low, nose and lifted visor nearest, wings past the edges. */
export const HERO = { look: [10, 6.5, 0] as V3, dir: [1, 0.2, 0.66] as V3, d: 92 };
/** The hook's frame 0 (and the loop's last): low off the right front, the nose with its visor up, the front gear and the tank. */
/** Behind and right of the waiting tank, low: the tank big in the foreground, facing the open mouth under the lifted visor. */
export const OPEN = { look: [30, 8, 1] as V3, dir: [1, 0.1, 0.3] as V3, d: 52 };
/** The hook's side framing, held from "galaxy": the nose at the foot of the frame's middle, the height pole, the tank. */
export const SIDE = { look: [33, 3.2, 2.5] as V3, dir: [1, 0.2, 0.42] as V3, d: 50 };
/** Wider, from the front right: the nose, the tank and, far down the fuselage, the main gear pod. */
export const SIDE_WIDE = { look: [30, 3.2, 3] as V3, dir: [1, 0.18, 0.48] as V3, d: 62 };

/** The pose an anchor gives at a size (for frame 0 of the hook and the loop's last frame). */
export function pose(a: CamAnchor, size: number, f = 0): CamKey {
  const l = Math.hypot(a.dir[0], a.dir[1], a.dir[2]) || 1;
  return { f, pos: [a.look[0] + (a.dir[0] / l) * a.d * size, a.look[1] + (a.dir[1] / l) * a.d * size, a.look[2] + (a.dir[2] / l) * a.d * size], look: a.look, fov: 38 };
}

// ---- the stage -------------------------------------------------------------------------------------------------

const DAWN = { top: "#36507e", bottom: "#f4b37c", glow: "rgba(255,206,150,0.16)" };

/** The desert air base at dawn: a low warm sun from the front right, a cool sky fill, the apron round the jet. */
export const Dawn3D: React.FC<{ f: number; children: React.ReactNode; overlay?: React.ReactNode; dof?: number; apron?: boolean; line?: number; sunX?: number }> = ({
  f, children, overlay, dof = 0.06, apron = true, line = 16, sunX = 160,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={DAWN} floor={false} bloom={0.45} dof={dof} blur={0.5} light={0.75} keyFrom={[70, 55, 60]} shadowBox={60} threshold={1}
      exposure={1.0} grade={{ base: "day", contrast: 0.45, saturation: 1.1 }} vignette={0.3} fog={{ color: "#e9b88e", near: 160, far: 620 }} overlay={overlay}>
      <directionalLight position={[-60, 25, -40]} intensity={0.9} color="#ffa36a" />
      <hemisphereLight args={["#a7bde6", "#8a6440", 0.5]} />
      <mesh position={[sunX, 30, -480]}><sphereGeometry args={[16, 24, 16]} /><meshBasicMaterial color="#ffe6b8" fog={false} toneMapped={false} /></mesh>
      <mesh position={[sunX, 30, -481]}><circleGeometry args={[42, 32]} /><meshBasicMaterial color="#ffc684" transparent opacity={0.22} fog={false} depthWrite={false} toneMapped={false} /></mesh>
      {apron && <Apron line={line} />}
      {children}
    </Stage3D>
  </Freeze>
);

// ---- small pieces ------------------------------------------------------------------------------------------------

/** A glowing strip from a to b (a path line, a level line), `k` 0..1 drawn from a. */
export const Strip: React.FC<{ a: V3; b: V3; k: number; color?: string; w?: number; opacity?: number }> = ({ a, b, k, color = "#5fe3ff", w = 0.25, opacity = 0.95 }) => {
  const kk = Math.round(c01(k) * 60) / 60;
  if (kk <= 0) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const L = Math.hypot(dx, dy, dz) * kk;
  const yaw = Math.atan2(-dz, dx), pitch = Math.atan2(dy, Math.hypot(dx, dz));
  return (
    <group position={a} rotation-y={yaw}>
      <group rotation-z={pitch}>
        <mesh position={[L / 2, 0, 0]} material={glow(color, opacity)} userData={{ noClip: true }}><boxGeometry args={[L, w * 0.3, w]} /></mesh>
      </group>
    </group>
  );
};

/** A dashed glowing path along points (drawn on by `k`, dashes marching with f). */
export const DashPath: React.FC<{ pts: V3[]; k: number; f: number; color?: string; w?: number }> = ({ pts, k, f, color = "#7dffb0", w = 0.4 }) => {
  const segs: { a: V3; b: V3; L: number }[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!, b = pts[i]!, L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    segs.push({ a, b, L }); total += L;
  }
  const upto = total * c01(k);
  const dash = 2.2, gap = 1.4, phase = (f * 0.25) % (dash + gap);
  const out: React.ReactNode[] = [];
  let s0 = 0;
  segs.forEach((sg, si) => {
    for (let s = -phase; s < sg.L; s += dash + gap) {
      const a = Math.max(0, s), b = Math.min(sg.L, s + dash);
      if (b <= a || s0 + a > upto) continue;
      const bb = Math.min(b, upto - s0);
      const pa: V3 = [sg.a[0] + ((sg.b[0] - sg.a[0]) * a) / sg.L, sg.a[1] + ((sg.b[1] - sg.a[1]) * a) / sg.L, sg.a[2] + ((sg.b[2] - sg.a[2]) * a) / sg.L];
      const pb: V3 = [sg.a[0] + ((sg.b[0] - sg.a[0]) * bb) / sg.L, sg.a[1] + ((sg.b[1] - sg.a[1]) * bb) / sg.L, sg.a[2] + ((sg.b[2] - sg.a[2]) * bb) / sg.L];
      out.push(<Strip key={`${si}-${s.toFixed(2)}`} a={pa} b={pb} k={1} color={color} w={w} />);
    }
    s0 += sg.L;
  });
  return <group>{out}</group>;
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

export { GAL };
export default {};
