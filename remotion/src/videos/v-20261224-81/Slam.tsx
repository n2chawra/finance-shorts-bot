// Slam: "and the rushing air hits a closed door. That slam is the hic."
// From under the closed cords looking up; "rushing": the dots crash into them; "closed": they pile and bounce back;
// "door": the cords hold, bulging; "slam" (close from above): a shock ring bursts out; "hic" (medium): a sound wave pops
// out of the throat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, SoundRings } from "../../three/index";
import { BOXA, BlueStage, camKeys, Flash, IllTag, k01, pulse, VB, VBC, VoiceBox } from "./props";

const Slam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rushing = m.at("rushing", 6), closed = m.at("closed", 22), door = m.at("door", 32), slam = m.at("slam", 50), hic = m.at("hic", 66);
  const bulge = 0.6 * k01(f, door, 6) + 0.6 * pulse(f, slam + 2, 8);
  return (
    <BlueStage f={f} motes={VB} overlay={<><IllTag /><Flash f={f} at={slam} w={7} color="#ffd27a" o={0.45} /></>}>
      <Camera3D keys={camKeys(p, BOXA, [{ sec: 0, size: "medium", on: "larynx" }, { at: "slam", size: "close", on: "cords" }, { at: "hic", size: "medium", on: "throat" }])} seed="slam" drift={0.003 + 0.008 * pulse(f, slam + 2, 8)} />
      <Focus at={VBC} range={0.6} />
      <VoiceBox cutaway={f < slam} hit={slam} f={f} shut={1} bulge={Math.min(1, bulge)} flash={pulse(f, slam + 1, 8)} air={1} pile={0.4 + 0.6 * k01(f, rushing, 14) - 0.3 * pulse(f, closed + 4, 8)} lit={0.3} />
      <SoundRings at={[VB[0], VB[1] + 0.03, VB[2] - 0.05]} start={slam} f={f} size={0.3} />
      <SoundRings at={[VB[0], VB[1] + 0.05, VB[2] - 0.05]} start={hic} f={f} size={0.45} color="#fff1c4" />
      <Label3D at={[0, VB[1] + 0.05, -0.1]} offset={[0, 0.16, 0.05]} text="HIC!" start={hic} px={110} color="#ffd36b" align="center" />
    </BlueStage>
  );
};
export default Slam;
