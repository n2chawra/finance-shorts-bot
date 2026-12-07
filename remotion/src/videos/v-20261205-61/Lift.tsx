// "चिली को भारत पर रखिए, ये दोनों सिरों से बाहर निकलता है, {lenc_pct} ज़्यादा लंबा। तो छोटा कैसे?" Chile lifts off the sea on
// "चिली", glides east and lands on India on "रखिए", the Kashmir-Kanyakumari ruler glows on "दोनों", Chile's top tip flashes
// on "सिरों" and its bottom tip on "बाहर", a board stamps on "ज़्यादा", Chile bobs on "लंबा" and a question mark pops on "कैसे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Board, CL_RED, Chile, F, IndiaView, KANYA, KASHMIR, OnMap, Question, Ruler, SAFFRON, STATES, Tag, lerpFrame } from "./props";

type Params = { fig?: { pct?: string } };
const NTIP: [number, number] = [79.8, 41.0], STIP: [number, number] = [79.4, 5.8];

const Flash: React.FC<{ at: [number, number]; k: number }> = ({ at, k }) => (
  <OnMap at={at}>{(x, y) => (k > 0 ? <circle data-probe="skip" cx={x} cy={y} r={40 + 50 * k} fill="none" stroke="#ffd84a" strokeWidth={10 * k} opacity={k} /> : null)}</OnMap>
);

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const ch = m.at("chile", 2), rk = m.at("rakhiye", 16), dn = m.at("dono", 30), si = m.at("siron", 38), ba = m.at("bahar", 46), zy = m.at("zyada", 64), la = m.at("lamba", 72), ka = m.at("kaise", 90);
  const frame = lerpFrame(F.india, F.tall, m.lerp([ch, rk + 10], [0, 1]));
  const k = m.lerp([ch + 4, rk], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(rk + 2, 8)}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25} />
          <Ruler a={KASHMIR} b={KANYA} k={1} glow={m.pulse(dn + 4, 14)} />
          <Chile k={k} hit={la} bob={14 * Math.sin(Math.min(1, k) * Math.PI) + 8 * m.pulse(la + 2, 10)} />
          <Flash at={NTIP} k={m.pulse(si + 6, 16)} />
          <Flash at={STIP} k={m.pulse(ba + 6, 16)} />
          <OnMap at={[86.5, 22.0]}>{(x, y) => <Question x={x} y={y} k={m.pop(ka, 10)} />}</OnMap>
        </IndiaView>
      </View>
      <Tag x={760} y={270} k={m.pop(si, 10)} text="कश्मीर से आगे" size={46} />
      <Board x={600} y={1220} w={560} k={m.pop(zy, 10)} label="ज़्यादा लंबा" value={pct} bg={CL_RED} pulse={m.pulse(zy + 8, 10)} />
    </Stage>
  );
};

export default Lift;
