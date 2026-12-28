// Hook: "Eye floaters dart away whenever you look at them, because you're chasing a shadow." Frame 0 flashes forward to the swing (the gel swirling, the strand swung aside), then a dark strand drifts in the jelly, the eye turns and it darts off with its shadow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AmberStage, AT, camKeys, Eye, Flash, k01, MissRing, pulse, SkyPatch, strandAt, Hero, HeroShadow, heroShadowAt, Beam } from "./props";
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const eye = m.at("eye", 2), dart = m.at("dart", 20), look = m.at("look", 45);
  const flash = Math.min(24, Math.max(12, eye + 8));
  const fwd = f < flash;
  const hdx = fwd ? -0.16 : -0.2 * k01(f, dart, 8, (t) => 1 - (1 - t) * (1 - t)) + 0.14 * k01(f, dart + 18, 40);
  const turn = 0.18 * k01(f, dart, 12) * (1 - k01(f, dart + 20, 30));
  const slosh = fwd ? 0.8 : 0.9 * k01(f, dart, 10) * (1 - k01(f, dart + 14, 40));
  return (
    <AmberStage f={f} overlay={<Flash f={f} at={flash} w={6} o={0.35} />}>
      <Camera3D keys={camKeys(p)} seed="hook" drift={0.003} />
      <Focus at={strandAt(0.1, slosh, f)} range={1} />
      <Eye f={f * 3} strands={0.75} drift={0.1 + 0.002 * f} slosh={slosh} turn={fwd ? 0.15 : turn} light={0.55} shadow={0.75} hit={[dart, look]} />
      <Hero f={f} dx={hdx} rot={-1.2 * hdx} />
      <HeroShadow f={f} dx={hdx} />
      <Label3D at={heroShadowAt(hdx)} offset={[0.14, 0.12, 0.1]} text="?" px={90} color="#ffffff" dot={0.006} />
    </AmberStage>
  );
};
export default Hook;
