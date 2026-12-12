// "And Canada? Its far north lands on the ice of Antarctica, and the rest drops into the cold far south of the Indian
// Ocean." Canada traces in its flag, its Arctic islands light on "north", it flips south with the camera riding along
// on "ice", its northern islands land on Antarctica's ice (the ice flashes) on "Antarctica", the rest settles on open
// sea with rings and frost, and an INDIAN OCEAN label writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, On, SEA, Splash, flagged, hopCam, inOut } from "./props";

const Canada: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("canada", 2), no = m.at("north", 24), ic = m.at("ice", 44), an = m.at("antarctica", 64), re = m.at("rest", 84), co = m.at("cold", 104), ind = m.at("indian", 124);
  // a 40-frame flight from just after "north" to "Antarctica" (was 22 frames, a jump), the camera hopping with it
  const k = m.lerp([no + 10, an + 2], [0, 1], inOut);
  const cam = hopCam(HOME.Canada!, k, 300, 200, 300, 4);
  const land = antipodeAt(HOME.Canada!, 1);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([an, m.end], [1.0, 1.08])}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{
            Canada: flagged("Canada", ca, m.t, { lift: 0.2 + 0.3 * m.pulse(no, 14), k: m.lerp([ic, ic + 10], [1, 0.3]) }),
            Antarctica: { fill: FILL.Antarctica!, k: 1, trace: m.lerp([an, an + 18], [0, 1]), lift: 0.2 * m.pulse(an, 16) },
          }}>
          <Antipode name="Canada" k={k} fill={FILL.Canada} flag="Canada" ghost={m.lerp([ic, ic + 10], [0, 1])} hit={an} />
          <On at={[land[0], land[1] + 6]} draw={(x, y) => <Splash x={x} y={y} r={200} t={m.t} from={re} color="#e8f6ff" />} />
          <On at={[land[0] - 20, land[1] + 10]} draw={(x, y) => <Splash x={x} y={y} r={120} t={m.t} from={co} color="#ffffff" />} />
          <MapLabel at={[land[0], land[1] + 18]} text="INDIAN OCEAN" size={54} k={m.pop(ind)} />
          <MapLabel at={[land[0] + 10, -78]} text="ANTARCTICA" size={48} k={m.pop(an + 6)} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Canada;
