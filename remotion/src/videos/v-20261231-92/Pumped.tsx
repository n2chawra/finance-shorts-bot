// Pumped: "hours after a truck pumped it empty."
// The same yard, the same framing the hook ended on, the box still rising: "hours" it heaves again at once and muddy
// water spills over the torn rim; "truck" it tilts and the house pipe's end pokes up out of the torn sod beside it;
// "pumped" muddy water boils up in the pit along the box; "empty" it rises another few inches, puddles sloshing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FloorWater } from "../../flat/home/effects";
import { Bubbles } from "../../flat/house";
import { Gush, Ruts } from "../../flat/home/septic";
import { Dog, HOOK_END, HOUSE_PIPE, SoakedYard, TANK, cam } from "./props";

const Pumped: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ho = m.at("hours", 2), tr = m.at("truck", 26), pm = m.at("pumped", 34), em = m.at("empty", 52);
  const lift = HOOK_END.lift + m.lerp([ho, ho + 10], [0, 28]) + m.lerp([em, em + 16], [0, 26]) + 2 * Math.sin(f / 5);
  const tilt = HOOK_END.tilt - m.lerp([tr, tr + 12], [0, 2]);
  const slosh = m.lerp([em, em + 8], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.16, cx: HOOK_END.cx, cy: HOOK_END.cy }, { f: tr, z: 1.12, cx: 420, cy: 1260 }], 30);
  // "truck": the truck's tyre ruts, filled with rain, run across the lawn to the tank; "hours": water gushes over the rim
  const ruts = m.lerp([tr - 4, tr + 16], [0, 1]);
  const spill = m.lerp([ho, ho + 8], [0, 1]) * m.lerp([tr, tr + 20], [1, 0.4]) + m.lerp([em, em + 8], [0, 0.7]);
  const lidOpen = m.lerp([em - 2, em + 8], [0, 1]);
  return (
    <Stage p={p} bg="#8e9aab">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SoakedYard t={f} rain={0.3}
          under={<Ruts from={[1180, 1980]} to={[560, 1360]} k={ruts} t={f} gap={150} width={44} />}
          tank={{ lift, tilt, sod: 0, well: 1, open: 1, lid: lidOpen, sheet: m.lerp([ho, ho + 8], [0, 1]), pipe: { from: HOUSE_PIPE, k: m.lerp([tr - 2, tr + 10], [0, 0.45]), snap: 0 } }}
          over={<g>
            <g transform={`translate(${680 + 20 * Math.sin(f / 7)} 1150) scale(-0.62 0.62)`}><Dog x={0} y={0} t={f} pull={0.6 + 0.4 * Math.sin(f / 5)} /></g>
            {[-1, 1].map((s) => <Gush key={s} x={TANK.x + s * (TANK.w / 2 - 20)} y={TANK.y - lift + 30} k={spill} t={f + s * 7} spread={70} drop={110} up={20} jets={4} />)}
            {/* "pumped": muddy water boils up in the pit along the box */}
            <Alive x={TANK.x} y={1500} hit={pm}>
              <Bubbles x={TANK.x - 260} y={1440} w={520} h={180} k={m.lerp([pm - 4, pm + 8], [0, 1])} t={f} seed="h-boil" r={14} />
            </Alive>
            <Alive x={620} y={1600} hit={em}><g transform={`translate(${14 * Math.sin(f / 4) * slosh} 0)`}>
              <FloorWater x={800} y={1470} rx={150} ry={36} k={0.7 + 0.3 * slosh} t={f} seed="h-p1" color="#6f8fa0" />
              <FloorWater x={430} y={1770} rx={130} ry={30} k={0.6 + 0.4 * slosh} t={f} seed="h-p2" color="#6f8fa0" />
            </g></Alive>
          </g>} />
      </View>
    </Stage>
  );
};
export default Pumped;
