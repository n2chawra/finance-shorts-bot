// Promise: "इसलिए अब ये लड़ाई ऊपर नहीं, पत्थर में लड़ी जा रही है,"
// "इसलिए" the snow cutter backs off as the slope keeps shedding snow; "ऊपर" close, its drum slows and a new layer settles on
// the road; "पत्थर" the camera cranes up and away, the whole mountain in view, and its front opens as a cut face of rock;
// "लड़ी" deep in the rock the tunnel's lamps flicker on, small, the tube itself not yet the subject.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { A, Mountain, World, glide, k01, view } from "./world";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 9 + f / 30;
  const upar = m.at("ऊपर", 30);
  const pat = m.at("पत्थर", 50);
  const ladi = m.at("लड़ी", 63);
  const lamp = k01(f, ladi, 6) * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.9)));
  // along the pass road the cutter keeps chewing while snow still lies on the road behind it; on 'ऊपर' close, its drum
  // slows; on 'पत्थर' the camera cranes up and back off the pass, the mountain's front opening into a cut face of rock;
  // on 'लड़ी' the tunnel's lamps come on deep inside it
  const pose = glide(f, [
    { f: 0, pose: view(A.cutterF!, 0.9) },
    { f: Math.max(4, upar - 6), pose: view(A.drumF!, 1.1), len: 22 },
    { f: pat - 6, pose: view(A.cutterF!, 2.2), len: 16 },
    { f: pat + 8, pose: view(A.blockW!, 1), len: 32 },
  ], 0.02);
  return (
    <World f={f} pose={pose} hit={m.at("पत्थर", -99)}>
      <Mountain t={t} traffic={f > pat} cut={k01(f, pat, 34)} bury={0.6 + 0.3 * k01(f, 0, upar)} run={1 - 0.8 * k01(f, upar, 20)}
        blow={1 - 0.8 * k01(f, upar, 20)} lights={lamp} />
    </World>
  );
};
export default Promise;
