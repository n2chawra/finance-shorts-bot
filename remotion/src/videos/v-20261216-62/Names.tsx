// "जर्मनी, फ़्रांस, इटली, स्पेन, सबके लोग इसी पलड़े में। फिर भी हल्का?" From the EU shot the camera eases in close on western Europe
// on "जर्मनी" and holds: Germany, France, Italy and Spain each lift, fill with their flag and trace round on their own names (a ring
// pops on each), the camera pulls back on "सबके" as streams of blue people arc from the four down into the right pan, the pan bobs
// on "पलड़े", and on "हल्का" the beam shudders against its lock and a question mark lands on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Balance, panAt } from "../../flat/balance";
import type { Fill } from "../../flat/map";
import { BAL, BG, EUB, F, Flight, Lock, OnMap, Question, World, dots, figOf, lerpF, strain } from "./props";

const FOUR: { name: string; at: [number, number]; ev: string }[] = [
  { name: "Germany", at: [10.4, 51.1], ev: "germany" }, { name: "France", at: [2.4, 46.6], ev: "france" },
  { name: "Italy", at: [12.6, 42.8], ev: "italy" }, { name: "Spain", at: [-3.6, 40.2], ev: "spain" },
];
const CLOSE = { center: [5, 46] as [number, number], scale: 1550 };

const Names: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india), nEu = dots(fig.eu);
  const at = FOUR.map((c, i) => m.at(c.ev, 4 + i * 12));
  const sa = m.at("sabke", 54), pa = m.at("palde", 70), ha = m.at("halka", 90);
  const lift: Record<string, Fill> = Object.fromEntries(FOUR.map((c, i) => [c.name, { fill: EUB, ...(m.t >= at[i]! ? { flag: c.name } : {}), lift: m.lerp([at[i]!, at[i]! + 8], [0, 1]) * (1 - 0.6 * m.lerp([sa, sa + 14], [0, 1])), trace: m.lerp([at[i]!, at[i]! + 16], [0, 1]) }]));
  const zin = m.lerp([at[0]! - 8, at[0]! + 14], [0, 1]), zout = m.lerp([sa - 2, sa + 22], [0, 1]);
  const frame = lerpF(lerpF(F.europe, CLOSE, zin), F.europe, zout);
  const [rx, ry] = panAt(BAL.x, BAL.y, BAL.w, 0, 1);
  const shudder = strain(m.t, ha + 2, 6);
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <World frame={frame} eu={1} la={1} extra={lift}>
        {FOUR.map((c, i) => <OnMap key={`r${c.name}`} at={c.at}>{(x, y) => m.t >= at[i]! ? <ImpactRing x={x} y={y} r={70} p={m.lerp([at[i]!, at[i]! + 16], [0, 1])} color="#ffd84a" /> : null}</OnMap>)}
        {FOUR.map((c, i) => <OnMap key={c.name} at={c.at}>{(x, y) => <Flight from={[x, y]} tx={rx} ty={ry - 60} n={10} k={m.lerp([sa + i * 3, sa + 30 + i * 3], [0, 1])} color={EUB} r={12} />}</OnMap>)}
      </World>
      <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={shudder} t={m.t} left={nIn} right={nEu} rightColor={EUB} labelL="भारत" labelR="EU" hit={m.pulse(pa + 2, 16) + m.pulse(sa + 26, 12)} />
      <g transform={`rotate(${shudder * 1.4} ${BAL.x} ${BAL.y + 40})`}><Lock x={BAL.x} y={BAL.y} k={1} /></g>
      <Alive x={BAL.x} y={BAL.y - 150} k={m.pop(ha, 10)} hit={ha + 14} ring="#ffffff" ringR={60} seed="q2"><Question x={BAL.x} y={BAL.y - 150} k={1} r={60} /></Alive>
    </Stage>
  );
};

export default Names;
