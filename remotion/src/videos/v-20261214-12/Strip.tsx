// "One last strip came from Mexico, and the mainland map was finished."
// Close on the border south of the Gila: a Mexican flag stands on the last strip, MEXICO under it, and turns over to the
// US flag on "last"; the strip paints in gold from the east on "strip"; on "mainland" the camera pulls back slowly over
// the whole mainland; a gold line runs round the country's border and closes on "map"; FINISHED slams on "finished".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stamp, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Realm } from "../../flat/history";
import { FlagSwap, GrowMap, MAIN, RING, River, SEA, Track, US, camZoom } from "./props";

type Params = { fig?: { y?: string } };

const Strip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const y = (p.beat.params as Params).fig?.y;
  const la = m.at("last", 16), st = m.at("strip", 23), ma = m.at("mainland", 68), mp = m.at("map", 80), fi = m.at("finished", 91);
  const out = m.lerp([st + 18, mp + 4], [0, 1], (x) => x * x * (3 - 2 * x));
  const cam = camZoom({ center: [-110.6, 31.0], scale: 2400 }, MAIN, out);
  const fill = m.lerp([st, st + 16], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.04 + m.wave(90, 0.006)}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{ louisiana: 1, florida: 1, texas: 1, oregon: 1, southwest: 1, gadsden: fill }}
          glow={{ gadsden: fill * (1 - 0.6 * out) }} trace={m.lerp([mp, mp + 22], [0, 1], (x) => x)}>
          <River k={1} t={m.t} />
          <Realm names={[US]} within={RING.gadsden} fill="#ffe066" k={fill} from={[-106.6, 31.9]} opacity={0.6 * (1 - out)} hit={st + 12} />
          <MapLabel at={[-110.6, 29.9]} text="MEXICO" size={60} k={m.pop(la - 10) * (1 - out)} />
          <FlagSwap at={[-111, 32.0]} flag="Mexico" k={m.pop(0) * (1 - m.lerp([ma - 6, ma + 4], [0, 1]))} swap={la} t={m.t} s={1.1} />
        </GrowMap>
      </View>
      <Stamp x={560} y={700} text="FINISHED" size={84} k={m.pop(fi)} rot={-8} />
      <Track u={0.625 + m.lerp([st, st + 10], [0, 0.125])} left={y} k={1} hit={fi} />
    </Stage>
  );
};
export default Strip;
