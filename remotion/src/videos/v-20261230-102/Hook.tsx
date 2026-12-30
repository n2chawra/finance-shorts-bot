// Hook: "This Robinson R-forty-four's engine just quit, and falling will land it."
// Frame 0 flashes forward (first_ten.flash_from = glide) for about half a second: the R44 nose-down over the mown field,
// exhaust gone, rotor spinning. Then beside it high over the farm fields at golden hour: on "Robinson" the name tag
// writes on by the bubble; on "engine" the grey exhaust sputters in puffs and stops; on "quit" it lurches, nose dropping
// (the camera swings round behind the cabin, the exhaust pipe empty); on "falling" the fields start to rise toward it;
// on "land" the camera falls back wide over the fields, the helicopter still in frame and sinking.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { A, camKeys, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

const FLASH = 16;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const name = m.at("robinson", 6);
  const engine = m.at("engine", 22);
  const quit = m.at("quit", 34);
  const fall = m.at("falling", 50);
  if (f < FLASH) {
    return (
      <FieldStage f={f} alt={45} slide={f * 0.8} overlay={<IllTag />}>
        <Camera3D keys={[{ f: 0, pos: [10, 4, 16], look: [0, 0, 0], fov: 38 }]} seed="v102-flash" />
        <Heli f={f + 600} spin={spinAt(f + 600)} blur={0.7} nose={-0.16} />
      </FieldStage>
    );
  }
  // the engine sputters: the puff pulses on "engine", then thins to nothing by "quit"
  const sputter = f < engine ? 1 : (0.55 + 0.45 * Math.abs(Math.sin((f - engine) / 3))) * (1 - k01(f, engine, Math.max(8, quit - engine)));
  // the fall: the helicopter dips on "quit" and keeps sinking a little; the fields rise faster and faster
  const t = Math.max(0, f - quit);
  const ground = 150 - 0.004 * t * t * 3 - 4 * k01(f, fall, 20);
  const dip = -0.9 * k01(f, quit, 12, (x) => 1 - Math.pow(1 - x, 3)) - 0.8 * k01(f, fall, 20);
  const lurch = k01(f, quit, 8) * (1 - k01(f, quit + 10, 16));
  return (
    <FieldStage f={f} alt={ground} slide={f * 0.6} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-hook" />
      <Focus at={[0, 1.4, 0]} range={16} />
      <Heli f={f} at={[0, dip, 0]} spin={spinAt(f)} blur={0.6} nose={-0.04 - 0.1 * k01(f, quit, 14) + 0.05 * lurch} roll={0.06 * Math.sin(f / 4) * lurch}
        puff={sputter} engineTurn={1 - k01(f, quit, 10)} hit={[quit, fall]} />
      <Label3D at={[1.8, 2.3, 0.6]} offset={[1.2, 1.4, 1]} text="ROBINSON" sub="four-seat helicopter" start={name} px={60} dot={0.08} />
    </FieldStage>
  );
};
export default Hook;
