// "महाराष्ट्र और गोवा, दोनों का एक ही कोर्ट। गोवा में बस उसकी एक बेंच बैठती है।" Maharashtra paints teal from Mumbai on
// its name and Goa the same teal on its; the camera pulls back on "एक" as the two glow as one; Mumbai's court pulses on
// "कोर्ट"; the camera pushes to Goa and a small bench house pops at Panaji on "बेंच", its gavel tapping on "बैठती".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { type StateFx } from "../../flat/india";
import { AT, BOM_C, Bench as BenchHouse, Court, F, GOA, MH, MapView, OnMap, lerpFrame } from "./props";

const Bench: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mh = m.at("maharashtra", 2), go = m.at("goa", 16), ek = m.at("ek", 30), co = m.at("court", 40), bn = m.at("bench", 66), bt = m.at("baithti", 76);
  const frame = lerpFrame(lerpFrame(F.konkan, F.coast, m.lerp([0, ek], [0, 0.3])), F.goa, m.lerp([bn - 10, bn + 14], [0, 0.8]));
  const one = m.pulse(ek + 4, 14);
  const states: Record<string, StateFx> = {
    [MH]: { fill: BOM_C, paint: m.lerp([mh, mh + 20], [0, 1]), from: AT.mumbai, lift: 0.3 + 0.4 * one },
    [GOA]: { fill: BOM_C, paint: m.lerp([go, go + 10], [0, 1]), lift: 0.3 + 0.4 * one, trace: m.lerp([ek, ek + 20], [0, 1]) },
  };
  const tap = bt > 0 ? Math.abs(Math.sin((m.t - bt) / 4)) * m.lerp([bt, bt + 30], [1, 0]) : 0;
  return (
    <Stage p={p} bg="#17324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.mumbai!}>{(x, y) => <Court x={Math.max(x + 60, 300)} y={y + 30} k={1} s={0.9 * (1 + 0.1 * m.pulse(co, 12))} lit={0.5 + 0.5 * m.pulse(co, 12)} sign="बॉम्बे हाई कोर्ट" />}</OnMap>
          <OnMap at={AT.panaji!}>{(x, y) => <BenchHouse x={Math.max(x, 220)} y={y + 10} k={m.pop(bn, 12)} tap={tap} s={1.05} sign="पणजी बेंच" />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Bench;
