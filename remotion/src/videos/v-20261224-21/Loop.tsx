// Loop: "And that's why the wings can keep doing nothing."
// Back over the desert pad from the hook. "wings": the jet settles level, its wings still; "keep" (medium): a small puff
// flicks from the right wingtip as the camera glides down to the whole jet; "nothing": it rolls a touch and the wingtip
// puffs hard, the hook's opening frame. (Animator 2026-12-24: ends on the hook's whole-jet shot.)
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import type { WordCam } from "../../three/index";
import { at, camKeys, Desert3D, DESERT, IllTag, k01 } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "close", on: "wingTop"}, {at: "keep", size: "medium", on: "hero"}];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wings = m.at("wings", 4);
  const keep = m.at("keep", 18);
  const nothing = m.at("nothing", 32);
  const roll = -0.05 * (1 - k01(f, wings, 18)) - 0.18 * k01(f, m.end - 16, 14);
  return (
    <Desert3D f={f} hit={[wings, keep, nothing]} overlay={<IllTag />} att={{ roll }}
      jet={{ puffSize: 3, jets: 1, spin: f * 0.4, puff: { wingR: Math.max(k01(f, keep, 4) * (1 - k01(f, nothing, 10)), k01(f, m.end - 12, 8)) } }}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-loop" />
      <Focus at={at([1.0, 1.6, 0])} range={22} />
    </Desert3D>
  );
};
export default Loop;
