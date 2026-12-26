// Mucus: "The lining coats itself in thick mucus, loaded with bicarbonate,"
// "coats": the gel rises over the cells. "mucus": MUCUS writes on. "loaded": blue specks fill it. "bicarbonate": they
// glow and BICARBONATE writes on, the camera close on the gel.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, StomachWall } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, pulse, WA } from "./props";

const Mucus: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const coats = m.at("coats", 6), mucus = m.at("mucus", 30), loaded = m.at("loaded", 50), bic = m.at("bicarbonate", 70);
  return (
    <BlueStage f={f} dof={0.12} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...WA, face: { look: [0, 0.12, 0.45], dir: [0, 0.08, 1], d: 1.8 } }, [{ sec: 0, size: "medium", on: "face" }, { at: "bicarbonate", size: "close", on: "face" }])} seed="mucus" drift={0.003} />
      <Focus at={[0, 0.36, 0.3]} range={1.2} />
      <StomachWall f={f} hit={[coats, bic]} mucus={0.55 + 0.45 * k01(f, coats, 20)} bicarb={k01(f, loaded, 16) * (1 + 0.5 * pulse(f, bic + 6, 12))} rain={0.3} cancel={1} layers={0.6} />
      <Label3D at={[-0.12, 0.44, 0.4]} offset={[-0.08, 0.24, 0.1]} text="MUCUS" start={mucus} px={64} color="#cfeaff" dot={0.03} align="right" />
      <Label3D at={[0.02, 0.33, 0.42]} offset={[-0.06, 0.2, 0.1]} text="BICARBONATE" start={bic} px={60} color="#7fc4ff" dot={0.03} />
    </BlueStage>
  );
};
export default Mucus;
