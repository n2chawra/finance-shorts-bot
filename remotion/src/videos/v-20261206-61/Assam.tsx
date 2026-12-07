// "और मेघालय? वो तो असम के अंदर था, असम का ही हिस्सा।" A मेघालय tag pops with a question mark on its name; old Assam
// traces round its big border on "असम"; Meghalaya's green sinks into Assam's yellow on "अंदर"; an असम tag stamps on
// "हिस्सा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AS, AT, F, ML, ML_C, MapView, OldAssam, OnMap, Question, lerpFrame } from "./props";

const Assam: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ml = m.at("meghalaya", 2), as = m.at("assam", 16), an = m.at("andar", 26), hs = m.at("hissa", 38);
  const frame = lerpFrame(F.ne, F.assam, m.lerp([an - 4, an + 18], [0, 1]));
  const sink = m.lerp([an, an + 14], [0, 1]);
  const states: Record<string, StateFx> = { [ML]: { fill: ML_C, lift: 0.5 * (1 - sink) + 0.3 * m.pulse(ml + 4, 10) } };
  return (
    <Stage p={p} bg="#1d2f3d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(hs + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OldAssam withMeghalaya={false} k={m.lerp([as - 4, as + 8], [0, 1])} trace={m.lerp([as, as + 24], [0, 1])} lift={0.3} />
          <OldAssam k={sink} lift={0.3} />
          <StateTag state={ML} at={AT[ML]} k={m.pop(ml, 10)} size={52} dy={-40} bg={sink > 0.5 ? "#ffffff" : ML_C} />
          <OnMap at={[90.4, 25.2]}>{(x, y) => <Question x={x} y={y} k={m.pop(ml + 6, 10) * (1 - m.lerp([hs, hs + 8], [0, 1]))} r={52} />}</OnMap>
          <OnMap at={AT[AS]!}>{(x, y) => <Stamp x={x} y={y} text="असम" size={64} k={m.pop(hs, 8)} hit={hs + 10} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Assam;
