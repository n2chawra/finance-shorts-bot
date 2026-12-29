// Loop: "Next flight, it shuts down, tips over, and"
// Back high above the cloud deck. "flight": a ship climbs upright out of the clouds on its flames. "shuts": the flames
// go out and it hangs at the top of the climb. "tips": it tips over until it lies flat across the frame, the camera
// easing in to the hook's framing (FLAT.ship, medium), so the last frame leads back into the fall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { twitch } from "./Hook";
import { camKeys, FLAT, k01, keys, Ship, Sky3D } from "./props";

const A: Record<string, CamAnchor> = { ship: FLAT.ship };
/** the climb, framed on the ship's path out of the deck */
const CLIMB: CamAnchor = { look: [2, -8, 0], dir: FLAT.ship.dir, d: 50 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flight = m.at("flight", 4);
  const shuts = m.at("shuts", 16);
  const tips = m.at("tips", 30);
  const end = p.beat.frames - 1;
  // it climbs out of the deck to the origin by "shuts", hangs, then tips flat
  const y = keys(f, [[0, -46], [flight, -40], [shuts + 4, 0]], (t) => 1 - (1 - t) * (1 - t));
  const lit = 1 - k01(f, shuts, 8);
  const up = 1 - k01(f, tips - 2, Math.max(8, end - tips - 2));
  const [fr, fl] = twitch(f, 6);
  return (
    <Sky3D f={f} rise={0} dark={0.25}>
      <Camera3D keys={[camKeys(p, { ship: CLIMB })[0]!, ...camKeys(p, A).slice(1)]} seed="v2922-loop" />
      <Focus at={FLAT.ship.look} range={40} />
      <Ship hit={[shuts, tips]} at={[0, y, 0]} up={up} ship={{ f, lit: [lit, lit, lit], plume: 24, fore: fr * (1 - up) + 0.5 * up, aft: fl * (1 - up) + 0.5 * up, detail: "simple" }} />
    </Sky3D>
  );
};
export default Loop;
