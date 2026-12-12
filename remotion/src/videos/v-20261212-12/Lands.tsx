// "Argentina lies right across China and Mongolia, one of the few flips that hits land." Close on China where the hook
// landed: flipped Argentina in its flag lying across it; Argentina's edge flashes on its name, China's border traces on
// "China", Mongolia's on "Mongolia", the camera eases in, and a LAND! stamp slams on "land".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Stamp } from "../../flat/life";
import { Antipode } from "../../flat/antipode";
import { FILL, GeoMap, On, SEA, camMix, inOut } from "./props";
import { CN } from "./Hook";

const CLOSE = { center: [110, 39] as [number, number], scale: 700 };

const Lands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ar = m.at("argentina", 0), cn = m.at("china", 30), mo = m.at("mongolia", 46), fe = m.at("few", 66), la = m.at("land", 96);
  const cam = camMix(CN, CLOSE, m.lerp([cn, fe], [0, 1], inOut));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{
            China: { fill: FILL.China!, flag: "China", k: 1, trace: m.lerp([cn, cn + 18], [0, 1]), lift: 0.15 * m.pulse(cn, 14) },
            Mongolia: { fill: "#c4272f", flag: "Mongolia", k: 1, trace: m.lerp([mo, mo + 16], [0, 1]), lift: 0.15 * m.pulse(mo, 14) },
          }}>
          <Antipode name="Argentina" k={1} fill={FILL.Argentina} flag="Argentina" hit={ar + 2} edge="#ffd84a" />
          <MapLabel at={[104, 26]} text="CHINA" size={60} hit={cn} />
          <MapLabel at={[103, 50]} text="MONGOLIA" size={52} hit={mo} />
          <MapLabel at={[116, 31]} text="ARGENTINA" size={48} k={m.pop(ar + 4)} />
          <On at={[100, 44]} draw={(x, y) => <Stamp x={Math.min(Math.max(x, 280), 800)} y={Math.max(y - 330, 380)} text="LAND!" size={96} k={m.pop(fe)} hit={la} />} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Lands;
