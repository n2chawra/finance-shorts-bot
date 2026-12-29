// Flood: "तभी नीचे के छेदों से समुद्र उसकी जगह भर देता है।"
// The same spot, the camera dropping from the casing under the waterline to the bow tank as the hull opens (studied
// rule cutaway-fluid-visualization: the outer shell cut away, the water inside solid). "छेदों": sea rushes up in through
// the flood openings at the tank's bottom. "समुद्र": the water climbs up the bow and stern tanks as the last air goes
// out at the top. "भर": the tanks brim and the heavy boat starts sinking, nothing to stop it (turn).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { AirFill, camPath, floodPts, Inflow, k01, Kalvari, KV, SeaWorld, SK, type BoatPose } from "./seaset";
import { motion } from "../../flat/kit";
import { Inrush } from "../../three/daylight/nature";

const Flood: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const chh = m.at("छेदों", 25);
  const sam = Math.max(m.at("समुद्र", 41), chh + 8);
  const bhar = Math.max(m.at("भर", 65), sam + 12);
  const fill = k01(f, chh - 4, bhar + 4 - chh);
  const boat: BoatPose = { dive: 0.02 + 0.08 * k01(f, bhar, m.end - bhar) };
  const cam = camPath(f, [
    SK(0, [58, 20, 31], [11, 2.5, 0], 42),
    // under the waterline, the whole bow tank cut open in frame: its flood holes below, its vents above
    SK(4, [48, -6.5, 24], [25, -3.6, 0], 40, Math.max(12, chh - 2)),
    SK(chh, [41, -6, 15], [26.5, -3.8, 0], 38, 12),
    // the sea brims in both tanks and the boat settles: pulled back bow-on so the full tanks and the dry tube read
    SK(bhar, [55, -5, 29], [14, -3.4, 0], 40, 20),
  ], 20, 0, m.end);
  const holes = floodPts();
  const far = holes.filter((q) => q[2] < 0 && q[0] > 0);
  const jets = 1 - k01(f, bhar, 12);
  return (
    <SeaWorld f={f} pose={cam} depth={6}>
      <Kalvari pose={boat} f={f} hit={chh} cut={k01(f, 0, 18)} vents={1 - k01(f, bhar + 8, 10)} ballast={fill} light={1} t={t}>
        <Inflow to={holes.filter((q) => q[2] > 0)} t={t} k={k01(f, chh - 6, 6) * jets} reach={2.6} seed={11} n={240} water />
        {far.slice(0, 4).map((q, i) => (
          <Inrush key={i} at={[q[0], q[1] + 0.25, q[2] * 0.6]} dir={[0, 1, 0.15]} t={(f - chh) / 30} speed={3.4} radius={0.12} k={k01(f, chh, 4) * jets} floorY={q[1] - 0.2} murk={0.1} seed={20 + i} count={120} />
        ))}
        <AirFill x0={21.5} x1={31.7} k={1 - fill} t={t} out={k01(f, sam, bhar - sam)} vent={KV.vents[1]} seed={1} />
        <AirFill x0={-27.2} x1={-14} k={1 - fill} t={t} out={k01(f, sam, bhar - sam)} vent={KV.vents[2]} seed={2} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Flood;
