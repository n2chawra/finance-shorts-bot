// Hook: "The border between the US and Canada runs dead straight for half a continent. Why?" Frame 0: the prairie border
// already glowing between the two flags with a ruler hovering over it; the line draws on west to the Pacific, both
// countries trace round in their flags, the ruler slams down, the camera pulls back, a question mark drops on the line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { TexturedTerritory } from "../../flat/texture";
import { CONT, GOLD, HOOK, LINE_49, Line, Map, On, Planted, Ruler, SEA, STRAIT, mix, pair } from "./props";

const QMark: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={230} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={230} textAnchor="middle" fill={GOLD} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const us = m.at("us", 3), ca = m.at("canada", 12), bo = m.at("border", 20), st = m.at("straight", 34), co = m.at("ruler", 50), wh = m.at("why", 66);
  const f = mix(HOOK, CONT, m.lerp([co - 4, co + 26], [0, 1]));
  const draw = m.lerp([0, co + 10], [0.7, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <Map f={f} colors={pair({ us: { trace: m.lerp([us, us + 22], [0, 1]), lift: 0.2 + 0.2 * m.pulse(us + 10, 12) }, ca: { trace: m.lerp([ca, ca + 22], [0, 1]), lift: 0.2 + 0.2 * m.pulse(ca + 10, 12) } })}>
          <TexturedTerritory name="Canada" detail={f.scale > 1400 ? "50m" : "110m"} at={ca} dur={22} color={GOLD} opacity={0.22} />
          <Line via={[...LINE_49].reverse()} k={draw} width={30} glow={1} head />
          <Line via={STRAIT} k={m.lerp([co, co + 20], [0, 1])} width={10} />
          <On at={[-126.5, 49]} draw={(x0, y) => <On at={[-90, 49]} draw={(x1) => <Ruler x0={Math.max(x0, 30)} x1={Math.min(x1, 920)} y={y - 18 + (1 - m.pop(st)) * -110} k={1} h={130} hit={st + 8} />} />} />
          <MapLabel at={[-100, 56]} text="CANADA" size={62} hit={ca} />
          <On at={[-112, 55.5]} draw={(x, y) => <Planted x={x} y={y} k={1} size={0.9} t={m.t}>{(fx, fy, w, h) => <FlagArt name="Canada" x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <On at={[-112, 42.5]} draw={(x, y) => <Planted x={x} y={y} k={1} size={0.9} t={m.t}>{(fx, fy, w, h) => <FlagArt name="United States of America" x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <MapLabel at={[-100, 43]} text="USA" size={62} hit={us} />
          <On at={[-109, 49]} draw={(x, y) => <QMark x={x} y={y - 120} k={m.pop(wh - 2)} t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
