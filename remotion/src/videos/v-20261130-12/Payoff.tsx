// "By the last count, about half of it was gone: just {fact4} square kilometres left." The island's old outline stays
// as a dashed line; the island shrinks inside it; the lost half flashes red; the area sign flips and lands on the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Isle, Map, On, SURTSEY, Sign, Waves, blob } from "./props";
import { Scenery } from "./props";

type Params = { fig?: { area?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const co = m.at("count", 4), ha = m.at("half", 18), go = m.at("gone", 30), ju = m.at("just", 44), wa = m.at("washed", 36), le = m.at("left", 58);
  const r = 200 - m.lerp([ha, go + 6], [0, 60]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.04 - m.lerp([le, le + 20], [0, 0.04]) + m.wave(70, 0.008)}>
        <Map f={{ center: [-20.5, 63.35], scale: 56000 }}>
          <Scenery t={m.t} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x} y={y + 360} t={m.t} n={6} />
              <Waves x={x - 420 + 600 * m.lerp([wa, wa + 24], [0, 1])} y={y - 60} t={m.t} n={6} k={m.lerp([wa, wa + 6], [0, 1]) * (1 - m.lerp([wa + 24, wa + 34], [0, 1]))} big={1.4} />
              <path d={blob(x, y, 200, 1.3)} fill="#c8453c" opacity={0.45 * m.pulse(go + 6, 12)} />
              <Isle x={x} y={y} r={r} t={m.t} />
              <path d={blob(x, y, 200, 1.3)} fill="none" stroke="#ffe08a" strokeWidth={12} strokeDasharray="26 18" opacity={m.lerp([co, co + 10], [0, 1])} />
            </g>
          )} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={560} y={430} label="SQUARE KM LEFT" value={countText(area, m.lerp([ha, go + 10], [0, 1]))} k={m.pop(co, 12)} flip={m.lerp([ju - 4, ju + 6], [0, 1])} w={460} />
      </svg>
    </Stage>
  );
};
export default Payoff;
