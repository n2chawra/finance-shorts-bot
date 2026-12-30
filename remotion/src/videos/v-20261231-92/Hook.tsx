// Hook: "This septic tank is climbing out of the yard,"
// Frame 0 flashes forward to the harm: the concrete box already a foot out of the soaked lawn, sod torn round it. Then the
// same yard a moment earlier: "septic" the near lid tips up in the wet grass, water welling round its rim; "climbing" the
// box's shoulder heaves up under it, the sod tearing off its top; "yard" the lawn in front rolls back on the dark wet
// pit it is rising out of (the reveal). The next beat (Pumped) carries on from exactly here.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Stage, View, motion } from "../../flat/kit";
import { FloorWater } from "../../flat/home/effects";
import { Clods, Gush } from "../../flat/home/septic";
import { Dog, HOOK_END, SoakedYard, TANK, cam, flash } from "./props";

const FLASH = 14;   // the flash-forward ends with the first word
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const se = m.at("septic", 22), cl = m.at("climbing", 47), ya = m.at("yard", 81);
  const fwd = f < FLASH;
  const lid = m.lerp([se, se + 10], [0, 1]) * (0.75 + 0.25 * Math.sin(f / 3));
  const lift = m.lerp([cl, cl + 28], [0, HOOK_END.lift]) + 2 * Math.sin(f / 5);
  const sod = m.lerp([cl, cl + 24], [1, 0]);
  const open = m.lerp([ya - 2, Math.min(ya + 18, m.end - 1)], [0, 1]);   // fully open by the cut: Pumped starts open
  const well = m.lerp([FLASH, se + 6], [0.3, 1]);
  const c = fwd
    ? { zoom: 1.12 + 0.002 * f, cx: 340, cy: 1130 }
    : cam(m, [{ f: FLASH, z: 1.3, cx: 240, cy: 1240 }, { f: cl - 4, z: 1.16, cx: HOOK_END.cx, cy: HOOK_END.cy }], 26);
  // "septic": water jets up round the near lid's rim as it tips; "climbing": the sod bursts and clods fly off the box
  const lidX = TANK.x - TANK.w * 0.26, lidY = TANK.y - 22;
  const jet = fwd ? 0 : m.lerp([se - 2, se + 8], [0, 0.8]) * m.lerp([cl + 4, cl + 20], [1, 0.25]);
  const throwP = fwd ? 0 : m.lerp([cl, cl + 26], [0, 1], (x) => x);
  const tank = fwd
    ? { lift: 150 + f * 1.5, tilt: -5, sod: 0, well: 1, open: 0.6, sheet: 1, lid: 0.4 }
    : { lift, tilt: HOOK_END.tilt * m.lerp([cl, m.end], [0, 1]), sod, lid, well, open };
  return (
    <Stage p={p} bg="#8e9aab">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <SoakedYard t={f} tank={tank} rain={0.3}
          over={<g>
          {/* the farm dog on the patio jumps back when the lid tips, then backs off as the box heaves */}
          {!fwd ? <g transform={`translate(${560 + 40 * m.lerp([se, se + 8], [0, 1]) + 60 * m.lerp([cl, cl + 20], [0, 1])} ${1150 - 30 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - se) / 8)) * Math.PI))}) scale(-0.62 0.62)`}>
            <Dog x={0} y={0} t={f} pull={m.lerp([se, se + 6], [0, 1])} />
          </g> : null}
          <Gush x={lidX} y={lidY - 6} k={jet} t={f} spread={90} drop={30} up={70} color="#8fa7a8" />
          <Clods x={TANK.x} y={TANK.y - 40} p={throwP} n={11} spread={300} height={260} seed="hook-clods" />
          <Alive x={800} y={1470} hit={cl}>
            <FloorWater x={800} y={1470} rx={150} ry={36} k={0.7} t={f} seed="h-p1" color="#6f8fa0" />
            <FloorWater x={430} y={1770} rx={130} ry={30} k={0.6} t={f} seed="h-p2" color="#6f8fa0" />
          </Alive></g>} />
      </View>
      <Flash k={0.55 * flash(f, FLASH, 3)} />
    </Stage>
  );
};
export default Hook;
