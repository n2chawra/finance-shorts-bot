// Promise: "Darker means more people per square kilometre, and this one beats both. Find yours." Held where the promise
// left South Asia: the legend card drops in at the top, its rows pale to dark, the darkest row lifting on "people";
// on "kilometre" a square-kilometre tile draws itself round the dark country and fills with people; on "this" the
// question mark punches; on "both" India's and China's callouts swing in with their values while the dark country,
// darker than the legend's darkest row, lifts and its border flashes; on "yours" the callouts leave and the camera
// pulls out over the whole coloured world as a FIND YOURS glass glides onto the map.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Callout, Legend as Key } from "../../flat/choropleth";
import { BD, COLORS, DMap, Glass, KmTile, NT_END, On, QMark, SEA, WORLD, bdDark, camMix, dataOf } from "./props";

const Legend: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const da = m.at("darker", 10), pe = m.at("people", 38), km = m.at("kilometre", 66), th = m.at("this", 85), bo = m.at("both", 113), yo = m.at("yours", 132);
  const cam = camMix(NT_END, WORLD, m.lerp([yo - 12, yo + 18], [0, 1]));
  const near = 1 - m.lerp([yo - 12, yo - 2], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.006)}>
        <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} fill={1} sweep="west" hit={bo}
          flagged={bdDark({ lift: 0.2 + 0.25 * m.lerp([bo, bo + 10], [0, 1]) + 0.1 * m.pulse(th, 10), traceColor: m.t >= bo ? "#ffffff" : "#ffd84a" })}>
          <On at={BD} draw={(x, y) => <KmTile x={x} y={y + 10} s={190 * near + 20} k={m.lerp([km, km + 16], [0, 1]) * near} fill={m.lerp([km + 8, th], [0, 1])} />} />
          <On at={BD} draw={(x, y) => <QMark x={x + 10} y={y - 180} size={180} k={near} hit={th} t={m.t} />} />
          <Callout name="India" text={d.text?.India} at={[78.5, 21]} k={m.pop(th + 12) * near} hit={bo} cardX={300} cardY={1180} size={56} />
          <Callout name="China" text={d.text?.China} at={[97, 34]} k={m.pop(th + 18) * near} hit={bo + 3} cardX={790} cardY={640} size={56} />
          <On at={[-40, 30]} draw={(x, y) => <Glass x={Math.max(240, x)} y={Math.max(560, y)} r={110} k={m.pop(yo + 8)} tag="FIND YOURS" />} />
        </DMap>
      </View>
      <Key data={d} x={60} y={150} w={640} k={m.pop(da)} colors={COLORS} title="PEOPLE PER KM²" hi={m.t >= pe ? 4 : undefined} hit={bo} />
    </Stage>
  );
};
export default Legend;
