// Locked: "Under the slime, the cells are locked edge to edge, so no juice leaks between them."
// From above, through clear gel: the packed cell tops. "locked": gold seals light along every edge. "juice": a drop slides
// to a gap. "between": it hits the seal and bounces back up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, StomachWall } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, WA } from "./props";

const Locked: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const under = m.at("under", 0), locked = m.at("locked", 30), juice = m.at("juice", 70);
  return (
    <BlueStage f={f} dof={0.12} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...WA, gapM: { look: [-0.36, 0.22, 0.3], dir: [0.15, 1, 0.6], d: 1.0 } }, [{ sec: 0, size: "medium", on: "surface" }, { at: "locked", size: "medium", on: "top" }, { at: "juice", size: "medium", on: "gapM" }])} seed="locked" drift={0.003} />
      <Focus at={[-0.36, 0.22, 0.3]} range={1.0} />
      <StomachWall f={f} hit={[locked, juice + 20]} mucus={1 - 0.97 * k01(f, under, 18)} bicarb={0.4 * (1 - k01(f, under, 18))} seal={k01(f, locked, 14)} leak={juice - 4} layers={0.4} />
      <Label3D at={[-0.1, 0.2, 0.1]} offset={[0.25, 0.25, 0.2]} text="SEALED" start={locked + 6} px={60} color="#ffc24a" dot={0.025} />
    </BlueStage>
  );
};
export default Locked;
