// Shared bits for v-20261205-21 (the manual gearbox's synchro): backdrop, timing helpers, the shaft and gear
// speeds before and after the ring matches them, and the two tachometer dials. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import { cue, Label3D, Tacho3D, TECH, type V3 } from "../../three/index";

export const BACK = { top: "#14131f", bottom: "#040408", glow: "rgba(255,170,70,0.10)" };
export const FOG = { color: "#06060c", near: 12, far: 34 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** shaft (and sleeve) turn per frame, and the speed gear's while it still spins faster */
export const SHAFT = 0.1;
export const FAST = 0.19;
/** the gear's angle when its speed eases from FAST to SHAFT between frames a and b (integrated, so it never jumps) */
export function gearAngle(f: number, a = 1e9, b = 1e9): number {
  if (f <= a) return f * FAST;
  const d = Math.max(1, b - a);
  if (f >= b) return a * FAST + ((FAST + SHAFT) / 2) * d + (f - b) * SHAFT;
  const u = (f - a) / d;
  return a * FAST + d * (FAST * u - ((FAST - SHAFT) * u * u) / 2);
}

/** The two dials hung above the gearbox: the gear's (amber) and the sleeve's (cyan). needle 0..1 each. */
export const Dials: React.FC<{ gear: number; sleeve: number; at?: V3; gap?: number; show?: number; labels?: boolean; lit?: number }> = ({
  gear, sleeve, at = [0.4, 2.45, 0.6], gap = 1.3, show = 1, labels = true, lit = 0,
}) => {
  if (show <= 0.02) return null;
  const s = 0.6 + 0.4 * show;
  return (
    <group position={at} scale={s}>
      <Tacho3D position={[-gap / 2, 0, 0]} needle={sleeve} color={TECH.cyan} lit={lit} />
      <Tacho3D position={[gap / 2, 0, 0]} needle={gear} color={TECH.amber} lit={lit} />
      {labels && <Label3D at={[-gap / 2, -0.55, 0]} offset={[0, -0.3, 0.1]} text="sleeve" px={50} color={TECH.cyan} align="center" />}
      {labels && <Label3D at={[gap / 2, -0.55, 0]} offset={[0, -0.3, 0.1]} text="gear" px={50} color={TECH.amber} align="center" />}
    </group>
  );
};

/** the camera's usual oblique view of the gearbox: looking a little along the shaft so the whole box fits 9:16 */
export const DIR_MED: V3 = [0.62, 0.32, 0.72];
export const LOOK_MED: V3 = [0.45, 1.05, 0];
export const TEETH: V3 = [0.42, 0.45, 0.2];

export default Dials;
