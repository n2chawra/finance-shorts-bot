// Hollow: "That's why the wall can stay hollow, its gaps free for insulation and wires."
// Back on the living-room wall seen from the room, drywall off, the sheet holding behind: "hollow" the dark bays stand
// open; "gaps" close on one empty bay, glowing; "insulation" pink batts push into every bay; "wires" a yellow cable
// threads through holes in the studs to an outlet box, and the drywall slides back on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, Tag, View, motion } from "../../flat/kit";
import { FY, Room, STUD_GAP, WTOP, WX, Wall, cam } from "./props";

const Hollow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wall = m.at("wall", 4), hol = m.at("hollow", 8), gaps = m.at("gaps", 26), ins = m.at("insulation", 46), wires = m.at("wires", 70);
  const bay = WX + STUD_GAP * 2 + STUD_GAP / 2 + 10;
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 900 }, { f: gaps, z: 1.3, cx: bay, cy: 880 }, { f: wires - 6, z: 1.05, cx: 560, cy: 880 }], 40);
  const back = m.lerp([wires + 16, m.end - 6], [0, 1]);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <Alive x={540} y={FY} hit={wires}><Wall t={f} back="#a8773f" insul={m.lerp([ins, ins + 22], [0, 1])} wire={m.lerp([wires, wires + 16], [0, 1])} drywall={Math.max(back * 0.999, 0.25 * (1 - m.lerp([wall, wall + 10], [0, 1])))} lit={f >= hol && f < gaps ? m.lerp([hol, gaps], [0, 1]) : -1} /></Alive>
        {f >= gaps && f < ins + 10 ? <Glow x={bay} y={(FY + WTOP) / 2} r={150} ry={300} color="#9fd8ff" o={0.55 * m.lerp([gaps, gaps + 8], [0, 1])} /> : null}
        {f < ins ? <Tag x={bay - 150} y={WTOP + 60} w={300} h={100} size={60} text="EMPTY" k={m.pop(gaps + 2)} bg="#9fd8ff" /> : null}
      </View>
    </Stage>
  );
};
export default Hollow;
