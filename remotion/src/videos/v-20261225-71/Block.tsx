// Block: "जब तक बीच में, पहाड़ से अलग, एक अकेली चट्टान न बची।"
// The same pit (match), the trenches now deep. "बीच": the last chips fall out of the trenches and a line of light runs
// round the top edge of the rock between them: the block's outline; "अलग": the camera circles round the south-east
// corner: the block stands cut off from the hill on three sides, the trench floors bare; "चट्टान": in over the block's
// top, small carvers standing on it for scale, one waving his mallet up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { blowsOf, CamNow, camPath, Carver, ChipBurst, GlowPath, hammerAt, HillDressing, K, Kailasa, KailasaScale, KailasaWorld, k01, motion, onHill, Puff } from "./props";
import { H } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const BZ = 18, BX1 = 36;
/** the block's top rim, from its north-west corner round to the south-west, just above the rock */
const RIM: V3[] = [...onHill([-41, BZ], [BX1, BZ], 30, 0.25), ...onHill([BX1, BZ], [BX1, -BZ], 14, 0.25).slice(1), ...onHill([BX1, -BZ], [-41, -BZ], 30, 0.25).slice(1)];
const TOPS: [number, number, number][] = [[27, -6, Math.PI * 0.9], [23, -11, Math.PI * 1.2], [30, -1, Math.PI * 0.6]];

const Block: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const bich = m.at("बीच", 17);
  const alag = Math.max(m.at("अलग", 49), bich + 14);
  const chattan = Math.max(m.at("चट्टान", 73), alag + 14);
  // high over the pit, then round to the south-east corner and down over the east trench: the block's two faces and the
  // gap all round it; then in low over its top, the carvers on it for scale
  const pose = camPath(f, [
    K(0, [-36, 92, -84], [4, 4, 0], 48),
    K(1, [-36, 66, -70], [2, 10, 0], 46, 16),
    // over the south-east corner, then straight down into the east trench on "अलग": the block's face on one side, the
    // hill's on the other, a slit of sky above; then straight back up over the lone block and the carvers on it
    K(alag - 16, [38.6, 54, -21], [36, 10, 0], 46, 16),
    K(alag - 2, [38.6, 9, -21.2], [38.4, 13, 16], 48, 18),
    K(chattan - 8, [38.6, 47, -21], [24, 33, -6], 46, 20),
  ], 22, 0.02, end);
  return (
    <KailasaWorld f={f} look={pose.look} shadowBox={26} sun={[30, 17, -28]}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={0} />
        <HillDressing x={27} z={-6} r={9} n={55} f={f} clear={0.5} seed="bk" trenches />
        {/* the last chips out of the trench floors as the trenches meet */}
        {[[30, 20.5], [38.5, 0], [30, -20.5]].map(([x, z], i) => (
          <group key={i}>
            <ChipBurst f={f} at={[x!, 0.4, z!]} hits={[bich - 4 + i * 3, bich + 4 + i * 3]} n={10} dir={[0, 1, 0]} spread={1.3} speed={3} floor={0} size={0.12} seed={`bl${i}`} />
            <Puff f={f} at={[x!, 1, z!]} hit={bich - 4 + i * 3} size={4} len={40} col="#d6c8ae" />
          </group>
        ))}
        <GlowPath pts={RIM} k={k01(f, bich - 1, 20)} r={0.45} color="#ffc16a" f={f} hit={alag} opacity={1 - 0.6 * k01(f, chattan + 10, 14)} />
        {/* carvers on the block's top for scale */}
        {TOPS.map(([x, z, yaw], i) => {
          const y = H(x, z);
          const tip: V3 = [x + Math.cos(yaw) * 0.75, y + 0.1, z - Math.sin(yaw) * 0.75];
          const per = 20 + i * 3;
          return (
            <group key={i}>
              <Carver feet={[x, y, z]} yaw={yaw} tip={tip} swing={i === 0 ? 1.4 + 0.6 * k01(f, chattan, 8) : hammerAt(f, per, i * 7)} crouch={i === 0 ? 0.1 : 0.9} tilt={1} shirt={i ? "#e6dbc3" : "#c9b48c"} cloth={i ? "#b84a2c" : "#e2b23d"} />
              {i > 0 && <ChipBurst f={f} at={tip} hits={blowsOf(0, end, per, i * 7)} n={4} dir={[0, 1, 0]} spread={1.2} speed={2} floor={y} size={0.06} seed={`bt${i}`} />}
            </group>
          );
        })}
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Block;
