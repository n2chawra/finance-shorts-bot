// Pipe: "Down into a pipe under the cabin floor, racing back past the rows of seats toward the tail."
// The airliner cut open nose to tail. "pipe": the pipe lights; "floor": the floor turns see-through; "racing" (wide):
// the slug shoots along; "rows"/"seats": it passes under the seats; "tail": it reaches the rear.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, pipeAt, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, PlaneSet } from "./props";

const Pipe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pipe = m.at("pipe", 3);
  const floorW = m.at("floor", 18);
  const racing = m.at("racing", 30);
  const rows = m.at("rows", 45);
  const seats = m.at("seats", 55);
  const tail = m.at("tail", 75);
  const u = f < racing ? 0.04 : 0.1 + 0.25 * k01(f, racing, Math.max(6, rows - racing)) + 0.3 * k01(f, rows, Math.max(6, seats - rows)) + 0.3 * k01(f, seats, Math.max(6, tail - seats));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.6}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-pipe" />
        <Focus at={pipeAt(u)} range={4} />
        <PlaneSet f={f} hit={[racing, tail]} floorGhost={f >= floorW ? 1 : 0} lights={0.7} pipeLit={f >= pipe ? 0.6 : 0} slug={u} />
        <Label3D at={pipeAt(0.3)} offset={[0, -0.6, 0.5]} text="vacuum pipe" start={pipe + 4} px={58} color={TECH.cyan} />
        <Label3D at={pipeAt(0.97)} offset={[0.2, 0.7, 0.4]} text="to the tail" start={tail} px={56} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Pipe;
