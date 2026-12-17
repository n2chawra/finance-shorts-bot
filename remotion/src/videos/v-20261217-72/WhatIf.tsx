// WhatIf: "पिस्टन को धमाका एक ही बार धकेलता है, फिर बाइक रुकनी चाहिए।"
// On the bench, the engine cut open with no flywheel, the whole engine in frame. "पिस्टन": the piston waits at the top under
// the packed blue charge; "धमाका": the plug sparks and the chamber bursts orange, the camera easing in on the head;
// "धकेलता": the piston is shoved down, the crank's round webs swing half a turn; "रुकनी": the camera eases back as the crank
// slows, rocks once and stops at the bottom, a red ring lighting round it.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { kick } from "../../three/daylight/bike";
import { BenchWorld, camAt, k01, TAU } from "./props";

const WhatIf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bang = m.at("धमाका", 18);
  const down = m.at("धकेलता", 45);
  const stop = m.at("रुकनी", 85);
  const pose = camAt(f, [
    { at: 0, pos: [-1.1, 1.45, 1.9], look: [0, 1.6, -0.6], fov: 40 },
    { at: bang, pos: [-0.6, 1.9, 1.3], look: [0, 1.85, -0.6], fov: 36 },
    { at: stop, pos: [-1.0, 1.4, 2.0], look: [0, 1.35, -0.6], fov: 40 },
  ], 26);
  // the power stroke from the top: a jolt on the bang, a fast half turn, slowing into the bottom, one small rock back
  const run = k01(f, bang, Math.max(26, stop - bang + 6));
  const rock = 0.12 * kick(f, stop + 4, 22);
  const th = TAU + Math.PI * (0.98 * run) - rock;
  const boom = f >= bang ? Math.max(0, 1 - (f - bang) / 28) : 0;
  const red = k01(f, stop + 8, 10);
  return (
    <BenchWorld garage f={f} pose={pose} th={th} hit={bang} boom={boom} heat={0.6 * boom + 0.3 * red} stopMark={red}
      spark={f >= bang - 3 && f < bang + 5 ? 1 : 0} focus={f < stop ? [0, 1.85, -0.55] : [0, 1.3, -0.55]}
      overlay={red > 0.01 ? <AbsoluteFill style={{ pointerEvents: "none", boxShadow: `inset 0 0 ${90 * red}px rgba(226,59,46,${0.35 * red})` }} /> : undefined} />
  );
};
export default WhatIf;
