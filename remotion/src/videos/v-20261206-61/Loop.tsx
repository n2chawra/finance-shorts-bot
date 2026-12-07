// "आप इनमें से किस स्टेट से हैं? कमेंट कीजिए। और फिर देखिए," The camera pulls back over the north-east on "आप"; the five
// states bob one after another on "किस"; a comment bubble pops on "कमेंट"; on "देखिए" Mizoram and Arunachal fade back to
// the sheet and the camera glides to the hook's framing.
import React from "react";
import { Alive } from "../../flat/life";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AR, AR_C, AT, Bubble, F, MN, MN_C, ML, ML_C, MZ, MZ_C, TR, TR_C, MapView, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aap", 2), ks = m.at("kis", 8), cm = m.at("comment", 26), dk = m.at("dekhiye", 40);
  const frame = lerpFrame(lerpFrame(F.three, F.ne, m.lerp([ap, ap + 22], [0, 1])), F.three, m.lerp([dk, Math.max(dk + 6, m.end - 2)], [0, 1]));
  const fade = 1 - m.lerp([dk, dk + 12], [0, 1]);
  const b = (i: number) => 0.25 + 0.6 * m.pulse(ks + 4 + i * 5, 10);
  const states: Record<string, StateFx> = {
    [MN]: { fill: MN_C, lift: b(0) }, [ML]: { fill: ML_C, lift: b(1) }, [TR]: { fill: TR_C, lift: b(2) },
    [MZ]: { fill: MZ_C, k: fade, lift: b(3) * fade }, [AR]: { fill: AR_C, k: fade, lift: b(4) * fade },
  };
  return (
    <Stage p={p} bg="#173b3a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(cm + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={MN} at={AT[MN]} k={1} size={54} dy={-40} />
          <StateTag state={ML} at={AT[ML]} k={1} size={54} dy={-40} />
          <StateTag state={TR} at={AT[TR]} k={1} size={54} dy={-40} />
        </MapView>
      </View>
      <Alive x={520} y={300} hit={cm + 6}><Bubble x={520} y={300} w={640} h={150} k={m.pop(cm, 10) * (1 + 0.1 * m.pulse(cm + 6, 8))} text="आपका स्टेट?" size={60} o={1 - m.lerp([dk, dk + 10], [0, 1])} /></Alive>
    </Stage>
  );
};

export default Loop;
