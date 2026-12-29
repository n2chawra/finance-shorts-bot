// Payoff: "हर गोते में कलवरी समुद्र पीती और उगलती है, पर अंदर एक बूँद नहीं पहुँचती।"
// Rising through the sea toward the light, the hull cut open, the camera riding up with it. "कलवरी": the boat climbs
// through the blue, bubbles streaming off it. "पीती": close on the bow tank, the sea floods in. "उगलती": and blows out
// again in bubbles. "बूँद": wide, the middle steel tube lit and dry with the sailors at their consoles, the ends wet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirLine, boatPt, Bubbles, camPath, Crew, floodPts, hullR, Inflow, k01, Kalvari, ride, SeaWorld, shift, SK, type BoatPose, type V3 } from "./seaset";

/** a cut edge of the hull from x0 to x1 (model metres), top (+1) or bottom (-1), as points for AirLine */
const edgePts = (x0: number, x1: number, side: 1 | -1, n = 8): V3[] => Array.from({ length: n + 1 }, (_, i) => {
  const x = x0 + ((x1 - x0) * i) / n;
  return [x, 3.1 + side * (hullR(x) - 0.04), 0.06] as V3;
});


const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const kal = m.at("कलवरी", 33);
  const piti = Math.max(m.at("पीती", 49), kal + 8);
  const ugal = Math.max(m.at("उगलती", 65), piti + 8);
  const boond = Math.max(m.at("बूँद", 105), ugal + 16);
  const up = f / Math.max(1, m.end);
  const ref: BoatPose = { dive: 1, deep: 31.4 };
  const boat: BoatPose = { dive: 1, deep: 31.4 - 22 * up * (0.6 + 0.4 * up) };
  const low = boatPt([18, 0, 0], ref), tank = boatPt([26.4, 3.2, 0], ref), mid = boatPt([3, 3.1, 0], ref);
  const cam = ride(camPath(f, [
    SK(0, [low[0] + 16, low[1] - 6, 24], [low[0] + 4, low[1] - 1, 0], 40),
    SK(piti, [tank[0] + 10, tank[1] + 1.5, 17], [tank[0] - 1.5, tank[1] - 0.6, 0], 38, 14),
    SK(boond, [mid[0] + 34, mid[1] + 6, 40], [mid[0] + 11, mid[1] - 0.4, 0], 42, 22),
  ], 20, 0, m.end), shift(ref, boat));
  // the quick replay at the bow: the sea in on "पीती", out on "उगलती"
  const drink = k01(f, piti, 10) * (1 - k01(f, ugal, 12));
  return (
    <SeaWorld f={f} pose={cam} depth={Math.max(6, -cam.look[1])}>
      <Kalvari pose={boat} f={f} hit={ugal} cut={1} ballast={0.25 + 0.7 * drink} blow={k01(f, ugal, 6) * (1 - k01(f, ugal + 30, 10))} light={1 + 0.3 * k01(f, boond, 10)} prop={t * 3} t={t}>
        <Crew t={t} walk={k01(f, boond, m.end - boond)} />
        {/* "बूँद": the dry steel tube traced warm, the wet end tanks traced blue: in the middle not one drop */}
        {([[4, 21.4, 1, 0], [4, 21.4, -1, 0], [4, -13.9, 1, 0], [4, -13.9, -1, 0], [21.6, 31.4, 1, 1], [21.6, 31.4, -1, 1], [-14.1, -26.8, 1, 1], [-14.1, -26.8, -1, 1]] as [number, number, 1 | -1, number][]).map(([a, b, s, wet], i) => (
          <AirLine key={i} pts={edgePts(a, b, s)} t={(f - boond) / 30} k={k01(f, boond - 2, 8)} n={wet ? 18 : 30} speed={8} size={0.3} seed={110 + i} color={wet ? "#46d8ff" : "#ffb04c"} />
        ))}
        <Bubbles from={floodPts()} t={t + 2} dur={20} push={[0, -1.2, 0]} rise={1.5} rate={4} size={0.12} seed={51} top={40} max={400} />
        {/* "पीती": the sea streams in through the bow tank's holes; "उगलती": it is blown out again in bubbles */}
        <Inflow to={floodPts().filter((q) => q[0] > 0 && q[2] > 0)} t={t} k={drink * (1 - k01(f, ugal - 4, 6))} reach={2.6} seed={53} n={200} water />
        <Bubbles from={floodPts().filter((q) => q[0] > 0)} t={(f - ugal) / 30} dur={1.6} push={[0, -2.6, 0]} rise={1.9} rate={12} size={0.12} seed={52} top={40} max={360} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Payoff;
