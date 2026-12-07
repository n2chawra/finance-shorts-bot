// "It buries country after country, from the Atlantic coast far into the east." Europe under Canada's shape: on
// "buries" it settles down; on "country" a name fades under it; on "after" more fade; on "Atlantic" the camera runs
// along the Atlantic coast; on "east" it pulls back to show Canada running far to the east.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMap, OVER, SEA, TrueLift, camMix, euColors } from "./props";

const NAMES: [string, [number, number]][] = [["FRANCE", [2.5, 46.6]], ["GERMANY", [10.4, 51.2]], ["POLAND", [19.4, 52.1]], ["SWEDEN", [16, 62]]];

const Cover: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bu = m.at("buries", 2), co = m.at("country", 12), af = m.at("after", 20), at = m.at("atlantic", 40), ea = m.at("east", 60);
  const cam = camMix(camMix(OVER, { center: [0, 50], scale: 1300 }, m.lerp([at - 4, at + 12], [0, 1])), { center: [16, 55], scale: 780 }, m.lerp([ea, m.end], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={euColors(() => 1)}>
          {NAMES.map(([n, ll], i) => <MapLabel key={n} at={ll} text={n} size={48} k={1 - m.lerp([co + i * 6, co + i * 6 + 8], [0, 1])} />)}
          <g opacity={0.6 + 0.3 * m.lerp([bu, bu + 10], [0, 1])}><TrueLift to={[12, 54]} k={1} flag="European Union" label={m.t > ea ? "CANADA" : undefined} /></g>
          <MapLabel at={[-8, 45]} text="ATLANTIC COAST" size={46} k={m.pop(at)} hit={af} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Cover;
