// Shell: "ऊपर की परत हवा को रोकती है, ताकि फँसी हवा उड़ न जाए।"
// The same sleeve in the blizzard: "ऊपर": the white windproof shell wraps over the fleece; "रोकती": wind streaks hit
// it and slide round; "फँसी": close, the bubbles inside stay still; "उड़": a gust strikes again and nothing inside moves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Sleeve, WindStreaks } from "../../three/daylight/siachen";
import { SnowSpray } from "../../three/daylight/kashmir";
import { flowCam, k01, SLEEVE_AT, threeQ, World } from "./props";

const Shell: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const top = m.at("ऊपर", 9);
  const stop = m.at("रोकती", 39);
  const held = m.at("फँसी", 68);
  const fly = m.at("उड़", 82);
  const [x, y, z] = SLEEVE_AT;
  // three-quarter on the sleeve (the shell is seen sliding back over the fleece and the wind bending round it),
  // then one push in on "फँसी" to the still bubbles in the fleece, held through the gust
  const pose = flowCam(f, [
    threeQ(x, y, z),
    { at: held, pos: [x + 0.95, y + 0.8, z + 2.4], look: [x + 0.15, y + 0.45, z], fov: 40, glide: 26 },
  ]);
  const wind = k01(f, stop - 4, 10);
  const blast = k01(f, fly, 6) * (1 - k01(f, fly + 16, 14));
  return (
    <World f={f} pose={pose} focus={[x, y, z]} wind={0.4}>
      <group position={SLEEVE_AT}>
        <Sleeve t={f} base={1} fleece={1} shell={k01(f, top - 2, 38)} wick={1} bubbles={1} still={1} heat={1} hit={k01(f, stop, 10) * 0.6 + k01(f, fly, 10)} hand />
      </group>
      <WindStreaks c={[x, y, z + 0.25]} t={f} k={wind * (0.9 + 0.4 * blast)} box={[6, 3.4, 0.6]} n={220} speed={0.6 + 0.5 * blast} bendR={1.0} color="#1f6fd6" thick={0.03} seed="shellw" />
      <SnowSpray from={[x - 2.4, y + 0.3, z + 0.2]} dir={[2.4, 0.2, 0]} t={f} at={fly - 2} n={90} spread={0.5} speed={0.3} size={0.02} seed="shellg" />
    </World>
  );
};
export default Shell;
