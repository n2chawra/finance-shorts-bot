// Hook: "भूटान जैसा पूरा देश केरलम में समा जाएगा?" Frame 0: India from the Himalayas to the south-west coast, Keralam lit
// green, Bhutan in its flag up north. Bhutan traces on its name and lifts on "देश"; Keralam traces and a drop target
// pulses on it on "केरलम"; on "समा" Bhutan slides down the map toward Keralam as the camera follows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { SeaRipples, StateTag } from "../../flat/india";
import { AT, BT_C, F, HOOK_K, KL, KL_C, Laid, MapView, OnMap, Target, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bt = m.at("bhutan", 2), ds = m.at("desh", 10), kl = m.at("keralam", 18), sm = m.at("samaa", 28);
  const frame = lerpFrame(F.hook, F.south, m.lerp([sm - 2, m.end + 10], [0, 0.5]));
  const slide = HOOK_K + 0.04 * m.lerp([ds, ds + 10], [0, 1]) + 0.24 * m.lerp([sm, m.end + 6], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(sm + 2, 6)}>
        <MapView frame={frame} states={{ [KL]: { fill: KL_C, trace: m.lerp([kl, kl + 20], [0.1, 1]), lift: 0.3 + 0.5 * m.pulse(kl + 4, 10) } }}>
          <SeaRipples t={m.t} />
                    <g transform={`translate(0 ${-40 * m.pulse(bt + 2, 10) - 30 * m.pulse(ds + 2, 10)})`}><Laid name="Bhutan" to={AT[KL]!} k={slide} fill={BT_C} flagK={m.lerp([bt - 4, bt + 10], [0.6, 1])} label="भूटान" /></g>
          <StateTag state={KL} k={1 + 0.15 * m.pulse(kl, 10)} size={54} dy={-60} bg={KL_C} />
          <OnMap at={AT[KL]!}>{(x, y) => <Alive x={x} y={y} hit={sm}><Target x={x} y={y} k={m.pop(kl + 4, 10)} t={m.t} r={90} /></Alive>}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hook;
