// Loop: "Range lever or splitter button: which would trip you up first, on a stick with {fact3} slots?"
// Close on the knob (its lever and button), then back in the cut-open cab with the stick in its gate over the gearbox
// (medium on the stick, the hook's opening framing). "Range": the lever flips; "splitter": the button clicks in;
// "trip": the camera pulls back to the stick; "first": it swings across the gate; "stick": the hook's framing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Label3D, ShiftGate, Stage3D, TruckGearbox, TruckStick, knobAt, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, knobAnchors, SHAFT, STICK_BASE } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const range = m.at("range", 4);
  const lever = m.at("lever", 12);
  const splitter = m.at("splitter", 22);
  const button = m.at("button", 30);
  const which = m.at("which", 38);
  const trip = m.at("trip", 46);
  const first = m.at("first", 58);
  const slotsW = m.at("slots", 160);
  const slot = f >= first ? (f >= first + 14 ? 1 : 3) : 3;
  const kn = knobAt(STICK_BASE, stickTilt(3));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at, knobAnchors(kn))} seed="v0822-loop" />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={f >= slotsW ? [0, 1, 1, 1, 1, 1] : [0, slot === 1 ? 1 : 0, 0, slot === 3 ? 1 : 0, 0, 0]} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(slot)} range={1 - k01(f, range, 8)} split={k01(f, splitter, 5) * (1 - k01(f, which, 6))}
          rangeLit={f >= range && f < splitter ? 1 : 0} splitLit={f >= splitter && f < trip ? 1 : 0} />
        <TruckGearbox f={f} hit={[first]} shaft={f * SHAFT} engaged={slot - 1} frontLit={0.3} collarLit={0.5} />
        <Label3D at={[kn[0], kn[1] + 0.05, kn[2] + 0.18]} offset={[0.55, 0.3, 0.2]} text="range lever" start={lever} end={splitter + 2} px={52} color={TECH.amber} />
        <Label3D at={[kn[0] - 0.17, kn[1] + 0.06, kn[2]]} offset={[-0.5, 0.3, 0.2]} text="splitter button" start={button} end={trip + 2} px={52} color={TECH.lime} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
