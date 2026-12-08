// "On its east side rise the Andes, with peaks up to {fact4} metres high." Chile in its flag; snowy peaks push up
// along its whole eastern edge north to south; ANDES writes along them; the camera pushes in on Ojos del Salado,
// which grows tallest, and a height sign drops beside the summit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Andes as Ridge, CHILE, CL_RED, Map, SALADO, SALADO_LL, SEA, Signpost, mix } from "./props";

type Params = { fig?: { high?: string } };

const Andes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ea = m.at("east", 2), si = m.at("side", 10), ri = m.at("rise", 20), an = m.at("andes", 30), pe = m.at("peaks", 44), hi = m.at("high", 90);
  const f = mix(CHILE, SALADO, m.lerp([pe, pe + 26], [0, 1], (x) => 1 - Math.pow(1 - x, 3)));
  return (
    <Stage p={p} bg={SEA} vignette={0.34}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Chile: { fill: CL_RED, k: 1, flag: "Chile", trace: 1, traceColor: m.pulse(ea, 16) > 0.1 ? "#ffffff" : undefined } }}>
          <Ridge k={m.lerp([si, an + 10], [0, 1])} glow={m.pulse(an, 20) + m.pulse(m.at("with", 40), 16)} bigK={m.lerp([pe, pe + 20], [0, 1])} />
          <MapLabel at={[-76, -33]} text="CHILE" size={52} hit={ea} out={pe} />
          <MapLabel at={[-62, -36]} text="ARGENTINA" size={46} out={pe} />
          <MapLabel at={[-66.4, -31]} text="ANDES" size={60} k={m.pop(an)} hit={an} />
          <MapPin at={SALADO_LL} k={m.pop(pe + 10)} hit={m.at("to", 84)} r={22} />
          <MapLabel at={[-67.0, -25.9]} text="OJOS DEL SALADO" size={44} k={m.pop(pe + 16)} />
        </Map>
      </View>
      <Signpost x={560} y={1340} w={560} text={`${countText(fig.high ?? "", m.lerp([m.at("up", 80), m.at("up", 80) + 14], [0, 1]))} M`} size={66} k={m.pop(m.at("up", 80))} hit={m.pulse(m.at("metres", 100), 10)} />
    </Stage>
  );
};
export default Andes;
