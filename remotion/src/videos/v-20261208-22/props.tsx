// Shared bits for v-20261208-22 (the truck's range-and-splitter gearbox): backdrop, the camera anchors, the word
// camera helper, speeds, and the gear-step staircase (18 slots: even = a slot's own gear, odd = its split).
// Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, punch, StepBlock, TECH, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const BACK = { top: "#131826", bottom: "#030409", glow: "rgba(90,170,255,0.10)" };
export const FOG = { color: "#05060c", near: 12, far: 36 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const SHAFT = 0.12;

export const STICK_BASE: V3 = [-1.1, 1.3, 0];
export const GATE_Y = 1.25;
export const KNOB: V3 = [-1.1, 2.75, 0];
export const STAIRS: V3 = [0, 2.4, -1.2];

export const ANCH: Record<string, CamAnchor> = {
  stick: { look: [-1.0, 1.2, 0], dir: [0.35, 0.3, 0.89], d: 8.0 },
  box: { look: [-0.4, 0.2, 0], dir: [0.3, 0.32, 0.9], d: 9.5 },
  collar: { look: [-0.3, 0.1, 0], dir: [0.3, 0.3, 0.9], d: 8.5 },
  front: { look: [-1.2, -0.2, 0], dir: [0.3, 0.3, 0.9], d: 7.5 },
  tach: { look: [0, 2.0, 0], dir: [0.15, 0.2, 0.97], d: 9.0 },
  rear: { look: [2.0, 0, 0], dir: [-0.2, 0.3, 0.93], d: 7.0 },
  knob: { look: [-1.1, 2.75, 0], dir: [0.2, 0.25, 0.95], d: 2.6 },
  gate: { look: [-1.1, 1.9, 0], dir: [0.15, 0.6, 0.78], d: 7.0 },
  lamps: { look: [0, 2.9, -1.2], dir: [0.1, 0.2, 0.97], d: 10.0 },
  button: { look: [-1.25, 2.8, 0], dir: [-0.5, 0.2, 0.84], d: 2.0 },
  split: { look: [1.25, 0.4, 0], dir: [0.15, 0.3, 0.94], d: 9.0 },
  stairs: { look: [0, 2.9, -1.2], dir: [0.1, 0.2, 0.97], d: 9.0 },
};

/** Camera anchors on a knob that has moved with its stick (for the close shots of the knob and its button). */
export const knobAnchors = (kn: V3): Record<string, CamAnchor> => ({
  knob: { look: [kn[0], kn[1] - 0.3, kn[2]], dir: [0.2, 0.25, 0.95], d: 3.6 },
  button: { look: [kn[0] - 0.12, kn[1] - 0.1, kn[2]], dir: [-0.5, 0.2, 0.84], d: 5.5 },
});

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, over: Record<string, CamAnchor> = {}) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, { ...ANCH, ...over });
}

/** The gear staircase: 18 places left to right; `show(j)` 0..1 for each; even j = a slot's gear (cyan low range,
 * amber high range), odd j = its split (lime). Heights climb like the ratios do. */
export const Stairs: React.FC<{ show: (j: number) => number; lit?: (j: number) => number; ghost?: (j: number) => boolean; at?: V3; f?: number; hit?: number[] }> = ({ show, lit, ghost, at = STAIRS, f = 0, hit }) => (
  <group position={at} scale={1 + 0.05 * punch(f, hit)}>
    <mesh position={[0, -0.06, 0]} >
      <boxGeometry args={[5.2, 0.08, 0.7]} />
      <meshStandardMaterial color="#1a2030" roughness={0.6} />
    </mesh>
    {Array.from({ length: 18 }, (_, j) => {
      const s = show(j);
      if (s <= 0.02) return null;
      const color = j % 2 === 1 ? TECH.lime : j < 10 ? TECH.cyan : TECH.amber;
      const h = (0.35 + j * 0.13) * Math.min(1, s * 1.15);
      return <StepBlock key={j} position={[-2.45 + j * 0.288, 0, 0]} w={0.24} h={h} color={color} lit={lit ? lit(j) : 0.55} ghost={ghost ? ghost(j) : false} />;
    })}
  </group>
);

export default Stairs;
