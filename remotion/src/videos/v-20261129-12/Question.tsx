// "So who decides how much water flows down to all of them?" A question mark pops over the river; the camera pulls back
// over the whole river; blue drops pulse and run down it; the five downstream countries pulse.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Stage, View, motion } from "../../flat/kit";
import type { Fill } from "../../flat/map";
import { Map, QMark, River, WIDE, mix, useRiver, type Frame } from "./props";

const MID: Frame = { center: [102.5, 17.0], scale: 2600 };
const DOWN = ["Myanmar", "Laos", "Thailand", "Cambodia", "Vietnam"];

const Drops: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const { point } = useRiver();
  if (k <= 0) return null;
  return <g>{Array.from({ length: 8 }).map((_, i) => { const [x, y] = point(((t / 120 + i / 8) % 1)); return <Ball key={i} x={x} y={y} r={14 * Math.min(1, k)} fill="#5fc3f0" sw={3} shadow={false} />; })}</g>;
};

const Question: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("who", 2), de = m.at("decides", 10), wa = m.at("water", 30), dn = m.at("down", 44), al = m.at("all", 60);
  const f = mix(MID, WIDE, m.lerp([de, de + 24], [0, 1]));
  const colors: Record<string, Fill> = {};
  DOWN.forEach((n, i) => { colors[n] = { fill: "#e0a85a", k: 0.25 + 0.5 * m.lerp([al + i * 2, al + i * 2 + 8], [0, 1]), lift: 0.3 * m.pulse(al + i * 2 + 6, 8) }; });
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={colors}>
          <River t={m.t} glow={m.pulse(wa + 4, 12)} />
          <Drops k={m.lerp([dn, dn + 10], [0, 1])} t={m.t} />
        </Map>
      </View>
      <QMark x={540} y={560 + 20 * m.wave(30, 1)} size={190} k={m.pop(wh, 12)} t={m.t} />
    </Stage>
  );
};
export default Question;
