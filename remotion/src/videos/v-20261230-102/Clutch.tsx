// Clutch: "The blades go flat, and inside, a clutch frees the rotor from the dead engine."
// The same helicopter in the same air: on "flat" the blades settle flat as they keep spinning; on "inside" the skin behind
// the cabin clears like glass, the engine, belts and shaft inside (close on the drive); on "clutch" the clutch in the
// upper sheave lights orange; on "frees" it lets go, the shaft above still spinning while the engine below stops; on
// "dead" the engine's cooling fan slows to a stop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { R44 } from "../../three/daylight/r44";
import { A, camKeys, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

const Clutch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flat = m.at("flat", 8);
  const inside = m.at("inside", 20);
  const clutch = m.at("clutch", 30);
  const frees = m.at("frees", 40);
  const dead = m.at("dead", 56);
  return (
    <FieldStage f={f} alt={135 - f * 0.2} slide={f * 0.6} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-clutch" />
      <Focus at={[-0.45, 2.0, 0]} range={5} />
      <Heli f={f + 180} spin={spinAt(f + 180)} blur={0.55} nose={-0.1} collective={0} pitch={0.15 * (1 - k01(f, flat, 12))}
        see={k01(f, inside, 14)} clutchLit={k01(f, clutch, 10)} engineTurn={0.6 * (1 - k01(f, frees, 8)) + 0.4 * (1 - k01(f, dead, 24))} hit={[flat, frees]} />
      <Label3D at={R44.clutch} offset={[0.7, 0.5, 0.9]} text="CLUTCH" sub="lets the rotor spin free" start={clutch} px={58} dot={0.05} />
    </FieldStage>
  );
};
export default Clutch;
