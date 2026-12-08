// Shared sets for v-20261208-71 (how escalator steps rise out of the floor): an elevated metro station in morning
// light with the up escalator at z = 0 (climbing along +x) and a down escalator beside it; and Coney Island's iron
// pier in the afternoon with Reno's moving ramp of 1896. Cameras sit at +z looking toward -z.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { ESC, Escalator, FLOOR0, FLOOR1, MetroHall, Pier, RenoRamp, Rider, STEPS, rampPoint, stepPose, treadPoint, RENO_LEN, RENO_RUN, RENO } from "../../three/daylight/escalator";
import { Person } from "../../three/daylight/models";

export { Cam, camAt, k01, ESC, treadPoint, stepPose, rampPoint, RENO_LEN, RENO_RUN, RENO, FLOOR0, FLOOR1 };
export type { CamKey, V3 };

export const STATION_SUN: V3 = [-30, 26, 22];
export const PIER_SUN: V3 = [34, 22, 26];

/** the belt or steps' travel at a story frame */
export const travelAt = (globalFrame: number) => ESC.v * globalFrame;

/** the step that is at x (on the upper run) at travel `tr` */
export function stepAt(x: number, tr: number): number {
  let best = 0, bd = 1e9;
  for (let k = 0; k < STEPS; k++) { const q = stepPose(k, tr); if (q.run !== "up") continue; const d = Math.abs(q.p[0] - x); if (d < bd) { bd = d; best = k; } }
  return best;
}

/** the hook's first view (the loop ends on it): low at the foot of the up escalator, the comb in front */
export const FIRST: CamKey = { at: 0, pos: [-5.0, 1.75, 0.75], look: [-1.5, 0.75, 0], fov: 44 };

/** a commuter riding step k: walks onto it on the floor below, rides, walks off at the top */
function riderFeet(k: number, tr: number, z: number): V3 | null {
  const q = stepPose(k, tr);
  if (q.run === "up") {
    const x = q.p[0] - ESC.pitch / 2;
    if (x < ESC.comb0 + 0.15) return x > ESC.comb0 - 1.3 ? [x, FLOOR0, z] : null;
    if (x > ESC.comb1 - 0.25) return x < ESC.comb1 + 2.6 ? [x, FLOOR1, z] : null;
    return treadPoint(k, tr, 0.5, z);
  }
  return null;
}
const SHIRTS = ["#2f6f73", "#b5452f", "#3a4f8f", "#d9a43a", "#6b3f6f", "#2f7a46"];
/** riders on every `every`-th step from `first` */
export const Riders: React.FC<{ tr: number; first: number; every?: number; n?: number }> = ({ tr, first, every = 4, n = 6 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const k = (first + i * every) % STEPS;
      const ft = riderFeet(k, tr, 0.05);
      return ft ? <Rider key={i} feet={ft} shirt={SHIRTS[i % SHIRTS.length]} /> : null;
    })}
  </group>
);

/** the station with both escalators; `children` go inside the stage */
export const Station: React.FC<{
  g: number; look: V3; glass?: number; floor?: number; hi?: number; dim?: number; blue?: number; orange?: number; riser?: number; riders?: boolean; railsOn?: number; children?: React.ReactNode;
  /** the beat's frame and the spoken word's frame the lit step (or the comb) reacts on */
  f?: number; hit?: number;
}> = ({ g, look, glass = 0, floor = 0, hi = -1, dim = 0, blue = 0, orange = 0, riser = 0, riders = true, railsOn, children, f = 0, hit = 1e9 }) => {
  const tr = travelAt(g);
  const bump = f < hit ? 0 : Math.exp(-(f - hit) / 7) * Math.abs(Math.sin((f - hit) * 0.45));
  return (
    <Freeze frame={g}>
      <DayStage sun={STATION_SUN} fog={{ near: 40, far: 160 }} fogColor="#e3e6e4" shadowBox={12} shadowAt={[look[0], 1.5, 0]}>
        <MetroHall see={floor} />
        <Escalator travel={tr} glass={glass} floor={floor} hi={hi} dim={dim} blue={blue} orange={orange} riser={riser} railsOn={railsOn} bump={bump} />
        <Escalator travel={-tr * 0.97 + 3} z={-2.3} />
        {riders && <Riders tr={tr} first={0} every={5} n={8} />}
        {children}
      </DayStage>
    </Freeze>
  );
};

/** the pier on a sunny afternoon with Reno's ramp; riders on the belt */
export const PierSet: React.FC<{ g: number; look: V3; riders?: number; children?: React.ReactNode }> = ({ g, look, riders = 4, children }) => {
  const tr = travelAt(g) * 0.8;
  return (
    <Freeze frame={g}>
      <DayStage sun={PIER_SUN} fog={{ near: 60, far: 260 }} fogColor="#dfe8ee" shadowBox={10} shadowAt={[look[0], 3, 0]}>
        <Pier f={g} />
        <RenoRamp travel={tr} />
        {Array.from({ length: riders }, (_, i) => {
          const u = ((tr + i * 1.4) % (RENO_LEN + 2.4)) - 0.6;
          let feet: V3;
          if (u < 0) feet = [u, RENO.deck, 0.1];
          else if (u > RENO_LEN) feet = [RENO_RUN + (u - RENO_LEN) * 0.9, RENO.deck + RENO.rise + 0.1, 0.1];
          else feet = rampPoint(u, 0.1);
          return <Person key={i} feet={feet} yaw={0} hands={[[feet[0] + 0.15, feet[1] + 0.95, 0.75], [feet[0] + 0.05, feet[1] + 0.75, -0.3]]} lean={0.05} shirt={SHIRTS[(i + 2) % SHIRTS.length]} />;
        })}
        {/* a queue at the foot */}
        {[0, 1, 2].map((i) => <Person key={`q${i}`} feet={[-1.4 - i * 0.7, RENO.deck, 0.1 + 0.15 * Math.sin(i)]} yaw={0} hands={[[-1.2 - i * 0.7, RENO.deck + 0.8, -0.25], [-1.2 - i * 0.7, RENO.deck + 0.8, 0.35]]} lean={0.03} shirt={SHIRTS[(i + 4) % SHIRTS.length]} />)}
        {children}
      </DayStage>
    </Freeze>
  );
};

/** a camera that rides with a moving target: keys are offsets from the target (pos) and look offsets */
export function rideCam(f: number, target: V3, keys: CamKey[], glide = 16): { pos: V3; look: V3; fov: number } {
  const c = camAt(f, keys, glide);
  return { pos: [target[0] + c.pos[0], target[1] + c.pos[1], target[2] + c.pos[2]], look: [target[0] + c.look[0], target[1] + c.look[1], target[2] + c.look[2]], fov: c.fov };
}
/** mix two poses (0 = a, 1 = b) */
export function mixPose(a: { pos: V3; look: V3; fov: number }, b: { pos: V3; look: V3; fov: number }, t: number) {
  const m = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  return { pos: m(a.pos, b.pos), look: m(a.look, b.look), fov: a.fov + (b.fov - a.fov) * t };
}
export default {};
