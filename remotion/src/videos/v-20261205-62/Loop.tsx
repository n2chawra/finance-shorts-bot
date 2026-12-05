// "आपका स्टेट किस साल बना? कमेंट कीजिए। और बताइए," The full map: every state bobs in turn on "आपका", the calendar punches on
// "साल", a comment bubble pops on "कमेंट", and the colours drain back to the pale outlines of the first frame on "बताइए".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, Txt, INK, STROKE, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { Alive } from "../../flat/life";
import { ALL, COLOUR, Calendar, F, MapView } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aapka", 2), sa = m.at("saal", 14), co = m.at("comment", 26), bt = m.at("bataiye", 50);
  const drain = m.lerp([bt, bt + 16], [0, 1]);
  const states: Record<string, StateFx> = Object.fromEntries(ALL.map((s, i) => [s, { fill: COLOUR[s]!, k: 1 - drain, lift: 0.15 + 0.4 * m.pulse(aa + i, 10) }]));
  const bk = m.pop(co, 10) * (1 - drain);
  return (
    <Stage p={p} bg="#2a1c12" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.012) - 0.02 * m.lerp([co, co + 20], [0, 1])}>
        <MapView t={m.t} frame={F.india} states={states} />
      </View>
      <Calendar x={760} y={330} k={1} year="?" hit={sa} w={300} />
      {bk > 0 ? (
        <Alive x={340} y={330} k={bk} hit={co}>
          <g transform={`translate(340 330)`}>
            <path d="M -90 60 L -120 130 L -40 60 Z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            <rect x={-230} y={-70} width={460} height={140} rx={60} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
            <Txt x={0} y={4} size={54} fill={INK} weight={800}>कमेंट कीजिए</Txt>
          </g>
        </Alive>
      ) : null}
    </Stage>
  );
};
export default Loop;
