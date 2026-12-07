// "आपके स्टेट जितना कौन-सा देश है? कमेंट कीजिए। और सोचिए," The camera pulls back over all of India on "आपके"; the three
// laid countries bob one after another on "देश"; a comment bubble pops on "कमेंट"; on "सोचिए" Nepal and Sri Lanka slide
// home and Bhutan slides back up north, where the hook opens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { SeaRipples, StateTag } from "../../flat/india";
import { AP, AP_C, AT, BT_C, Bubble, F, HOOK_K, KL, KL_C, LK_C, Laid, MapView, NP_C, TN, TN_C, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapke", 2), ds = m.at("desh", 10), cm = m.at("comment", 26), so = m.at("sochiye", 40);
  const frame = lerpFrame(lerpFrame(F.south, F.india, m.lerp([ap, ap + 22], [0, 1])), F.hook, m.lerp([so, Math.max(so + 8, m.end - 2)], [0, 1]));
  const home = 1 - m.lerp([so, Math.max(so + 8, m.end - 2)], [0, 1]);
  const bob = (i: number) => -30 * m.pulse(ds + 4 + i * 6, 10);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(cm + 2, 7)}>
        <MapView frame={frame} states={{ [KL]: { fill: KL_C }, [TN]: { fill: TN_C, k: home }, [AP]: { fill: AP_C, k: home } }}>
          <SeaRipples t={m.t} />
                    <g transform={`translate(0 ${bob(0)})`}><Laid name="Bhutan" to={AT[KL]!} k={HOOK_K + (1 - HOOK_K) * home} fill={BT_C} label={home < 0.5 ? "भूटान" : undefined} /></g>
          <g transform={`translate(0 ${bob(1)})`}><Laid name="Nepal" to={AT[AP]!} k={home} fill={NP_C} o={home} /></g>
          <g transform={`translate(0 ${bob(2)})`}><Laid name="Sri Lanka" to={AT[TN]!} k={home} fill={LK_C} flag={false} o={home} /></g>
          <StateTag state={KL} k={1} size={54} dy={-60} bg={KL_C} />
        </MapView>
      </View>
      <Alive x={540} y={300} hit={cm + 6}><Bubble x={540} y={300} w={760} h={150} k={m.pop(cm, 10)} text="आपके स्टेट जितना देश?" size={54} o={1 - m.lerp([so, so + 10], [0, 1])} /></Alive>
    </Stage>
  );
};

export default Loop;
