// Turn: "But the fourth sits north of Australia, half a world away. Why?" From Equatorial Guinea the camera whips
// east (a motion-blurred flight, eased, no cut) and comes down over Australia with New Guinea above it; Papua New
// Guinea traces round in its flag and its GUINEA sign drops on "Australia", Australia's flag planted on its west and
// its name clear of it; on "half" the camera rises as a thick gold dotted line runs all the way back west to Africa's
// Guinea Coast, half the world in frame; on "why" it comes back down onto Papua New Guinea and a question mark drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { MapLabel } from "../../flat/map";
import { MapWhip } from "../../flat/whip";
import { FlagArt } from "../../flat/flags";
import { Dotted, GN_C, Map, On, PACIFIC, PG, PG_C, Planted, QMark, SEA, flagFill, fly, mix, type Frame } from "./props";

const FROM: Frame = { center: [10.1, 2.3], scale: 7200 };    // where the last beat left us: Equatorial Guinea, close
const OZ: Frame = { center: [142, -13], scale: 1750 };        // New Guinea with Australia under it
const HALF: Frame = { center: [67, -3], scale: 330 };         // half the world: Africa to New Guinea

const Far: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fo = m.at("fourth", 16), au = m.at("australia", 39), ha = m.at("half", 55), wh = m.at("why", 92);
  const go = m.lerp([fo - 10, au - 2], [0, 1], (x) => x);
  const up = m.lerp([ha - 4, ha + 18], [0, 1]);
  const down = m.lerp([wh - 8, wh + 12], [0, 1]);
  const f = mix(mix(fly(FROM, OZ, go, 9), HALF, up), PACIFIC, down);
  const shown = m.lerp([au - 6, au + 6], [0, 1]);
  const colors = {
    Australia: { fill: "#e9c46a", k: shown },
    [PG]: flagFill(PG, { flag: "Papua New Guinea", k: shown, trace: m.lerp([au - 4, au + 18], [0, 1]), lift: 0.3 * shown + 0.25 * m.pulse(wh + 4, 8) }),
  };
  const auOut = 1 - up;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1 + m.wave(90, 0.006)}>
        <MapWhip at={fo - 6} dur={20} dir={1} zoomOn="map" zoom={0.05} strength={0.7}>
          <Map f={f} t={m.t} colors={colors} detail="50m">
            <MapLabel at={[139, -26.5]} text="AUSTRALIA" size={64} k={m.pop(au) * auOut} hit={au + 10} />
            <On at={[131, -19]} draw={(x, y) => <Planted x={x} y={y} k={m.pop(au + 6) * auOut} size={1.0} t={m.t}>{(fx, fy, w, h) => <FlagArt name="Australia" x={fx} y={fy} w={w} h={h} />}</Planted>} />
            <Dotted a={PG_C} b={GN_C} k={m.lerp([ha, ha + 22], [0, 1])} bend={0.1} width={18} />
            <On at={PG_C} draw={(x, y) => <Sign x={x - 110} y={y - 10} text="GUINEA" h={104} pole={240} k={m.pop(au + 2)} hit={ha} out={ha + 2} seed="pg" />} />
            <On at={PG_C} draw={(x, y) => <Sign x={x - 110} y={y - 10} text="GUINEA" h={104} pole={240} k={m.pop(wh + 6)} hit={wh + 16} seed="pg2" />} />
            <On at={PG_C} draw={(x, y) => <QMark x={x + 90} y={y - 300} k={m.pop(wh)} t={m.t} size={210} />} />
          </Map>
        </MapWhip>
      </View>
    </Stage>
  );
};
export default Far;
