// "आपके स्टेट के नाम का मतलब पता था? कमेंट कीजिए। और याद रखिए," The whole map, painted and grey: every painted state lifts in a
// wave on "आपके", name tags flicker across the map on "नाम", a comment bubble pops on "कमेंट", and on "याद" the camera glides
// back to Meghalaya as the rain clouds roll in, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, Txt, View, motion, INK, STROKE } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { At, Blackboard, Cloud, COLOUR, F, GREY, GREY_C, MapView, PAINT, StateTag, lerpFrame } from "./props";

type Params = { labels?: Record<string, string> };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapke", 2), nm = m.at("naam", 14), cm = m.at("comment", 34), yd = m.at("yaad", 50);
  const frame = lerpFrame(F.india, lerpFrame(F.india, F.meghalaya, 0.85), m.lerp([yd - 6, m.end], [0, 1]));
  const states: Record<string, StateFx> = {
    ...Object.fromEntries(PAINT.map((s, i) => [s, { fill: COLOUR[s]!, lift: 0.5 * m.pulse(ap + i * 2, 10) }])),
    ...Object.fromEntries(GREY.map((s) => [s, { fill: GREY_C, k: 1 - m.lerp([yd, m.end], [0, 0.8]) }])),
  };
  const roll = m.lerp([yd, m.end], [0, 1]);
  const bub = m.pop(cm, 10) * (1 - m.lerp([yd + 4, yd + 14], [0, 1]));
  return (
    <Stage p={p} bg="#1c2a1f" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={states}>
          {["Rajasthan", "Punjab", "Bihar"].map((s, i) => <StateTag key={s} state={s} k={m.pulse(nm + 4 + i * 5, 7) > 0 ? 1 : 0} size={46} dy={-50} />)}
          <At at={[91.3, 25.6]}>{(x, y) => <Cloud x={x - 260 + 140 * roll} y={y - 120} s={0.9} t={m.t} rain={roll * 0.6} o={roll} />}</At>
        </MapView>
      </View>
      <Blackboard x={540} y={330} k={1} text={(p.beat.params as Params).labels?.Meghalaya ?? ""} write={m.lerp([ap, ap + 24], [0, 1])} />
      {bub > 0 ? (
        <Alive x={540} y={760} k={bub} hit={cm + 10}>
          <g transform={`translate(540 760) scale(${0.85 + 0.15 * Math.min(1.2, bub)})`} opacity={Math.min(1, bub * 2)}>
            <path d="M -170 70 L -210 140 L -60 70 Z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            <rect x={-320} y={-75} width={640} height={150} rx={62} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
            <Txt x={0} y={4} size={60} fill={INK} weight={800}>मेरा स्टेट?</Txt>
          </g>
        </Alive>
      ) : null}
    </Stage>
  );
};
export default Loop;
