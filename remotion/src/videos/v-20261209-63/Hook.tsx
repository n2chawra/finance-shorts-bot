// Hook: "अफ्रीका में कितने भारत समा जाएँगे?" Frame 0: Africa lit warm on the world map, India's official outline already
// lifted off and floating over the Indian Ocean. Africa traces on "अफ्रीका", the question badge pops on "कितने",
// India rises on "भारत" and glides toward Africa on "समा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift } from "../../flat/india";
import { FLOAT, NEAR, OnMap, Question, SAFF, W, World, africa, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const af = m.at("africa", 2), kt = m.at("kitne", 10), bh = m.at("bharat", 18), sm = m.at("sama", 26);
  const frame = lerpFrame(W.both, { center: [30, -6], scale: 860 }, m.lerp([sm - 2, sm + 18], [0, 1]));
  const glide = m.lerp([sm, sm + 20], [0, 1]);
  const to: [number, number] = [FLOAT[0] + (NEAR[0] - FLOAT[0]) * glide, FLOAT[1] + (NEAR[1] - FLOAT[1]) * glide];
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <World frame={frame} colors={africa(1, {})} india={false}>
          <g opacity={0.6 + 0.4 * m.pulse(af + 6, 14)}>
            {/* Africa's coast glows on its name: a warm halo over the lit continent */}
          </g>
          <Alive x={540} y={600} hit={bh}><IndiaLift to={to} k={m.lerp([0, bh + 10], [0.92, 1])} fill={SAFF} /></Alive>
          <OnMap at={[17, 8]}>{(x, y) => <Alive x={x} y={y} hit={kt}><Question x={x} y={y} k={m.pop(kt, 9)} t={m.t} /></Alive>}</OnMap>
        </World>
      </View>
    </Stage>
  );
};

export default Hook;
