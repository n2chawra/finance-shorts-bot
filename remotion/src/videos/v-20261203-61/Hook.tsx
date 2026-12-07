// Hook: "तमिलनाडु का भरतनाट्यम सबने देखा है, पर ये मैप अभी अधूरा है।" Frame 0: Tamil Nadu painted orange with a dance stage
// and its Bharatanatyam dancer; on "भरतनाट्यम" the sign swings in and she strikes her pose; on "मैप" the camera pulls up to
// India; on "अधूरा" question pins drop on the unlit dance states.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AP, AS, AtState, COL, DanceStage, F, KL, MN, MapWith, OD, QPin, TN, UP, lerpF } from "./props";

const PINS = [UP, OD, AS, MN, AP, KL];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tn = m.at("tamil", 0), bh = m.at("bharat", 10), dk = m.at("bharat", 10) + 14, mp = m.at("map", 40), ad = m.at("adhura", 54);
  const f = lerpF(F.tn, F.allBig, m.lerp([mp - 4, mp + 22], [0, 1]));
  const pull = m.lerp([mp - 4, mp + 22], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[]} cur={{ [TN]: { fill: COL[TN]!, lift: 0.35 + 0.3 * m.pulse(bh + 4, 14), trace: m.lerp([tn, tn + 22], [0, 1]) } }}>
          <AtState state={TN}>{(x, y) => (
            <DanceStage x={x} y={y + 60 - 30 * pull} k={1} s={1.3 - 0.85 * pull} name="भरतनाट्यम" kind="bharat" t={m.t}
              pose={m.lerp([bh, bh + 12], [0.3, 1])} lights={0.4 + 0.6 * m.pulse(dk + 4, 14)} flash={m.pulse(bh + 4, 10)} signDy={-20 + 140 * pull} />
          )}</AtState>
          {PINS.map((s, i) => (
            <AtState key={s} state={s}>{(x, y) => <QPin x={x} y={y} k={m.pop(ad + i * 4, 10)} pulse={m.pulse(ad + 30 + i * 3, 8)} />}</AtState>
          ))}
        </MapWith>
      </View>
    </Stage>
  );
};
export default Hook;
