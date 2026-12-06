// "So where does it end up? In one mapping model, by Esri's Witold Fraczek, the far north becomes one giant ocean."
// The north of the world: on "end" a question pin drops; on "model" a map maker stands on the map holding up his
// chart; on "Esri's" ESRI MODEL writes on beside him; on "Witold" he points north; on "north" the sea pours in over
// the top of the world; on "ocean" it covers the whole far north.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { MapPin } from "../../flat/map";
import { EMap, NORTH_F, On, PolarSea, SPACE, Nebula, Stars, mixF } from "./props";

const Model: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const en = m.at("end", 10), mo = m.at("model", 40), es = m.at("esri's", 60), wi = m.at("witold", 70), no = m.at("north", 110), oc = m.at("ocean", 130);
  const f = mixF({ center: [-10, 30], scale: 420 }, NORTH_F, m.lerp([mo, no], [0, 1]));
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f}>
          <PolarSea north edge={48} k={m.lerp([no - 6, oc + 16], [0.15, 1])} t={m.t} />
          <MapPin at={[10, 66]} k={m.pop(en)} hit={no} color="#ffd84a" r={30} />
          <On at={[-20, 30]} draw={(x, y) => (m.t > mo - 4 ? (
            <Char x={x} y={y + 40} s={150 * Math.min(1, m.pop(mo))} top="#3f6f9a" outfit="shirt" hair="side" glasses face={m.t > wi ? "happy" : "neutral"}
              armR={m.t > wi ? [165, 0] : [100, 40]} armL={[60, 60]} holdL={(h) => <rect x={h[0] - 50} y={h[1] - 80} width={110} height={80} fill="#f4ecd8" stroke="#1d1a2b" strokeWidth={5} />} />
          ) : null)} />
        </EMap>
      </View>
      <Sign x={540} y={420} text="ESRI MODEL" w={460} h={110} size={60} color="#f6e2a8" k={m.pop(es)} hit={oc} />
    </Stage>
  );
};
export default Model;
