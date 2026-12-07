// "श्रीलंका है {fact4}, और तमिलनाडु {fact3}। यानी पूरा श्रीलंका, तमिलनाडु का बस {ts_pct}!" Sri Lanka's board drops on its
// name and Tamil Nadu's on "तमिलनाडु"; Sri Lanka lifts on "यानी", slides across the strait into Tamil Nadu on "पूरा", and
// on "बस" the uncovered half of Tamil Nadu flashes as the share board slams on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Neighbour, SeaRipples, StateTag } from "../../flat/india";
import { AT, Board, F, STRAIT, LK_C, Laid, MapView, TN, TN_C, lerpFrame } from "./props";

type Params = { fig?: { lk?: string; tn?: string; pct?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const lk = m.at("lanka", 2), hi = m.at("hai", 10), au = m.at("aur", 66), tn = m.at("tamilnadu", 30), ya = m.at("yaani", 62), po = m.at("poora", 68), bs = m.at("bas", 84);
  const frame = lerpFrame(lerpFrame(STRAIT, F.south, m.lerp([tn, tn + 20], [0, 0.4])), STRAIT, m.lerp([po, po + 20], [0, 1]));
  const slide = m.lerp([po, po + 18], [0, 1]);
  const flash = m.lerp([bs, bs + 6], [0, 1]) * (0.6 + 0.4 * Math.sin(m.t / 4));
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(bs + 2, 8)}>
        <MapView frame={frame} states={{ [TN]: { fill: flash > 0.3 ? "#ffb15c" : TN_C, lift: 0.4 + 0.4 * m.pulse(au + 4, 10) } }}>
          <SeaRipples t={m.t} />
          <Neighbour name="Sri Lanka" fill="#d8cdb6" k={0.7} />
          <g transform={`translate(0 ${-40 * m.pulse(ya + 4, 10) - 30 * m.pulse(162, 10)})`}>
            <Laid name="Sri Lanka" to={[AT[TN]![0] - 0.2, AT[TN]![1] + 0.2]} k={slide} fill={LK_C} flag={false} o={0.95} />
          </g>
          <StateTag state={TN} k={1} size={52} dy={90} bg={TN_C} />
        </MapView>
      </View>
      <Alive x={330} y={300} hit={ya}><Alive x={330} y={300} hit={57}><Board x={330} y={300} k={m.pop(lk, 12)} title="श्रीलंका" value={fg.lk ?? ""} bg="#6e1030" w={500} /></Alive></Alive>
      <Alive x={760} y={540} hit={po}><Alive x={760} y={540} hit={132}><Board x={760} y={540} k={m.pop(tn, 12)} title="तमिलनाडु" value={fg.tn ?? ""} bg="#b0581c" w={500} /></Alive></Alive>
      <Alive x={540} y={1200} hit={bs + 6}><Board x={540} y={1200} k={m.pop(bs, 10)} title="श्रीलंका = तमिलनाडु का" value={fg.pct ?? ""} bg="#6e1030" w={640} /></Alive>
    </Stage>
  );
};

export default Payoff;
