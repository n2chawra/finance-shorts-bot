// UP: "केरल अकेला नहीं। {fact2} में यूनाइटेड प्रोविंसेज़ बना उत्तर प्रदेश।" The camera sweeps north from Kerala (still lit) on
// "अकेला", a year board drops on "में", the old name pops and Uttar Pradesh paints in on "यूनाइटेड", the old name is struck
// on "बना", the state lifts on "उत्तर" and its new name stamps on "प्रदेश।".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, FRAMES, MapWith, NamePill, R, YearBoard, lerpF } from "./props";

const UP: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as { fig?: { year?: string } }).fig?.year ?? "";
  const ak = m.at("akela", 2), mn = m.at("main", 24), un = m.at("united", 32), bn = m.at("bana", 50), ut = m.at("uttar", 58), pr = m.at("pradesh", 66);
  const f = lerpF(FRAMES.kerala, FRAMES.up, m.lerp([ak, mn + 10], [0, 1]));
  const paint = m.lerp([un - 2, un + 14], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(pr + 2, 6)}>
        <MapWith f={f} t={m.t} done={[]} cur={paint > 0 ? { "Uttar Pradesh": { fill: R.up.fill, paint, lift: 0.3 * paint + 0.4 * m.lerp([ut, ut + 10], [0, 1]), trace: m.lerp([pr, pr + 24], [0, 1]) } } : {}}>
          <AtState state="Uttar Pradesh">{(x, y) => (
            <g>
              <YearBoard x={x} y={y - 360} k={m.pop(mn, 12)} year={year} t={m.t} glow={m.pulse(mn + 6, 12)} />
              <NamePill x={x} y={y - 180} text={R.up.old} k={m.pop(un, 12)} strike={m.lerp([bn, bn + 10], [0, 1])} size={52} />
              <NamePill x={x} y={y - 40} text={R.up.neu} k={m.pop(pr - 4, 10)} stamp size={64} bg={R.up.fill} />
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default UP;
