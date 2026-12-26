// Throw: "So your stomach doesn't try to last. It throws its surface away." (the turn)
// "stomach": the cells shiver in the acid. "last": the dark worn cells loosen. "throws": old cells peel off the top and
// tumble up into the acid. "away": fresh pink cells show where they were; the camera wide on the block.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, StomachWall, WALL } from "../../three/index";
import { BlueStage, camKeys, Flash, IllTag, k01 } from "./props";
import { WA } from "./props";

const Throw: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const last = m.at("last", 30), throws = m.at("throws", 60), away = m.at("away", 90);
  const shiver = f < throws ? 0.4 * k01(f, last, 10) : 0;
  return (
    <BlueStage f={f} dof={0.12} overlay={<><IllTag /><Flash f={f} at={throws} w={6} o={0.2} /></>}>
      <Camera3D keys={camKeys(p, WA, [{ sec: 0, size: "wide", on: "wall" }, { at: "last", size: "medium", on: "spot" }, { at: "away", size: "medium", on: "spot", move: "orbit" }])} seed="throw" drift={0.003} />
      <Focus at={[0, 0.25, 0.2]} range={2} />
      <group position={[0.01 * shiver * Math.sin(f * 1.7), 0, 0]}>
        <StomachWall f={f} hit={[last, throws]} mucus={0.6} bicarb={0.5} burn={1} renew={0.02 + 0.98 * k01(f, throws - 4, 44)} rain={0.4} cancel={1} layers={1} />
      </group>
      <Label3D at={[WALL.spot[0] - 0.15, 0.3, WALL.spot[2] + 0.1]} offset={[0.2, 0.35, 0.2]} text="NEW CELLS" start={away} px={60} color="#ffb4c2" dot={0.03} />
    </BlueStage>
  );
};
export default Throw;
