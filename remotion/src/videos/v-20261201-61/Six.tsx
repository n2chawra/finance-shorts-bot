// Six: "और ऐसा दूसरा सदन सिर्फ {fact1} राज्यों में है। कौन-से?" The camera pulls back from Maharashtra to all of India on
// "ऐसा"; on "सिर्फ" a round badge with the count drops over central India; on "राज्यों" five question pins drop onto
// the map one by one; on "कौन-से" they pulse.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, AP, BI, Badge, COL, F, KA, MH, MapWith, QPin, TG, UP, lerpF } from "./props";

const PINS = [UP, BI, KA, AP, TG];

const Six: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const count = (p.beat.params as { fig?: { count?: string } }).fig?.count ?? "";
  const ai = m.at("aisa", 2), sf = m.at("sirf", 16), rj = m.at("rajyon", 30), ks = m.at("kaunse", 46);
  const f = lerpF(F.mh, F.all, m.lerp([ai, ai + 22], [0, 1], undefined));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[]} cur={{ [MH]: { fill: COL[MH]!, lift: 0.4, trace: m.lerp([sf, sf + 24], [0, 1]) } }}>
          {PINS.map((s, i) => (
            <AtState key={s} state={s}>{(x, y) => <QPin x={x} y={y} k={m.pop(rj + i * 5, 10)} pulse={m.pulse(ks + i * 3, 8)} />}</AtState>
          ))}
        </MapWith>
      </View>
      <Badge x={820} y={330} k={m.pop(sf, 12)} value={count} word="राज्य" t={m.t} glow={m.pulse(sf + 6, 14)} />
    </Stage>
  );
};
export default Six;
