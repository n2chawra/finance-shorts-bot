// Tanks: "पर दोनों सिरों पर, पतली खाल के नीचे, हवा भरी टंकियाँ।"
// The same cutaway, carried on from the crew tube. "सिरों": the camera glides past the forward bulkhead into the bow,
// beyond the steel tube. "पतली": close on the thin light hull's red cut edge beside the thick pressure hull wall.
// "टंकियाँ": pulling back along the boat, the bow and stern tanks fill with a pale shimmer of air, the sea held off at
// their open bottoms.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirFill, AirLine, boatPt, camPath, Crew, hullR, k01, Kalvari, SeaWorld, SK, type BoatPose, type V3 } from "./seaset";

/** a cut edge of the hull from x0 to x1 (model metres), top (+1) or bottom (-1), as points for AirLine */
const edgePts = (x0: number, x1: number, side: 1 | -1, n = 8): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const x = x0 + ((x1 - x0) * i) / n;
  return [x, 3.1 + side * (hullR(x) - 0.04), 0.06] as V3;
});


const Tanks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const siron = m.at("सिरों", 17);
  const patli = Math.max(m.at("पतली", 33), siron + 10);
  const tanki = Math.max(m.at("टंकियाँ", 81), patli + 14);
  // a cutaway just under the surface, the tanks still full of air (the diagram before the dive)
  const boat: BoatPose = { dive: 1, deep: 1 };
  const P = (q: [number, number, number]) => boatPt(q, boat);
  const room = P([6, 3.0, -0.6]), bow = P([25.5, 3.0, 0]), edge = P([27.4, 5.9, 0.2]);
  const cam = camPath(f, [
    SK(0, [room[0] + 2.5, room[1] + 1.6, 11.5], room, 40),
    // past the bulkhead into the bow: the dished end of the steel tube and the tank beyond it, whole in frame
    SK(siron, [bow[0] + 8, bow[1] + 3, 21], [bow[0] - 2.5, bow[1] - 0.4, 0], 40, 16),
    // the two walls side by side: the thick red-cut steel and the thin skin over the tank (pulled back to read)
    SK(patli, [bow[0] + 10, bow[1] + 3.5, 25], [bow[0] - 0.5, bow[1] - 0.4, 0], 38, 14),
    SK(tanki, [60, -5, 31], [9, -11, 0], 40, 22),
  ], 20, 0, m.end);
  const air = k01(f, patli + 6, 14);
  return (
    <SeaWorld f={f} pose={cam} depth={8}>
      <Kalvari pose={boat} f={f} hit={tanki} cut={1} light={1} t={t}>
        <Crew t={t} walk={1} />
        {/* "पतली": light runs along the thin skin's cut edges over the bow and stern tanks */}
        {([[21.6, 31.4, 1], [21.6, 31.4, -1], [-14.1, -26.8, 1], [-14.1, -26.8, -1]] as [number, number, 1 | -1][]).map(([a, b, s], i) => (
          <AirLine key={i} pts={edgePts(a, b, s)} t={(f - patli) / 30} k={k01(f, patli - 2, 8) * (1 - k01(f, tanki + 6, 14))} n={22} speed={7} size={0.24} seed={80 + i} color="#ff8a4c" />
        ))}
        <AirFill x0={21.5} x1={31.7} k={air} t={t} seed={1} bright={1} />
        <AirFill x0={-27.2} x1={-14} k={air} t={t} seed={2} bright={1} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Tanks;
