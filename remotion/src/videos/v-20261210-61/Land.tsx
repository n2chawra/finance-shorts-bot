// "भारत उठाकर अमेरिका पर रखिए तो वो बस {land_pct} ज़मीन ढकता है।" Close on the lower 48: India's dots fade, India lifts
// on "उठाकर", the USA's bare land flashes on "अमेरिका", India lands on "रखिए", the cover sign stamps on "ढकता".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { F, Hover, Hypo, OVER, Sign, World, lerpFrame, usa , lerpN } from "./props";

type Params = { fig?: { pct?: string } };

const Land: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const bh = m.at("bharat", 2), uk = m.at("uthakar", 10), am = m.at("america", 18), rk = m.at("rakhiye", 26), bs = m.at("bas", 32), dk = m.at("dhakta", 38);
  const frame = lerpFrame({ center: [OVER[0], OVER[1] - 2], scale: 1000 }, F.us, m.lerp([0, 24], [0, 1]));
  const up = lerpN(m.t, [0, uk, uk + 12, rk, rk + 8], [45, 60, 140, 140, 0]);
  const flash = 0.35 * m.pulse(am + 6, 16);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={m.lerp([dk - 4, dk + 16], [1.02, 1.12]) + m.wave(80, 0.01) + 0.04 * m.pulse(rk + 8, 8)}>
        <World frame={frame} colors={usa({ trace: 1, lift: 0.15 + flash + 0.3 * m.pulse(dk + 4, 14) })}>
          <Alive x={540} y={860} hit={uk}><Hover to={OVER} up={up} dots={m.lerp([bh, bh + 10], [1, 0])} t={m.t} /></Alive>
        </World>
      </View>
      <Alive x={540} y={430} hit={dk + 2}><Sign x={540} y={430} k={m.pop(bs, 10)} value={countText(fg?.pct ?? "", m.lerp([bs, dk], [0, 1]))} unit="ज़मीन" /></Alive>
      <Hypo t={m.t} y={240} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default Land;
