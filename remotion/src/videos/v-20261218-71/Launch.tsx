// Launch: "नौसेना के जहाज़ से ब्रह्मोस उठता भी है, तो दूसरे रॉकेट के धक्के पर।"
// A wide view off the destroyer's bow: the whole grey ship on the sea, the missile climbing out of its cell on a column
// of fire and billowing smoke. "जहाज़": the ship whole in frame. "उठता": it climbs and starts to arc over toward the sea,
// the camera rising with it. "रॉकेट": close on the tail: the booster's case peels open, its solid fuel burning from the
// bore outward. "धक्के": wide again as the long flame and its smoke trail push it away over the sea.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BM, BrahMos, Glow, Plume } from "../../three/daylight/brahmos";
import type { V3 } from "../../three/daylight/stage";
import { add, aim, CELL, follow, k01, missileAt, SeaWorld } from "./props";

const Launch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ship = m.at("जहाज़", 28);
  const rise = m.at("उठता", 63);
  const rocket = m.at("रॉकेट", 97);
  const push = m.at("धक्के", 109);
  const sOf = (g: number) => 0.5 + 0.08 * g + 0.0012 * Math.max(0, g - ship) ** 2;
  const mi = missileAt(sOf(f));
  const along = (d: number): V3 => [mi.at[0] + Math.cos(mi.ang) * d, mi.at[1] + Math.sin(mi.ang) * d, mi.at[2]];
  const nozzle = (g: number): V3 => {
    const q = missileAt(sOf(g));
    return [q.at[0] + Math.cos(q.ang) * (BM.boost - 0.6), q.at[1] + Math.sin(q.ang) * (BM.boost - 0.6), q.at[2]];
  };
  const pose = follow(f, [
    { at: 0, pose: { pos: [30, 16, 30], look: [4, 8, 0], fov: 42 } },
    { at: rise - 6, pose: aim(add(along(2), [0, -4, 0]), 24, [0.55, 0.55, 0.63], 42) },
    { at: rocket - 8, pose: aim(along(-1.0), 4.6, [0.3, 0.3, 0.9], 38) },
    { at: push + 4, pose: aim(along(1), 16, [0.25, 0.2, 0.95], 42) },
  ], 30);
  const cut = k01(f, rocket - 4, 12) * (1 - k01(f, push + 10, 14));
  return (
    <SeaWorld f={f} pose={pose} focus={f >= rocket - 8 && f < push + 4 ? along(-1) : null}>
      <group position={mi.at} rotation-z={mi.ang}>
        <BrahMos t={f} boostOpen={cut} boostFlame={1 + 0.35 * k01(f, push, 8)} boostBurn={0.25 + 0.5 * k01(f, rocket, 40)} hit={push} />
      </group>
      <Glow at={[CELL[0], CELL[1] + 0.6, CELL[2]]} s={4 * (1 - k01(f, 20, 40))} color="#ffb060" o={0.9} />
      <Plume f={f} k={1} emit={nozzle} n={50} life={90} r0={0.8} grow={0.07} drift={[-0.02, 0.008, 0]} seed="lnt" />
      <Plume f={f} k={1 - 0.6 * k01(f, rise, 50)} emit={() => [CELL[0], CELL[1] + 0.6, CELL[2]]} n={26} life={90} r0={1.3} grow={0.09} drift={[-0.08, 0.018, 0.04]} seed="lnd" />
    </SeaWorld>
  );
};
export default Launch;
