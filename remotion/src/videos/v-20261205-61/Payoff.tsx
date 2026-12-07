// "एरिया में भारत, चिली से {arc_ratio} बड़ा है। लंबा देश, फिर भी छोटा।" India's area paints bright from the middle on "एरिया",
// India traces on "भारत", Chile's flag fades to a hollow outline on "चिली", the area board stamps on "बड़ा", Chile's ruler flashes
// on "लंबा", Chile bobs on "देश" and India swells round the small hollow Chile on "छोटा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Board, Chile, F, IndiaView, SAFFRON, STATES, Ruler, lerpFrame } from "./props";

type Params = { fig?: { ratio?: string } };
const NTIP: [number, number] = [79.8, 42.2], STIP: [number, number] = [79.4, 4.8];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const ar = m.at("area", 2), bh = m.at("bharat", 10), ch = m.at("chile", 20), bd = m.at("bada", 36), la = m.at("lamba", 56), de = m.at("desh", 64), ct = m.at("chhota", 76);
  const frame = lerpFrame(lerpFrame(F.tall, F.india, m.lerp([bd, bd + 14], [0, 0.7])), F.tall, m.lerp([la, la + 18], [0, 1]));
  const hollow = m.lerp([ch, ch + 12], [0, 1]);
  return (
    <Stage p={p} bg="#2a1a0e" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.pulse(bd + 2, 8)}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.25 + 0.5 * m.pulse(ct + 4, 14)} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <StateUnion names={STATES} fill="#ffd84a" k={m.lerp([ar, ar + 18], [0, 0.75]) - 0.35 * hollow} lift={0.3} />
          <g opacity={1 - 0.55 * hollow}><Chile k={1} flagK={1 - hollow} fill="#f6efe0" bob={10 * m.pulse(de + 2, 10)} /></g>
          <Ruler a={NTIP} b={STIP} k={m.lerp([la, la + 12], [0, 1])} color="#ffffff" glow={m.pulse(la + 10, 10)} />
        </IndiaView>
      </View>
      <Board x={560} y={330} w={560} k={m.pop(bd, 10)} label="भारत का एरिया" value={ratio} bg="#b5651d" hit={bd} />
    </Stage>
  );
};

export default Payoff;
