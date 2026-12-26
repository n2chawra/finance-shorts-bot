// Dive: "That wall sits in it all day without melting, and the trick is not that it's tough."
// "That": the stomach squeezes, its wave running down. "wall": the camera dives at one patch of lining. "melting": acid
// washes over it; it stays glossy. "trick": the STOMACH LINING badge, the patch glows. "tough": the wall flexes soft.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlassStomach, STOMACH } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, pulse, STA, WhereBadge } from "./props";

type V = [number, number, number];
const DA = {
  ...STA,
  /** where the hook left off: the wall the acid splashes */
  wall: { look: [STOMACH.splash[0] + 0.05, STOMACH.splash[1] - 0.05, STOMACH.splash[2]] as V, dir: [0.18, 0.12, 1] as V, d: 1.7 },
  bag: { look: [0.06, -0.02, -0.05] as V, dir: [0.16, 0.12, 1] as V, d: 2.6 },
  folds: { look: [STOMACH.patch[0] + 0.03, STOMACH.patch[1] - 0.08, STOMACH.patch[2]] as V, dir: [0.26, 0.16, 1] as V, d: 1.5 },
  near: { look: [STOMACH.patch[0] + 0.02, STOMACH.patch[1] - 0.06, STOMACH.patch[2]] as V, dir: [0.42, 0.2, 1] as V, d: 1.35 },
};

const Dive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const that = m.at("that", 0), melting = m.at("melting", 40), trick = m.at("trick", 70), tough = m.at("tough", 100);
  return (
    <BlueStage f={f} dof={0.12} overlay={<><IllTag /><WhereBadge text="STOMACH LINING" o={k01(f, trick, 10)} /></>}>
      <Camera3D keys={camKeys(p, DA, [{ sec: 0, size: "medium", on: "wall" }, { at: "that", size: "medium", on: "bag" }, { at: "melting", size: "medium", on: "folds", move: "dive" }, { at: "trick", size: "medium", on: "near", move: "orbit" }])} seed="dive" drift={0.004} />
      <Focus at={STOMACH.patch} range={1.0} />
      <GlassStomach f={f} hit={[that, melting, tough, tough + 14]} open={1} churn={0.6 + 0.4 * k01(f, that, 10) + 1.2 * pulse(f, tough + 8, 16)} acid={1} splash={f < tough ? melting - 3 : tough + 4} lit={0.2 + 0.6 * k01(f, trick, 12)} />
    </BlueStage>
  );
};
export default Dive;
