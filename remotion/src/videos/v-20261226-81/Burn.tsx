// Burn: "Still, slime wears thin and cells get burned, every single day. So how does the wall survive?"
// "wears": the gel sinks thin over one spot. "burned": acid gets through and the cells there darken. "day": more drops,
// the patch spreading. "survive": the camera pulls back to the whole block, the dark patch on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, StomachWall, WALL } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01 } from "./props";
import { WA } from "./props";

const Burn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wears = m.at("wears", 10), burned = m.at("burned", 40), day = m.at("day", 70);
  return (
    <BlueStage f={f} dof={0.12} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...WA, burnTop: { look: [WALL.spot[0], 0.2, WALL.spot[2]], dir: [-0.5, 1, 0.45], d: 1.5 } }, [{ sec: 0, size: "medium", on: "surface" }, { at: "burned", size: "medium", on: "burnTop" }, { at: "survive", size: "wide", on: "wall" }])} seed="burn" drift={0.003} />
      <Focus at={[WALL.spot[0], 0.2, WALL.spot[2]]} range={1.4} />
      <StomachWall f={f} hit={[burned, day]} mucus={1} bicarb={0.8} thin={k01(f, wears, 20)} rain={0.6 + 0.4 * k01(f, burned - 10, 10)} cancel={1} burn={0.65 * k01(f, burned, 14) + 0.35 * k01(f, day, 20)} scale={[1, 1, 1]} layers={1} />
    </BlueStage>
  );
};
export default Burn;
