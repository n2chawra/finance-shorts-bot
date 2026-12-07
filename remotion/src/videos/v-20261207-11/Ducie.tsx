// "Sail north about {fact1} kilometres and you reach Ducie, a tiny coral island." A boat sets off from the pin on
// "Sail"; a dashed course runs north behind it; on "kilometres" the distance sign on the course rolls up; on "reach"
// the boat arrives; on "Ducie" the coral island pops up and its name writes on; on "coral" the reef glows; on
// "island" the camera closes in on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, Ticker, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Boat, CoralIsland, DUCIE, GeoLine, MID, NEMO, NIGHT, NMap, NORTH, NemoPin, On, between, camMix, kmText } from "./props";

type Params = { fig?: { km?: string } };

const Ducie: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const km = (p.beat.params as Params).fig?.km ?? "";
  const ab = m.at("about", 30), sa = m.at("sail", 2), no = m.at("north", 14), ki = m.at("kilometres", 70), re = m.at("reach", 90), du = m.at("ducie", 100), co = m.at("coral", 115), is = m.at("island", 125), nb = m.at("nobody", 140);
  const run = m.lerp([sa, re], [0, 1]);
  const cam = camMix(MID, NORTH, m.lerp([no, du], [0, 1]));
  const pts = Array.from({ length: 21 }, (_, i) => between(NEMO, DUCIE, i / 20));
  return (
    <>
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.lerp([du, m.end], [0, 0.1])}>
        <NMap cam={cam}>
          <GeoLine pts={pts} k={run} color="#ffd84a" width={10} dash="26 18" />
          <On at={NEMO} draw={(x, y) => <NemoPin x={x} y={y} k={1} t={m.t} />} />
          <On at={DUCIE} draw={(x, y) => <CoralIsland x={x} y={y} s={120 * (1 + 0.15 * m.pulse(co, 14) + 0.12 * m.pulse(nb, 14))} k={m.pop(du - 4)} t={m.t} />} />
          <On at={between(NEMO, DUCIE, run)} draw={(x, y) => <Boat x={x + 40} y={y} s={110} t={m.t} k={m.pop(sa)} />} />
          <MapLabel at={[-124.8, -21.6]} text="DUCIE ISLAND" size={58} type={m.lerp([du, du + 14], [0, 1])} hit={is} />
        </NMap>
      </View>
      <Ticker x={30} y={760} w={460} h={170} label="SAILED NORTH" value={kmText(km)} at={ki} k={m.pop(ab)} hit={re} />
    </Stage>
    <SourceLine p={p} y={250} />
    </>
  );
};
export default Ducie;
