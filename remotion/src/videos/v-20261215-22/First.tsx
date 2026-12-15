// First: "In {fact3}, they caught one on SpaceX's very first try. So how do two arms hold a whole rocket?"
// Close on the arms round the booster's top, the year sign beside them (close on "catch"): "In": the sign writes on;
// "they": the arms swing in; "caught": they clamp shut, the booster jolting down onto them; "very": the sign flashes;
// "first": the camera glides back to the whole tower and booster (medium on "pad") and parks; "try": steam drifts off
// the engines; "arms": the arms light; "hold": they flex under the weight; "whole": the whole booster lights base to top.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, type CamAnchor } from "../../three/index";
import { ARM_Y, glideKeys, HANG, IllTag, k01, pulse, Pad, Steam } from "./props";

type Params = { fig?: { year?: string } };
const SIGN: [number, number, number] = [4.2, ARM_Y - 3.6, -1.6];

const First: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const inW = m.at("in", 0);
  const they = m.at("they", 4);
  const caught = m.at("caught", 6);
  const very = m.at("very", 20);
  const tr = m.at("try", 32);
  const arms = m.at("arms", 60);
  const hold = m.at("hold", 58);
  const whole = m.at("whole", 66);
  const rocket = m.at("rocket", 72);
  const close = 0.6 + 0.4 * k01(f, they, Math.max(10, caught - they + 6));
  const drop = k01(f, caught + 4, 8, (t) => t * t);
  const flex = 0.1 * pulse(f, hold + 6, 10);
  const A: Record<string, CamAnchor> = {
    catch: { look: [0.4, ARM_Y - 2.5, 0], dir: [-0.35, -0.45, 1], d: 30 },
    pad: { look: [-0.4, 15, 0], dir: [0.6, 0.12, 1], d: 37 },
  };
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[0, HANG + 0.5 * (1 - drop) - flex, 0]} armY={ARM_Y - flex} close={close} pins={pulse(f, caught + 8, 14)} armLit={pulse(f, arms + 4, 14)} boosterLit={pulse(f, whole + 6, 18) + 0.6 * pulse(f, rocket + 4, 12)} hit={[caught + 10, rocket]} towerHit={[caught + 10, hold]} overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 60)} seed="v1522-first" />
        <Focus at={[0, 17, 0]} range={16} />
        <Steam f={f} from={tr} y={HANG - 0.6} />
        {fig.year && <FigLabel3D fig={fig.year} caption="first try" at={SIGN} start={inW} count={0} px={112} color={f >= very ? TECH.amber : TECH.cyan} />}
      </Pad>
    </Freeze>
  );
};
export default First;
