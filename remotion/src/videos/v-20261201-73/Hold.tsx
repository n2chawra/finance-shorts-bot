// Hold: "छोड़ो, तो वही ज़ोर नोक को टोपी के अंदर दबाए रखता है।"
// Frame 0 (close): the thumb holds the arm down; "छोड़ो": it lets go and lifts; "वही": the coil unwinds and the arm
// springs up; "नोक": the point rises into the open side of the cap; "टोपी" (extreme): it slides under the hood and
// stops; "दबाए": the arm stays pressed up inside the hood, the point hidden.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt, k01 } from "../../three/daylight/rack";
import { COIL, SS, StandStage } from "./props";

const Hold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chodo = m.at("छोड़ो", 0);
  const nok = m.at("नोक", 35);
  const topi = m.at("टोपी", 55);
  const dabae = m.at("दबाए", 75);
  const thumb = 1 - k01(f, chodo + 2, 12);
  const spring = k01(f, chodo + 6, 26);
  const press = 1 - spring + (f > topi ? 0.02 * Math.sin((f - topi) * 1.5) * Math.max(0, 1 - (f - topi) / 20) : 0);
  const capX = COIL[0] + SS * 2.15;
  const pose = camAt(f, [
    { at: 0, pos: [3.2, 6.8, 13], look: [2.2, 4.6, 0], fov: 36 },
    { at: nok, pos: [capX - 1, COIL[1] + 1.5, 7.5], look: [capX - 0.5, COIL[1], 0], fov: 34 },
    { at: topi, pos: [capX + 0.6, COIL[1] + 0.8, 4.8], look: [capX, COIL[1] + 0.1, 0], fov: 32 },
    { at: dabae, pos: [capX - 0.4, COIL[1] + 1.0, 5.4], look: [capX - 0.2, COIL[1] + 0.1, 0], fov: 32 },
  ], 18);
  return (
    <Freeze frame={f}>
      <StandStage f={f} pose={pose} open={0} press={Math.max(0, press)} thumb={thumb} yaw={0.15} />
    </Freeze>
  );
};
export default Hold;
