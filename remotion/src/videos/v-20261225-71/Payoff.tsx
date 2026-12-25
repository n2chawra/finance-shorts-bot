// Payoff: "इसीलिए ये हाथी कभी बना ही नहीं: वो पहले दिन से यहीं था, पहाड़ के अंदर।"
// The same court (match), close on the elephant: the last rock round its legs falls away in chips. "हाथी": it stands
// free on the court floor; "पहले": pulling out, the hill comes back round it as see-through rock rising from the
// floor, the elephant already inside it; "यहीं": the camera rises as the ghost rock fills up to the old hilltop over
// it; "अंदर": wide over the pit, the whole temple stands inside the see-through hill, which then thins away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, ChipBurst, K, Kailasa, KailasaScale, KailasaWorld, KAILASA, k01, motion, Puff } from "./props";
import { FLASH_CARVE, FLASH_LEVEL, GhostHill, LEGS as FEET, WIDE } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const [EX, , EZ] = KAILASA.elephant;
const LEGS: V3[] = FEET.map((q) => [q[0], FLASH_LEVEL, q[2]] as V3);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const hathi = m.at("हाथी", 17);
  const pahle = Math.max(m.at("पहले", 65), hathi + 14);
  const yahin = Math.max(m.at("यहीं", 92), pahle + 10);
  const andar = Math.max(m.at("अंदर", 121), yahin + 10);
  const carve = FLASH_CARVE + (1 - FLASH_CARVE) * k01(f, 0, Math.max(8, hathi - 2));
  const pose = camPath(f, [
    // in open court south-east of the elephant (z > 5.6, beside the Nandi mandapa), then up over the second bridge
    K(0, [EX + 6.8, 3.0, 6.8], [EX + 1.0, 2.0, EZ - 0.2], 46),
    K(hathi, [EX + 7.2, 2.6, 7.0], [EX + 0.8, 2.2, EZ], 46, 14),
    // out and up on the north-east side of the elephant (clear of the pillar), always above the ghost rock as it rises,
    // so the elephant is seen inside it, never a camera lost in white
    K(pahle - 6, [-22.5, 11, 7.8], [EX, 2.5, EZ], 46, 12),
    K(pahle + 6, [-17, 16, 17], [EX, 2.5, EZ], 46, 16),
    K(yahin - 2, [-40, 36, 21], [EX + 1, 4, EZ - 2], 48, 18),
    K(andar, WIDE.pos, WIDE.look, WIDE.fov, 16),
  ], 22, 0.02, end);
  const fill = 0.4 * k01(f, pahle - 2, 18) + 0.6 * k01(f, yahin - 2, 20);
  const ghost = 0.22 * k01(f, pahle - 2, 12) * (1 - 0.65 * k01(f, andar + 2, Math.max(8, end - andar)));
  return (
    <KailasaWorld f={f} look={pose.look} focus={pose.look} shadowBox={pose.pos[1] > 6 ? 24 : 4}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={carve} />
        {/* the last rock round the legs comes away */}
        {LEGS.map((at, i) => <ChipBurst key={i} f={f} at={at} hits={[1 + i * 4, 8 + i * 3]} n={9} dir={[0, 0.8, -0.6]} spread={1.2} speed={2.4} floor={0} size={0.09} seed={`po${i}`} />)}
        <Puff f={f} at={[EX + 0.5, 0.5, EZ - 1.8]} hit={hathi - 4} size={1.1} />
        <GhostHill opacity={ghost} fill={fill} f={f} hit={andar} solid={0.3} />
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Payoff;
