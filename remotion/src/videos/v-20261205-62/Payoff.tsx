// "तेलंगाना, {fact3} में बना, भारत का सबसे नया स्टेट। आज भी बस स्कूल जाने की उम्र।" Telangana paints in bright on its name, the
// calendar flips to its year on "बना", a ribbon unfurls on it on "नया", the camera pulls back to the full map on "आज", the school
// bag drops onto Telangana on "स्कूल" and the whole map shimmers on "उम्र".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, Txt, INK, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { useAt } from "../../flat/map";
import { ALL, COLOUR, Calendar, F, MapView, NEWEST, SchoolBag, doneBefore, lerpFrame, painted } from "./props";

type Params = { fig?: { year?: string } };

const OnTel: React.FC<{ children: (x: number, y: number) => React.ReactNode }> = ({ children }) => {
  const xy = useAt()([79.0, 18.0]);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const te = m.at("telangana", 2), ba = m.at("bana", 24), na = m.at("naya", 40), aj = m.at("aaj", 62), sc = m.at("school", 72), um = m.at("umar", 86);
  const frame = lerpFrame(lerpFrame(F.india, F.deccan, m.lerp([0, 14], [0, 1])), F.india, m.lerp([aj, aj + 22], [0, 1]));
  const shimmer = m.pulse(um + 4, 18);
  const states: Record<string, StateFx> = {
    ...Object.fromEntries(Object.entries(painted(doneBefore("payoff"))).map(([n, fx]) => [n, { ...fx, lift: 0.15 + 0.4 * shimmer }])),
    [NEWEST]: { fill: COLOUR[NEWEST]!, paint: m.lerp([te, te + 12], [0, 1]), lift: 0.4 + 0.4 * m.pulse(te + 6, 14), trace: m.lerp([te, te + 20], [0, 1]) },
  };
  const rib = m.lerp([na, na + 12], [0, 1]) * (1 - m.lerp([sc - 6, sc], [0, 1]));
  void ALL;
  return (
    <Stage p={p} bg="#2a1c12" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.012) + 0.04 * m.pulse(te + 2, 8)}>
        <MapView t={m.t} frame={frame} states={states}>
          <OnTel>{(x, y) => (
            <g>
              {rib > 0 ? (
                <g transform={`translate(${x} ${y - 120}) scale(${rib} 1)`}>
                  <rect x={-170} y={-42} width={340} height={84} rx={12} fill="#e8453c" stroke={INK} strokeWidth={6} />
                  <Txt x={0} y={4} size={52} fill="#ffffff" weight={900}>सबसे नया</Txt>
                </g>
              ) : null}
              <SchoolBag x={x + 60} y={y + 60} k={m.pop(sc, 10)} hit={sc + 10} s={1.2} />
            </g>
          )}</OnTel>
        </MapView>
      </View>
      <Calendar x={760} y={330} k={1} year={m.t >= ba ? year : "?"} prev="?" flip={m.lerp([ba, ba + 10], [0, 1])} hit={ba} w={300} />
    </Stage>
  );
};
export default Payoff;
