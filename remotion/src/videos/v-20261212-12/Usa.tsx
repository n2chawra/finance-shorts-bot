// "Flip the United States the same way, a thought experiment, and it lands in the Indian Ocean, almost all sea." The US
// in its flag lifts on "Flip", its dashed home outline behind it; a THOUGHT EXPERIMENT sign drops; the camera rides
// with it as it folds over the equator and lands in the southern Indian Ocean on "Indian"; rings spread on "sea".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, On, SEA, Splash, flagged, hopCam, inOut } from "./props";

const US = "United States of America";

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sa = m.at("same", 16), la = m.at("lands", 70), fl = m.at("flip", 0), un = m.at("united", 6), th = m.at("thought", 30), ind = m.at("indian", 90), se = m.at("sea", 120);
  // one eased flight from "same" to "Indian" (no stop half way); the camera hops with it, pulling back mid-flight
  const k = m.lerp([sa, ind], [0, 1], inOut);
  const home = HOME[US]!;
  const cam = hopCam(home, k, 330, 190, 280, -4);
  const land = antipodeAt(home, 1);
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <GeoMap w={W} h={H} center={cam.center} scale={cam.scale} colors={{ [US]: { ...flagged(US, fl, m.t), k: m.lerp([sa, sa + 10], [1, 0.25]) } }}>
          <Antipode name={US} k={k} fill={FILL[US]} flag={US} ghost={m.lerp([un, un + 10], [0, 1])} hit={ind} />
          <On at={land} draw={(x, y) => <Splash x={x} y={y} r={260} t={m.t} from={ind} />} />
          <MapLabel at={[land[0], land[1] - 14]} text="INDIAN OCEAN" size={54} k={m.pop(ind + 4)} />
        </GeoMap>
      </View>
      <Sign x={540} y={330} text="THOUGHT EXPERIMENT" size={52} w={760} h={110} pole={120} k={m.pop(th)} hit={se} />
    </Stage>
  );
};
export default Usa;
