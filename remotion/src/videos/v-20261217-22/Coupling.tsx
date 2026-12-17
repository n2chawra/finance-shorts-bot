// Coupling: "But how does the engine join in? Through the HydraCoup, a drum of oil like an automatic's torque converter.
// The engine spins one side, and the oil drags the other."
// The HydraCoup drawn big on the studio floor, its input shaft tagged ENGINE and its output TO THE GEAR. "how": the
// closed drum, the tags writing on; "join": its front half fades away, showing the two vaned bowls facing each other;
// "HydraCoup" (push in): HYDRACOUP writes on; "drum": amber oil fills the bowls; "converter": TORQUE CONVERTER writes
// on; "spins": the engine-side bowl spins up (its amber vane racing round); "oil": the oil streams off its rim into the
// other bowl and back through the middle; "drags" (pull back): the gear-side bowl starts turning, slower.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, HydraDrum, Label3D, Stage3D, TECH } from "../../three/index";
import { BigWord, glide, IllTag, k01, Punch } from "./props";

const Coupling: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const how = m.at("how", 18);
  const join = m.at("join", 54);
  const hyd = m.at("hydracoup", 90);
  const drum = m.at("drum", 108);
  const conv = m.at("converter", 170);
  const spins = m.at("spins", 197);
  const oilW = m.at("oil", 242);
  const drags = m.at("drags", 251);
  let inSpin = 0, outSpin = 0;
  for (let i = 0; i < f; i++) { inSpin += 0.015 + 0.2 * k01(i, spins, 16); outSpin += 0.11 * k01(i, drags, 20); }
  const C: [number, number, number] = [0, 1.05, 0];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8}
        overlay={<><IllTag /><BigWord text="HYDRACOUP" k={k01(f, hyd, 14) * (1 - k01(f, conv - 6, 8))} /><BigWord text="TORQUE CONVERTER" k={k01(f, conv, 14)} size={56} /></>}>
        <Camera3D keys={glide([
          { at: 0, look: C, dir: [0.75, 0.35, 1], d: 7.4 },
          { at: hyd - 1, look: C, dir: [0.65, 0.3, 1], d: 6.5, dur: 36 },
          { at: drags - 1, look: C, dir: [0.8, 0.35, 1], d: 7.2, dur: 30 },
        ])} seed="v1722-coupling" />
        <Focus at={C} range={2.5} />
        <Punch f={f} hit={[join, drum, spins, drags]} at={C} amount={0.03}>
          <HydraDrum position={C} f={f} see={k01(f, join, 16)} oil={k01(f, drum, 24)} inSpin={inSpin} outSpin={outSpin} slip={0.5 * k01(f, oilW, 10)} />
        </Punch>
        <Label3D at={[C[0] - 1.15, C[1], C[2]]} offset={[0, -0.9, 0.2]} text="ENGINE" start={how} color={TECH.amber} px={46} />
        <Label3D at={[C[0] + 1.15, C[1], C[2]]} offset={[-0.2, -0.9, 0.2]} text="TO THE GEAR" start={how + 8} color={TECH.cyan} px={46} />
      </Stage3D>
    </Freeze>
  );
};
export default Coupling;
