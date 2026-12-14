// Loop: "ऊपर गई गोली नीचे ही आती है, बारात हो या छत।"
// Back on the baraat lane, wide from where the hook left it: "ऊपर": the red streak shoots up from the back of the crowd
// along the hook's arc, slowing into the top; "नीचे": it tips over and comes down the far side, faster and faster, the
// dashed line drawing behind it over the dancing baraat while the camera makes one slow glide down with it to the
// hook's first view; "छत।": the streak strikes a far rooftop with a flash and a ring of dust as the camera lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirRing, DashedPath, MuzzleFlash, Trail } from "../../three/daylight/baraat";
import type { V3 } from "../../three/daylight/stage";
import { camFlow, FIRST, k01, Lane } from "./props";
import { APEX, MUZZLE, UP_ARC } from "./Hook";

const LAST = UP_ARC.length - 1;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 2.4);
const easeIn = (t: number) => Math.pow(t, 1.8);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const up = m.at("ऊपर", 2);
  const down = m.at("नीचे", 37);
  const bar = m.at("बारात", 66);
  const roof = m.at("छत।", 83);
  const upK = easeOut(k01(f, up, Math.max(12, down - up)));
  const dnK = easeIn(k01(f, down, Math.max(16, roof - down)));
  const idx = f < down ? upK * APEX : APEX + dnK * (LAST - APEX);
  const i0 = Math.min(LAST - 1, Math.floor(idx));
  const fr = idx - i0;
  const a = UP_ARC[i0]!, b = UP_ARC[i0 + 1]!;
  const head: V3 = [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr, a[2] + (b[2] - a[2]) * fr];
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(...d) || 1;
  const speed = f < down ? 1 - upK : 0.25 + 0.75 * dnK;
  const hitAt = UP_ARC[LAST]!;
  const pose = camFlow(f, [
    { at: 0, pos: [11.5, 4.0, 17.5], look: [-1.2, 11.5, -4.4], fov: 60 },
    // one long, slow glide from "नीचे": down with the falling streak to the hook's first view
    { at: down, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], Math.max(24, m.end - down - 6));
  return (
    <Lane f={f} pose={pose}>
      <MuzzleFlash at={MUZZLE} k={f - up} s={2.4} />
      <DashedPath pts={UP_ARC} k={idx / LAST} color="#ffe08a" r={0.13} gap={3} />
      {f < roof + 1 && <Trail at={head} dir={[d[0] / L, d[1] / L, d[2] / L]} len={1.2 + 4.5 * speed} width={0.17} hot={0.35 + 0.65 * speed} o={1} />}
      <Punch f={f} hit={roof} at={hitAt} amt={0.3}>
        <MuzzleFlash at={hitAt} k={f - roof} s={3.4} />
        {f >= roof && <AirRing at={hitAt} k={k01(f, roof, 20)} r={0.9} color="#f0e2c8" />}
      </Punch>
    </Lane>
  );
};
export default Loop;
