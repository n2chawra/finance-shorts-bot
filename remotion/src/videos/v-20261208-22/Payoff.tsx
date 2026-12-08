// Payoff: "So every slot in both ranges works twice. That's how one short stick reaches every gear."
// The full staircase over the cut-open gearbox (medium on the steps). "every": the steps light slot by slot; "ranges":
// the low (cyan) and high (amber) halves both lit; "twice" (close): every step gains its split step, the counter on the
// board counting up; "That's": all flash together; "stick" (wide): pull back to the stick in front of them;
// "reaches": the counter lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, ShiftGate, Stage3D, TruckGearbox, TruckStick, stickTilt } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, SHAFT, Stairs, STAIRS, STICK_BASE } from "./props";

type Params = { fig?: { gears?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const every = m.at("every", 4);
  const ranges = m.at("ranges", 20);
  const twice = m.at("twice", 36);
  const thats = m.at("that's", 52);
  const stick = m.at("stick", 76);
  const reaches = m.at("reaches", 84);
  const flash = f >= thats && f < thats + 12 ? 1 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-payoff" />
        <Stairs f={f} hit={[every, ranges, twice, thats, reaches]} show={(j) => (j % 2 === 0 ? (j === 0 || f >= every + j * 1.2 ? 1 : 0.3) : k01(f, twice + (j - 1) * 1.2, 6))}
          lit={(j) => (flash ? 1 : j % 2 === 0 ? (f >= ranges ? 0.75 : 0.45) : 0.6)} />
        <TruckGearbox position={[0, -1.6, -0.6]} scale={0.7} shaft={f * SHAFT} engaged={2} range={1} split={1} frontLit={0.3} rangeLit={0.3} splitLit={0.4} />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 1.2]} lit={[0, 1, 1, 1, 1, 1]} />
        <TruckStick position={[STICK_BASE[0], STICK_BASE[1], 1.2]} tilt={stickTilt(f >= stick ? 5 : 1)} range={1} knobLit={f >= stick ? 0.6 : 0} />
        {f >= twice && <FigLabel3D fig={fig.gears ?? ""} caption="gears" at={[STAIRS[0] + 1.7, STAIRS[1] + 2.4, STAIRS[2]]} start={twice} count={Math.max(10, reaches - twice)} px={120} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
