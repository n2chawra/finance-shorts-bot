// Aorta: "and down the body's main artery to where the heart's own arteries begin."
// The big heart from above and its left, the aorta's arch over it. "down": the tube's tip curves over the arch. "main":
// the arch lights red, blood surging with each beat. "where" (close on the root): the tip drops to the root just above
// the heart. "begin": it hooks into the opening of the left heart artery.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Catheter, Focus, GlassHeart } from "../../three/index";
import { BlueStage, camKeys, CATH_R, HEART, HEARTA, IllTag, k01, Label3D } from "./props";

const Aorta: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const down = m.at("down", 2), main = m.at("main", 24), spot = m.at("spot", 60), begin = m.at("begin", 100), own = m.at("own", 86);
  // HEART.path: subclavian (0-0.12), over the arch (to ~0.45), down to the root (~0.75), into the left main (~0.9)
  const draw = 0.1 + 0.35 * k01(f, down, main - down + 14) + 0.3 * k01(f, spot - 4, 26) + 0.25 * k01(f, begin - 6, 22);
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0.4, 0]} spread={1.4} warm={[0.4, 0.8, 1.2]}>
      <Camera3D keys={camKeys(p, HEARTA, [{ sec: 0, size: "medium", on: "arch" }, { at: "spot", size: "close", on: "root" }])} seed="aorta" drift={0.004} />
      <Focus at={f < spot ? HEARTA.arch!.look : HEARTA.root!.look} range={0.9} />
      <GlassHeart f={f + 11} hit={main} narrow={1} dim={0.6} lit={0.3 + 0.4 * k01(f, main, 12) + 0.3 * k01(f, own, 8)} />
      <Catheter f={f} hit={begin} id="aorta" points={HEART.path} draw={draw} r={CATH_R * 0.8} tip={0.5} trail={0.6} />
      <Label3D at={HEART.archTop} offset={[0.25, 0.22, 0.1]} text="AORTA" sub="the main artery" start={main} end={spot + 20} px={62} color="#ff8a7a" dot={0.05} />
      <Label3D at={HEART.lcaOstium} offset={[-0.1, -0.12, 0.1]} text="HEART ARTERY" start={begin} px={58} color="#ffb0b8" align="right" dot={0.05} />
    </BlueStage>
  );
};
export default Aorta;
