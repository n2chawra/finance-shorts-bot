// Glands: "Down in tiny pits in the lining, glands pour out the acid,"
// The block of wall cut through. "Down": it rises into place. "pits": the three pits light, PIT writes on. "glands": the
// gland cells glow, GLAND. "pour": acid beads stream up out of the pits.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, StomachWall, WALL } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, WA, WhereBadge } from "./props";

const Glands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const down = m.at("down", 0), pits = m.at("pits", 20), glands = m.at("glands", 50), pour = m.at("pour", 80);
  return (
    <BlueStage f={f} overlay={<><IllTag /><WhereBadge text="INSIDE THE WALL" o={1} /></>} motes={[0, 0, 0]} dof={0.12}>
      <Camera3D keys={camKeys(p, { ...WA, glandM: { look: [0, -0.28, 0.45], dir: [0.14, 0.06, 1], d: 1.45 } }, [{ sec: 0, size: "medium", on: "wall" }, { at: "pits", size: "medium", on: "pit" }, { at: "pour", size: "medium", on: "glandM" }])} seed="glands" drift={0.003} />
      <Focus at={WALL.gland} range={2} />
      <group position={[0, -0.25 * (1 - k01(f, down, 18)), 0]}>
        <StomachWall f={f} hit={[pits, pour]} mucus={0.15} pour={0.25 * k01(f, glands, 12) + 0.75 * k01(f, pour, 10)} rain={0.25 * k01(f, pour + 10, 20)} />
      </group>
      <Label3D at={[0.03, 0.17, 0.45]} offset={[0.13, 0.2, 0.1]} text="PIT" start={pits} px={60} color="#ffd0c4" dot={0.03} />
      <Label3D at={[-0.09, -0.3, 0.47]} offset={[-0.12, -0.12, 0.1]} text="GLAND" start={glands} px={60} color="#e9ff7a" dot={0.03} align="right" />
    </BlueStage>
  );
};
export default Glands;
