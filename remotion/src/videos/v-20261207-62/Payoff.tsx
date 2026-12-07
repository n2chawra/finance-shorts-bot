// "असम, गोवा, केरलम, महाराष्ट्र, बंगाल, तेलंगाना। कुल {fact3} नाम, जिन पर आज भी बहस है।" Each grey state's question mark hops and its
// name tag pops on its name, the camera sweeping from Assam down the west coast to Keralam and back up; on "कुल" it pulls back
// over all of India and the blackboard stamps the count with a low hit; on "बहस" every question mark bobs together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { Blackboard, COLOUR, F, GREY, GREY_C, MapView, PAINT, QOn, StateTag, lerpFrame } from "./props";
import { MID } from "./Turn";

type Params = { fig?: { count?: string } };
const NAMED: [string, string][] = [["Assam", "assam"], ["Goa", "goa"], ["Kerala", "keralam"], ["Maharashtra", "maha"], ["West Bengal", "bengal"], ["Telangana", "telangana"]];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const count = (p.beat.params as Params).fig?.count ?? "";
  const ku = m.at("kul", 90), bh = m.at("bahas", 110);
  const t = NAMED.map(([, e], i) => m.at(e, 4 + i * 12));
  let frame = lerpFrame(F.india, F.ne, 0.5);
  frame = lerpFrame(frame, F.south, m.lerp([t[1]! - 6, t[1]! + 14], [0, 1]));
  frame = lerpFrame(frame, F.india, m.lerp([t[4]! - 6, t[4]! + 14], [0, 0.7]));
  frame = lerpFrame(frame, F.india, m.lerp([ku - 4, ku + 16], [0, 1]));
  frame = lerpFrame(frame, F.south, m.lerp([bh - 4, bh + 20], [0, 0.6]));
  const states: Record<string, StateFx> = {
    ...Object.fromEntries(PAINT.map((s) => [s, { fill: COLOUR[s]!, k: 0.65 }])),
    ...Object.fromEntries(GREY.map((s) => {
      const i = NAMED.findIndex(([n]) => n === s);
      return [s, { fill: GREY_C, lift: i >= 0 ? 0.5 * m.pulse(t[i]! + 4, 10) : 0, trace: i >= 0 ? m.lerp([t[i]!, t[i]! + 16], [0, 1]) : 0, traceColor: "#ffffff" }];
    })),
  };
  let cur = -1;
  t.forEach((f, i) => { if (m.t >= f - 2) cur = i; });
  return (
    <Stage p={p} bg="#1c2a1f" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.04 * m.pulse(ku + 2, 8)}>
        <MapView t={m.t} frame={frame} states={states}>
          {GREY.map((s, i) => {
            const j = NAMED.findIndex(([n]) => n === s);
            const hop = j >= 0 ? 24 * m.pulse(t[j]! + 4, 8) : 0;
            return <QOn key={s} at={MID[s]!} k={1} r={36} bob={hop + 14 * Math.max(0, Math.sin((m.t - bh) / 5)) * (m.t >= bh ? 1 : 0) + 0 * i} />;
          })}
          {NAMED.map(([s], i) => <StateTag key={s} state={s} k={i === cur && m.t < ku - 4 ? m.pop(t[i]! - 3, 6) : 0} size={52} dy={s === "Kerala" || s === "Goa" ? -90 : 80} />)}
        </MapView>
      </View>
      <Blackboard x={540} y={330} k={1} text={m.t >= ku - 2 ? `${count} नाम ?` : "?"} write={m.t >= ku - 2 ? m.lerp([ku - 2, ku + 10], [0, 1]) : 1} hit={ku + 10} size={m.t >= ku - 2 ? 104 : 130} />
    </Stage>
  );
};
export default Payoff;
