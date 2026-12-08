// "मध्य प्रदेश पर पोलैंड रखा, तो एमपी पोलैंड का {mp_pct}।" MP traces on "मध्य"; Poland hovers over it on "पोलैंड" and
// drops with a thud on "रखा"; the share board drops on "एमपी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag } from "../../flat/india";
import { AT, Board, F, Laid, MP, MP_C, MapView, PL_C, lerpFrame, mix } from "./props";

type Params = { fig?: { pct?: string } };

const Poland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const md = m.at("madhya", 2), pr = m.at("pradesh", 8), pl = m.at("poland", 12), rk = m.at("rakha", 24), mp = m.at("mp", 34), p2 = m.at("pol2", 40);
  const frame = lerpFrame(F.north, F.mp, m.lerp([0, rk + 6], [0.3, 1]));
  const slide = m.lerp([pl - 4, rk], [0.7, 1]);
  const lift = 1 - m.lerp([rk, rk + 6], [0, 1]);
  const shake = rk > 0 ? Math.sin((m.t - rk) * 1.7) * 7 * m.pulse(rk + 6, 10) : 0;
  return (
    <Stage p={p} bg="#163049" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.04 * m.pulse(rk + 4, 8)} cx={540 + shake}>
        <MapView frame={frame} states={{ [MP]: { fill: MP_C, lift: 0.5, trace: m.lerp([md, md + 20], [0, 1]) } }}>
          <Laid name="Poland" to={mix(AT.plHover, AT.mp, slide)} fill={PL_C} up={50 * lift + 10 * m.pulse(pl + 4, 8) + 14 * m.pulse(p2 + 4, 8)} o={0.9} flagK={0.85} />
          <StateTag state={MP} at={AT.mp} k={1 + 0.15 * m.pulse(pr + 3, 8) + 0.15 * m.pulse(mp + 3, 8)} size={50} dy={-30} bg={MP_C} />
        </MapView>
      </View>
      <Alive x={560} y={1170} hit={mp + 6}><Board x={560} y={1170} k={m.pop(mp, 11)} title="एमपी = पोलैंड का" value={fg.pct ?? ""} bg="#a31432" /></Alive>
    </Stage>
  );
};

export default Poland;
