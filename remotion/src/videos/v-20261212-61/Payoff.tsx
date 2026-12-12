// "यानी रूस, केरलम से पूरे {krc_ratio} बड़ा!" The Indias break up into Keralams on "यानी", Keralams sweep east across
// Russia from "रूस", the last fill the far east on "केरलम", the count sign slams over the pole and counts up on "पूरे",
// every Keralam flashes on "बड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift, StateTiles } from "../../flat/india";
import { Arctic, F, GOLD, GREEN, GREEN2, INDIAS, RUS, SAFF, Sign, TILES, lerpFrame, KTILT } from "./props";

type Params = { fig?: { ratio?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ya = m.at("yani", 0), ro = m.at("roos", 12), ke = m.at("keralam", 30), po = m.at("poore", 40), ba = m.at("bada", 60);
  const pts = TILES();
  const lo = pts[0]![0], hi = pts[pts.length - 1]![0];
  const when = (i: number) => ro - 6 + ((pts[i]![0] - lo) / (hi - lo)) * (ke + 8 - (ro - 6));
  const frame = lerpFrame(F.top, F.wide, m.lerp([po - 2, po + 20], [0, 1]));
  const flash = m.pulse(ba + 4, 18);
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(po + 4, 10)}>
        <Arctic frame={frame} russia={{ fill: RUS }}>
          {INDIAS.map((to, i) => <IndiaLift key={i} to={to} k={1} fill={SAFF} lines={false} o={0.92 * (1 - m.lerp([ya + i * 3, ya + i * 3 + 14], [0, 1]))} />)}
          <StateTiles state="Kerala" tilt={KTILT} clip="Russia" at={pts} north fill={(i) => (flash > 0.3 ? GOLD : i % 2 ? GREEN : GREEN2)} k={(i) => m.lerp([when(i), when(i) + 6], [0, 1])} />
        </Arctic>
      </View>
      <Alive x={540} y={330} hit={ba + 4}><Sign x={540} y={330} k={m.pop(po, 10)} top="केरलम से" value={countText(fg?.ratio ?? "", m.lerp([po, po + 24], [0, 1]))} fill={GREEN} /></Alive>
    </Stage>
  );
};

export default Payoff;
