// "और नेपाल? वो है {fact6}, फिर भी आंध्र प्रदेश, {fact5}, उससे बड़ा।" Nepal traces in its flag and lifts on "नेपाल";
// on "फिर" it slides down onto Andhra Pradesh and its board drops; Andhra paints yellow under it on "आंध्र" with its
// board; on "बड़ा" Andhra's edges glow round Nepal.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { SeaRipples, StateTag } from "../../flat/india";
import { AP, AP_C, AT, Board, F, Laid, MapView, NP_C, lerpFrame } from "./props";

type Params = { fig?: { np?: string; ap?: string } };

const Nepal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const np = m.at("nepal", 2), hi = m.at("hai", 10), us = m.at("usse", 62), ph = m.at("phir", 34), ap = m.at("andhra", 42), bd = m.at("bada", 70);
  const frame = lerpFrame(F.india, F.east, m.lerp([ph - 2, ph + 22], [0, 1]));
  const slide = 0.06 * m.lerp([np, np + 10], [0, 1]) + 0.94 * m.lerp([ph, ph + 22], [0, 1]);
  const paint = m.lerp([ap - 4, ap + 12], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(bd + 2, 7)}>
        <MapView frame={frame} states={{ [AP]: { fill: AP_C, k: paint, trace: m.lerp([bd, bd + 20], [0, 1]), lift: 0.2 + 0.4 * paint + 0.3 * m.pulse(bd + 4, 10) + 0.3 * m.pulse(177, 10) } }}>
          <SeaRipples t={m.t} />
          <g transform={`translate(0 ${-36 * m.pulse(57, 10)})`}><Laid name="Nepal" to={AT[AP]!} k={slide} fill={NP_C} flagK={m.lerp([np, np + 12], [0.5, 1])} o={0.9} /></g>
          <StateTag state={AP} k={m.pop(ap, 10)} size={52} dy={170} bg={AP_C} />
        </MapView>
      </View>
      <Alive x={720} y={300} hit={us}><Alive x={720} y={300} hit={84}><Board x={720} y={300} k={m.pop(hi, 12)} title="नेपाल" value={fg.np ?? ""} bg="#8e1028" /></Alive></Alive>
      <Alive x={720} y={540} hit={us + 6}><Alive x={720} y={540} hit={210}><Board x={720} y={540} k={m.pop(ap, 12)} title="आंध्र प्रदेश" value={fg.ap ?? ""} bg="#a7801a" /></Alive></Alive>
    </Stage>
  );
};

export default Nepal;
