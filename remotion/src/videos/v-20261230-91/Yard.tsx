// Yard: "Because out in the yard, rain soaks down past the grass,"
// The back yard of the same house at night in a downpour: the porch light on, the downspout gushing onto its splash block,
// rain striking the lawn in rings everywhere. On "soaks" the camera comes down to the lawn by the wall and holds: the puddle
// there shrinks into the turf, leaving it dark and wet; on "down" the drops that land no longer ring, they sink straight in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { BackYard, YardLight, Y } from "../../flat/home/yard";
import { Jet } from "../../flat/home/effects";
import { cam } from "./props";

const Yard: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yard = m.at("yard", 6), soaks = m.at("soaks", 40), down = m.at("down", 60), grass = m.at("grass", 80);
  const c = cam(m, [{ f: 0, z: 1.02, cx: 540, cy: 920 }, { f: soaks - 8, z: 1.22, cx: 680, cy: 1120 }], 44);
  const sink = m.lerp([soaks, grass + 16], [0, 1]);
  const puddle = 0.95 - 0.75 * sink;
  // raindrops striking the lawn: a ring each, and from "down" a bead that sinks into the turf instead
  const hits = Array.from({ length: 22 }, (_, i) => ({ x: 380 + ((i * 173) % 760), y: 1090 + ((i * 97) % 360), ph: (i * 11) % 24 }));
  return (
    <Stage p={p} bg="#10162a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <BackYard t={f} rain={0.85 + 0.15 * m.lerp([yard, yard + 10], [0, 1])} puddle={puddle} bare />
        {/* the soaked turf the puddle leaves behind */}
        <Alive x={Y.puddle.x} y={Y.puddle.y + 30} hit={soaks}><ellipse cx={Y.puddle.x} cy={Y.puddle.y + 30} rx={260} ry={60} fill="#1f3a1c" opacity={0.6 * sink} /></Alive>
        <YardLight night={0.85} porch={1} window={1} />
        <Jet x={Y.downspout.x} y={Y.downspout.y - 6} angle={70} reach={60} drop={10} w={26} k={1} t={f} />
        {hits.map((h, i) => {
          const u = ((f + h.ph) % 24) / 24, sinking = f > down + (i % 6) * 3;
          return <g key={i} data-probe="skip">
            {!sinking ? <ellipse cx={h.x} cy={h.y} rx={6 + 34 * u} ry={2 + 9 * u} fill="none" stroke="#cfe9ff" strokeWidth={3} opacity={0.8 * (1 - u)} />
              : <ellipse cx={h.x} cy={h.y - 18 + 30 * u} rx={7} ry={10 * (1 - u)} fill="#8fd8ff" opacity={0.9 * (1 - u)} />}
          </g>;
        })}
      </View>
    </Stage>
  );
};
export default Yard;
