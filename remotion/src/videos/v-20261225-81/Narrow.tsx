// Narrow: "and in one of them fatty buildup has squeezed the way to a crack,"
// Inside the front artery, cut open lengthwise: its red wall, blood running through. "fatty": a yellow lump swells out of
// the wall. "squeezed": it closes in. "crack" (close on the lump): only a thin crack of blood gets past, cells piling up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ArteryCut, Camera3D, Focus } from "../../three/index";
import { BlueStage, camKeys, CUTA, IllTag, k01, Label3D, WhereBadge, Upright } from "./props";

const Narrow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const one = m.at("one", 4), fatty = m.at("fatty", 24), squeezed = m.at("squeezed", 50), crack = m.at("crack", 80), way = m.at("way", 66);
  const plaque = 0.35 * k01(f, fatty, 24) + 0.55 * k01(f, squeezed, 30);
  return (
    <BlueStage f={f} overlay={<><IllTag /><WhereBadge text="INSIDE THE ARTERY" o={k01(f, one, 10)} /></>} motes={[0, 0, 0]} spread={4} warm={[0, 0.5, 3]}>
      <Camera3D keys={camKeys(p, CUTA)} seed="narrow" drift={0.004} />
      <Focus at={[0, 0, -0.3]} range={4} />
      <Upright>
      <ArteryCut f={f} hit={squeezed} plaque={plaque} flow={1 - 0.35 * k01(f, way, 14) - 0.35 * k01(f, crack, 20)} catheter={false} />
      <Label3D at={[0, -0.75 * plaque, -0.4]} offset={[1.1, -0.2, 0.6]} text="FATTY BUILDUP" start={fatty + 8} px={62} color="#ffd866" align="right" />
      </Upright>
    </BlueStage>
  );
};
export default Narrow;
