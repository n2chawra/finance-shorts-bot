// "जैसे पंजाब और हरियाणा: एक हाई कोर्ट, चंडीगढ़ में।" The camera sweeps north on "जैसे"; Punjab traces and paints amber
// on its name, Haryana the same amber on its; the two lift as one on "एक"; a court rises on Chandigarh with its pin on
// "चंडीगढ़" as the camera pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { type StateFx } from "../../flat/india";
import { AT, CH, Court, F, HR, MapView, OnMap, PB, PH_C, PlacePin, lerpFrame } from "./props";

const Punjab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const js = m.at("jaise", 2), pb = m.at("punjab", 10), hr = m.at("haryana", 22), ek = m.at("ek", 32), ch = m.at("chandigarh", 44);
  const frame = lerpFrame(F.india, F.north, m.lerp([js, pb + 14], [0.35, 1]));
  const one = 0.3 + 0.4 * m.pulse(ek + 2, 14);
  const states: Record<string, StateFx> = {
    [PB]: { fill: PH_C, paint: m.lerp([pb, pb + 16], [0, 1]), trace: m.lerp([pb, pb + 20], [0, 1]), lift: one },
    [HR]: { fill: PH_C, paint: m.lerp([hr, hr + 16], [0, 1]), lift: one },
    [CH]: { fill: PH_C, paint: m.lerp([hr, hr + 16], [0, 1]), lift: one },
  };
  return (
    <Stage p={p} bg="#1b2e48" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.lerp([ch, ch + 20], [0, 1])}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.chd!}>{(x, y) => <Court x={x} y={y - 20} k={m.pop(ch + 2, 12)} s={0.9} lit={m.lerp([ch + 10, ch + 18], [0, 1])} sign="चंडीगढ़" />}</OnMap>
          <PlacePin at={AT.chd!} k={m.pop(ch, 12)} name="चंडीगढ़" t={m.t} side={1} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Punjab;
