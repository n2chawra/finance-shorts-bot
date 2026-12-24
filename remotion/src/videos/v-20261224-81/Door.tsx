// Door: "each one is a door slamming shut in your throat."
// "each": cut into the voice box from above, the two vocal cords wide open, air streaming up the gap. "door": they start
// to swing in. "slamming": they snap shut with a gold flash. "throat" (medium): the camera eases back onto the closed box.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BOXA, BlueStage, camKeys, Flash, IllTag, k01, pulse, VB, VBC, VoiceBox } from "./props";

const Door: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const each = m.at("each", 0), door = m.at("door", 16), slam = m.at("slamming", 26), throat = m.at("throat", 50);
  const shut = 0.25 * k01(f, door, 10) + 0.75 * k01(f, slam, 5);
  return (
    <BlueStage f={f} motes={VB} overlay={<><IllTag /><Flash f={f} at={each} w={5} o={0.25} /><Flash f={f} at={slam + 4} w={6} color="#ffd27a" o={0.18} /></>}>
      <Camera3D keys={camKeys(p, BOXA)} seed="door" drift={0.003} />
      <Focus at={VBC} range={0.5} />
      <VoiceBox f={f} hit={slam} shut={shut} flash={pulse(f, slam + 5, 9)} air={1} pile={k01(f, slam, 8)} lit={0.5 * pulse(f, throat, 12)} />
      <Label3D at={[0.06, VB[1] + 0.02, -0.11]} offset={[0.14, 0.12, 0.05]} text="VOCAL CORDS" start={each + 6} px={60} color="#ffe2d6" />
    </BlueStage>
  );
};
export default Door;
