// Tile: "A buried pipe full of holes runs it downhill to the one spot built to flood: the pit."
// The same section, close on the perforated drain tile in its gravel under the slab, the ground water round it: on
// "holes" drops crowd in at its holes; on "runs" the water fills it from its high end and the camera follows it downhill
// to the right; on "pit" it pulls back on the pit, the tile pouring into it and its water climbing round the sleeping pump.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SumpGround } from "../../flat/home/sump";
import { cam } from "./props";

const Tile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pipe = m.at("buried", 10), holes = m.at("holes", 30), runs = m.at("downhill", 44), spot = m.at("spot", 80), pit = m.at("pit", 100);
  const tile = 0.08 + 0.2 * m.lerp([holes, runs], [0, 1]) + 0.72 * m.lerp([runs, spot], [0, 1]);
  const inflow = m.lerp([spot - 10, spot + 4], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.2, cx: 600, cy: 1290 }, { f: pipe, z: 1.36, cx: 560, cy: 1360 }, { f: runs, z: 1.36, cx: 760, cy: 1390 }, { f: pit, z: 1.18, cx: 800, cy: 1330 }], 30);
  return (
    <Stage p={p} bg="#0d1430">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SumpGround t={f} hit={pit} rain={1} soak={1} table={0.8} press={0.3} tile={tile} inflow={inflow} level={0.18 + 0.3 * m.lerp([spot, m.end], [0, 1])} grass={0.2} />
      </View>
    </Stage>
  );
};
export default Tile;
