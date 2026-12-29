// Trim: "तो छोटी टंकियाँ थोड़ा पानी लेती-छोड़ती हैं, और पंख इसे बीच समुद्र में थाम लेते हैं।"
// The same cutaway, deep. "छोटी": close on the small trim tanks low inside the tube, under the deck, water sloshing in
// them. "लेती-छोड़ती": a little water is pumped out under the hull while water runs aft between the trim tanks and the
// nose comes up level. "पंख": wide, the bow planes and the cross-shaped stern planes tilt and the boat stops sinking.
// "थाम": the depth gauge needle stops short of its red mark (params.fig.depth), the boat hanging still.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Inrush } from "../../three/daylight/nature";
import { AirLine, boatPt, camPath, Crew, DepthGauge, k01, Kalvari, kick, KV, lerp, SeaWorld, SK, type BoatPose } from "./seaset";

type Params = { fig?: { depth?: string } };

const Trim: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const chh = m.at("छोटी", 9);
  const leti = Math.max(m.at("लेती-छोड़ती", 41), chh + 12);
  const pankh = Math.max(m.at("पंख", 65), leti + 10);
  const thaam = Math.max(m.at("थाम", 105), pankh + 14);
  const level = k01(f, leti, pankh + 10 - leti);
  const hold = k01(f, pankh, thaam - pankh);
  // still sinking, slower and slower, until the planes hold it
  const sinkK = Math.min(f, pankh) + (Math.max(0, Math.min(f, thaam) - pankh)) * 0.5;
  const boat: BoatPose = { dive: 1, deep: 30 + 0.05 * sinkK, pitch: lerp(0.26, 0, level) };
  const g = KV.gauge;
  const tank = boatPt([KV.trimFwd, 1.4, -0.45], boat), gauge = boatPt(g, boat), sailP = boatPt([11.5, 9.2, 0], boat);
  const cam = camPath(f, [
    SK(0, [36, -24, 30], [12, -60, 0], 44),
    SK(chh, [tank[0] + 3.2, tank[1] + 2.0, 5.4], [tank[0] - 0.6, tank[1], tank[2]], 38, 14),
    // the sail with its planes tilting, the cut tube below it: the planes are what hold the boat
    SK(pankh, [sailP[0] + 9, sailP[1] + 1.5, 15], [sailP[0] - 0.5, sailP[1] - 2.2, 0], 40, 18),
    // the gauge on the control-room wall with the tube, the consoles and the crew round it
    SK(thaam, [gauge[0] + 1.2, gauge[1] + 0.9, gauge[2] + 6.6], [gauge[0] - 0.9, gauge[1] - 0.5, gauge[2] + 0.4], 40, 20),
  ], 20, 0, m.end);
  const pump = k01(f, leti, 6) * (1 - k01(f, leti + 34, 10));
  return (
    <SeaWorld f={f} pose={cam} depth={-cam.look[1] + 40}>
      <Kalvari pose={boat} f={f} hit={pankh} cut={1} ballast={1} light={1} trim={lerp(1, -0.5, level)} planes={0.34 * k01(f, pankh, 12) - 0.08 * kick(f, pankh + 10, 16)} bowPlanes={1} prop={t * 3} t={t}>
        <Crew t={t} />
        {/* the trim water running aft along the line between the trim tanks while the nose comes up */}
        <AirLine pts={[[KV.trimFwd - 0.8, 0.95, 0.1], [KV.trimAft + 0.8, 0.95, 0.1]]} t={t} k={k01(f, leti, 6) * (1 - k01(f, pankh + 8, 10))} n={50} speed={9} size={0.3} seed={33} color="#46d8ff" />
        <DepthGauge at={g} label={depth} r={0.42} k={0.7 + 0.2 * k01(f, chh, pankh - chh) - 0.02 * hold} f={f} shake={0.3 * (1 - hold)} />
        <Inrush at={[2.2, 0.15, 0.6]} dir={[0.2, -1, 0.35]} t={(f - leti) / 30} speed={3.2} radius={0.1} k={pump} floorY={-30} murk={0} seed={31} count={140} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Trim;
