// Payoff: "मुंबई से साबरमती तक, पूरा रास्ता {fact1} किलोमीटर, जिसमें करीब {fact4} किलोमीटर सुरंग।" Mumbai's and Sabarmati's pins
// pulse on their names; on "पूरा" the line turns gold end to end; on "रास्ता" a length banner unrolls beside it; on "सुरंग"
// the tunnel stretch near Mumbai glows with its tag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { COL, DNH, GJ, MH, MapWith, Route, SCALE, STN, Tag, lerpF, on } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { length?: string; tunnel?: string } }).fig ?? {};
  const mu = m.at("mumbai3", 2), sa = m.at("sabarmati2", 14), po = m.at("poora", 26), ra = m.at("raasta", 34), su = m.at("surang2", 70), ji = m.at("jisme", 56);
  const f = lerpF(on(72.4, 21.0, SCALE.coast * 1.3, 200), on(72.8, 21.0, SCALE.coast * 1.05, 180), m.lerp([po - 4, po + 20], [0, 1]) - 0.35 * m.lerp([ji, su + 10], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.04 * m.pulse(ra + 4, 8)}>
        <MapWith f={f} t={m.t} done={[DNH]} cur={{ [MH]: { fill: COL[MH]!, lift: 0.25 }, [GJ]: { fill: COL[GJ]!, lift: 0.25 } }}>
          <Route k={1} ts={0} t={m.t} gold={m.t > po ? 1 : 0} />
          <MapPin at={STN[0]!.at} k={1} r={26 + 10 * m.pulse(mu + 4, 10)} />
          <MapPin at={STN[11]!.at} k={1} r={26 + 10 * m.pulse(sa + 4, 10)} color="#2fb3a0" />
        </MapWith>
      </View>
      <Tag x={540} y={330} k={m.pop(ra, 12)} value={countText(fig.length ?? "", m.lerp([ra, ra + 24], [0, 1]))} unit="किमी" size={110} />
      <Tag x={330} y={1180} k={m.pop(su, 12)} value={fig.tunnel ?? ""} unit="किमी सुरंग" size={60} fill="#9fd4ff" rot={2} />
    </Stage>
  );
};
export default Payoff;
