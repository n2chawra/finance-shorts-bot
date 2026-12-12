// Turn: "But a few hit land: Indonesia lands across Brazil and Colombia." A LAND! stamp slams on northern South
// America, its coast glows; Indonesia traces in its flag and flips through the Earth, landing across Brazil (which
// flashes in its flag) and then Colombia, the camera pushing in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Stamp } from "../../flat/life";
import { Antipode } from "../../flat/antipode";
import { FILL, GeoMap, On, SEA, camMix, flagged } from "./props";

const WIDE = { center: [-62, 0] as [number, number], scale: 420 };
const CLOSE = { center: [-66, 2] as [number, number], scale: 600 };

const Indonesia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fe = m.at("others", 4), la = m.at("land", 14), id = m.at("indonesia", 34), br = m.at("brazil", 62), co = m.at("colombia", 80);
  const k = m.lerp([id, br], [0, 1]);
  const cam = camMix(WIDE, CLOSE, m.lerp([br, co + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{
            Brazil: flagged("Brazil", br, m.t, { k: m.lerp([br - 4, br + 6], [0, 1]) }),
            Colombia: flagged("Colombia", co, m.t, { flag: "Colombia", k: m.lerp([co - 4, co + 6], [0, 1]) }),
            Venezuela: { fill: "#e9d8a6", k: m.lerp([la, la + 10], [0, 1]), trace: m.lerp([la, la + 20], [0, 1]) },
          }}>
          <Antipode name="Indonesia" k={k} fill={FILL.Indonesia} flag="Indonesia" hit={br} />
          <MapLabel at={[-52, -10]} text="BRAZIL" size={56} k={m.pop(br + 4)} />
          <MapLabel at={[-74, 5]} text="COLOMBIA" size={52} k={m.pop(co + 2)} />
          <On at={[-60, 10]} draw={(x, y) => <Stamp x={Math.min(Math.max(x, 260), 820)} y={Math.max(y - 120, 360)} text="LAND!" size={96} k={m.pop(fe)} hit={la} out={id + 6} />} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Indonesia;
