// Hook: "Hiccups are not a gulp of air,"  (the sentence runs on into the door beat)
// Frame 0 (flash-forward of the kick beat): inside the glass chest, the diaphragm big and mid-kick, air pulled down the
// windpipe. "Hiccups": it kicks again, the lungs jolt. "gulp" (on the windpipe): the blue air streams in. "air": a red
// cross lands over it at the windpipe's fork.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, kickAt, q } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hic = m.at("hiccups", 4), gulp = m.at("gulp", 22), air = m.at("air", 34);
  const kick = Math.max(kickAt(f, -2), kickAt(f, hic), 0.8 * kickAt(f, air - 4));
  const cross = k01(f, air, 6);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "hook" }, { sec: 0.1, size: "medium", on: "hookIn" }])} seed="hook" drift={0.004} />
      <Focus at={f < gulp ? BODY.diaphragm : BODY.carina} range={0.3} />
      <BodyInside f={f} hit={hic} s={{ kick, jolt: kick, diaLit: 0.7 * kick, lungFill: 0.6 * kick, lungLit: 0.3 * kick, air: 0.4 + 0.6 * k01(f, gulp, 14), airPile: 0.6 * cross, brain: false, body: 0.7 }} />
      {cross > 0.02 && [1, -1].map((s) => (
        <mesh key={s} position={[0, BODY.carina[1] + 0.03, BODY.carina[2] + 0.03]} rotation-z={s * 0.78} scale={[cross, 1, 1]} material={glow("#ff4a3d", q(cross, 20))} userData={{ noClip: true }}>
          <boxGeometry args={[0.08, 0.008, 0.004]} />
        </mesh>
      ))}
      <Label3D at={[0.012, BODY.carina[1] + 0.06, BODY.carina[2]]} offset={[0.04, -0.07, 0.03]} text="GULP OF AIR?" start={gulp} px={62} color="#8fd8ff" />
    </BlueStage>
  );
};
export default Hook;
