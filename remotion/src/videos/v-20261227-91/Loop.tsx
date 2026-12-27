// Loop: "Which pipe in your house runs along an outside wall?"
// The house cut open in the snow: "pipe" the pipes in its walls light up; "house" the snow thickens; "runs" the pipe
// along the outside wall glows brighter; "outside" the camera dives to it; "wall" cut into the wall where the copper
// starts to swell beside its ice, as the video opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Ring, Stage, View, motion } from "../../flat/kit";
import { BX, CopperPipe, Faucet, GX, Gauge, NIGHT, NightHouse, PY, Wall, cam } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pipe = m.at("pipe", 2), house = m.at("house", 12), runs = m.at("runs", 20), outside = m.at("outside", 30), wall = m.at("wall", 40);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 540, cy: 900 }, { f: outside, z: 1.3, cx: NIGHT.px + 60, cy: NIGHT.hy - 120 }], 12);
  const w = { zoom: 1.3, cx: BX - 40, cy: PY - 40 };   // the hook's own first frame, so the end runs straight into it
  const inWall = f >= wall;
  return (
    <Stage p={p} bg="#18213b">
      {inWall ? (
        <View zoom={w.zoom} cx={w.cx} cy={w.cy}>
          <Wall t={f} frost={0.7}>
            <CopperPipe t={f} ice={410} bulge={0.3 + 0.05 * m.lerp([wall, m.end], [0, 1]) + 0.03 * Math.sin(f / 4)} press={0.55} rime={0.4} />
            <Alive x={GX} y={PY - 90} hit={wall + 4}><Gauge k={0.3 + 0.04 * Math.sin(f / 9)} t={f} /></Alive>
            <Faucet t={f} />
          </Wall>
        </View>
      ) : (
        <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
          <NightHouse t={f} lights={0.2} snow={0.7 + 0.3 * m.lerp([house, house + 8], [0, 1])} pipe={m.lerp([runs, runs + 6], [0.4, 1])} others={m.lerp([pipe, pipe + 8], [0, 1]) * (1 - 0.5 * m.lerp([runs, runs + 6], [0, 1]))} />
          <Ring x={NIGHT.px + 30} y={NIGHT.hy - 10} r={120} ry={230} k={m.lerp([runs, runs + 12], [0, 1])} color="#7fd0ff" />
          {/* cold creeping up the outside-wall pipe, the warm inside pipes left alone */}
          {Array.from({ length: 9 }, (_, i) => {
            const y = NIGHT.hy + 170 - i * 38;
            const on = m.lerp([runs + i * 2, runs + i * 2 + 6], [0, 1]);
            return <path key={i} d={`M${NIGHT.px - 22},${y} l10,-10 M${NIGHT.px + 22},${y - 14} l-10,-10`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={on} />;
          })}
        </View>
      )}
      <Flash k={m.pulse(wall, 5) * 0.5} />
    </Stage>
  );
};
export default Loop;
