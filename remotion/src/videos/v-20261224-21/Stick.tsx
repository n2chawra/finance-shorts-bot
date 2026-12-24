// Stick: "So does the pilot need new controls? No. The same stick and pedals now work them:"
// Inside the cockpit. "pilot": the gloved hand settles on the stick; "controls" (close on the hand): glowing lines run
// from the stick's base and the pedals out of the cockpit floor, toward the valves; "same" (medium): the stick rocks
// forward and back and the attitude ball rocks with it; "stick": it lights amber and tips; "pedals" (close): the rudder
// pedals light and the right one presses in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DriveFlow, Focus, Label3D, TECH } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, Cockpit3D, COCKPIT, IllTag, k01 } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "cockpit"}, {at: "same", size: "medium", on: "stick"}, {at: "pedals", size: "medium", on: "cockpit", move: "orbit"}];

const Stick: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pilot = m.at("pilot", 6);
  const ctl = m.at("controls", 22);
  const same = m.at("same", 46);
  const stick = m.at("stick", 56);
  const ped = m.at("pedals", 66);
  const rock = Math.sin(Math.max(0, f - same) / 6) * 0.8 * k01(f, same, 6) * (1 - k01(f, stick, 8));
  const pitch = rock + 0.7 * k01(f, stick, 10);
  const lines = k01(f, ctl, 22, (t) => t);
  return (
    <Cockpit3D f={f} hit={[pilot, stick, ped]} overlay={<IllTag />}
      pit={{ f, pitch, roll: 0.3 * k01(f, stick, 10), pedal: 0.9 * k01(f, ped, 10), hand: k01(f, pilot - 4, 10), stickLit: k01(f, stick, 8), pedalLit: k01(f, ped, 8), lever: 1, leverLit: 0 }}>
      <Camera3D keys={camKeys(p, COCKPIT, CAM)} seed="v2421-stick" />
      <Focus at={[0.1, 0.5, 0]} range={1.2} />
      <DriveFlow from={[0, 0.02, 0]} to={[1.3, 0.02, 0]} k={lines} f={f} color="#38d6ff" r={0.01} bands={0} />
      <DriveFlow from={[0.72, 0.02, 0.2]} to={[1.3, 0.02, 0.55]} k={lines} f={f} color="#38d6ff" r={0.009} bands={0} />
      <DriveFlow from={[0.72, 0.02, -0.2]} to={[1.3, 0.02, -0.55]} k={lines} f={f} color="#38d6ff" r={0.009} bands={0} />
      <Label3D at={[0, 0.72, 0]} offset={[-0.15, 0.25, 0.25]} text="SAME STICK" start={same} end={ped} px={54} color={TECH.amber} />
      <Label3D at={[0.75, 0.25, 0.2]} offset={[-0.1, 0.25, 0.25]} text="PEDALS" start={ped} px={54} color={TECH.amber} />
    </Cockpit3D>
  );
};
export default Stick;
