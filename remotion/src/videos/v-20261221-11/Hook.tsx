// Hook: "Every continent's smallest is Vatican-tiny. Except one." Frame 0 already shows the oddity big: five
// magnifying lenses round the world map, each holding a tiny country's flag on a leader line to its speck (lesson 2).
// The continents tint one after another on "Every", each lens punches in turn on "smallest" as its beacon ripples,
// on "Vatican" the Vatican lens punches and names itself while the camera starts its push toward Rome, and on
// "Except" a big "?" sign drops between the lenses and swings (the one continent left open, lesson 1).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { type Fill } from "../../flat/map";
import { Sign } from "../../flat/life";
import { Beacon, LENSES, Lens, Map, SEA, mix, type Frame, type LL } from "./props";

const CONTS: [string[], string][] = [
  [["France", "Germany", "Spain", "Italy", "Poland", "Ukraine", "Sweden", "Norway", "Finland", "Romania"], "#d9a441"],
  [["Nigeria", "Algeria", "Libya", "Egypt", "Sudan", "Chad", "Niger", "Mali", "Ethiopia", "Dem. Rep. Congo", "Angola", "South Africa", "Tanzania", "Kenya"], "#c9744a"],
  [["China", "India", "Kazakhstan", "Mongolia", "Iran", "Saudi Arabia", "Pakistan", "Myanmar", "Thailand", "Indonesia"], "#b0638c"],
  [["United States of America", "Canada", "Mexico", "Greenland"], "#6c8fc7"],
  [["Brazil", "Argentina", "Peru", "Colombia", "Bolivia", "Venezuela", "Chile"], "#6aa35a"],
  [["Australia", "Papua New Guinea", "New Zealand"], "#a57ac9"],
];
const SPECKS: LL[] = [[12.45, 41.9], [166.93, -0.53], [-62.75, 17.3], [73.4, 3.6], [55.5, -4.6]];
const WIDE: Frame = { center: [40, 8], scale: 188 };
const EUROPE: Frame = { center: [22, 30], scale: 230 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ev = m.at("every", 2), co = m.at("continent", 8), ti = m.at("tiny", 18), va = m.at("vatican", 34), ex = m.at("except", 50), on = m.at("one", 58);
  const f = mix(WIDE, EUROPE, m.lerp([va, m.end], [0, 0.5]));
  const colors: Record<string, Fill> = {};
  colors.Vatican = { fill: "#ffe000", k: 1, flag: "Vatican" };
  CONTS.forEach(([names, col], i) => { for (const n of names) colors[n] = { fill: col, k: m.lerp([ev + i * 3, ev + i * 3 + 8], [0.35, 0.85]) }; });
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g transform={`translate(540 900) scale(${1.04 + m.wave(80, 0.012) + 0.05 * m.lerp([co, co + 20], [0, 1])}) translate(-540 -900)`}>
        <Map f={f} kind="world" colors={colors} marks={0.28}>
          {SPECKS.map((s, i) => <Beacon key={i} at={s} k={i === 0 ? 1 : m.lerp([ti + i * 3 - 6, ti + i * 3], [0.5, 1])} t={m.t + i * 7} r={i === 0 ? 30 + 10 * m.pulse(va + 4, 10) : 26} />)}
          {LENSES.map((l, i) => <Lens key={l.flag} {...l} k={m.pop(-14 + i * 2)} t={m.t} seed={i} hit={l.flag === "Vatican" ? va + 2 : ti + i * 4}
            label={l.flag === "Vatican" ? "VATICAN CITY" : undefined} labelK={m.pop(va - 2)} dim={l.flag === "Vatican" ? 0 : 0.6 * m.pulse(va + 14, 14)} />)}
        </Map>
      </g>
      <Sign x={540} y={1160} text="?" size={150} w={190} h={190} pole={120} k={m.pop(ex - 2)} hit={on} seed="q" color="#ffe46b" />
    </Stage>
  );
};
export default Hook;
