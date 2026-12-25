// People: "पर गिनिए तो, भारत में पूरे {pop_ratio} जापान जितने लोग!" India's official outline on the left of the map, a tower beside
// it on the right where each block is one Japan's worth of people (Japan's flag and a row of heads on it), a dashed gold
// target line on the tower at the land ratio from the rule (as many Japans of people as India has Japans of land). On
// "गिनिए" the counter sign on top starts rolling and blocks thud on one after another; on "भारत" India fills with people
// and the camera closes; on "पूरे" the tower reaches the target line and the line flashes while blocks keep coming; on
// "जापान" the tower climbs past it; on "लोग!" the last, part block lands and the sign settles on the people ratio.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, countText, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { CountryDots } from "../../flat/people";
import { GOLD, Hypo, Map, Moved, PeopleBlock, SAFF, Tag, figOf, paramsOf, valueOf } from "./props";

const FRAME = { center: [89, 21] as [number, number], scale: 1550 };
const X = 815, BASE = 1330, BH = 62, BW = 230;

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const gi = m.at("ginie", 12), bh = m.at("bharat", 41), po = m.at("poore", 58), ja = m.at("japan", 124), lo = m.at("log", 147);
  const land = figOf(p, "rule", "land");
  const ratio = valueOf(fig.ratio ?? "", 0), target = valueOf(land, 0);
  const whole = Math.floor(ratio), part = ratio - whole;
  const n = Math.ceil(ratio);
  // blocks land up to the target by "पूरे", the rest by "लोग!"
  const tFull = Math.max(1, Math.round(target));
  const landAt = (i: number) => i < tFull ? gi + 4 + (po - 4 - gi) * (i / Math.max(1, tFull - 1)) : po + 10 + (lo - 4 - po - 10) * ((i - tFull) / Math.max(1, n - 1 - tFull));
  const close = m.lerp([bh - 4, bh + 16], [0, 1]) * (1 - m.lerp([ja - 10, ja + 10], [0, 1]));
  const roll = m.lerp([landAt(0), lo + 2], [0, 1], (x) => x);
  const top = BASE - ratio * BH;
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + 0.07 * close + m.wave(90, 0.008)}>
        <Map frame={FRAME} home={0}>
          <Moved k={0} fill={SAFF} lift={0.4 * m.pulse(bh + 2, 14)} edge={m.pulse(bh + 2, 18)} />
          <CountryDots name="India" n={260} k={m.lerp([bh - 4, po + 20], [0, 1], (x) => x)} color="#2a2440" r={7} t={m.t} seed="people" from={[78, 40]} />
        </Map>
        {/* the tower of Japans of people */}
        <rect x={X - BW / 2 - 20} y={BASE} width={BW + 40} height={22} rx={6} fill={INK} />
        {Array.from({ length: n }, (_, i) => {
          const at = landAt(i);
          const k = m.lerp([at - 8, at], [0, 1], (x) => x * x) + m.lerp([at, at + 12], [0, 0.5], (x) => x);
          const isPart = i === whole && part > 0;
          const hh = isPart ? part : 1;
          return <PeopleBlock key={i} x={X} y={BASE - (i + 1) * BH + (isPart ? BH * (1 - part) : 0)} w={BW} h={BH} part={hh} k={k} t={m.t} i={i} />;
        })}
        {/* the target: as many Japans of people as India has Japans of land */}
        <g opacity={m.lerp([gi, gi + 10], [0, 1])} data-probe="skip">
          <line x1={X - BW / 2 - 50} y1={BASE - target * BH} x2={X + BW / 2 + 30} y2={BASE - target * BH} stroke={INK} strokeWidth={18 + 10 * m.pulse(po, 12)} strokeDasharray="24 14" opacity={0.4} />
          <line x1={X - BW / 2 - 50} y1={BASE - target * BH} x2={X + BW / 2 + 30} y2={BASE - target * BH} stroke={GOLD} strokeWidth={10 + 10 * m.pulse(po, 12)} strokeDasharray="24 14" />
        </g>
        {/* what one block is: Japan's people */}
        <Tag x={X - 250} y={BASE - BH * 0.5} k={m.pop(landAt(0) + 2, 10) * (1 - m.lerp([po, po + 10], [0, 1]))} text={labels.japan ?? ""} bg="#ffffff" size={50} />
        <Tag x={X - 230} y={BASE - target * BH} k={m.pop(gi + 6, 10)} text={land} bg={GOLD} size={50} />
        <Sign x={X} y={Math.min(top, BASE - target * BH) - 30} pole={90} text={countText(fig.ratio ?? "", roll)} h={140} k={m.pop(landAt(0) - 2, 10)} hit={lo} color="#fff6e6" />
        {m.t >= lo ? <rect x={X - 160} y={Math.min(top, BASE - target * BH) - 30 - 90 - 140 - 10} width={320} height={160} rx={18} fill="none" stroke={GOLD} strokeWidth={10} opacity={m.pulse(lo + 4, 10)} data-probe="skip" /> : null}
      </View>
      <Hypo t={m.t} y={200} />
    </Stage>
  );
};
export default People;
