// Shared set for v-20261215-72 (how an oil well's beam pump lifts oil): one world, the oil field at dawn with the beam
// pump on its well and the earth cut open under the well head (the camera sinks below the ground line to see it). A
// DayStage frozen on the story frame.
import React from "react";
import { Freeze } from "remotion";
import { Cam, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { simulate } from "../../three/daylight/flow";
import type { FlowState } from "../../three/daylight/flow";
import { OilField, PJ, PJ_FOG, PJ_FOG_COLOR, PJ_SUN, PumpJack, WELL, WellSection, pumpKin } from "../../three/daylight/pumpjack";

export { Cam, k01, PJ, WELL };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp3 = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];

export function camFlow(f: number, keys: CamKey[], glide = 24, drift = 0.2): Pose {
  const at = (n: number, upto: number): Pose => {
    const k = keys[upto]!;
    if (upto === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 40 };
    const from = at(k.at, upto - 1);
    const t = easeIO(Math.min(1, Math.max(0, (n - k.at) / glide)));
    return { pos: lerp3(from.pos, k.pos, t), look: lerp3(from.look, k.look, t), fov: from.fov + ((k.fov ?? 40) - from.fov) * t };
  };
  let i = 0;
  while (i < keys.length - 1 && f >= keys[i + 1]!.at) i++;
  const p = at(f, i);
  const d = (j: number) => (Math.sin(f * 0.035 + j * 1.7) * 0.03 + Math.sin(f * 0.071 + j) * 0.012) * drift * 4;
  return { pos: [p.pos[0] + d(1), p.pos[1] + d(2) * 0.6, p.pos[2] + d(3)], look: p.look, fov: p.fov };
}

/** the crank turns one stroke in about four seconds */
export const SPEED = 0.052;
/** the plunger's bottom in the well section for a beam stroke 0..1 (1 = the head up) */
export const plungerAt = (stroke: number) => PL_BOT + (PL_TOP - PL_BOT) * Math.max(0, Math.min(1, stroke));
/** the plunger's lowest and highest bottom: it never comes down onto the standing valve's cage (which stands about 0.42 m) */
export const PL_BOT = WELL.barrelBot + 0.55;
export const PL_TOP = WELL.barrelBot + 1.6;
/** a calm camera that rides with the plunger: `y` is the point it looks at, `dist` how far it stands, a slight
 * three-quarter angle and a slow sway, so a close shot follows the moving part instead of jumping to a new spot */
export function follow(f: number, y: number, dist: number, fov = 42, side = 0.12): Pose {
  const d = (j: number) => Math.sin(f * 0.035 + j * 1.7) * 0.012 + Math.sin(f * 0.071 + j) * 0.006;
  return { pos: [WELL_X + side * dist + d(1), y + 0.06 * dist + d(2), dist + d(3)], look: [WELL_X, y, 0], fov };
}
const WELL_X = PJ.wellX;
/** the hook's first view (the payoff ends here) */
export const FIRST: CamKey = { at: 0, pos: [-14, 3, 18], look: [2, 4, -2], fov: 44 };

/** the oil simulated in the barrel and tubing for a plunger path `py(t)` and an oil top `lv(t)` */
export function oil(t: number, py: (t: number) => number, lv: (t: number) => number): FlowState {
  return simulate(t, py, lv, { yb: WELL.barrelBot + 0.02, top: WELL.barrelTop });
}

export const Field: React.FC<{ f: number; pose: Pose; th: number; plungerY?: number; flow?: FlowState; seep?: number; level?: number; ghost?: number; glowT?: number; glowS?: number; hit?: number; focus?: V3 | null; at?: V3; children?: React.ReactNode }> = ({
  f, pose, th, plungerY, flow, seep = 0, level, ghost = 0, glowT = 0, glowS = 0, hit, focus = null, at = [0, 2, 0], children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={PJ_SUN} fog={PJ_FOG} fogColor={PJ_FOG_COLOR} shadowBox={16} shadowAt={at} focus={focus} exposure={1.3} grade="day">
      <Cam pose={pose} />
      <OilField f={f} />
      <PumpJack th={th} f={f} hit={hit} />
      <group position={[PJ.wellX, 0, 0]}>
        <WellSection f={f} plungerY={plungerY ?? plungerAt(pumpKin(th).stroke)} flow={flow} seep={seep} level={level} ghost={ghost} glowT={glowT} glowS={glowS} />
      </group>
      {children}
    </DayStage>
  </Freeze>
);

export default {};
