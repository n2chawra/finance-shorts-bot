// "Laid side by side, Africa could hold Greenland {ratio} times over." Africa on Mercator's map; true-size Greenlands
// (flat/map.tsx Slide, each turned on the globe to its spot) drop in one after another, as many as the code-computed
// figure says, a counter sign ticking up with them; Africa traces bright on its name and the counter stamps on "over".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Slide } from "../../flat/map";
import { AFRICA, At, FIT_SPOTS, GL_FILL, GeoMap, SEA, Sign, africa, between } from "./props";

type Params = { fig?: { ratio?: string } };

const Fit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const n = Math.min(FIT_SPOTS.length, Math.max(1, parseInt(ratio, 10) || 1));
  const la = m.at("laid", 2), af = m.at("africa", 30), ov = m.at("over", 70);
  const span = Math.max(20, ov - la - 4);
  const dropAt = (i: number) => la + (i * span) / n;
  const landed = FIT_SPOTS.slice(0, n).filter((_, i) => m.t >= dropAt(i) + 6).length;
  const cam = between({ center: [20, -2], scale: 600 }, AFRICA, m.lerp([ov - 4, ov + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <GeoMap cam={cam} colors={africa(0.6, m.lerp([af, af + 22], [0, 1]))}>
          {FIT_SPOTS.slice(0, n).map((s, i) => {
            const a = m.lerp([dropAt(i), dropAt(i) + 8], [0, 1]);
            return a > 0 ? <g key={i} opacity={0.88 * a} transform={`translate(0 ${(1 - a) * -70})`}><Slide name="Greenland" to={s} k={1} fill={GL_FILL} flag="Greenland" /></g> : null;
          })}
          <At ll={[54, 28]}>{(x, y) => <Sign x={x - 120} y={y} text={`${landed}×`} label="GREENLANDS" k={m.pop(la)} w={380} size={78} bg={m.t >= ov ? "#7dd67a" : undefined} />}</At>
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Fit;
