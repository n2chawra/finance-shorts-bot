// "यूरोपियन यूनियन के {fact3} देश मिलाकर, भारत के सिर्फ़ {eu_pct} लोग।" The camera flies to Europe and the EU traces on "यूरोपियन"
// and holds there, its countries paint blue one after another and the count sign drops beside them, counting up, on "देश", their
// people fly down in arcs into the right pan on "मिलाकर", India's heap glows and the beam shudders against its lock on "भारत",
// the share sign drops over the right pan on "सिर्फ़" and bumps on "लोग" while the blue heap pulses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Ring, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Balance, panAt } from "../../flat/balance";
import { Lock, BAL, BG, EUB, EU_MID, F, Flight, OnMap, SAFF, Sign, Tag, World, dots, figOf, lerpF, strain } from "./props";

const Europe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india), nEu = dots(fig.eu), pct = fig.pct ?? "", count = fig.count ?? "";
  const eu = m.at("european", 2), de = m.at("desh", 14), mi = m.at("milakar", 26), bh = m.at("bharat", 40), si = m.at("sirf", 48), lo = m.at("log", 70);
  const fly = m.lerp([mi - 4, mi + 30], [0, 1]);
  const shudder = strain(m.t, bh + 2, 5);
  const [lx, ly] = panAt(BAL.x, BAL.y, BAL.w, 0, -1), [rx, ry] = panAt(BAL.x, BAL.y, BAL.w, 0, 1);
  const frame = lerpF(F.world, F.europe, m.lerp([eu - 4, eu + 24], [0, 1]));
  return (
    <>
    <Stage p={p} bg={BG} vignette={0.3}>
      <View zoom={1 + 0.08 * (1 - m.lerp([eu - 6, eu + 20], [0, 1])) + m.wave(110, 0.006)} cy={960 - 40 * (1 - m.lerp([eu - 6, eu + 20], [0, 1]))}>
      <World frame={frame} eu={m.lerp([de - 8, de + 22], [0.15, 1])} la={1} euTrace={m.lerp([eu, eu + 22], [0, 1])}>
        <OnMap at={EU_MID}>{(x, y) => <Flight from={[x, y]} tx={rx} ty={ry - 40} n={24} k={fly} color={EUB} r={11} />}</OnMap>
        <OnMap at={EU_MID}>{(x, y) => <Tag x={x + 40} y={y - 230} k={m.pop(eu + 2, 10)} text="यूरोपियन यूनियन" bg={EUB} fg="#ffffff" size={48} />}</OnMap>
      </World>
      <Sign x={230} y={700} w={300} k={m.pop(de, 12)} label="देश" value={m.t >= de + 22 ? count : countText(count, m.lerp([de + 2, de + 22], [0, 1]))} bg="#24427f" pulse={m.pulse(mi, 8)} />
      {m.t >= bh ? <Glow x={lx} y={ly - 40} r={190} ry={130} color={SAFF} o={0.7 * m.pulse(bh + 8, 26)} /> : null}
      {m.t >= lo - 4 ? <Glow x={rx} y={ry - 30} r={170} ry={110} color="#7fa8ff" o={0.75 * m.pulse(lo + 4, 22)} /> : null}
      <Ring x={rx} y={ry - 70} r={170} ry={85} k={m.lerp([si + 4, si + 18], [0, 1])} color="#9fc0ff" width={9} hit={lo} seed="eur" />
      <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={shudder} t={m.t} left={nIn} right={nEu} kl={1} kr={m.lerp([mi + 10, mi + 40], [0, 1])} rightColor={EUB} labelL="भारत" labelR="EU" hit={m.pulse(bh + 2, 16)} />
      <g transform={`rotate(${shudder * 1.4} ${BAL.x} ${BAL.y + 40})`}><Lock x={BAL.x} y={BAL.y} k={1} /></g>
      <Sign x={rx - 40} y={850 + 6 * Math.sin(m.t / 11)} w={420} k={m.pop(si, 12)} label="भारत के मुकाबले" value={pct} bg={EUB} pulse={m.pulse(lo + 2, 10)} />
      </View>
    </Stage>
    <SourceLine p={p} y={120} />
    </>
  );
};

export default Europe;
