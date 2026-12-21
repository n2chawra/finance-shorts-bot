// Payoff: "पूरी {fact5} रियासतें! और भारत में आईं बाकी सारी रियासतें भी, आज बस {fact3} स्टेट और {fact4} यूनियन टेरिटरी में
// हैं!" On "पूरी" the great crown bursts back into the old kingdoms: Rajasthan's patches light up one after another, west
// to east, each with its own crown dropping onto its capital, while the board lands on its count (params.fig); on
// "रियासतें" every crown hops; on "भारत" the camera pulls out over all of India and crowns drop everywhere; on "बाकी" they
// glow gold; on "सारी" they hop in a wave; on "आज" they melt away, Rajasthan's patches flow back into one colour and
// today's states light up, the board showing today's count; on "यूनियन" the union territories light in a second tone.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { INDIA_STATES, stateColours, type StateFx } from "../../flat/india";
import { At, Board, C, CROWN_S, Crown, Crowns, HEART, KCOL, MapBeat, Patchwork, RAJ, RIYASAT, figOf, mix, raj } from "./props";

const UTS = ["Andaman and Nicobar", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"];
const PAL = ["#e8a23c", "#3d8bd9", "#2fb5a5", "#e86a9a", "#9b6ad9", "#5fbf5a", "#f0c03c", "#e8653c"];
const COL = stateColours(PAL, INDIA_STATES.filter((n) => !UTS.includes(n)));
const ORDER = RIYASAT.map((_, i) => i).sort((a, b) => RIYASAT[a]!.at[0] - RIYASAT[b]!.at[0]);
const RANK = RIYASAT.map((_, i) => ORDER.indexOf(i));

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p);
  const sr = m.at("saari", 108), hn = m.at("hain", 234), pu = m.at("puri", 9), r1 = m.at("riy1", 32), sp = m.at("st_p", 175), bh = m.at("poora", 66), bk = m.at("sama", 87), aj = m.at("aaj2", 149), ut = m.at("territory", 208);
  const value = m.t >= ut ? `${fig.states ?? ""} + ${fig.uts ?? ""}` : m.t >= sp ? (fig.states ?? "") : m.t >= pu + 8 ? (fig.raj ?? "") : "?";
  const label = m.t >= ut ? "स्टेट + यूनियन टेरिटरी" : m.t >= sp ? "स्टेट" : m.t >= pu + 8 ? "राजस्थान: रियासतें" : "कितनी रियासतें?";
  const tick = (i: number) => pu + 2 + RANK[i]! * 1.4;
  const back = m.lerp([aj, aj + 18], [0, 1]);
  const zoom = m.lerp([bh - 3, bh + 44], [0, 1]);
  const states = (): Record<string, StateFx> => {
    const out: Record<string, StateFx> = { Rajasthan: raj({ lift: 0.25 }) };
    INDIA_STATES.forEach((n, i) => {
      if (n === "Rajasthan") return;
      const isUt = UTS.includes(n), f = isUt ? ut + (i % 8) * 2 : aj + (i % 14) * Math.max(1, (sp - aj) / 14);
      out[n] = isUt ? { fill: "#cfd8e6", paint: m.lerp([f, f + 12], [0, 1]), trace: m.lerp([f, f + 20], [0, 1]), traceColor: "#ffffff" }
        : { fill: COL[n] ?? "#3d8bd9", paint: m.lerp([f, f + 12], [0, 1]), lift: 0.3 * m.pulse(f + 8, 10) + 0.4 * m.pulse(hn + 6 + (i % 6), 10) };
    });
    return out;
  };
  return (
    <MapBeat p={p} approx={(m) => 1 - m.lerp([m.at("poora", 60), m.at("poora", 60) + 10], [0, 1])} keys={[[0, { c: [74.0, 26.5], ppd: 118 }], ["poora", C.india, 46], ["territory", { c: [80.5, 23.5], ppd: 40 }, 20], ["hain", { c: [79.5, 23.5], ppd: 52 }, 18]]} states={states}
      over={() => <Board x={540} y={350 + 80 * m.lerp([pu + 10, pu + 30], [0, 1])} label={label} value={value} k={1} hit={m.t >= ut ? ut + 4 : m.t >= sp ? sp + 4 : m.t >= r1 ? r1 + 2 : pu + 8} w={640} fs={100} />}>
      {() => (
        <g>
          <Patchwork dy={-0.25 * 16} fx={(i) => {
            const c = tick(i), lit = m.lerp([c, c + 6], [0, 1]);
            return { fill: mix(mix(RAJ, KCOL[i]!, lit), RAJ, back), ghost: 0.9 * (1 - lit), edge: lit * (1 - back) * (1 - 0.5 * zoom), flash: m.pulse(c + 3, 5) };
          }} />
          <At at={HEART}>{(x, y) => <Crown x={x} y={y - 4 - 26 * (1 - m.lerp([pu - 4, pu + 2], [0, 1]))} s={4} k={1} out={pu} glow={0.5} />}</At>
          {RIYASAT.map((rs, i) => (
            <At key={rs.n} at={rs.at}>{(x, y) => <Crown x={x} y={y - 4} s={CROWN_S[i]! * (1.45 - 0.8 * zoom)} k={m.pop(tick(i))} drop={70} seed={i}
              hop={m.t < bk ? r1 + (RANK[i]! % 6) : sr + (RANK[i]! % 12)} out={aj + (i % 10)} glow={m.pulse(bk + 6, 14)} />}</At>
          ))}
          <Crowns state="India" cell={[150, 150]} s={0.78} drop={90} k={(i, n) => m.pop(bh + 6 + (i / n) * 30)} out={aj + 4} hit={(i) => (i % 2 ? sr + (i % 12) : bk + (i % 8))}
            skip={(pt) => pt[0] > 69 && pt[0] < 78.4 && pt[1] > 23 && pt[1] < 30.2} />
        </g>
      )}
    </MapBeat>
  );
};
export default Payoff;
