// "India drops into the open Pacific, close to Easter Island." India traces in its flag and flips through the Earth with
// the camera riding along, dropping into the sea on "drops"; rings spread on "open", a PACIFIC label writes on, and a pin
// drops on Easter Island as the camera pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, On, SEA, Splash, camMix, flagged, hopCam, inOut, linear } from "./props";

const EASTER: [number, number] = [-109.4, -27.1];

const India: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ind = m.at("india", 2), dr = m.at("drops", 14), op = m.at("open", 32), pa = m.at("pacific", 44), ea = m.at("easter", 62);
  // a 28-frame flight (was 16, a jump), the camera hopping back and over with it, landing a little nearer
  const k = m.lerp([ind - 4, dr + 14], [0, 1], inOut);
  const ride = hopCam(HOME.India!, k, 380, 210, 430);
  const land = antipodeAt(HOME.India!, 1);
  const cam = camMix(ride, { center: [(land[0] + EASTER[0]) / 2, -24], scale: 540 }, m.lerp([ea - 6, ea + 22], [0, 1], linear));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale} colors={{ India: flagged("India", ind, m.t, { flag: "India" }) }}>
          <Antipode name="India" k={k} fill={FILL.India} flag="India" hit={dr + 14} />
          <On at={land} draw={(x, y) => <Splash x={x} y={y} r={200} t={m.t} from={op - 4} />} />
          <MapLabel at={[land[0], land[1] + 12]} text="PACIFIC" size={58} k={m.pop(pa)} />
          <MapPin at={EASTER} k={m.pop(ea)} color="#ffd84a" r={28} />
          <MapLabel at={[EASTER[0], EASTER[1] - 4]} text="EASTER ISLAND" size={46} k={m.pop(ea + 4)} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default India;
