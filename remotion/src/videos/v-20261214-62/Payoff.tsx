// "साउथ कोरिया में! वहाँ हर वर्ग किलोमीटर पर, भारत से {crowd_pct} ज़्यादा लोग।" The same two plots on the table. "साउथ": Korea's
// plot fills fast and packed. "वहाँ": its border flashes with a punch. "हर": India's plot fills, a little looser.
// "भारत": India's border flashes. "ज़्यादा": the camera eases in on Korea's plot, a ring loops round it and the crowd
// sign stamps on with its figure counting up. "लोग": Korea's people jostle shoulder to shoulder. Dot counts picture the
// ratio (100 : 108).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, countText, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { GOLD, KBLUE, Plot, Sign, World, kor, spots } from "./props";

type Params = { fig?: { pct?: string } };
const FRAME = { center: [101, 25] as [number, number], scale: 1000 };
const IN = spots(100, "plot-in"), KR = spots(108, "plot-kr");

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const so = m.at("south", 10), va = m.at("vahan", 49), ha = m.at("har", 58), bh = m.at("bharat", 104), zy = m.at("zyada", 150), lo = m.at("log", 160);
  const push = m.lerp([zy - 6, zy + 14], [0, 1]);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.32}>
      <View zoom={1 + 0.05 * push + m.wave(90, 0.008)} cy={980}>
        <World frame={FRAME} t={m.t} colors={kor({ lift: 0.1 })}>
          <rect x={-400} y={-400} width={1880} height={2720} fill="#0b1724" opacity={0.45} />
          <rect x={30} y={574} width={1040} height={880} rx={40} fill="#0b1724" opacity={0.35} />
          <rect x={20} y={560} width={1040} height={880} rx={40} fill="#e9dcc1" stroke={INK} strokeWidth={STROKE} />
          <Alive x={255} y={920} hit={bh} idle={1} seed="in">
            <Plot x={255} y={920} k={1} draw={1 - 0.6 * m.pulse(bh + 4, 10)} flag="India" label="भारत" pts={IN} color={GOLD} t={m.t} fill={m.lerp([ha, ha + 40], [0, 1])} />
          </Alive>
          <Alive x={755} y={920} hit={va} idle={1} seed="kr">
            <Plot x={755} y={920} k={1} draw={1 - 0.6 * m.pulse(va + 4, 10)} flag="South Korea" label="कोरिया" pts={KR} color="#ffffff" t={m.t} fill={m.lerp([so, so + 26], [0, 1])} jost={m.lerp([lo - 4, lo + 8], [0, 1])} />
          </Alive>
          <Alive x={505} y={920} out={zy - 6} idle={0.8}>
            <circle cx={511} cy={928} r={44} fill={INK} opacity={0.3} />
            <circle cx={505} cy={920} r={44} fill={GOLD} stroke={INK} strokeWidth={STROKE} />
            <Txt x={505} y={924} size={70} fill={INK} weight={900}>=</Txt>
          </Alive>
          <Ring x={755} y={885} r={235} ry={232} k={m.lerp([zy, zy + 14], [0, 1])} hit={lo} color={GOLD} width={10} />
        </World>
      </View>
      <Alive x={540} y={330} k={m.pop(bh + 12, 10)} hit={zy} idle={0.5}><Sign x={540} y={330} k={1} value={countText(pct, m.lerp([bh + 12, bh + 40], [0.1, 1]))} unit="ज़्यादा भीड़" fill={KBLUE} /></Alive>
    </Stage>
  );
};

export default Payoff;
