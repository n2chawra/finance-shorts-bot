// "पर चौड़ाई में कहानी पलट जाती है। भारत {fact5} किलोमीटर चौड़ा है।" The light warms and Chile goes pale on "पर", pins drop on
// Kutch on "चौड़ाई" and Arunachal on "कहानी", the east-west ruler draws across on "पलट", India traces on "भारत", the width
// board drops on "किलोमीटर" and the ruler flashes on "चौड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { ARUNACHAL, Board, Chile, F, IndiaView, KUTCH, OnMap, Pin, Ruler, SAFFRON, STATES, Tag, lerpFrame } from "./props";

type Params = { fig?: { width?: string } };

const Width: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const width = (p.beat.params as Params).fig?.width ?? "";
  const pr = m.at("par", 2), cd = m.at("chaudai", 8), kh = m.at("kahani", 18), pl = m.at("palat", 26), bh = m.at("bharat", 44), km = m.at("km", 60), ca = m.at("chauda", 76);
  const frame = lerpFrame(F.tall, F.waist, m.lerp([pl, pl + 30], [0, 1]));
  const warm = m.lerp([pr, pr + 12], [0, 1]);
  return (
    <Stage p={p} bg={warm > 0.5 ? "#3a2614" : "#14324a"} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.lerp([ca, ca + 14], [0, 1])}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25 + 0.3 * m.pulse(bh + 4, 12)} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <g opacity={1 - 0.65 * warm}><Chile k={1} flagK={1 - warm} fill="#e9dcc1" /></g>
          <Ruler a={KUTCH} b={ARUNACHAL} k={m.lerp([pl, pl + 22], [0, 1])} glow={m.pulse(ca + 4, 12)} ticks={12} />
          <OnMap at={KUTCH}>{(x, y) => <><Pin x={x} y={y} k={m.pop(cd, 10)} hit={m.pulse(cd + 8, 8)} /><Tag x={x + 60} y={y + 90} k={m.pop(cd + 2, 10)} text="कच्छ" size={48} /></>}</OnMap>
          <OnMap at={ARUNACHAL}>{(x, y) => <><Pin x={x} y={y} k={m.pop(kh, 10)} hit={m.pulse(kh + 8, 8)} /><Tag x={x - 120} y={y - 120} k={m.pop(kh + 2, 10)} text="अरुणाचल" size={48} /></>}</OnMap>
        </IndiaView>
      </View>
      <Board x={540} y={1180} w={600} k={m.pop(km, 12)} label="भारत की चौड़ाई · किमी" value={m.t >= km + 34 ? width : countText(width, m.lerp([km + 4, km + 34], [0, 1]))} bg="#b5651d" pulse={m.pulse(ca + 2, 10)} />
    </Stage>
  );
};

export default Width;
