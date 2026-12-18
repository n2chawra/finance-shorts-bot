// Odds: "तीन भरे, तीन खाली, तो हर क्लिक पर आधी बाज़ी थी।"
// Behind the swung-out cylinder on the rock (as the hook left it), the whole revolver in view. "भरे": the three brass
// rounds light gold. "खाली": the three empty holes light red. "हर": the cylinder spins fast, gold and red blurring into a
// wheel. "बाज़ी": it slows and stops, half gold, half red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Revolver } from "../../three/daylight/revolver";
import { AFTER, camAt, GUN_S, k01, lying, ON_ROCK, over, RavineWorld, YAW } from "./props";

const Odds: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const full = m.at("भरे", 4);
  const empty = m.at("खाली", 30);
  const each = m.at("हर", 55);
  const bet = m.at("बाज़ी", 85);
  const swung = lying(ON_ROCK, 0, -0.28, 0.19);
  const pose = camAt(f, [
    { at: 0, ...over(swung, 0.5, 0.8, 0.3, 24) },
    { at: full, ...over(swung, 0.37, 0.82, 0.32, 24) },
    { at: each, ...over(swung, 0.5, 0.86, 0.3, 24) },
  ], 20);
  // spin: fast from "हर", easing to a stop on a whole chamber by "बाज़ी" + 12
  const spinT = Math.max(0, f - each), stopAt = Math.max(20, bet + 12 - each);
  const spun = spinT <= 0 ? 0 : spinT >= stopAt ? 12 : 12 * (1 - Math.pow(1 - spinT / stopAt, 2.6));
  const speed = spinT > 0 && spinT < stopAt ? Math.min(1, 1.6 * (1 - spinT / stopAt)) : 0;
  const gold = k01(f, full, 8), red = k01(f, empty, 8);
  const glow = [0, 1, 2, 3, 4, 5].map((i) => (i < 3 ? (red > 0.02 ? "#ff3b2b" : null) : gold > 0.02 ? "#ffc93a" : null));
  return (
    <RavineWorld f={f} pose={pose} focus={swung}>
      <group position={ON_ROCK} rotation-y={YAW}><group rotation-x={-Math.PI / 2} scale={GUN_S}>
        <Revolver t={f} rot={2 + spun} loaded={AFTER} swing={1} glow={glow} glowK={Math.max(gold, red)} blur={speed} hit={f < each ? (f < empty ? full : empty) : bet} />
      </group></group>
    </RavineWorld>
  );
};
export default Odds;
