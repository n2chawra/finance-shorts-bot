// Left: "तो वो परत-दर-परत नीचे उतरे, और जो रखना था, उसके चारों ओर फूँक-फूँक कर काटा,"
// A cut down to the court's level at the gateway end, the halls above already carved. "उतरे": the rough rock steps down
// layer by layer, the carvers kneeling on it stepping down with it, halls and the Nandi shrine coming out; "रखना": the
// bridge and the elephant still to be freed glow inside the rough rock below, seen through it; "चारों": close at the
// elephant: the rock round its legs comes away in small careful chips, a carver tapping a finger's width from the trunk
// (the moment the video opened on), the bridge left hanging between the halls behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { blowsOf, CamNow, camPath, Carver, carveLevel, ChipBurst, hammerAt, K, Kailasa, KailasaScale, KailasaWorld, KAILASA, k01, motion, Puff } from "./props";
import { FLASH, FLASH_CARVE, FLASH_FEET, GhostTemple, NORTH, STOP } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const tiers = (u: number, n: number) => {
  const x = Math.min(0.9999, Math.max(0, u)) * n, i = Math.floor(x), fr = Math.min(1, (x - i) * 2.5);
  return (i + fr * fr * (3 - 2 * fr)) / n;
};
const [EX, , EZ] = KAILASA.elephant;
const KEEP: V3 = [EX + 0.5, 2, EZ];
/** carvers on the rough rock round the court's west end: (x, z, yaw) */
const CREW: [number, number, number][] = [[-38, 5, -0.4], [-37.5, 15, 2.2], [-36, -7, 0.6], [EX - 0.8, EZ - 2.9, -Math.PI / 2 + 0.3]];

const Left: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const utare = m.at("उतरे", 35);
  const rakhna = Math.max(m.at("रखना", 59), utare + 12);
  const chaaron = Math.max(m.at("चारों", 83), rakhna + 12);
  const carve = 0.45 + 0.31 * tiers(k01(f, 4, Math.max(20, rakhna - 6)), 3) + (FLASH_CARVE - 0.76) * k01(f, rakhna + 8, Math.max(12, chaaron - rakhna));
  const L = carveLevel(carve);
  const near: V3 = [FLASH.pos[0] + 1.4, FLASH.pos[1] + 0.7, FLASH.pos[2] - 0.6];
  // from the court's north-west corner (clear of the Nandi mandapa and the bridge), low over the rough rock as it steps
  // down, then in round the elephant's trunk side to the careful work
  const pose = camPath(f, [
    K(0, [-40, 17, 20], [-30, 8, 5], 46),
    K(4, [-39.5, 13.5, 19.5], [-30, 4.5, 6], 46, Math.max(20, rakhna - 8)),
    K(rakhna, [-38, 13, 21], [EX + 0.5, 2.5, EZ], 46, 20),
    K(chaaron, near, FLASH.look, FLASH.fov + 2, 26),
  ], 22, 0.02, end);
  // the trunk carver: on the rock round the elephant, his feet stepping down with it to the flash's level
  const feet: V3 = [FLASH_FEET[0], Math.max(L, FLASH_FEET[1]), FLASH_FEET[2]];
  const tip: V3 = [STOP[0], Math.max(STOP[1], L + 0.9), STOP[2]];
  const per = 14, ph = 3;
  return (
    <KailasaWorld f={f} look={pose.look} focus={pose.look} shadowBox={pose.pos[1] > 6 ? 18 : 3}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={carve} />
        {/* what is to stay, seen through the rock: the bridge and the elephant */}
        <GhostTemple opacity={0.45 * k01(f, rakhna - 2, 10) * (1 - k01(f, chaaron, 16))} origin={KEEP} radius={1 + 4.5 * k01(f, rakhna - 2, 14)} front={0.7} color="#ffcf8a" f={f} hit={rakhna} />
        {CREW.map(([x, z, yaw], i) => {
          const tp: V3 = [x + Math.cos(yaw) * 0.75, L + 0.1, z - Math.sin(yaw) * 0.75];
          const pe = 18 + i * 3, phase = i * 5;
          return (
            <group key={i}>
              <Carver feet={[x, L, z]} yaw={yaw} tip={tp} swing={hammerAt(f, pe, phase)} crouch={0.95} tilt={1} shirt={["#e9dcc0", "#d6c7a5", "#efe6d2", "#dcd0b6"][i]} cloth={["#a3361f", "#d8a336", "#b5402a", "#7e3a20"][i]} />
              <ChipBurst f={f} at={tp} hits={blowsOf(0, end, pe, phase)} n={4} dir={[0, 1, 0]} spread={1.2} speed={2.2} floor={L - 0.05} size={0.07} seed={`lf${i}`} />
            </group>
          );
        })}
        {/* the careful work at the trunk: small taps, small chips */}
        <Carver feet={feet} yaw={NORTH} tip={tip} gap={0.02} swing={f >= chaaron - 6 ? 0.55 * hammerAt(f, per, ph, 1.6) : 1.2} crouch={0.95} tilt={-0.1} shirt="#ece3cf" cloth="#b8452a" />
        <ChipBurst f={f} at={tip} hits={blowsOf(chaaron - 6, end, per, ph)} n={7} dir={[0.4, 0.7, -1]} spread={0.8} speed={2.2} floor={L} size={0.05} seed="lt" />
        <Puff f={f} at={tip} hit={chaaron + 12} size={0.25} />
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Left;
