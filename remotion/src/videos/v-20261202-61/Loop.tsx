// "आप गुजरात से हैं या महाराष्ट्र से? कमेंट कीजिए। और सोचिए," The camera pulls back on "आप"; Gujarat bobs up on its name,
// Maharashtra on its; a comment bubble pops on "कमेंट"; on "सोचिए" the camera glides back to the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Bubble, F, GJ, GJ_C, MH, MH_C, MapView, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aap", 2), gj = m.at("gujarat", 6), mh = m.at("maharashtra", 16), cm = m.at("comment", 28), so = m.at("sochiye", 40);
  const frame = lerpFrame(lerpFrame(F.both, F.west, m.lerp([ap, ap + 22], [0, 1])), F.both, m.lerp([so, Math.max(so + 6, m.end - 2)], [0, 1]));
  const states: Record<string, StateFx> = {
    [GJ]: { fill: GJ_C, lift: 0.2 + 0.6 * m.pulse(gj + 6, 10) },
    [MH]: { fill: MH_C, lift: 0.2 + 0.6 * m.pulse(mh + 6, 10) },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(cm + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={GJ} at={AT[GJ]} k={1} size={56} dy={-30} />
          <StateTag state={MH} at={AT[MH]} k={1} size={56} dy={-30} />
        </MapView>
      </View>
      <Bubble x={520} y={300} w={720} h={150} k={m.pop(cm, 10) * (1 + 0.1 * m.pulse(cm + 6, 8))} text="गुजरात या महाराष्ट्र?" size={56} o={1 - m.lerp([so, so + 10], [0, 1])} />
    </Stage>
  );
};

export default Loop;
