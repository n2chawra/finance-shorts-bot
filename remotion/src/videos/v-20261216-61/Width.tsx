// "चौड़ाई में, कच्छ से अरुणाचल तक, बस {fact3} चौड़ा। तो बड़ा कौन?" The length ruler dims and the camera turns across India on
// "चौड़ाई", a pin drops on Kutch on "कच्छ", the east-west ruler draws to a pin on Arunachal on "अरुणाचल", glows on "तक", the width
// board drops on "बस", the camera pulls back on "चौड़ा" until India and the whole Moon stand side by side, and a big question mark
// pops between them on "कौन" as India lifts and the Moon glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Alive } from "../../flat/life";
import { Starfield } from "../../flat/space";
import { ARUNACHAL, Board, F, IndiaView, KANYA, KASHMIR, KUTCH, MoonAt, OnMap, Pin, Question, Ruler, SAFFRON, SIDE, SKY, STATES, Tag, figOf, lerpFrame, camSecs, secPan } from "./props";

const Width: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), pct = fig.pct ?? 0, width = fig.width ?? "";
  const cd = m.at("chaudai", 2), ku = m.at("kutch", 12), ar = m.at("arunachal", 24), tk = m.at("tak", 34), bs = m.at("bas", 40), ca = m.at("chauda", 62), ka = m.at("kaun", 74);
  // an eased turn across India on "चौड़ाई", then on "चौड़ा" a slow pull back until India and the whole Moon stand side by side
  const frame = lerpFrame(lerpFrame(F.india, F.wide, 0.4 * m.lerp([cd - 4, cd + 30], [0, 1])), F.both, m.lerp([ca - 12, ca + 44], [0, 1]));
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={90} k={0.6} />
      <View zoom={1.02 + m.wave(70, 0.012)} cx={secPan(m, camSecs(p.beat.params, 30)) + 540}>
        <IndiaView frame={frame} t={m.t}>
          <g opacity={0.35 + 0.65 * m.lerp([ca - 6, ca + 16], [0, 1])}><MoonAt ll={SIDE} pct={pct} t={m.t} hit={ka} glow={m.pulse(ka + 4, 16)} /></g>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25 + 0.35 * m.pulse(ka + 4, 14)} />
          <g opacity={1 - 0.7 * m.lerp([cd, cd + 10], [0, 1])}><Ruler a={KASHMIR} b={KANYA} k={1} /></g>
          <Ruler a={KUTCH} b={ARUNACHAL} k={m.lerp([ku + 4, ar + 6], [0, 1])} glow={m.pulse(tk + 2, 12)} />
          <OnMap at={KUTCH}>{(x, y) => <><Pin x={x} y={y} k={m.pop(ku, 10)} hit={m.pulse(ku + 8, 8)} /><Tag x={x + 40} y={y + 90} k={m.pop(ku + 2, 10)} text="कच्छ" /></>}</OnMap>
          <OnMap at={ARUNACHAL}>{(x, y) => <><Pin x={x} y={y} k={m.pop(ar, 10)} hit={m.pulse(ar + 8, 8)} /><Tag x={x - 60} y={y - 120} k={m.pop(ar + 2, 10)} text="अरुणाचल" /></>}</OnMap>
          <OnMap at={[89.5, 9.0]}>{(x, y) => <Alive x={x} y={y} hit={ka + 10} idle={0.8}><Question x={x} y={y} k={m.pop(ka - 2, 9)} r={95} /></Alive>}</OnMap>
        </IndiaView>
      </View>
      <Board x={540} y={330} w={600} k={m.pop(bs, 12)} label="भारत · चौड़ाई" value={m.t >= bs + 22 ? width : countText(width, m.lerp([bs + 2, bs + 22], [0, 1]))} bg="#2f7a5a" pulse={m.pulse(ca + 2, 10)} hit={ca} />
    </Stage>
  );
};

export default Width;
