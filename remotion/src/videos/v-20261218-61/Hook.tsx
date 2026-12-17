// Hook: "दक्षिण-पूर्व एशिया के आठ देश, भारत में डालिए, सब समाएँगे?" Frame 0: India's official map and Southeast Asia, the
// eight countries already lit at home. Each traces in turn from "दक्षिण-पूर्व", a question badge drops on "आठ", India's
// rim runs round on "भारत", the camera moves toward India on "डालिए" and Cambodia lifts off on "समाएँगे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, FlowArrow } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { Badge, C, Ctry, EIGHT, F, MapView, OnMap, Pill, Rim, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("hoo0", 2), aa = m.at("hoo1", 22), bh = m.at("hoo2", 34), sa = m.at("hoo4", 50);
  const da = bh;
  // medium on "भारत": India and the mainland eight both in frame (never SE Asia pushed off the right edge)
  const frame = lerpFrame(F.region, F.medium, m.lerp([da - 4, da + 30], [0, 1]));
  // on "समाएँगे" Cambodia lifts on its shadow, then sets off west toward India
  const go = m.lerp([sa + 4, sa + 26], [0, 0.4]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(aa + 4, 8)}>
        <MapView frame={frame}>
          {EIGHT.map((n, i) => {
            const at = se + i * 3;
            return (
              <g key={n}>
                <Ctry name={n} k={n === "Cambodia" ? go : 0.06 * m.lerp([sa + i * 2, sa + 14 + i * 2], [0, 1])} o={0.55 + 0.45 * m.lerp([at - 6, at + 4], [0, 1])} lift={n === "Cambodia" ? m.lerp([sa, sa + 8], [0, 1]) : 0.5 * m.lerp([sa + i * 2, sa + 8 + i * 2], [0, 1])} />
                <TexturedTerritory name={n} color={C[n].fill} at={at} dur={14} hit={aa + 2} pattern="dots" opacity={0.35} />
              </g>
            );
          })}
          <Rim k={m.lerp([bh, bh + 22], [0, 1])} />
          {/* on "समाएँगे" a flow arrow runs from the eight into India: the question the video answers */}
          <OnMap at={[98, 19.5]}>{(x1, y1) => <OnMap at={[83.5, 22]}>{(x2, y2) => <FlowArrow from={[x1, y1]} to={[x2, y2]} k={m.lerp([sa - 2, sa + 12], [0, 1])} width={34} color="#ffffff" seed="pour" />}</OnMap>}</OnMap>
          <OnMap at={[89.5, 13]}>{(x, y) => <Alive x={x} y={y} hit={sa + 2}><Badge x={x} y={y} k={m.pop(aa, 10)} text="?" r={104} /></Alive>}</OnMap>
          <OnMap at={[80, 23]}>{(x, y) => <Alive x={x} y={y} hit={sa + 2}><Pill x={x} y={y} k={m.pop(bh + 4, 10)} text="भारत" bg="#e0812f" size={60} /></Alive>}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};
export default Hook;
