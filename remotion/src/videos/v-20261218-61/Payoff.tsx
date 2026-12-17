// Payoff: "बाहर बची ये ज़मीन, राजस्थान से {tmr_ratio} बड़ी! ज़मीन में ये आगे, पर लोग?" Thailand and Myanmar, left
// outside, light together on "बची" and trace on "ज़मीन"; Rajasthan lifts off India on its name and copies of it fly onto
// the two (two on Myanmar, one and a half on Thailand); the board drops with how many times bigger on "बड़ी", and a
// question badge pops on "लोग".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { IndiaLift } from "../../flat/india";
import { Badge, Board, C, Ctry, F, MapView, OnMap, Pill, Rim, Tank, lerpFrame, share, type LL } from "./props";

type Params = { fig?: { ratio?: string; indo?: string; four?: string; five?: string } };
const RJ_HOME: LL = [73.9, 26.6];
const SPOTS: { to: LL; o: number }[] = [
  { to: [95.4, 23.6], o: 1 }, { to: [96.6, 19.2], o: 1 }, { to: [101.2, 16.4], o: 1 }, { to: [100.6, 12.2], o: 0.5 },
];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const ratio = f.ratio ?? "";
  const bc = m.at("pay0", 2), za = m.at("pay1", 14), rj = m.at("pay2", 30), ba = m.at("pay3", 46), lo = m.at("pay4", 80), ag = m.at("pay5", 66), se = m.at("pay6", 38), me = m.at("pay7", 60);
  const up = m.lerp([ag, ag + 10], [0, 1]);
  const bd = Math.min(ba - 2, rj + 26); // the board lands as the ratio is spoken, "बड़ी" punches it
  const wide = { center: [88, 20] as [number, number], scale: 1500 };
  const frame = lerpFrame(lerpFrame(F.east, wide, m.lerp([rj - 6, rj + 10], [0, 1])), F.east, m.lerp([ba - 2, ba + 16], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012) + 0.03 * m.pulse(ba + 4, 8) + 0.05 * m.lerp([99, 112], [0, 1]) * (1 - m.lerp([ba - 2, ba + 10], [0, 1]))}>
        <MapView frame={frame} states={{ Rajasthan: { fill: "#e9b36b", lift: m.lerp([rj, rj + 8], [0, 1]), trace: m.lerp([rj, rj + 16], [0, 1]) } }}>
          <Tank indo={share(f.indo)} four={share(f.four)} five={share(f.five)} k={() => 1} t={m.t} o={0.85} labels={false} />
          <Rim k={1} o={0.5} />
          <Ctry name="Thailand" k={0} flagK={0.5} lift={up} />
          <Ctry name="Myanmar" k={0} flagK={0.5} lift={up} />
          <TexturedTerritory name="Thailand" color={C.Thailand.fill} at={bc} dur={12} hit={za + 2} opacity={0.4} />
          <TexturedTerritory name="Myanmar" color={C.Myanmar.fill} at={bc + 4} dur={12} hit={za + 2} opacity={0.4} />
          {/* "ये ज़मीन": one ring gathers the two left outside into a single piece of land */}
          <OnMap at={[98.5, 18]}>{(x, y) => <Ring x={x} y={y} r={300} ry={470} k={m.lerp([za - 2, za + 14], [0, 1]) * (1 - m.lerp([rj, rj + 10], [0, 1]))} hit={za + 6} color="#ffffff" width={10} seed="land" />}</OnMap>
          {SPOTS.map((s, i) => {
            const k = m.lerp([rj + 4 + i * 4, se + 4 + i * 5], [0, 1]);
            const fade = 1 - 0.45 * m.lerp([me, me + 10], [0, 1]);
            return k > 0 ? <IndiaLift key={i} state="Rajasthan" to={s.to} k={k} fill="#e9b36b" o={s.o * Math.min(1, k * 3) * fade} /> : null;
          })}
          {m.t < rj + 6 ? null : <IndiaLift state="Rajasthan" to={RJ_HOME} k={0} fill="#f2c27f" o={0.9} />}
        </MapView>
        <Alive x={540} y={330} hit={ba + 2}><Board x={540} y={330} k={m.pop(bd, 12)} title="राजस्थान से" value={ratio} bg="#a0662a" hit={m.pulse(ba + 2, 10)} /></Alive>
        <Alive x={720} y={760} hit={lo + 4}><Badge x={720} y={760} k={m.pop(lo, 10)} text="?" r={100} /></Alive>
        <Pill x={720} y={900} k={m.pop(lo + 3, 10)} text="पर लोग?" bg="#1f3b57" size={56} />
      </View>
    </Stage>
  );
};
export default Payoff;
