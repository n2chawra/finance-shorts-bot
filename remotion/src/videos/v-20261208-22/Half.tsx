// Half: "That's only half of them. So what's under the driver's thumb? The splitter button."
// The staircase with every split place empty (medium on the steps). "only": the lit steps pulse; "half": the empty
// split places flash red outlines; "what's" (close on the knob): the knob with a thumb on its side; "thumb": the thumb
// slides toward a small button; "splitter": its label writes on; "button" (extreme): the thumb presses it in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Label3D, ShiftGate, Stage3D, Thumb, TruckStick, knobAt, stickTilt, TECH } from "../../three/index";
import { BACK, camKeys, FOG, GATE_Y, k01, knobAnchors, Stairs, STICK_BASE } from "./props";

const Half: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const only = m.at("only", 4);
  const half = m.at("half", 14);
  const what = m.at("what's", 30);
  const thumb = m.at("thumb", 44);
  const splitter = m.at("splitter", 60);
  const button = m.at("button", 70);
  const red = f >= half && f < what ? (Math.floor((f - half) / 5) % 2 ? 1 : 0.4) : 0.3;
  const press = k01(f, button, 6);
  const kn = knobAt(STICK_BASE, stickTilt(3));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at, knobAnchors(kn))} seed="v0822-half" />
        <Stairs f={f} hit={[only, half]} show={(j) => (j % 2 === 1 ? (f >= half ? 1 : 0) : 1)} ghost={(j) => j % 2 === 1} lit={(j) => (j % 2 === 1 ? red : f >= only && f < half ? 0.9 : 0.55)} />
        <ShiftGate position={[STICK_BASE[0], GATE_Y, 0]} lit={[0, 0, 0, 1, 0, 0]} />
        <TruckStick position={STICK_BASE} tilt={stickTilt(3)} range={1} split={press} splitLit={f >= splitter ? 1 : 0} />
        {f >= what - 2 && <Thumb position={[kn[0] - 0.3 - 0.2 * (1 - k01(f, thumb, 12)), kn[1] + 0.06, kn[2] + 0.02]} press={press} />}
        <Label3D at={[0, 4.1, -1.2]} offset={[0.3, 0.4, 0.2]} text="half missing" start={half} end={what + 4} px={58} color={TECH.pink} />
        <Label3D at={[kn[0] - 0.17, kn[1] + 0.06, kn[2] + 0.02]} offset={[-0.45, 0.35, 0.3]} text="splitter button" start={splitter} px={54} color={TECH.lime} />
      </Stage3D>
    </Freeze>
  );
};
export default Half;
