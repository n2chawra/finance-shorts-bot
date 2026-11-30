// "आप पंजाब से हैं या हरियाणा से? कमेंट कीजिए। सोचिए, पहले" The camera pulls back over the north on "आप"; Punjab bobs up on
// "पंजाब", Haryana on "हरियाणा"; a comment bubble pops on "कमेंट"; on "सोचिए" the pieces fade back into one orange old
// Punjab; on "पहले" the camera glides to the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Bubble, CH, CH_C, F, HP, HP_C, HR, HR_C, MapView, OLD_C, OldPunjab, PB, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aap", 2), pj = m.at("punjab", 6), hr = m.at("haryana", 16), cm = m.at("comment", 28), so = m.at("sochiye", 40), ph = m.at("pehle", 50);
  const start = lerpFrame(F.ch, F.pb, 0.5);
  const frame = lerpFrame(lerpFrame(start, F.north, m.lerp([ap, ap + 24], [0, 1])), F.north, m.lerp([ph, Math.max(ph + 6, m.end - 2)], [0, 1]));
  const fade = m.lerp([so, so + 14], [0, 1]);
  const states: Record<string, StateFx> = {
    [PB]: { fill: OLD_C, lift: 0.15 + 0.6 * m.pulse(pj + 6, 10) }, [HR]: { fill: HR_C, lift: 0.15 + 0.6 * m.pulse(hr + 6, 10), k: 1 - fade },
    [HP]: { fill: HP_C, lift: 0.1, k: 1 - fade }, [CH]: { fill: CH_C, lift: 0.3, k: 1 - fade },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(cm + 2, 7)}>
        <MapView frame={frame} states={fade >= 1 ? {} : states} dim={0.5}>
          {fade > 0 ? <OldPunjab k={fade} lift={0.2} /> : null}
          <StateTag state={PB} at={AT[PB]} k={1} size={56} dy={-40} />
          <StateTag state={HR} at={[76.3, 29.3]} k={1 - fade} size={46} dy={-20} />
        </MapView>
      </View>
      <Bubble x={520} y={300} w={700} h={150} k={m.pop(cm, 10) * (1 + 0.1 * m.pulse(cm + 6, 8))} text="पंजाब या हरियाणा?" size={58} o={1 - m.lerp([ph, ph + 10], [0, 1])} />
    </Stage>
  );
};

export default Loop;
