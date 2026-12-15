// "Slide Canada on too, and it adds another {ca_pct}." It opens where the question left the camera: Canada up at the
// top in its flag, the United States lying on Siberia, the meter showing the US share. "Slide": Canada lifts off North
// America and is carried over the pole, slowly and heavily, its home left dashed; it lands on the western half of the red
// land with a thud and dust on "too"; "adds": the meter's white Canada layer climbs on top of the blue; "another": the
// Canada share tag punches; then a gold ring circles the red still showing in Central Asia.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { On, CA_FILL, Meter, PMap, POLE, SEA, Soviet, US, US_FILL, WHOLE, camMix, type LL } from "./props";
import { US_TO } from "./Usa";

type Params = { fig?: { ca?: string; us?: string } };
export const CA_TO: LL = [62, 57];
/** Where the question beat leaves the camera (and this one picks it up). */
export const ASK_END = camMix(POLE, WHOLE, 0.55);

const Slide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const caS = (parseFloat(f.ca ?? "") || 0) / 100, usS = (parseFloat(f.us ?? "") || 0) / 100;
  const sl = m.at("slide", 11), ad = m.at("adds", 57), an = m.at("another", 61), gp = m.at("gap", 75);
  const k = m.lerp([sl - 4, sl + 38], [0.02, 1], (x) => x);
  const cam = camMix(ASK_END, WHOLE, m.lerp([sl, sl + 34], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + 0.05 * m.lerp([ad - 2, ad + 14], [0, 1]) + 0.03 * m.lerp([ad + 14, m.end], [0, 1], (x) => x)} cy={960 + 40 * m.lerp([gp, gp + 20], [0, 1])}>
        <PMap cam={cam}>
          <Soviet red={1} />
          <DropOn name={US} to={US_TO} k={1} fill={US_FILL} t={m.t} label="USA" labelSize={54} />
          <On at={CA_TO} draw={(x, y) => <Ring x={x} y={y} r={190} color="#ffffff" width={8} k={m.lerp([an, an + 12], [0, 1])} out={gp} />} />
          <DropOn name="Canada" to={CA_TO} k={k} fill={CA_FILL} t={m.t} hit={an} label="CANADA" labelSize={54} />
          <On at={[64, 42]} draw={(x, y) => <Ring x={x} y={y} r={120} k={m.lerp([gp, gp + 14], [0, 1])} hit={gp + 20} />} />
        </PMap>
        <Meter x={880} y={420} w={120} h={560} k={1} punch={m.pulse(an + 3, 6)} layers={[
          { level: usS, color: US_FILL, text: f.us },
          { level: caS * m.lerp([ad, ad + 16], [0, 1]), color: CA_FILL, ink: "#1d1a2b", text: m.t >= ad + 8 ? f.ca : undefined },
        ]} />
      </View>
    </Stage>
  );
};
export default Slide;
