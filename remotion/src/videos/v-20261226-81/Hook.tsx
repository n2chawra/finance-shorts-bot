// Hook: "Stomach acid breaks down meat, and your stomach is meat too."
// Frame 0: close inside the cut-open stomach, acid already surging up its pink folded back wall and splashing. "Stomach":
// the splash. "acid": ACID writes on over the pool. "meat": the camera eases back, the lump of meat crumbling in the acid.
// "wall": back close on the wall, which glows and stays whole; STOMACH WALL writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlassStomach, Label3D, STOMACH } from "../../three/index";
import { BlueStage, camKeys, Flash, IllTag, k01, pulse, STA } from "./props";

/** the hook's own framings: the whole cut-open bag (a stomach at a glance), the meat in the pool, the wall it splashes */
const HA = {
  ...STA,
  bag: { look: [0.02, -0.04, -0.05] as [number, number, number], dir: [0.16, 0.14, 1] as [number, number, number], d: 2.5 },
  meat: { look: [STOMACH.food[0] + 0.02, STOMACH.food[1] + 0.03, STOMACH.food[2]] as [number, number, number], dir: [0.12, 0.2, 1] as [number, number, number], d: 1.15 },
  wall: { look: [STOMACH.splash[0] + 0.05, STOMACH.splash[1] - 0.05, STOMACH.splash[2]] as [number, number, number], dir: [0.18, 0.12, 1] as [number, number, number], d: 1.7 },
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stomach = m.at("stomach", 0), acid = m.at("acid", 10), meat = m.at("meat", 30), wall = m.at("too", 60);
  // splashes at frame 0, again on "stomach" and on "too": the acid is always surging
  const splash = f < Math.max(stomach, 24) ? -4 : f < wall ? Math.max(stomach, 24) - 2 : wall - 2;
  return (
    <BlueStage f={f} dof={0.15} overlay={<><IllTag /><Flash f={f} at={wall} w={6} o={0.25} /></>}>
      <Camera3D keys={camKeys(p, HA, [{ sec: 0, size: "medium", on: "bag" }, { at: "meat", size: "medium", on: "meat" }, { at: "too", size: "medium", on: "wall" }])} seed="hook" drift={0.004} />
      <Focus at={f >= meat && f < wall ? STOMACH.food : STOMACH.splash} range={1.2} />
      <GlassStomach f={f} hit={[stomach, wall]} open={1} churn={1} acid={1} splash={splash} lit={0.25 + 0.6 * pulse(f, wall + 6, 14)} food={0.1 + 0.8 * k01(f, meat, 45)} />
      <Label3D at={[-0.05, -0.25, 0.0]} offset={[-0.15, 0.25, 0.25]} text="ACID" start={acid} end={wall - 4} px={64} color="#e9ff7a" dot={0.02} align="right" />
      <Label3D at={STOMACH.splash} offset={[0.18, 0.2, 0.2]} text="STOMACH WALL" start={wall} px={64} color="#ffb3ba" dot={0.02} />
    </BlueStage>
  );
};
export default Hook;
