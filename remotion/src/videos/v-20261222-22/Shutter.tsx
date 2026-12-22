// Shutter: "The shutter opens: two curtains race across the sensor, one uncovering it, the next covering it again, built
// to do it {fact3} times."
// Mirrors up. "shutter": the shutter and the sensor behind it lift out of the cut and turn face on. "curtains": the
// first curtain lights cyan, the second amber. "race" (close): the first curtain drops, a slit of light racing down the
// sensor. "uncovering": the sensor glows where the light paints it. "covering" (medium): the second curtain follows and
// covers it. The sensor shows the picture being taken (a sprinter) wherever the curtains have uncovered it.
// "built": the curtains flick through cycle after cycle. "times": the rating lands on a plate on the frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, FigLabel3D, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, cycle, DslrStage, IllTag, k01 } from "./props";

/** This beat's anchors: the shutter pulled out, near enough at medium that the whole frame and its labels fill it. */
const HA = { ...A, shutter: { ...A.shutter!, look: dslrPt(14, 6, 58), d: 13 } };

type Params = { fig?: { cycles?: string } };

const Shutter: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const shutter = m.at("shutter", 14);
  const curtains = m.at("curtains", 57);
  const race = m.at("race", 70);
  const uncovering = m.at("uncovering", 120);
  const covering = m.at("covering", 155);
  const built = m.at("built", 189);
  const times = m.at("times", 241);
  const c = cycle(f, built, 12);
  const busy = f >= built;
  const first = busy ? c.first : k01(f, race, 44);
  const second = busy ? c.second : k01(f, covering, 26);
  const expose = busy ? c.expose : first > 0.02 && second < 0.98 ? 1 : 0;
  return (
    <DslrStage f={f} hit={[shutter, race, times]} overlay={<IllTag />}
      cam={{
        mirror: 1, pull: k01(f, shutter, 20), first, second, expose,
        curtainLit: 0.75 * k01(f, curtains, 8), sensorLit: 0.08, back: 0.6,
        // the photo itself appears on the sensor as the first curtain uncovers it, the second covers it again
        sensorImage: k01(f, race, 10), run: 0.55,
        topAsk: true, topBars: 0.3,
      }}>
      <Camera3D keys={camKeys(p, HA)} seed="v2222-shutter" />
      <Focus at={A.shutter!.look} range={8} />
      <Label3D at={dslrPt(24, 22, 70)} offset={[0.5, 0.6, 0.2]} text="FIRST CURTAIN" start={curtains} end={covering} px={50} color={TECH.cyan} />
      <Label3D at={dslrPt(24, 26, 70)} offset={[0.5, 0.6, 0.2]} text="SECOND CURTAIN" start={covering} end={built + 10} px={50} color={TECH.amber} />
      <Label3D at={dslrPt(18, -10, 70)} offset={[0.6, -0.8, 0.2]} text="IMAGE SENSOR" start={uncovering} end={built + 10} px={50} color={TECH.white} />
      {fig.cycles && <FigLabel3D fig={fig.cycles} caption="shots it's built for" at={dslrPt(22, 34, 72)} start={times} count={18} px={100} color={TECH.amber} />}
    </DslrStage>
  );
};
export default Shutter;
