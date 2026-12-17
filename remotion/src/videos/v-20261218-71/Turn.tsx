// Turn: "पर इसी वजह से, ये इंजन खड़े-खड़े चालू ही नहीं होता।"
// Cut to the hangar: the same missile, cut open, lies still on the yellow test stand, its intake toward us, a few blue
// air beads hanging at its mouth and going nowhere. "इंजन": the camera eases in and the fuel ring sprays a puff into
// the still duct. "खड़े-खड़े": a weak spark flickers in the chamber. "चालू": the spark dies and a grey wisp of smoke
// drifts out of the front: nothing starts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrahMos, Glow, Plume } from "../../three/daylight/brahmos";
import { aim, follow, HangarWorld, k01 } from "./props";

const X0 = -3.3, Y0 = 1.62;
const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("वजह", 20);
  const eng = m.at("इंजन", 43);
  const still = m.at("खड़े-खड़े", 51);
  const start = m.at("चालू", 69);
  // the whole missile on its stand on a diagonal (nose lower right), then in on the chamber, then on the mouth
  const pose = follow(f, [
    { at: 0, pose: aim([X0 + 3.5, Y0 + 0.2, 0], 12.5, [0.5, 0.42, 0.76], 42) },
    { at: eng - 4, pose: aim([X0 + 3.4, Y0, 0], 6.2, [0.42, 0.46, 0.78], 40) },
    { at: start - 2, pose: aim([X0 + 6.6, Y0, 0], 5.6, [0.62, 0.36, 0.7], 40) },
  ], 36);
  const fuel = k01(f, eng, 6) * (1 - k01(f, eng + 26, 10));
  const spark = f >= still && f < start + 8 ? (0.08 + 0.3 * Math.abs(Math.sin(f * 2.7)) * (Math.sin(f * 0.9) > 0 ? 1 : 0.2)) * (1 - k01(f, start, 8)) : 0;
  const mouth = X0 + 7.3;
  return (
    <HangarWorld f={f} pose={pose} stand={5} focus={f >= eng - 4 && f < start - 2 ? [X0 + 3.4, Y0, 0] : f >= start - 2 ? [X0 + 6.6, Y0, 0] : null}>
      <group position={[X0, Y0, 0]}>
        <BrahMos t={f} booster={false} open={1} fuel={fuel} still={0.8} beads={k01(f, why, 10)} beadSize={0.9} hit={start} />
        {/* a weak spark in the chamber: a small flicker, nothing catches */}
        <Glow at={[2.6, 0, 0.05]} s={0.7 * spark} color="#ffcf6a" o={0.95} />
      </group>
      <Plume f={f} k={1} emit={(g) => (g >= start + 2 && g < start + 30 ? [mouth, Y0 + 0.05, 0] : null)} n={22} life={60} r0={0.22} grow={0.035} drift={[0.016, 0.016, 0.006]} color="#66625d" seed="tnw" o={0.9} />
    </HangarWorld>
  );
};
export default Turn;
