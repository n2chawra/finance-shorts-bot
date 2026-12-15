// Low: "चाँद आगे निकलता है, पानी उतरता है, और भीगा रास्ता लौट आता है।"
// The sea from above the path, the Moon low over the water: "चाँद"/"निकलता": the pale Moon slides on across the sky;
// "उतरता": the sea drains down off the rocks; "भीगा": the wet stones of the path come up out of the water, shining;
// "लौट": pilgrims step back onto the path from the shore side.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Pilgrims, pilgrims } from "../../three/daylight/hajiali";
import type { V3 } from "../../three/daylight/stage";
import { HA, MOON_AT, SeaSet, camFlow, k01 } from "./props";

// pilgrims from the shore end, behind and below the camera; they walk out onto the stones once the path is back
const CROWD = pilgrims(10, 266, 278, "lw").map((c) => ({ ...c, dir: 1 as const, speed: 0.06 + 0.012 * (c.speed - 0.036) / 0.014 }));

const Low: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const moon = m.at("चाँद", 9);
  const on = m.at("निकलता", 25);
  const drain = m.at("उतरता", 55);
  const wet = m.at("भीगा", 84);
  const back = m.at("लौट", 102);
  // the Moon moves on across the sky over the drowned path; on "उतरता" the camera comes down over the path and the sea
  // drains off it, the wet stones coming up shining on "भीगा"; on "लौट" pilgrims walk in under the camera onto them
  const slide = k01(f, moon, Math.max(30, on + 24 - moon));
  const moonAt: V3 = [MOON_AT[0] - 12 * slide, MOON_AT[1] - 12 * slide, MOON_AT[2] - 26 * slide];
  // the sea starts to fall as the Moon moves on (the rocks round the islet come up), then drains off the path on "उतरता"
  const level = HA.high - 0.5 * k01(f, on, 30) - (HA.high - 0.5 - HA.low) * k01(f, drain, Math.max(34, wet + 6 - drain));
  const pose = camFlow(f, [
    { at: 0, pos: [330, 6, 92], look: [497, 58, -32], fov: 50 },
    { at: drain, pos: [270, 7, 0.8], look: [322, 0.6, 0], fov: 44, glide: 34 },
  ], 26, 0.08);
  const walk = Math.max(0, f - drain - 12);
  return (
    <SeaSet f={f} pose={pose} level={level} wet={1} sea={0.8} moon={moonAt} moonR={11} clear={[490, -30, 90]} at={[310, 0, 0]} moonHit={moon} hit={wet}>
      {walk > 0 && <Pilgrims crowd={CROWD} f={walk} />}
    </SeaSet>
  );
};
export default Low;
