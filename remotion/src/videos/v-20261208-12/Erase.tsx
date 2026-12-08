// "The long border where Russia meets China is rubbed right off the map." A big eraser drops onto the border's west
// end and sweeps along it; the line vanishes behind it in crumbs; the two flags give way to one colour; the camera
// pulls back on one country.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMap, ASIA, BORDER, BORDER_CAM, BORDER_W, Crumbs, Eraser, Line, MERGED, SEA, camMix, pairColors, usePointOn } from "./props";

const Rubber: React.FC<{ k: number; t: number; drop: number; rub: number }> = ({ k, t, drop, rub }) => {
  const xy = usePointOn(BORDER, k);
  return xy ? <Eraser x={xy[0]} y={xy[1] - 40} s={110} t={t} k={drop} rub={rub} /> : null;
};

const Erase: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("the", 2), lo = m.at("long", 8), me = m.at("meets", 30), ru = m.at("rubbed", 50), ri = m.at("right", 62), ma = m.at("map", 74);
  const sweep = m.lerp([me, ma], [0, 1]);
  const merged = m.t >= ri ? 1 : 0;
  const cam = camMix(BORDER_CAM, ASIA, m.lerp([ma, m.end], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={pairColors(merged)}>
          {merged ? null : <Line via={BORDER} color="#ffd166" width={9} glow={m.pulse(lo, 20)} k={1} />}
          <Line via={BORDER} color={merged ? MERGED : "#e8d4a2"} width={16} ink={false} k={sweep} />
          <Line via={BORDER_W} color={merged ? MERGED : "#e8d4a2"} width={16} ink={false} k={merged} />
          <MapLabel at={[124, 56]} text="RUSSIA" size={54} hit={me} />
          <MapLabel at={[124, 45]} text="CHINA" size={54} hit={ru} />
          <Crumbs via={BORDER} k={m.lerp([ru, ma], [0, 1])} t={m.t} />
          <Rubber k={sweep} t={m.t} drop={m.pop(th) * (1 - m.lerp([ma, ma + 10], [0, 1]))} rub={m.t > me && m.t < ma ? 1 : 0} />
        </AMap>
      </View>
      <Flash k={0.4 * m.pulse(ri, 8)} />
    </Stage>
  );
};
export default Erase;
