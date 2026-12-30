// Share: "पुरी जाने वाले आपके किसी अपने और इन पहियों के बीच, यही लट्ठा रहता है," (loop into the hook)
// "पुरी" wide: the Bada Danda again, the pullers haul and the chariot starts rolling; "अपने" in the crowd ahead a family at
// the bamboo railing; "पहियों" between them and the wheels the log swings on its chains over the road; "लट्ठा" the camera
// pushes to the front wheels rolling forward, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Person } from "../../three/daylight/models";
import { Road, World, anc, k01, kick, onRath, shot, type V3 } from "./world";

/** the Bada Danda wide; then from the lane ahead, outside the left rope, above the pullers: a family at the railing in
 * front, the chariot coming behind them with the log across its front; then that log, close and whole */
const CAMS = {
  family: anc([-5.4, 1.5, 10.0], [0.4, 1.5, 9.5], 9.6),
  logShare: anc([-2.0, 1.2, 5.6], [-0.6, 0.3, 1], 12),
};
import { rollAt } from "./Hook";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const roll = rollAt(f / 30) - 0.6;
  const fam: V3[] = [onRath(-6.2, 0, 13.8, 1.5), onRath(-5.6, 0, 13.9, 1.5), onRath(-5.0, 0, 13.8, 1.5)];
  return (
    <World f={f} pose={shot(p, f, ["rath", "family", "logShare"], [Math.max(0, roll), 0, 0], 0.05, CAMS)} hit={m.at("लट्ठा", 104)} shake={0.25}>
      <Road t={34 + f / 30} roll={roll} pull={0.8} brake={0.08 + 0.04 * Math.sin(f * 0.3) + 0.06 * kick(f, m.at("लट्ठा", 104), 24)}>
        {fam.map((q, i) => {
          // a mother and father at the railing with their child between them, pointing at the chariot coming
          const yaw = Math.PI, c = Math.cos(yaw), sn = Math.sin(yaw);
          const fw = (dx: number, dy: number, dz: number, sc = 1): V3 => [dx * c * sc + dz * sn * sc, dy * sc, -dx * sn * sc + dz * c * sc];
          if (i === 1) {
            const pt = k01(f, m.at("अपने", 52) - 4, 12);
            return <group key={i} position={q} scale={0.62}>
              <Person feet={[0, 0, 0]} yaw={yaw} lean={0.02} shirt="#2e86c1" hands={[fw(0.5, 1.45 + 0.08 * pt, -0.1), fw(0.15, 0.95, 0.25)]} />
            </group>;
          }
          const ww = (dx: number, dy: number, dz: number): V3 => { const o = fw(dx, dy, dz); return [q[0] + o[0], q[1] + o[1], q[2] + o[2]]; };
          return <Person key={i} feet={q} yaw={yaw} lean={0.05} shirt={["#c0392b", "", "#e0a526"][i]} hands={[ww(0.18, 0.95, i ? -0.25 : 0.25), ww(0.25, 1.15, i ? 0.22 : -0.22)]} />;
        })}
      </Road>
    </World>
  );
};
export default Share;
