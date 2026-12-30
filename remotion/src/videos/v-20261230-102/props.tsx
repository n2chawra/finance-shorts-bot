// Shared bits for v-20261230-102 (a Robinson R44's engine quits and the fall lands it): the helicopter at the origin in
// metres with the farm country `alt` metres below it (the ground moves up as it comes down), the golden-hour light, the
// camera anchors on its parts, a descent dial in the cabin, and a back yard at dusk for the share beat. Geometry and
// timing only: every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, glow, mat, PuffDeck, Stage3D, steel, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { BackYard, ExhaustPuff, Farmland, R44, RisingSmoke, RobinsonR44, RotorAir, type R44Props } from "../../three/daylight/r44";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** the rotor turning at flight speed (radians at frame f) */
export const spinAt = (f: number, rate = 0.85) => f * rate;

/** Anchors with the helicopter at the origin (nose +x, the near side +z). */
export const A: Record<string, CamAnchor> = {
  heli: { look: [0, 1.6, 0], dir: [0.55, 0.3, 0.8], d: 17 },
  exhaust: { look: [-0.6, 1.3, 0], dir: [-0.5, 0.35, 0.8], d: 26 },
  field: { look: [3, -5, 0], dir: [0.45, 0.42, 0.8], d: 24 },
  /** low over the field (flare, cushion): the helicopter and the pole beside it, the field behind */
  low: { look: [2.5, 1.2, -1.5], dir: [0.3, 0.2, 0.93], d: 10 },
  collective: { look: [1.6, 1.0, 0.12], dir: [1, 0.05, 0.25], d: 3.2 },
  rotor: { look: [0, 2.9, 0], dir: [0.5, 0.3, 0.82], d: 14 },
  drive: { look: [-0.4, 1.9, 0], dir: [0.18, 0.12, 1], d: 6.5 },
  clutch: { look: [-0.35, 1.7, 0], dir: [0.3, 0.2, 1], d: 12 },
  blade: { look: [1.4, 2.5, 1.0], dir: [0.5, -0.14, 0.85], d: 10 },
  glide: { look: [0, 0.6, 0], dir: [-0.25, 0.4, 1], d: 9 },
  dial: { look: [1.6, 1.5, 0.2], dir: [0.6, 0.3, 0.75], d: 13 },
  hub: { look: [0.1, 2.6, 0], dir: [0.6, 0.25, 0.75], d: 22 },
  cabin: { look: [1.3, 1.4, 0], dir: [0.6, 0.15, 0.8], d: 6.5 },
  skids: { look: [0.7, 0.6, 0], dir: [0.45, 0.14, 0.9], d: 12 },
  /** the engine side from behind and to the left (the clutch beat opens here) */
  rear: { look: [-1, 1.8, 0], dir: [-0.7, 0.25, -0.65], d: 12 },
  /** from below and in front, the rotor against the sky (the stone beat) */
  under: { look: [0, 2.6, 0], dir: [0.35, -0.55, 0.76], d: 15 },
  /** edge-on to the disc from the side, the air below and above it (the pinwheel beat) */
  disc: { look: [0, 2.6, 0], dir: [0.15, 0.08, 1], d: 14 },
  /** from above and behind, the ring round the disc (the spent beat) */
  top: { look: [0, 2.8, 0], dir: [-0.3, 1, 0.35], d: 17 },
  /** square from the side: the nose rearing up reads plainly (the flare beat) */
  side: { look: [0.3, 1.6, 0], dir: [0, 0.1, 1], d: 15 },
  /** the cabin from in front: the pilot and the lever (the lever beat opens here) */
  front: { look: [1.2, 1.5, 0.2], dir: [1, 0.25, 0.45], d: 11 },
  grass: { look: [0, 0.8, 0], dir: [0.5, 0.32, 0.8], d: 20 },
};
/** The back yard (house behind, the sky toward +z and up). */
export const YARD: Record<string, CamAnchor> = {
  yard: { look: [0, 4, 8], dir: [0.18, 0.12, -1], d: 11 },
  sky: { look: [0, 19, 55], dir: [0.12, -0.2, -1], d: 24 },
};

/** params.camera → Camera3D keys (the kit's word camera). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A, cams?: WordCam[], fov = 38): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  return wordCamera(p.beat.events, list, anchors, 30, fov);
}

/** Golden hour over farm country, the ground `alt` metres below the helicopter (at the origin). */
export const FieldStage: React.FC<{ f: number; alt: number; slide?: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number }> = ({
  f, alt, slide = 0, overlay, children, dof = 0.1,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#4d7fb8", bottom: "#f4c48e", glow: "rgba(255,190,120,0.14)" }} floor={false} bloom={0.42} dof={dof} blur={0.6} light={0.5}
      threshold={0.95} fog={{ color: "#eac9a0", near: 260, far: 1800 }} shadowBox={18} overlay={overlay}>
      <directionalLight position={[-30, 18, 26]} intensity={1.35} color="#ffd6a4" castShadow />
      <hemisphereLight args={["#a9c6e8", "#5d5a3a", 0.55]} />
      <group position={[-slide, -alt, 0]}><Farmland /></group>
      {/* fair-weather cumulus far off and above, drifting */}
      <PuffDeck f={f} speed={0.15} y={90} z0={-900} zSpan={300} span={2400} n={30} size={9} opacity={1} stretch={1.6} tint="#fff4ea" shade="#e3cdbd" />
      {children}
    </Stage3D>
  </Freeze>
);

/** The back yard at dusk. */
export const YardStage: React.FC<{ f: number; overlay?: React.ReactNode; children?: React.ReactNode }> = ({ f, overlay, children }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#36578f", bottom: "#f1b07c", glow: "rgba(255,170,110,0.14)" }} floor={false} bloom={0.45} dof={0.06} blur={0.5} light={0.5}
      threshold={0.95} fog={{ color: "#d9b08f", near: 120, far: 600 }} shadowBox={24} overlay={overlay}>
      <directionalLight position={[-40, 12, 30]} intensity={1.1} color="#ffc996" castShadow />
      <hemisphereLight args={["#9fb6dc", "#4d4a36", 0.6]} />
      <BackYard />
      {children}
    </Stage3D>
  </Freeze>
);

/** The helicopter with its puff and air streaks; `nose` and `roll` in radians (positive `nose` raises the nose); `pitch` is the blades' pitch. */
export const Heli: React.FC<R44Props & { at?: V3; nose?: number; roll?: number; yaw?: number; puff?: number; airUp?: number; airDown?: number; swirl?: number; children?: React.ReactNode }> = ({
  at = [0, 0, 0], nose = 0, roll = 0, yaw = 0, puff = 0, airUp = 0, airDown = 0, swirl = 0.6, children, ...h
}) => (
  <group position={at} rotation={[roll, yaw, nose]}>
    <RobinsonR44 bladeFade {...h} />
    <ExhaustPuff f={h.f} k={puff} color="#77726c" size={0.28} opacity={0.6} />
    <RisingSmoke f={h.f} k={airUp} swirl={swirl} />
    <RotorAir f={h.f} k={airDown} down soft n={110} />
    {children}
  </group>
);

/** The vertical-speed dial on the panel (helicopter frame): a round face whose needle swings down by `k` 0..1. */
export const DescentDial: React.FC<{ k: number }> = ({ k }) => (
  <group position={[2.12, 1.28, 0.1]} rotation-y={Math.PI / 2 + 0.6}>
    <mesh material={mat("blackPlastic")}><cylinderGeometry args={[0.09, 0.09, 0.02, 28]} /></mesh>
    <mesh position={[0, 0.012, 0]} material={steel("#c9ced4")}><torusGeometry args={[0.09, 0.006, 6, 28]} /></mesh>
    <group position={[0, 0.013, 0]} rotation-y={-Math.PI / 2 - k * 2.2}>
      <mesh position={[0.04, 0, 0]} material={glow("#ff7a1a", 1)}><boxGeometry args={[0.08, 0.004, 0.008]} /></mesh>
    </group>
  </group>
);

/** The "ILLUSTRATION" tag, top right under the logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(12,47,85,0.55)", border: "2px solid rgba(255,255,255,0.5)", fontFamily: "Anton, Poppins, sans-serif", fontSize: 44, letterSpacing: 3, color: "#f4f7fb" }}>
    ILLUSTRATION
  </div>
);

export default Heli;
