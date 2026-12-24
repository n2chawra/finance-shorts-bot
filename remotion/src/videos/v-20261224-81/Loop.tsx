// Loop: "What always sets off yours? Tell me, before that door slams again."
// Back inside the glass chest of the hook; "sets": three tags float up beside the stomach (FIZZY DRINK, EATING FAST,
// EXCITEMENT); "yours": they pulse in turn; "tell": the camera glides in; "door" (close): the dome tenses and kicks, as in
// frame 0; "slams": cut to the voice box from above, the cords snap shut with the hook's flash; "again": held, the loop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, BOXA, camKeys, Flash, IllTag, k01, kickAt, pulse, VB, VBC, VoiceBox } from "./props";

const TAGS = ["FIZZY DRINK", "EATING FAST", "EXCITEMENT"];
const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sets = m.at("sets", 6), yours = m.at("yours", 20), door = m.at("door", 50), slams = m.at("slams", 62);
  if (f < slams) {
    const kick = kickAt(f, door);
    return (
      <BlueStage f={f} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, BODYA)} seed="loop-a" drift={0.003} />
        <Focus at={f < door ? BODY.stomach : BODY.diaphragm} range={0.3} />
        <BodyInside f={f} hit={door} s={{ kick, jolt: kick, diaHit: door, stomach: 0.4, stomachLit: 0.3 * k01(f, sets, 10), air: 0.5 + 0.5 * k01(f, door, 10), brain: false, lungFill: 0.4 * kick }} />
        {TAGS.map((t, i) => {
          const st = sets + i * 6;
          const hot = pulse(f, yours + i * 6, 6);
          return f >= st && <Label3D key={t} at={[-0.01, 1.2 - i * 0.04, 0.05]} offset={[-0.05 + 0.01 * hot, 0.0, 0.03]} text={t} start={st} end={door + 4} px={50 + 8 * hot} color={hot > 0.3 ? "#ffd36b" : "#cfefff"} />;
        })}
      </BlueStage>
    );
  }
  const shut = k01(f, slams, 5);
  return (
    <BlueStage f={f} motes={VB} overlay={<><IllTag /><Flash f={f} at={slams} w={5} o={0.25} /><Flash f={f} at={slams + 4} w={6} color="#ffd27a" o={0.18} /></>}>
      <Camera3D keys={camKeys(p, BOXA, [{ sec: 0, size: "close", on: "cords" }])} seed="loop-b" drift={0.003} />
      <Focus at={VBC} range={0.5} />
      <VoiceBox f={f} hit={slams} shut={shut} flash={pulse(f, slams + 5, 9)} air={1} pile={shut} />
    </BlueStage>
  );
};
export default Loop;
