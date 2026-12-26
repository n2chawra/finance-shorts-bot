// Shared bits for v-20261226-81 (why your stomach does not digest itself): the deep-blue stage, the word camera, anchors on
// the cut-open stomach (kit `Stomach.tsx`, its own units) and on the block of wall in cross-section, the glass figure with
// its food pipe and stomach (kit `Body.tsx`, metres), tags and badges. Geometry only: no figures here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BODY, BODYC, cue, hitK, Diaphragm, FoodPipe, GlassBody, Lungs, Motes, Stage3D, STOMACH, WALL, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** params.camera → Camera3D keys with the kit's word camera (moves on the word, lands, parks). */
export const GLIDE = 40;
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
  f, overlay, children, dof = 0.3, motes = [0, 0, 0], spread = 1.5, warm = [0.3, 0.6, 1.2],
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={BACK} floor={false} bloom={0.45} dof={dof} blur={0.6} light={0.7} threshold={0.95} rim={BODYC.rim} keyFrom={[1.5, 3, 2.5]} overlay={overlay}>
      <hemisphereLight args={["#7fa6ff", "#120a12", 0.6]} />
      <pointLight position={warm} intensity={1.1} distance={4 * spread} color="#ff9f8a" />
      <pointLight position={[-0.8 * spread, 1.4, 1.0 * spread]} intensity={2.0} distance={5 * spread} color="#8fc4ff" />
      <Motes f={f} spec={{ c: motes, r0: 0.5 * spread, r1: 1.8 * spread, size: 0.006 * spread, n: 90, color: "#7fb8ff" }} />
      {children}
    </Stage3D>
  </Freeze>
);

/** anchors on the big cut-open stomach (its own units) */
export const STA: Record<string, CamAnchor> = {
  stomach: { look: [0.12, 0.08, 0], dir: [0.12, 0.08, 1], d: 3.1 },
  inner: { look: [-0.02, -0.02, -0.08], dir: [0.18, 0.12, 1], d: 2.0 },
  splash: { look: STOMACH.splash, dir: [0.15, 0.18, 1], d: 1.5 },
  patch: { look: STOMACH.patch, dir: [0.25, 0.12, 1], d: 1.5 },
  ulcer: { look: STOMACH.ulcer, dir: [0.2, 0.1, 1], d: 1.3 },
};

/** anchors on the block of wall (its own units: surface at y 0.2, the cut face toward +z) */
export const WA: Record<string, CamAnchor> = {
  wall: { look: [0, -0.3, 0.2], dir: [0.3, 0.32, 1], d: 2.5 },
  surface: { look: [0, 0.25, 0.15], dir: [0.25, 0.45, 1], d: 2.4 },
  pit: { look: [0, -0.15, 0.45], dir: [0.18, 0.12, 1], d: 2.0 },
  gland: { look: [0, -0.3, 0.45], dir: [0.12, 0.05, 1], d: 1.5 },
  lumen: { look: [0, 0.75, 0.1], dir: [0.2, 0.25, 1], d: 2.4 },
  chain: { look: [0.3, 0.95, 0.15], dir: [0.15, 0.15, 1], d: 1.6 },
  cells: { look: [-0.4, 0.22, 0.3], dir: [0.2, 0.35, 1], d: 1.3 },
  gel: { look: [0, 0.36, 0.3], dir: [0.15, 0.25, 1], d: 1.4 },
  top: { look: [-0.3, 0.2, 0.15], dir: [0.15, 1, 0.55], d: 1.9 },
  gap: { look: [-0.36, 0.22, 0.3], dir: [0.15, 1, 0.6], d: 1.3 },
  spot: { look: [WALL.spot[0], 0.2, WALL.spot[2]], dir: [0.2, 0.6, 1], d: 1.6 },
  stem: { look: [0, -0.1, 0.45], dir: [0.15, 0.08, 1], d: 1.4 },
};

/** anchors on the glass figure (metres, facing +z) */
export const BODYA: Record<string, CamAnchor> = {
  body: { look: [0, 1.0, 0], dir: [0.25, 0.06, 1], d: 1.4 },
  torso: { look: [0.03, 1.15, 0], dir: [0.3, 0.08, 1], d: 0.8 },
  stomach: { look: BODY.stomach, dir: [0.4, 0.1, 1], d: 0.55 },
};

/** The glass figure with its lungs, diaphragm, food pipe and stomach (`fill` swells the stomach, `lit` warms it). */
export const BodyInside: React.FC<{ f: number; k?: number; fill?: number; lit?: number; hit?: number | number[] }> = ({ f, k = 1, fill = 0.3, lit = 0, hit }) => {
  const hk = hitK(f, hit);
  return (
  <group>
    <GlassBody k={k} breath={0.35 + 0.3 * Math.sin(f * 0.06)} f={f} />
    <Lungs fill={0.25 + 0.15 * Math.sin(f * 0.06)} lit={0} f={f} />
    <Diaphragm f={f} beat />
    <FoodPipe stomach={Math.min(1, fill + 0.15 * hk)} lit={Math.min(1, lit + 0.4 * hk)} f={f} />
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

/** A scale badge, top left: where the camera is in the body (a word, never a figure). */
export const WhereBadge: React.FC<{ text: string; o: number }> = ({ text, o }) =>
  o > 0.01 ? (
    <div style={{ position: "absolute", left: 60, top: 236, opacity: o, display: "flex", alignItems: "center", gap: 14, padding: "8px 18px", borderRadius: 10, background: "rgba(5,10,28,0.6)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 700, color: "#fff" }}>
      <div style={{ width: 60, height: 12, borderLeft: "3px solid #fff", borderRight: "3px solid #fff", borderBottom: "3px solid #fff" }} />
      {text}
    </div>
  ) : null;

/** A flash over the frame on a word. */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string; o?: number }> = ({ f, at, w = 8, color = "#fff3d6", o = 0.5 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: o * k }} /> : null;
};

/** The wall block's stage: the block slightly tilted, centred. */
export const WallPlace: React.FC<{ children: React.ReactNode }> = ({ children }) => <group position={[0, 0, 0]}>{children}</group>;

export default STA;
