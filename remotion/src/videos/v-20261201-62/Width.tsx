// Width: "सूरज लगभग {fact4} घंटे पहले, क्योंकि भारत {fact2} चौड़ा है।" The two clocks stay; an hours board drops between them on
// "लगभग" and the east clock pulses on "पहले"; on "भारत" a yellow ruler draws from Gujarat's coast to Arunachal's tip and on
// "चौड़ा" its board drops with the width.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { At, Board, Clock, F, GOLD, MapWith, Night, Ruler, Sun, lerpF } from "./props";

const Width: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { hours?: string; width?: string } }).fig ?? {};
  const lg = m.at("lagbhag", 2), ph = m.at("pehle", 16), bh = m.at("bharat", 30), ch = m.at("chauda", 50);
  const start = { center: [F.wide.center[0] + 0.4, F.wide.center[1] - 0.3] as [number, number], scale: F.wide.scale * 1.06 };
  const close = { center: [93.5, 22.0] as [number, number], scale: F.wide.scale * 2.0 };
  const f0 = lerpF(lerpF(start, close, m.lerp([lg - 2, lg + 14], [0, 1])), F.wide, m.lerp([bh - 4, bh + 16], [0, 1]));
  const f = lerpF(f0, { center: [F.wide.center[0] + 0.5, F.wide.center[1]], scale: F.wide.scale * 1.03 }, m.lerp([98, m.end], [0, 1]));
  return (
    <>
      <Stage p={p} bg="#16354d" vignette={0.3}>
        <View zoom={1.02 + m.wave(80, 0.012)}>
          <MapWith f={f} t={m.t} states={{ "Arunachal Pradesh": { fill: GOLD, lift: 0.3 }, Gujarat: { fill: "#5a86b8", lift: 0.2 } }}>
            <Night lon={93.5} t={m.t} />
            <At ll={[96.2, 30.2]}>{(x, y) => <Sun x={Math.min(x, 860)} y={y - 40} r={70} k={1} t={m.t} />}</At>
            <Ruler a={[68.2, 23.6]} b={[97.3, 27.9]} k={m.lerp([bh, bh + 18], [0, 1])} />
            {[[68.2, 23.6], [97.3, 27.9]].map((ll, i) => <At key={i} ll={ll as [number, number]}>{(x, y) => <circle cx={x} cy={y} r={20 + 26 * m.pulse(98, 16)} fill="#ffd84a" opacity={0.6 * m.pulse(98, 16)} data-probe="skip" />}</At>)}
            <At ll={[86.5, 26.2]}>{(x, y) => <Board x={x} y={y + 150} k={m.pop(ch, 10)} value={fig.width ?? ""} />}</At>
            <At ll={[93.5, 26.2]}>{(x, y) => (
              <g>
                <Clock x={Math.min(x, 820)} y={y + 70} r={78 * (1 + 0.15 * m.pulse(ph, 10))} k={1} h={6} mi={0} />
                <line x1={Math.min(x, 820)} y1={y + 150} x2={Math.min(x, 820)} y2={y + 200} stroke="#1d1a2b" strokeWidth={5} opacity={Math.min(1, m.pop(lg, 10) * 2)} />
                <Board x={Math.min(x, 820)} y={y + 290} k={m.pop(lg, 10)} value={fig.hours ?? ""} word="घंटे पहले" fs={96} bg="#ffc43d" fg="#1d1a2b" />
              </g>
            )}</At>
            <At ll={[71.2, 22.4]}>{(x, y) => <Clock x={Math.max(x, 140)} y={y + 70} r={78} k={1} h={6} mi={0} bg="#dfe8ff" />}</At>
          </MapWith>
        </View>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Width;
