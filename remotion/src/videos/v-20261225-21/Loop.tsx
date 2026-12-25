// Loop: "It's the reason Big Boy bends in the middle."
// High above the golden-hour curve again, on the opening run's line. "reason": the camera rises over the engine as it
// rolls into the bend. "Boy": smoke streams back over the tender. "bends" (close on the middle): the front engine
// reaches the curve and swings out from under the boiler, its wheels lighting amber. "middle": it settles on the hook's
// first framing, the front wheel set swung out: the last frame leads into the first.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { aerial, camKeys, CurveStage, IllTag, k01, openRun, place, V } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const run = openRun(p);
  const boy = m.at("bigboy", 20);
  const bends = m.at("bends", 36);
  // the last frame + 1 is the hook's frame 0 (s = 2 on the same line)
  const s = 2 + V * (f - m.end);
  const pl = place(s, run.r);
  const full = place(2, run.r).swing;
  const A: Record<string, CamAnchor> = { ...aerial(full), heroLow: { look: [-3, 1.5, 0.4], dir: [-0.8, 0.6, 0.3], d: 50 } };
  return (
    <CurveStage hit={[bends]} f={f} pl={pl} r={run.r} mood="gold"
      loco={{ smoke: 0.9 + 0.3 * k01(f, boy, 10), highlight: f >= bends ? ["frontDrivers", "leadTruck"] : [], hot: 0.6 * k01(f, bends, 10) }}
      overlay={<IllTag curve />}>
      <Camera3D keys={camKeys(p, A)} seed="v2521-loop" />
      <Focus at={f < bends ? [2, 2, 0] : [8.5, 1.5, 0]} range={30} />
    </CurveStage>
  );
};
export default Loop;
