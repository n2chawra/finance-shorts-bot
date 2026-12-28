// Ask: "So halfway through the swing, what holds it up?"
// Close beside the right pod in the air, mid-conversion. "halfway": the nacelles stop halfway over, rotors at a
// slant; "swing": a "?" lands between the slanted rotor and the wing; "holds": the camera eases back to the whole
// aircraft; "up": a weight arrow drops from the cabin and the Osprey sags a little.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, TECH } from "../../three/index";
import { anchors, Arrow, Ask as Q, Dusk3D, k01, keys, onPod, shot, TipArc, travelled } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const halfway = m.at("halfway", 6);
  const swing = m.at("swing", 22);
  const holds = m.at("holds", 34);
  const up = m.at("up", 46);
  const tilt = keys(f, [[0, 64], [halfway + 6, 42], [halfway + 14, 46]], Easing.out(Easing.cubic));
  const travel = travelled(f, () => 1.1);
  const A = anchors(45);
  const sag = -0.7 * k01(f, up - 2, 10, Easing.out(Easing.back(2)));
  const qAt = onPod(1, tilt, 1.4);
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -40, travel }} att={{ dy: sag, roll: 0.02 * Math.sin(f / 13) }} bob={0.04}
      jet={{ tilt, gear: 0 }} hit={[halfway, up]}>
      {/* the whole aircraft mid-swing from the start, a little closer; one ease back on "holds" */}
      <Camera3D keys={[shot(A.whole!, 0, 0.72, { lift: 1 }), shot(A.whole!, holds - 2, 0.7, { lift: 1 }), shot(A.whole!, holds + 32, 0.92, { lift: 1 })]} seed="v2822-ask" />
      <Focus at={A.whole!.look} range={18} />
      <Q at={[qAt[0] + 1.6, qAt[1] + 1.2 + 0.12 * Math.sin(f / 7), qAt[2] - 1.2]} start={swing} px={150} />
      {/* "halfway": the painted arc on the wingtip shows the needle stopped halfway between the sky and straight ahead */}
      <TipArc k={k01(f, halfway - 4, 10)} swept needle={tilt} sky={0.6 * k01(f, halfway, 8)} ahead={0.6 * k01(f, halfway, 8)} />
      <Arrow from={[0.4, 0.8 + sag, 1.4]} dir={[0, -1, 0]} len={6.5 * k01(f, up - 2, 10)} color="#ff6a4a" r={0.24} />
    </Dusk3D>
  );
};
export default Ask;
