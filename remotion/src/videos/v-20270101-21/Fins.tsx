// Fins: "Part of it: at that speed, tail fins lose their grip, so the bent tips became extra fins. But fins don't lift anything."
// Behind and above the tail, both drooped tips in frame: the twin fins, six glowing nozzles, the tips either side. "Part": the tips light blue;
// "speed": the nose starts to wander; "fins": the fins light amber; "grip" (close on a fin): the wander swings wider;
// "bent": the tips glow as walls; "extra" (medium): the wander dies, the bomber holds straight; "lift": a faint glow
// wakes under the wing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, valPoint, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, Sky } from "./props";

const Fins: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const part = m.at("second", 2);
  const speed = m.at("speed", 16);
  const fins = m.at("fins", 30);
  const grip = m.at("grip", 44);
  const bent = m.at("bent", 60);
  const extra = m.at("extra", 76);
  const but = m.at("but", 165);
  const lift = m.at("bigger", 180);
  const amp = 0.05 * k01(f, speed, 12) + 0.05 * k01(f, grip, 10);
  const calm = 1 - k01(f, extra, 16);
  const yaw = amp * calm * Math.sin((f - speed) / 7);
  // from behind and above, far enough back that both drooped tips stand in frame beside the twin fins
  const anchors: Record<string, CamAnchor> = {
    tail: { look: [-5.4, -0.2, 0], dir: [-1, 0.3, 0.2], d: 17 },
    fin: { look: [-5.6, 0.2, 0.8], dir: [-1, 0.3, 0.45], d: 14 },
  };
  const tip = valPoint("tipR", 1);
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.2} yaw={yaw}
        plane={{ droop: 1, tipLit: 0.55 * k01(f, part, 8), wallLit: 0.8 * k01(f, bent, 8), finLit: 0.55 * k01(f, fins, 8) * (1 - 0.5 * k01(f, extra, 12)), intakeLit: 0.35 * k01(f, lift, 12), burn: 0.75 + 0.25 * k01(f, but, 8), trail: 0.6 + 0.3 * k01(f, but, 10) }} hit={[fins, extra]}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, anchors, m.end, 30)} seed="v0121-fins" />
        <Focus at={anchors.tail!.look} range={14} />
        <Label3D at={[tip[0], tip[1] - 0.2, tip[2]]} offset={[-0.3, -1.0, 0.6]} text="EXTRA FINS" start={bent} end={lift + 6} px={60} color={TECH.cyan} />
      </Sky>
    </Freeze>
  );
};
export default Fins;
