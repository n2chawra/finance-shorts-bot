// Range: "Behind it sits a second gearbox. Flip the knob's lever, and its range collar slides from low to high."
// The rear section pulled out from behind the front box (wide on the rear). "Behind": it slides out, lit; "second":
// its gears spin, labelled; "Flip"/"lever" (close on the knob): the lever on the knob's front flips up; "range"
// (medium on the rear): the range collar lights; "slides": it slides from the low gear to the high one; "high": HIGH.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Label3D, ShiftGate, Stage3D, TRUCKBOX, TruckGearbox, TruckStick, knobAt, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, knobAnchors, SHAFT, STICK_BASE } from "./props";

const Range: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const behind = m.at("behind", 4);
  const second = m.at("second", 22);
  const flip = m.at("flip", 44);
  const lever = m.at("lever", 54);
  const rangeW = m.at("range", 76);
  const slides = m.at("slides", 88);
  const high = m.at("high", 110);
  const pull = 0.9 * k01(f, behind, 18);
  const flipK = k01(f, lever, 8);
  const range = k01(f, slides, Math.max(10, high - slides));
  const T = TRUCKBOX;
  const kn = knobAt(STICK_BASE, stickTilt(2));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at, knobAnchors(kn))} seed="v0822-range" />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={[0, 0, 1, 0, 0, 0]} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(2)} range={flipK} rangeLit={f >= lever ? 1 - k01(f, rangeW + 10, 10) : 0} />
        <TruckGearbox f={f} hit={[second, slides]} hitPart="rear" shaft={f * SHAFT * (1 + 0.6 * range)} engaged={1} pull={pull}
          rangeLit={f >= rangeW ? 0.9 : f >= second ? 0.3 : 0} frontLit={0.3} />
        <Label3D at={[pull + 1.7, 1.35, 0.2]} offset={[0.3, 0.8, 0.3]} text="second gearbox" start={second} end={flip} px={58} color={TECH.amber} />
        <Label3D at={[kn[0], kn[1] + 0.05, kn[2] + 0.18]} offset={[0.6, 0.35, 0.2]} text="range lever" start={lever} end={rangeW} px={54} color={TECH.amber} />
        <Label3D at={[pull + (T.rangeLo.x + T.rangeHi.x) / 2, 0.45, 0.2]} offset={[0.2, 0.9, 0.3]} text={f >= high ? "range: HIGH" : "range: LOW"} start={rangeW} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Range;
