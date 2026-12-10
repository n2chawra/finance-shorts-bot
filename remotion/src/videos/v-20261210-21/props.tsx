// Shared bits for v-20261210-21 (the DualSense trigger that stops your finger): camera anchors and the word camera.
// Geometry only: no figures here.
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, dsPoint, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** A point of the right trigger unit inside the pad (unit at [1.05, 0.48, -0.2], turned +90° about y, scale 0.36). */
/** The pad floats this high over the reflective floor; the bench unit stands this high. */
export const PAD_Y = 1.5;
export const UNIT_Y = 1.45;
export const padUnit = (name: string, block = 1, pull = 0, side: 1 | -1 = 1): V3 => {
  const [x, y] = dsPoint(name, block, pull);
  return [side * 1.05, PAD_Y + 0.48 + 0.36 * y, -0.2 - side * 0.36 * x];
};
/** A point of the bench unit (lifted by UNIT_Y). */
export const benchPt = (name: string, block = 1, pull = 0): V3 => {
  const [x, y, z] = dsPoint(name, block, pull);
  return [x, y + UNIT_Y, z];
};

export const ANCH: Record<string, CamAnchor> = {
  // the pad scene (pad at [0, PAD_Y, 0], face toward +z)
  pad: { look: [0.2, 1.6, -0.3], dir: [0.45, 0.32, 0.8], d: 6.4 },
  hookside: { look: [0.45, 1.75, -0.15], dir: [0.55, 1.1, 0.5], d: 5.6 },
  armclose: { look: [1.05, 1.95, -0.05], dir: [1, 0.15, 0.1], d: 3.6 },
  tv: { look: [0.55, 1.95, -0.7], dir: [0.7, 0.3, 1], d: 5.2 },
  tvgrip: { look: [1.05, 1.9, -0.1], dir: [1, 0.3, 0.6], d: 4.4 },
  tvgrip2: { look: [1.05, 1.9, -0.1], dir: [1, 0.2, 0.25], d: 4.4 },
  grip: { look: [1.05, 1.8, -0.15], dir: [1, 0.3, 0.3], d: 5.0 },
  inside: { look: [1.05, 1.83, -0.1], dir: [1, 0.12, 0.08], d: 4.4 },
  back: { look: [0, 1.75, -0.2], dir: [0.15, 0.7, -0.75], d: 7.2 },
  left: { look: [-1.05, 1.83, -0.1], dir: [-1, 0.25, -0.15], d: 4.6 },
  right: { look: [1.05, 1.83, -0.1], dir: [1, 0.25, -0.15], d: 4.6 },
  // the bench scene (trigger unit at [0, UNIT_Y, 0], side-on, camera from +z)
  unit: { look: [-0.5, 1.15, 0], dir: [0.12, 0.3, 1], d: 4.8 },
  motor: { look: [-1.3, 0.75, 0], dir: [0.25, 0.1, 1], d: 7 },
  worm: { look: [-1.2, 1.55, 0], dir: [0.2, 0.1, 1], d: 6.4 },
  wheel: { look: [-0.95, 1.5, 0], dir: [0.15, 0.1, 1], d: 6.4 },
  screen: { look: [-0.4, 1.6, -1.2], dir: [0.1, 0.1, 1], d: 6.6 },
  // the warehouse (box stack centred at x 0, the pad in front at z 2.4)
  boxes: { look: [0, 1.7, 0], dir: [0.25, 0.15, 1], d: 5.5 },
  padfront: { look: [0.3, 0.9, 2.4], dir: [0.5, 0.45, 0.75], d: 6.5 },
};

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, ANCH);
}
export default ANCH;
