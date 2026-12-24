// Cost: "But every puff is air the lift nozzles never get, so each one costs the hovering jet a little lift."
// Over the pad, the jet's skin x-rayed at first. "puff" (medium on the engine): a glowing stream leaves the engine for the
// ducts; "nozzles" (wide): the four lift columns dim a shade; "never": the air runs on out along the pipes; "each": the right wingtip valve rings; at "costs" the skin turns solid and (close) a white puff
// flicks from the right wingtip; "hovering": the whole jet sinks a hand's width; "lift" (medium): the columns thin, the
// dust settles under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, Desert3D, DESERT, IllTag, k01, pt } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "hero"}, {at: "costs", size: "medium", on: "wingTop"}, {at: "lift", size: "medium", on: "front"}];

const Cost: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const puff = m.at("puff", 4);
  const noz = m.at("nozzles", 24);
  const never = m.at("never", 30);
  const each = m.at("each", 40);
  const costs = m.at("costs", 46);
  const hov = m.at("hovering", 60);
  const lift = m.at("lift", 76);
  const see = 1 - k01(f, costs, 14);
  const d = 0.3 + 0.7 * k01(f, never, 20);
  const jets = 1 - 0.35 * k01(f, noz, 10) - 0.3 * k01(f, lift, 12);
  return (
    <Desert3D f={f} hit={[puff, costs, hov]} overlay={<IllTag />} sand={0.6 - 0.45 * k01(f, lift, 16)}
      att={{ dy: -0.45 * k01(f, hov, 18, (t) => 1 - Math.pow(1 - t, 2)) }}
      jet={{ see, valve: 1, air: k01(f, puff, 8) * see, bleed: k01(f, puff, 8), ducts: { nose: d, tail: d, wingR: d, wingL: d }, engineLit: 0.5 * see,
        jets, puffSize: 2.2, spin: f * 0.4, puff: { wingR: k01(f, costs, 4) * (1 - k01(f, lift, 14)) }, valveRing: { wingR: k01(f, each, 6) } }}>
      <Camera3D keys={camKeys(p, DESERT, CAM)} seed="v2421-cost" />
      <Focus at={pt("centre")} range={16} />
    </Desert3D>
  );
};
export default Cost;
