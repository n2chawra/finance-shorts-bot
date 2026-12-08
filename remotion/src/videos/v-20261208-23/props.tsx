// Shared bits for v-20261208-23 (one kick that starts a Royal Enfield Bullet): backdrop, camera anchors, the word
// camera helper and the kick's timing (stroke, crank turns). Geometry only: no figures here.
import React from "react";
import { Easing, Img, staticFile } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { Boot, cue, KICK, pedalAt, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const BACK = { top: "#161a28", bottom: "#040509", glow: "rgba(80,200,255,0.10)" };
export const FOG = { color: "#05060c", near: 12, far: 36 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

export const ANCH: Record<string, CamAnchor> = {
  engine: { look: [-1.05, 1.1, 0.5], dir: [0.1, 0.12, 0.99], d: 13.5 },
  pedal: { look: [-2.7, -0.6, 0.75], dir: [0.15, 0.15, 0.98], d: 8.5 },
  quadrant: { look: [-2.3, -0.8, 0.95], dir: [0.15, 0.15, 0.98], d: 7.5 },
  ratchet: { look: [-2.0, -0.5, 0.9], dir: [0.3, 0.2, 0.93], d: 8.0 },
  primary: { look: [-1.15, -0.1, 0.6], dir: [0.1, 0.15, 0.98], d: 7.0 },
  barrel: { look: [-0.2, 1.2, 0.2], dir: [0.15, 0.1, 0.98], d: 8.0 },
  head: { look: [0, 1.9, 0.2], dir: [0.2, 0.15, 0.97], d: 8.0 },
};

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, ANCH);
}

/** Crank turns for a kick stroke (several turns through the gearbox and the chain). */
export const CRANK_PER_KICK = Math.PI * 5;
/** Running crank speed, radians a frame (drawn slow so it reads). */
export const RUN = 0.55;

/** The boot standing on the pedal for a stroke. */
export const BootOnPedal: React.FC<{ kick: number; lift?: number }> = ({ kick, lift = 0 }) => {
  const pp = pedalAt(kick);
  return <Boot position={[pp[0] + 0.05, pp[1] + 0.07 + lift, pp[2]]} press={kick} />;
};

export const KICKSHAFT: V3 = [KICK.kickShaft[0], KICK.kickShaft[1], 0.95];
export default BootOnPedal;

/** The Royal Enfield wordmark (public domain, Wikimedia Commons: File:Royal Enfield logo new.svg,
 * public/real/royalenfield-cut.png), a die-cut sticker at the top of the frame, landing over `k`. */
export const EnfieldMark: React.FC<{ k: number; w?: number; y?: number }> = ({ k, w = 640, y = 250 }) => (k <= 0.01 ? null : (
  <div style={{ position: "absolute", left: 540 - w / 2, top: y, width: w, opacity: Math.min(1, k * 1.5), transform: `scale(${0.85 + 0.15 * Math.min(1, k)}) rotate(${-3 * (1 - Math.min(1, k))}deg)` }}>
    <Img src={staticFile("real/royalenfield-cut.png")} style={{ width: "100%", filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.75))" }} />
  </div>
));
