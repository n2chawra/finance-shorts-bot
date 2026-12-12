// "Britain splashes down in the empty sea south of New Zealand." Britain traces in its flag and flips through the Earth
// with the camera riding along, landing with a splash on "splashes"; rings spread over empty sea, the camera pushes in on
// "south" as New Zealand above lights in its flag, and its label writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, On, SEA, Splash, camMix, flagged, hopCam, inOut, linear } from "./props";

const UK = "United Kingdom";
const NZ = { center: [176, -47] as [number, number], scale: 900 };

const Britain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bt = m.at("britain", 2), sp = m.at("splashes", 14), em = m.at("empty", 36), so = m.at("south", 50), ze = m.at("zealand", 66);
  // a 28-frame flight from "Britain" (it used to cross the world in 14 frames, a jump): the camera hops back and over
  // and comes down nearer than it left, then pushes on in to New Zealand on "south"
  const ld = sp + 18;
  const k = m.lerp([bt - 2, ld], [0, 1], inOut);
  const ride = hopCam(HOME[UK]!, k, 520, 250, 700);
  const cam = camMix(ride, NZ, m.lerp([so - 6, so + 24], [0, 1], linear));
  const land = antipodeAt(HOME[UK]!, 1);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{ [UK]: flagged(UK, bt, m.t, { flag: "United Kingdom" }), "New Zealand": flagged("New Zealand", so, m.t, { flag: "New Zealand", k: m.lerp([so - 4, so + 8], [0, 1]) }) }}>
          <Antipode name={UK} k={k} fill={FILL[UK]} flag={UK} hit={ld} detail="50m" />
          <On at={land} draw={(x, y) => <Splash x={x} y={y} r={170} t={m.t} from={ld - 2} />} />
          <MapLabel at={[172, -36]} text="NEW ZEALAND" size={52} k={m.pop(ze)} />
        </GeoMap>
      </View>
    </Stage>
  );
};
export default Britain;
