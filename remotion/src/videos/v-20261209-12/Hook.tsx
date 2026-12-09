// Hook: "Same flag, one country: Chad, Romania and every lookalike pair now have to merge." Frame 0: Romania and
// Chad in their near-identical flags with both flags waving on poles; each traces on its name, the camera pulls back and on "merge" Romania lifts off Europe and slides south toward Chad.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapLabel, MapRoute } from "../../flat/map";
import { TexturedTerritory } from "../../flat/texture";
import { AFRO_EU, CHAD, Map, On, Pole, ROM, SEA, camMix } from "./props";

const WIDE = { center: [20, 27] as [number, number], scale: 1350 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chad", 2), ro = m.at("romania", 12), wh = m.at("what", 24), la = m.at("lookalike", 34), fl = m.at("flag", 44), me = m.at("merge", 70), lo = me;
  const cam = camMix(AFRO_EU, WIDE, m.lerp([lo, lo + 24], [0, 1]));
  const lk = m.lerp([me - 4, m.end], [0, 0.45]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <Map w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{ Chad: { fill: CHAD, k: 1, flag: "Chad", trace: m.lerp([ch, ch + 22], [0, 1]), lift: 0.3 }, Romania: { fill: ROM, k: 1 - lk * 1.6, flag: "Romania", trace: m.lerp([ro, ro + 22], [0, 1]) } }}>
          <TexturedTerritory name="Chad" detail="50m" at={ch} dur={22} color="#ffd84a" opacity={0.2} hit={me} />
          {lk > 0 ? <Lift name="Romania" to={[22, 20]} k={lk} fill={ROM} flag="Romania" /> : null}
          <MapLabel at={[18.7, 15.4]} text="CHAD" size={58} hit={ch} />
          <MapLabel at={[25, 42.6]} text="ROMANIA" size={54} hit={ro} />
          <MapRoute via={[[16, 40], [27, 18]]} k={m.lerp([la, la + 14], [0, 1])} color="#ffffff" width={10} />
          <On at={[13, 41]} draw={(x, y) => <Pole name="Romania" x={x} y={y} w={200} hit={m.t < fl ? wh : fl} />} />
          <On at={[30, 12]} draw={(x, y) => <Pole name="Chad" x={x} y={y} w={230} hit={m.t < fl ? wh + 4 : fl + 4} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
