// "It reaches into {fact3} countries: France, Monaco, Italy, Switzerland, Liechtenstein, Germany, Austria and Slovenia."
// A counter sign shows the countries; each fills with its flag on its name (Monaco and Liechtenstein glow, too small for
// a flag at this size).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import type { Fill } from "../../flat/map";
import { Alps, EU, Map, Signpost, mix, type Frame } from "./props";

const LIST: { name: string; ev: string; fill: string; flag: boolean }[] = [
  { name: "France", ev: "france", fill: "#002395", flag: true },
  { name: "Monaco", ev: "monaco", fill: "#ce1126", flag: false },
  { name: "Italy", ev: "italy", fill: "#009246", flag: true },
  { name: "Switzerland", ev: "switzerland", fill: "#d52b1e", flag: true },
  { name: "Liechtenstein", ev: "liechtenstein", fill: "#ce1126", flag: false },
  { name: "Germany", ev: "germany", fill: "#dd0000", flag: true },
  { name: "Austria", ev: "austria", fill: "#ed2939", flag: true },
  { name: "Slovenia", ev: "slovenia", fill: "#0000ff", flag: true },
];
const WIDE: Frame = { center: [10.6, 46.4], scale: 2900 };
type Params = { fig?: { n?: string } };

const Countries: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const re = m.at("reaches", 2), sw = m.at("switzerland", 60), sl = m.at("slovenia", 120);
  const colors: Record<string, Fill> = {};
  LIST.forEach((c) => {
    const e = m.at(c.ev, 400);
    colors[c.name] = { fill: c.fill, k: m.lerp([e, e + 8], [0.1, 0.85]), lift: 0.3 * m.pulse(e + 5, 10) + (c.flag ? 0 : 0.4 * m.pulse(e + 5, 12)), trace: c.flag ? 0 : m.lerp([e, e + 14], [0, 1]) };
  });
  colors.France = { ...colors.France!, flag: "France" };
  colors.Italy = { ...colors.Italy!, flag: "Italy" };
  colors.Switzerland = { ...colors.Switzerland!, flag: "Switzerland" };
  colors.Germany = { ...colors.Germany!, flag: "Germany" };
  colors.Austria = { ...colors.Austria!, flag: "Austria" };
  colors.Slovenia = { ...colors.Slovenia!, flag: "Slovenia" };
  colors.Monaco = { ...colors.Monaco!, flag: "Monaco" };
  colors.Liechtenstein = { ...colors.Liechtenstein!, flag: "Liechtenstein" };
  const f = mix(WIDE, EU, m.lerp([sw - 6, sw + 20], [0, 1]) * (1 - 0.4 * m.lerp([sl, sl + 20], [0, 1])));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={colors}>
          <Alps peak={0.32} />
        </Map>
      </View>
      <Signpost x={540} y={640} w={460} text={`${countText(fig.n ?? "", m.lerp([re, re + 16], [0, 1]))} COUNTRIES`} size={56} k={m.pop(re, 11)} />
    </Stage>
  );
};
export default Countries;
