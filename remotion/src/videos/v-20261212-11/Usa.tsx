// "Yet the United States touches just {fact3}: Canada to the north and Mexico to the south." A whip from South
// America to North America: the US traces in its flag on "United", its sign rolls up to the count on "just", then a
// pin drops on Canada and its long border glows, and a pin drops on Mexico and the southern border glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { CountSign, NbMap, On, Pins, SEA, camMix, dataOf, dropK, figOf, spots } from "./props";

const NA = { center: [-100, 42] as [number, number], scale: 540 };
const WIDE = { center: [-100, 44] as [number, number], scale: 430 };
const US = "United States of America";

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const un = m.at("united", 4), ju = m.at("just", 26), ca = m.at("canada", 44), no = m.at("north", 56), mx = m.at("mexico", 76);
  const cam = camMix(NA, WIDE, m.lerp([ca, ca + 22], [0, 1]));
  const k = dropK(m.t, ju, 12, 2);
  return (
    <>
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={0} dur={12}>
        <View zoom={1.02 + m.wave(80, 0.01)}>
          <NbMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} data={d}
            flagged={{ [US]: { flag: US, trace: m.lerp([un, un + 22], [0, 1]), lift: 0.3 }, Canada: { flag: "Canada", fill: "#d52b1e", k: m.lerp([ca, ca + 10], [0, 1]), trace: m.lerp([ca, ca + 20], [0, 1]) }, Mexico: { flag: "Mexico", fill: "#006847", k: m.lerp([mx, mx + 10], [0, 1]), trace: m.lerp([mx, mx + 18], [0, 1]) } }}>
            <MapRoute via={[[-123, 49], [-110, 49], [-95, 49], [-89, 48], [-83, 45.5], [-79, 43], [-75, 45], [-69, 47.3]]} k={m.lerp([ca, no + 10], [0, 1])} color="#ffd84a" width={14} />
            <MapRoute via={[[-117, 32.5], [-111, 31.3], [-106.5, 31.8], [-103, 29], [-99.5, 27.5], [-97.2, 25.9]]} k={m.lerp([mx, mx + 18], [0, 1])} color="#ffd84a" width={14} />
            <Pins spots={spots(["Canada", "Mexico"])} t={m.t} from={ju} span={12} r={30} hit={ca} />
            <MapLabel at={[-100, 60]} text="CANADA" size={56} k={m.pop(ca + 2)} />
            <MapLabel at={[-102, 19.5]} text="MEXICO" size={56} k={m.pop(mx + 2)} />
            <On at={[-98, 38]} draw={(x, y) => (
              <CountSign x={Math.min(Math.max(x, 340), 740)} y={Math.max(y - 40, 380)} fig={fig.us ?? ""} k={k} word="NEIGHBOURS" show={m.pop(ju - 2)} hit={mx + 6} w={620} />
            )} />
          </NbMap>
        </View>
      </MapWhip>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Usa;
