// Ahead: "Only the engines on its tips swing, through {fact1} degrees, from the sky to straight ahead."
// Close on the right wingtip from outboard, a protractor arc painted round the pivot. "engines": the right nacelle,
// pointing at the sky, fills the frame (its rotor spinning); "tips": the whole pod, rotor and all, starts to turn on
// its pivot; "swing": it swings down through the arc, the needle riding it and the swept arc lighting; "degrees": the
// needle stops at the ahead end and the arc's figure counts up on the paint; "sky": the arc's sky end glows; "ahead":
// the ahead end glows and the camera eases out to the pod with its rotor turning like a propeller.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, OSP, TECH } from "../../three/index";
import { anchors, Dusk3D, k01, keys, shot, TipArc, travelled } from "./props";

type Params = { fig?: { tilt?: string } };

const Ahead: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig?.tilt ?? "";
  const engines = m.at("engines", 8);
  const tips = m.at("tips", 22);
  const swing = m.at("swing", 30);
  const degrees = m.at("degrees", 62);
  const sky = m.at("sky", 80);
  const ahead = m.at("ahead", 104);
  const tilt = keys(f, [[tips - 2, 97], [tips + 8, 92], [swing, 90], [degrees - 2, 0]], Easing.inOut(Easing.sin));
  const travel = travelled(f, () => 0.6);
  const A = anchors(90);
  const p0 = OSP.pivot;
  const figA = (48 * Math.PI) / 180;
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -45, travel }} bob={0.03}
      jet={{ tilt, gear: 0, ringR: 0.25 * k01(f, engines, 10), ringColor: TECH.cyan }} hit={[engines, tips, degrees]}
      overlay={<SourceLine p={p} />}>
      {/* the whole pod with its rotor and the wingtip in frame from the start (never cut at two edges); one slow ease
          onto the painted arc on "degrees", held to the end */}
      <Camera3D keys={[shot(A.pivot!, 0, 1.15), shot(A.pivot!, degrees - 2, 1.12), shot(A.arc!, degrees + 36, 1.15)]} seed="v2822-ahead" />
      <Focus at={A.pivot!.look} range={6} />
      <TipArc k={k01(f, engines - 4, 10)} swept={f >= swing - 2} needle={tilt} sky={k01(f, sky - 2, 8)} ahead={k01(f, ahead - 2, 8)} />
      <FigLabel3D fig={fig} caption="DEGREES" at={[p0[0] + Math.cos(figA) * 5.9, p0[1] + Math.sin(figA) * 5.9, p0[2] + 0.9]} start={degrees} count={18} px={110} color={TECH.amber} />
    </Dusk3D>
  );
};
export default Ahead;
