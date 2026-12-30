// Lever: "Its pilot shoves the lever by the seat right down, into the fall, saving one pull for the last few feet."
// The same helicopter, pushing in through the bubble on the pilot's left hand: on "pilot" the hand grips the collective by
// the seat; on "shoves" it drives the lever down; on "down" the lever hits its stop; on "fall" the blades twist flatter as
// it sinks faster (medium on the rotor); on "saving" the lever stays pinned while the field rushes up; on "pull" the hand
// eases its grip, ready; on "feet" the camera tips down past the skids to the field far below.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D } from "../../three/index";
import { A, camKeys, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

const Lever: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pilot = m.at("pilot", 2);
  const shoves = m.at("shoves", 8);
  const down = m.at("down", 30);
  const fall = m.at("fall", 44);
  const saving = m.at("saving", 56);
  const pull = m.at("pull", 66);
  // the shove: a short wind-up, then down hard to the stop, a small bounce off it
  const coll = 0.5 + 0.06 * k01(f, shoves - 4, 4) - 0.56 * k01(f, shoves, Math.max(6, down - shoves), (x) => x * x) + 0.04 * Math.sin(Math.min(Math.PI, Math.max(0, f - down) / 3)) * (f > down ? 1 : 0) + 0.06 * k01(f, pull, 10);
  return (
    <FieldStage f={f} alt={146 - f * 0.18 - 4 * k01(f, fall, 20) - 8 * k01(f, saving, 30)} slide={f * 0.6} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-lever" />
      <Focus at={[1.6, 1.2, 0.3]} range={6} />
      <Heli f={f + 90} spin={spinAt(f + 90)} blur={0.55} nose={-0.1} collective={coll} leverSwing={1.1} leverLit={k01(f, pilot, 8) * (1 - 0.6 * k01(f, fall, 16))} pitch={1 - 0.85 * k01(f, fall, 14)} hit={[pilot, down]} />
    </FieldStage>
  );
};
export default Lever;
