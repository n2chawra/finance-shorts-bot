// Why: "रुकी हवा टकराती ही नहीं, वो रॉकेट बस रफ़्तार देने आया था।"
// The cut-open missile still on its hangar stand, a few blue air beads drifting idly at its mouth. "टकराती": close on the
// nose cone: the beads wander, and not one strikes it or goes in. "रॉकेट": cut to the ship: the booster fires and the
// missile leaps from its cell on a column of fire and smoke. "रफ़्तार": the camera rides up beside its nose as it speeds
// up, and the cyan air now hammers into its open intake.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirStreaks, BM, BrahMos, Glow, Plume } from "../../three/daylight/brahmos";
import type { V3 } from "../../three/daylight/stage";
import { add, aim, CELL, follow, HangarWorld, k01, missileAt, SeaWorld } from "./props";

const X0 = -3.3, Y0 = 1.62;
const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const idle = m.at("रुकी", 9);
  const hit = m.at("टकराती", 25);
  const rocket = m.at("रॉकेट", 60);
  const fast = m.at("रफ़्तार", 78);
  if (f < rocket) {
    const pose = follow(f, [
      { at: 0, pose: aim([X0 + 6.6, Y0, 0], 5.6, [0.62, 0.36, 0.7], 40) },
      { at: hit - 4, pose: aim([X0 + 7.4, Y0, 0], 3.4, [0.7, 0.3, 0.64], 38) },
    ], 24);
    return (
      <HangarWorld f={f} pose={pose} stand={5} focus={[X0 + 7.3, Y0, 0]}>
        <group position={[X0, Y0, 0]}><BrahMos t={f} booster={false} open={1} still={1} beads={k01(f, idle, 8)} beadSize={0.9} hit={hit} /></group>
      </HangarWorld>
    );
  }
  const g = f - rocket;
  const sOf = (h: number) => -3.5 + 0.08 * h + 0.0022 * h * h;
  const mi = missileAt(sOf(g));
  const along = (d: number): V3 => [mi.at[0] + Math.cos(mi.ang) * d, mi.at[1] + Math.sin(mi.ang) * d, mi.at[2]];
  const nozzle = (h: number): V3 | null => {
    if (h < rocket) return null;
    const q = missileAt(sOf(h - rocket));
    return [q.at[0] + Math.cos(q.ang) * (BM.boost - 0.6), q.at[1] + Math.sin(q.ang) * (BM.boost - 0.6), q.at[2]];
  };
  const pose = follow(g, [
    { at: 0, pose: aim(add(along(1), [0, 1, 0]), 15, [0.55, 0.22, 0.8], 42) },
    { at: fast - rocket - 4, pose: aim(along(5.4), 5.2, [0.45, 0.05, 0.9], 38) },
  ], 22);
  const flow = k01(f, fast, 8);
  return (
    <SeaWorld f={f} pose={pose} focus={f >= fast - 4 ? along(5.6) : null}>
      <group position={mi.at} rotation-z={mi.ang}>
        <BrahMos t={f} open={k01(f, fast - 6, 10)} boostFlame={1} boostBurn={0.2} air={0.3 + 1.5 * flow} beads={flow} beadSize={1.8} hit={rocket} />
        <AirStreaks t={f} k={flow} n={70} />
      </group>
      <Glow at={[CELL[0], CELL[1] + 0.6, CELL[2]]} s={5 * k01(f, rocket, 4)} color="#ffb060" o={0.95} />
      <Plume f={f} k={1} emit={nozzle} n={40} life={60} r0={0.7} grow={0.06} drift={[-0.01, 0.006, 0]} seed="wyt" />
      <Plume f={f} k={1} emit={(h) => (h >= rocket ? [CELL[0], CELL[1] + 0.6, CELL[2]] : null)} n={24} life={70} r0={1.2} grow={0.09} drift={[-0.07, 0.016, 0.04]} seed="wyd" />
    </SeaWorld>
  );
};
export default Why;
