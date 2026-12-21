// Hook: "राजस्थान कभी एक नहीं, कई राजाओं का था।" Frame 0: Rajasthan in one colour on India's official map, a crown on every
// princely capital. "राजस्थान" traces the state and pins its name; on "एक" it lifts and flashes as one solid piece; on "कई"
// it cracks into its many kingdoms (borders drawing out from the middle, each patch brushing in its own colour) as the
// camera pushes in and every crown grows; on "राजाओं" the crowns hop in a wave from west to east.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { StateTag } from "../../flat/india";
import { At, C, CROWN_S, Crown, HEART, KCOL, MapBeat, Patchwork, RAJ, RIYASAT, mix, raj } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const r = m.at("raj", 12), e = m.at("ek", 39), k = m.at("kai", 58), rj = m.at("raja", 65);
  const lf = 0.3 + 0.7 * m.pulse(e + 6, 14);
  const dist = (i: number) => Math.hypot(RIYASAT[i]!.at[0] - HEART[0], RIYASAT[i]!.at[1] - HEART[1]);
  return (
    <MapBeat p={p} approx={(m) => m.lerp([m.at("kai", 40), m.at("kai", 40) + 8], [0, 1])} keys={[[0, C.raj], ["kai", { c: [74.1, 26.4], ppd: 138 }, 30]]}
      states={() => ({ Rajasthan: raj({ trace: m.lerp([r, r + 26], [0, 1]) * (1 - m.lerp([k, k + 10], [0, 1])), lift: lf, k: 1 }) })}>
      {() => (
        <g>
          <Patchwork dy={-lf * 16} fx={(i) => {
            const c = k - 2 + dist(i) * 4;
            return { fill: mix(RAJ, KCOL[i]!, m.lerp([c, c + 10], [0, 1])), edge: m.lerp([c - 2, c], [0, 1]), draw: m.lerp([c - 2, c + 12], [0, 1]),
              flash: m.pulse(e + 4, 8), lift: 0.5 * m.pulse(c + 8, 10) };
          }} />
          {RIYASAT.map((rs, i) => (
            <At key={rs.n} at={rs.at}>{(x, y) => (
              <Crown x={x} y={y - lf * 16} s={CROWN_S[i]! * (1.25 + 0.4 * m.lerp([k + dist(i) * 4, k + dist(i) * 4 + 12], [0, 1]))} k={1} seed={i}
                hop={rj + Math.round((rs.at[0] - 69.5) * 3)} hit={rj + Math.round((rs.at[0] - 69.5) * 3)} glow={m.pulse(k + 6 + dist(i) * 4, 10)} />
            )}</At>
          ))}
          <StateTag state="Rajasthan" text="राजस्थान" at={[73.6, 29.4]} k={m.pop(r)} size={64} />
        </g>
      )}
    </MapBeat>
  );
};
export default Hook;
