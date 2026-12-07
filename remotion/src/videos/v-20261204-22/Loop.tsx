// Loop: "Every ship, every time, from that one lake."
// Back above the Gatun locks (wide): a new ship glides toward the bottom chamber; "ship": the gate behind it closes;
// "time" (medium): the camera settles over the locks; "lake": the lake glints beyond, framed as at the start.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Stage3D } from "../../three/index";
import { DAWN, FOG, Flight, k01, Ship } from "./props";
import { OVER } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ship = m.at("ship", 10);
  const time = m.at("time", 26);
  const lake = m.at("lake", 40);
  const end = Math.max(m.end, lake + 16);
  const x = -4 + 8.6 * k01(f, 0, Math.max(12, end));
  const keys = direct({}, [
    { at: 0, move: "push", look: [10, 1.4, 0], dir: [-0.78, 0.55, 0.3], from: 20, to: 18, dur: Math.max(10, time), fov: 42 },
    { at: time, move: "push", look: [7, 0.8, 0], dir: OVER, to: 13, dur: Math.max(12, end - time) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DAWN} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={30} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-loop" />
        <Flight levels={[0, 0.2, 1]} gates={[1, 0, 0, 0]} f={f} />
        <Ship x={x} level={0} f={f} hit={[ship, lake]} seed="pan2" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
