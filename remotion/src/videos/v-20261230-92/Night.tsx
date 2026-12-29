// Night: "Then at night, when every tap is off, pumps at the plant fill it back up,"
// The town under the stars; "tap" its windows go out one by one; "pumps" the pump house by the river lights up and its
// pumps turn; "plant" water climbs the pipe up the hill; "fill" the camera rises to the tower, its opened tank filling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { T, TownHill } from "../../flat/home/tower";
import { cam } from "./props";

const Night: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ni = m.at("night", 4), ta = m.at("tap", 20), pu = m.at("pumps", 40), pl = m.at("plant", 54), fi = m.at("fill", 70);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 480, cy: 1150 }, { f: pu - 8, z: 1.3, cx: 260, cy: 1420 }, { f: fi - 10, z: 1.25, cx: 720, cy: 700 }], 30);
  return (
    <Stage p={p} bg="#0d1430">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <TownHill t={f} night={m.lerp([0, ni + 10], [0.6, 1])} lights={0.9} outGo={m.lerp([ta, ta + 30], [0, 1])} pumps={m.lerp([pu, pu + 8], [0, 1])}
          climb={m.lerp([pl, pl + 8], [0, 1])} tankOpen={m.lerp([fi - 10, fi + 10], [0, 1])} level={m.lerp([fi, m.end], [0.3, 0.8])} />
        <g data-probe="skip" opacity={m.lerp([pu - 4, pu + 6], [0, 1])}>
          {[0, 1].map((i) => { const x = T.plant.x + 60 + i * 110, y = T.plant.y + 40, a = (f - pu) * 14 * m.lerp([pu, pu + 20], [0.2, 1]);
            return <g key={i}><rect x={x - 40} y={y - 8} width={80} height={56} rx={8} fill="#3f6fa0" stroke="#11131c" strokeWidth={4} />
              <circle cx={x} cy={y - 20} r={34} fill="#9aa7b4" stroke="#11131c" strokeWidth={5} />
              {[0, 60, 120].map((d) => <line key={d} x1={x + 28 * Math.cos(((a + d + i * 30) * Math.PI) / 180)} y1={y - 20 + 28 * Math.sin(((a + d + i * 30) * Math.PI) / 180)} x2={x - 28 * Math.cos(((a + d + i * 30) * Math.PI) / 180)} y2={y - 20 - 28 * Math.sin(((a + d + i * 30) * Math.PI) / 180)} stroke="#11131c" strokeWidth={6} />)}
              <circle cx={x} cy={y - 20} r={7} fill="#ffd27a" /></g>; })}
        </g>
        <Alive x={T.plant.x + T.plant.w / 2} y={T.plant.y - 80} hit={pu}><Glow x={T.plant.x + T.plant.w / 2} y={T.plant.y - 80} r={70} color="#ffd27a" o={0.6 * m.lerp([pu, pu + 6], [0, 1])} /></Alive>
      </View>
    </Stage>
  );
};
export default Night;
