// "फिर राजस्थान, मध्य प्रदेश, छत्तीसगढ़।" The camera follows the line east on "फिर"; Rajasthan, Madhya Pradesh and
// Chhattisgarh each paint from the line and get their tag on their own name.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CG, F, GJ, LAT, MP, MapView, RJ, Tags, TropicLine, lerpFrame, paint } from "./props";

const Middle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ph = m.at("phir", 2), rj = m.at("rajasthan", 8), mp = m.at("mp", 22), cg = m.at("cg", 36);
  const head = 74 + 2 * m.lerp([ph, rj + 8], [0, 1]) + 4.5 * m.lerp([rj + 8, mp + 10], [0, 1]) + 3.6 * m.lerp([mp + 10, cg + 12], [0, 1]);
  const frame = lerpFrame(F.west, F.mid, m.lerp([ph, ph + 26], [0, 1]));
  const on = [GJ, ...(m.t >= rj ? [RJ] : []), ...(m.t >= mp ? [MP] : []), ...(m.t >= cg ? [CG] : [])];
  const st = paint(on, {
    [RJ]: { paint: m.lerp([rj, rj + 14], [0, 1]), from: [74.3, LAT] },
    [MP]: { paint: m.lerp([mp, mp + 14], [0, 1]), from: [76.0, LAT] },
    [CG]: { paint: m.lerp([cg, cg + 14], [0, 1]), from: [81.0, LAT] },
  });
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(mp + 2, 7) + 0.02 * m.pulse(cg + 2, 7)}>
        <MapView frame={frame} states={st}>
          <TropicLine head={head} t={m.t} />
          <Tags ks={{ [GJ]: 1, [RJ]: m.pop(rj + 2, 12), [MP]: m.pop(mp + 2, 12), [CG]: m.pop(cg + 2, 12) }} size={50} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Middle;
