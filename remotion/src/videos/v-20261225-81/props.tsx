// Shared bits for v-20261225-81 (how a stent reaches the heart from the wrist): the deep-blue stage, the word camera,
// the standing glass figure with its heart and the catheter's way up the left arm, the big heart, the artery cut open,
// the figure lying awake on its table, tags and badges. Geometry only: no figures here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BODY, BODYC, Catheter, cue, Diaphragm, glow, GlassBody, xray, GlassHeart, HEART, heartPoint, Label3D, Lungs, mat, Motes, Stage3D,
  wordCamera, type CamAnchor, type CamKey, type GlassHeartProps, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const q = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

/** params.camera → Camera3D keys with the kit's word camera (moves on the word, lands, parks). */
export const GLIDE = 34;
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, override?: WordCam[]): CamKey[] {
  const cams = (override ?? (p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ks = wordCamera(p.beat.events, cams, anchors);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  return ks;
}

const BACK = { top: BODYC.bgTop, bottom: BODYC.bgBottom, glow: "rgba(255,120,110,0.10)" };
/** The deep-blue room: warm light from inside, a cool rim, floating specks. */
export const BlueStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; motes?: V3; spread?: number; warm?: V3 }> = ({
  f, overlay, children, dof = 0.35, motes = [0, 1.2, 0], spread = 1, warm = [0.05, 1.2, 0.25],
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={BACK} floor={false} bloom={0.45} dof={dof} blur={0.6} light={0.65} threshold={0.95} rim={BODYC.rim} keyFrom={[1.5, 3, 2.5]} overlay={overlay}>
      <hemisphereLight args={["#7fa6ff", "#120a12", 0.55]} />
      <pointLight position={warm} intensity={0.9} distance={3 * spread} color="#ff8f7a" />
      <pointLight position={[-0.6 * spread, 1.6, 0.8 * spread]} intensity={2.2} distance={4 * spread} color="#8fc4ff" />
      <Motes f={f} spec={{ c: motes, r0: 0.4 * spread, r1: 1.6 * spread, size: 0.006 * spread, n: 90, color: "#7fb8ff" }} />
      {children}
    </Stage3D>
  </Freeze>
);

// ---------------------------------------------------------------------------------------------------------------
// the standing figure (metres, facing +z) with its heart and the catheter's way in

/** the heart inside the standing figure */
export const HP: V3 = [0.022, 1.165, 0.035];
export const HS = 0.085;
/** the left radial artery from the wrist up the arm and under the collarbone to where the left subclavian meets the
 * heart's own (the kit's) subclavian end */
export const ARM: V3[] = [[0.252, 0.935, 0.045], [0.243, 1.02, 0.04], [0.232, 1.12, 0.03], [0.22, 1.24, 0.02], [0.205, 1.34, 0.012], [0.16, 1.39, 0.01], [0.1, 1.37, 0.01], [0.06, 1.3, 0.02]];
export const WAY: V3[] = [...ARM, ...HEART.path.map((pt) => heartPoint(pt, HP, HS))];
/** share of WAY that is the arm (wrist to the top of the shoulder), for `draw` */
export const ARM_U = 0.55;
export const WRIST: V3 = ARM[0]!;
export const BODYA: Record<string, CamAnchor> = {
  body: { look: [0.05, 1.0, 0], dir: [0.25, 0.06, 1], d: 1.35 },
  /** the figure and the family member beside it */
  pair: { look: [-0.1, 1.05, -0.1], dir: [0.2, 0.06, 1], d: 2.15 },
  arm: { look: [0.16, 1.15, 0.02], dir: [0.45, 0.08, 1], d: 0.72 },
  forearm: { look: [0.245, 0.97, 0.03], dir: [0.6, 0.1, 1], d: 0.58 },
  wrist: { look: [0.25, 0.905, 0.035], dir: [0.5, 0.15, 1], d: 0.72 },
  shoulder: { look: [0.14, 1.33, 0.02], dir: [0.4, 0.12, 1], d: 0.5 },
  chest: { look: [0.03, 1.2, 0.02], dir: [0.35, 0.1, 1], d: 0.55 },
};

/** A glass hand at the end of a glass arm (palm forward, thumb out), so a wrist reads as a wrist. `side` 1 = the
 * figure's left (+x). */
export const GlassHand: React.FC<{ side?: 1 | -1; k?: number; color?: string }> = ({ side = 1, k = 1, color = BODYC.glass }) => {
  if (k <= 0.02) return null;
  const shell = xray(color, q(0.32 * k, 20));
  const skin = mat("glass", color, { transparent: true, opacity: q(0.08 * k, 50), roughness: 0.08, depthWrite: false });
  // [x across the palm, length, radius, splay]
  const fingers: [number, number, number, number][] = [[-0.021, 0.066, 0.0066, 0.1], [-0.007, 0.076, 0.007, 0.03], [0.007, 0.072, 0.0068, -0.03], [0.02, 0.058, 0.006, -0.1]];
  const part = (key: number, node: React.ReactNode, pos: V3, rot: V3 = [0, 0, 0], scl: V3 = [1, 1, 1]) => (
    <group key={key} position={pos} rotation={rot} scale={scl}>
      <mesh material={shell} renderOrder={5} userData={{ noClip: true }}>{node}</mesh>
      <mesh material={skin} renderOrder={4}>{node}</mesh>
    </group>
  );
  return (
    <group position={[side * 0.252, 0.92, 0.022]} rotation-z={side * 0.12} scale={[side, 1, 1]}>
      {/* the wrist, narrowing from the forearm into the heel of the hand */}
      {part(0, <cylinderGeometry args={[0.03, 0.027, 0.03, 20]} />, [0, -0.008, 0], [0, 0, 0], [1, 1, 0.62])}
      {/* the palm: a rounded slab, wider at the knuckles */}
      {part(1, <cylinderGeometry args={[0.04, 0.03, 0.075, 24]} />, [0, -0.058, 0], [Math.PI, 0, 0], [1, 1, 0.4])}
      {fingers.map(([x, l, r, a], i) => part(2 + i, <capsuleGeometry args={[r, l - 2 * r, 6, 12]} />, [x + Math.sin(a) * l * 0.5, -0.097 - (l / 2) * Math.cos(a), 0.003], [-0.1, 0, a]))}
      {/* the thumb, from the heel of the palm, angled out and a little forward */}
      {part(7, <capsuleGeometry args={[0.0085, 0.038, 6, 12]} />, [0.043, -0.062, 0.008], [0.3, 0, 0.5])}
    </group>
  );
};

export type Standing = { body?: number; heart?: Partial<GlassHeartProps>; draw?: number; trail?: number; tip?: number; breath?: number; lungs?: number; hit?: number };
/** The glass figure standing, its heart beating inside it, the catheter as far as `draw` along WAY. */
export const StandingBody: React.FC<{ f: number; s: Standing; id: string; hit?: number }> = ({ f, s, id, hit }) => (
  <group>
    <GlassBody k={s.body ?? 1} breath={s.breath ?? 0.3 + 0.3 * Math.sin(f * 0.06)} f={f} />
    <GlassHand side={1} k={s.body ?? 1} />
    <GlassHand side={-1} k={s.body ?? 1} />
    <group scale={1}>
      <Lungs fill={0.2} lit={0} f={f} />
    </group>
    <Diaphragm f={f} beat={false} />
    <GlassHeart position={HP} scale={HS} f={f} hit={hit} {...s.heart} />
    {/* the arm artery, a faint red line under the glass skin */}
    <Catheter id={`armart-${id}`} points={ARM} draw={1} r={0.0042} color="#d8344a" />
    <Catheter id={`cath-${id}`} points={WAY} draw={s.draw ?? 0} r={0.0018} trail={s.trail ?? 0} tip={s.tip ?? 0} f={f} hit={hit ?? s.hit} />
  </group>
);

// ---------------------------------------------------------------------------------------------------------------
// the big heart at the origin (its own units: about 1.1 tall)

export const along = (pts: V3[], u: number): V3 => {
  // a straight-segment walk is enough for anchors and moving dots
  const segs = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i]![0], b[1] - pts[i]![1], b[2] - pts[i]![2]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.min(1, Math.max(0, u)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i]! || i === segs.length - 1) {
      const t = segs[i]! > 0 ? Math.min(1, d / segs[i]!) : 0, a = pts[i]!, b = pts[i + 1]!;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    d -= segs[i]!;
  }
  return pts[pts.length - 1]!;
};
export const HEARTA: Record<string, CamAnchor> = {
  heart: { look: [0.0, 0.1, 0.05], dir: [0.25, 0.12, 1], d: 2.4 },
  pinch: { look: HEART.plaque, dir: [0.15, 0.2, 1], d: 1.25 },
  coronary: { look: along(HEART.lad, 0.4), dir: [0.3, 0.1, 1], d: 3.0 },
  patch: { look: HEART.patch, dir: [0.45, 0.05, 1], d: 3.0 },
  xray: { look: [0.0, 0.15, 0.0], dir: [0, 0.05, 1], d: 2.6 },
  pinchX: { look: HEART.plaque, dir: [0, 0.05, 1], d: 2.3 },
  arch: { look: [0.02, 0.62, -0.05], dir: [0.55, 0.3, 1], d: 1.7 },
  root: { look: [-0.08, 0.38, 0.08], dir: [-0.45, 0.3, 1], d: 2.0 },
};
/** the catheter inside the big heart's units */
export const CATH_R = 0.012;

// ---------------------------------------------------------------------------------------------------------------
// the artery cut open (inner radius 1, along x, the cut facing the camera)

/** The artery runs up the tall frame: wrap the ArteryCut and its labels in this (its x becomes up). */
export const Upright: React.FC<{ children: React.ReactNode }> = ({ children }) => <group rotation-z={Math.PI / 2}>{children}</group>;
export const CUTA: Record<string, CamAnchor> = {
  inside: { look: [0, 0, -0.3], dir: [0.32, 0.1, 1], d: 6.4 },
  plaque: { look: [0, 0, -0.3], dir: [0.3, 0.12, 1], d: 7.4 },
  stent: { look: [0, 0, -0.2], dir: [0.35, 0.12, 1], d: 8.4 },
  balloon: { look: [0, 0, 0], dir: [0.4, 0.15, 1], d: 11 },
};

// ---------------------------------------------------------------------------------------------------------------
// the figure lying awake on its table (on its back, head toward -z, the camera from its left side)

export const TABLE: V3 = [0, 0.9, 0.8];
/** a standing-figure point → where it is on the lying figure */
export const lying = (p: V3): V3 => [TABLE[0] + p[0], TABLE[1] + p[2], TABLE[2] - p[1]];
export const PATIENT_HEART = lying(HP);
export const PATIENTA: Record<string, CamAnchor> = {
  /** from the foot end, high and to the figure's left: the lying figure runs up the tall frame, head at the top */
  patient: { look: [0.04, 0.93, -0.12], dir: [0.5, 0.8, 1], d: 1.9 },
  torso: { look: [0.03, 0.95, -0.42], dir: [0.5, 0.8, 1], d: 1.45 },
  chestTop: { look: PATIENT_HEART, dir: [0.45, 1, 0.35], d: 1.0 },
  clock: { look: [0.55, 1.2, -0.35], dir: [0.3, 0.12, 1], d: 1.45 },
  /** the figure on its table and the monitor beside its chest */
  lab: { look: [0.48, 1.1, -0.34], dir: [0.42, 0.24, 1], d: 1.8 },
};
export const Patient: React.FC<{ f: number; s?: Standing; id: string; hit?: number }> = ({ f, s = {}, id, hit }) => (
  <group>
    {/* the table: a padded top on a steel column */}
    <mesh position={[0, 0.76, -0.08]} material={mat("glossy", "#26324f", { roughness: 0.5 })} receiveShadow><boxGeometry args={[0.62, 0.06, 2.1]} /></mesh>
    <mesh position={[0, 0.77, -0.08]} material={mat("glossy", "#3d5a8c", { roughness: 0.7 })}><boxGeometry args={[0.56, 0.02, 2.02]} /></mesh>
    <mesh position={[0, 0.35, -0.08]} material={mat("aluminium", "#9aa6ba")}><cylinderGeometry args={[0.07, 0.09, 0.72, 24]} /></mesh>
    <mesh position={[0, 0.02, -0.08]} material={mat("aluminium", "#7d889b")}><boxGeometry args={[0.5, 0.04, 0.7]} /></mesh>
    <group position={TABLE} rotation-x={-Math.PI / 2}>
      <StandingBody f={f} s={s} id={`lie-${id}`} hit={hit} />
    </group>
  </group>
);

/** The live X-ray monitor on an arm over the table (a glass panel facing +z), with a sweeping clock on it. */
export const Monitor: React.FC<{ at: V3; k: number; f: number; turns?: number; flash?: number; children?: React.ReactNode }> = ({ at, k, f, turns = 0, flash = 0, children }) => {
  if (k <= 0.02) return null;
  return (
    <group position={at} scale={0.85 + 0.15 * k}>
      <mesh material={mat("glossy", "#0b1530", { roughness: 0.3, transparent: true, opacity: 0.9 })}><boxGeometry args={[0.62, 0.42, 0.03]} /></mesh>
      <mesh position={[0, 0, 0.017]} material={glow("#6fa8ff", q(0.25 + 0.05 * Math.sin(f * 0.3), 20))}><planeGeometry args={[0.58, 0.38]} /></mesh>
      <mesh position={[0, 0.3, -0.05]} material={mat("aluminium", "#8893a8")}><cylinderGeometry args={[0.012, 0.012, 0.2, 12]} /></mesh>
      {/* the clock face on the screen's left half */}
      <group position={[-0.16, 0.01, 0.025]} scale={0.13}>
        <mesh material={glow("#bfe6ff", 0.9)} userData={{ noClip: true }}><torusGeometry args={[1, 0.05, 10, 64]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <mesh key={i} position={[0.85 * Math.sin(a), 0.85 * Math.cos(a), 0]} rotation-z={-a} material={glow("#dfeaff", 0.9)}><boxGeometry args={[0.05, i % 3 === 0 ? 0.2 : 0.1, 0.01]} /></mesh>;
        })}
        <group rotation-z={-turns * Math.PI * 2}>
          <mesh position={[0, 0.36, 0.01]} material={glow(BODYC.gold, 1)}><boxGeometry args={[0.07, 0.75, 0.01]} /></mesh>
        </group>
        {/* the swept part of the face */}
        <mesh position={[0, 0, -0.005]} rotation-z={Math.PI / 2} material={glow(BODYC.gold, q(0.25 + 0.6 * flash, 20))}><circleGeometry args={[0.95, 48, -turns * Math.PI * 2, turns * Math.PI * 2]} /></mesh>
      </group>
      {children}
    </group>
  );
};

/** The words-free honesty tag, top right, small caps. */
const TagBox: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => (
  <div style={{ position: "absolute", top: 150, right: 160, opacity: o, padding: "6px 18px", borderRadius: 10, background: "rgba(5,10,28,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);
export const IllTag: React.FC = () => <TagBox text="ILLUSTRATION" />;
export const XrayTag: React.FC<{ o?: number }> = ({ o }) => <TagBox text="LIVE X-RAY" o={o} />;

/** A scale badge, top left: where the camera is in the body (a word, never a figure). */
export const WhereBadge: React.FC<{ text: string; o: number }> = ({ text, o }) =>
  o > 0.01 ? (
    <div style={{ position: "absolute", left: 60, top: 236, opacity: o, display: "flex", alignItems: "center", gap: 14, padding: "8px 18px", borderRadius: 10, background: "rgba(5,10,28,0.6)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 700, color: "#fff" }}>
      <div style={{ width: 60, height: 12, borderLeft: "3px solid #fff", borderRight: "3px solid #fff", borderBottom: "3px solid #fff" }} />
      {text}
    </div>
  ) : null;

/** A flash over the frame on a word. */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string; o?: number }> = ({ f, at, w = 8, color = "#fff3d6", o = 0.55 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: o * k }} /> : null;
};

export { BODY, BODYC, HEART, Label3D };

export default BODYA;
