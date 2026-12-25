// Dye: "But how do they steer? Dye shoots from the tube,"
// The big heart turns to a grey-blue live X-ray, only the tube a bright line. "steer": the picture switches to X-ray.
// "Dye": a puff of white dye bursts from the tube's tip. "tube": the dye starts running down the arteries.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Catheter, Focus, GlassHeart, glow } from "../../three/index";
import { along, BlueStage, camKeys, CATH_R, Flash, HEART, HEARTA, k01, Label3D, q, XrayTag } from "./props";
import { Ask } from "./Ask";
import { random } from "remotion";

const Dye: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const steer = m.at("steer", 20), dye = m.at("dye", 40), tube = m.at("tube", 70), how = m.at("how", 6);
  const X = f >= steer ? 1 : 0;
  const puff = k01(f, dye, 10) * (1 - k01(f, dye + 30, 20));
  return (
    <BlueStage f={f} overlay={<><XrayTag o={X} /><Flash f={f} at={steer} color="#cfe0ff" o={0.4} /></>} motes={[0, 0.2, 0]} spread={1.4} warm={[0.2, 0.6, 1.2]}>
      <Camera3D keys={camKeys(p, HEARTA, [{ sec: 0, size: "medium", on: "root" }, { at: "steer", size: "medium", on: "xray" }])} seed="dye" drift={0.003} />
      <Focus at={HEARTA.xray!.look} range={1.2} />
      <GlassHeart f={f + 5} narrow={1} dim={X ? 0 : 0.6} xray={X} dye={0.35 * k01(f, dye + 10, 30)} />
      <Catheter f={f} hit={dye} id="dye" points={HEART.path} draw={1} r={CATH_R} color={X ? "#ffffff" : "#e9eef7"} />
      {f < steer && <Ask at={HEART.lcaOstium} start={how} end={steer} px={120} />}
      {/* the dye: a soft cloud bursting from the tip, then white beads running down the artery */}
      {puff > 0.02 && Array.from({ length: 22 }, (_, i) => {
        const a = random(`dye-a-${i}`) * Math.PI * 2, r = (0.02 + 0.1 * random(`dye-r-${i}`)) * (0.3 + 0.7 * k01(f, dye, 14));
        const c = HEART.ladTop;
        return <mesh key={i} position={[c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * 0.7 - 0.04 * k01(f, dye, 30), c[2] + 0.03 + 0.03 * random(`dye-z-${i}`)]} material={glow("#f4f8ff", q(puff * (0.5 + 0.5 * random(`dye-o-${i}`)), 20))} userData={{ noClip: true }}><sphereGeometry args={[0.01 + 0.014 * random(`dye-s-${i}`), 10, 8]} /></mesh>;
      })}
      {f >= dye + 6 && Array.from({ length: 9 }, (_, i) => {
        const u = Math.min(0.95, ((f - dye - 6) * 0.014) - i * 0.05);
        if (u <= 0) return null;
        return <mesh key={`b${i}`} position={along(HEART.lad, u)} material={glow("#f4f8ff", 0.9)} userData={{ noClip: true }}><sphereGeometry args={[0.02, 12, 10]} /></mesh>;
      })}
      <Label3D at={HEART.ladTop} offset={[0.3, 0.15, 0.1]} text="DYE" start={dye + 2} px={64} color="#f4f8ff" dot={0.05} />
    </BlueStage>
  );
};
export default Dye;
