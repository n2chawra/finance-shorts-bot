// "केरलम की ज़मीन है {fact1}, और भूटान की {fact2}।" On the south-west coast, Keralam pulses and its area board drops on
// "केरलम", the figure punches on "ज़मीन"; Bhutan hovers over the sea beside it and its board drops on "भूटान".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { SeaRipples, StateTag } from "../../flat/india";
import { BT_C, Board, HOVER, F, KL, KL_C, Laid, MapView, lerpFrame } from "./props";

type Params = { fig?: { kl?: string; bt?: string } };

const Zameen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const kl = m.at("keralam", 2), hi = m.at("hai", 14), au = m.at("aur", 100), zm = m.at("zameen", 10), bt = m.at("bhutan", 40);
  const frame = lerpFrame(F.south, F.kl, m.lerp([0, 30], [0.1, 0.3]));
  const hover = HOVER;
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(bt + 2, 6)}>
        <MapView frame={frame} states={{ [KL]: { fill: KL_C, lift: 0.4 + 0.5 * m.pulse(kl + 4, 10) + 0.4 * m.pulse(66, 10) } }}>
          <SeaRipples t={m.t} />
          <g transform={`translate(0 ${-40 * m.pulse(au + 4, 10)})`}><Laid name="Bhutan" to={hover} k={1} fill={BT_C} label="भूटान" /></g>
          <StateTag state={KL} k={1} size={54} dy={-60} bg={KL_C} />
        </MapView>
      </View>
      <Alive x={760} y={300} hit={hi}><Board x={760} y={300} k={m.pop(kl, 12)} title="केरलम" value={fg.kl ?? ""} bg="#1f6a45" /></Alive>
      <Alive x={760} y={530} hit={168}><Alive x={760} y={530} hit={198}><Board x={760} y={530} k={m.pop(bt, 12)} title="भूटान" value={fg.bt ?? ""} bg="#b85d10" /></Alive></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Zameen;
