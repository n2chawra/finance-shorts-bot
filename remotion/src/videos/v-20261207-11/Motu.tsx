// "Turn northeast, the same distance, and you hit Motu Nui, beside Easter Island." The boat swings round at the pin
// on "Turn"; on "northeast" a second course runs out; on "same" a second distance sign drops; on "distance" it pulses;
// on "Motu" the islet pops up and its name writes on; on "Easter" Easter Island rises beside it with a stone statue.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Boat, CoralIsland, DUCIE, EASTER, GeoLine, MOTU, Moai, NE, NEMO, NIGHT, NMap, NORTH, NemoPin, On, between, camMix, kmText } from "./props";

type Params = { fig?: { km?: string } };

const Motu: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const km = (p.beat.params as Params).fig?.km ?? "";
  const tu = m.at("turn", 2), ne = m.at("northeast", 12), sa = m.at("same", 30), di = m.at("distance", 42), mo = m.at("motu", 70), ea = m.at("easter", 90), is = m.at("island", 100), he = m.at("heads", 115);
  const run = m.lerp([ne, mo], [0, 1]);
  const cam = camMix(NORTH, NE, m.lerp([0, mo], [0, 1]));
  const line = (b: [number, number]) => Array.from({ length: 21 }, (_, i) => between(NEMO, b, i / 20));
  return (
    <Stage p={p} bg={"#173a52"} vignette={0.45}>
      <View zoom={1.04 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          <GeoLine pts={line(DUCIE)} color="#ffd84a" width={8} dash="26 18" />
          <GeoLine pts={line(MOTU)} k={run} color="#ffd84a" width={10} dash="26 18" />
          <On at={NEMO} draw={(x, y) => <NemoPin x={x} y={y} k={1} t={m.t} />} />
          <On at={DUCIE} draw={(x, y) => <CoralIsland x={x} y={y} s={60} k={1} t={m.t} />} />
          <On at={EASTER} draw={(x, y) => (
            <g>
              <ellipse cx={x + 60} cy={y - 10} rx={170 * m.pop(ea)} ry={95 * m.pop(ea)} fill="#b9c48a" stroke="#1d1a2b" strokeWidth={5} />
              <Moai x={x + 60} y={y + 10} s={190} k={m.lerp([ea, ea + 14], [0, 1])} />
              <Moai x={x - 40} y={y + 30} s={130} k={m.lerp([he, he + 10], [0, 1])} />
              <Moai x={x + 160} y={y + 25} s={130} k={m.lerp([he + 4, he + 14], [0, 1])} />
            </g>
          )} />
          <On at={MOTU} draw={(x, y) => <CoralIsland x={x - 30} y={y + 40} s={70} k={m.pop(mo - 4)} t={m.t} />} />
          <On at={between(NEMO, MOTU, run)} draw={(x, y) => <Boat x={x} y={y} s={100} t={m.t} k={m.pop(tu)} />} />
          <MapLabel at={[-114, -30.5]} text="MOTU NUI" size={52} type={m.lerp([mo, mo + 12], [0, 1])} />
          <MapLabel at={[-112.5, -23.4]} text="EASTER ISLAND" size={50} type={m.lerp([ea, ea + 14], [0, 1])} hit={is} />
        </NMap>
      </View>
      <Sign x={540} y={420} text={kmText(km)} w={500} h={120} size={64} color="#f6e2a8" k={m.pop(sa)} hit={di} />
    </Stage>
  );
};
export default Motu;
