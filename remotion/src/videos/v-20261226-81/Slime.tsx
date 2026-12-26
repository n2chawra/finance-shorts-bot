// Slime: "That should start on the wall itself. So what stops it? Slime."
// Bare surface cells, acid drops falling at them. "wall": the camera drops close, a drop nearly touching. "stops": the
// drops hang a hair above the cells. "Slime": a clear blue gel pours over the cells and catches them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, StomachWall } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, WA } from "./props";

const Slime: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const start = m.at("start", 6), stops = m.at("stops", 60), slime = m.at("slime", 90);
  // the drops slow almost to a stop on "stops", then fall on into the gel
  const hang = f < stops ? f : f < slime ? stops + 0.15 * (f - stops) : stops + 0.15 * (slime - stops) + (f - slime);
  return (
    <BlueStage f={f} dof={0.12} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...WA, low: { look: [-0.3, 0.25, 0.3], dir: [1, 0.2, 0.5], d: 1.5 } }, [{ sec: 0, size: "medium", on: "low" }, { at: "wall", size: "close", on: "low" }, { at: "slime", size: "medium", on: "surface" }])} seed="slime" drift={0.003} />
      <Focus at={[-0.4, 0.25, 0.3]} range={1.2} />
      <StomachWall f={hang} hit={[stops, slime]} mucus={0.02 + 0.98 * k01(f, slime, 18)} rain={0.5 + 0.5 * k01(f, start, 10)} cancel={k01(f, slime + 6, 14)} bicarb={0} layers={0.6} />
      <Label3D at={[0.0, 0.42, 0.3]} offset={[0.08, 0.22, 0.1]} text="SLIME" start={slime + 4} px={68} color="#cfeaff" dot={0.03} />
    </BlueStage>
  );
};
export default Slime;
