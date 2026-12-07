// "Add it up: the newest member alone would be more than twice the size of every other member put together." The
// equal-area map: on "Add" the union's members gather into one glowing shape; on "newest" Canada pulses in the union's
// blue; on "member" a NEW MEMBER sign drops on Canada; on "alone" Canada lifts; on "size" two area boards drop, Canada's
// towering over the union's; on "every" the union glows; on "together" Canada swells in place.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, Sign, Stage, View, motion } from "../../flat/kit";
import { AMap, ATLANTIC, EU_BLUE, On, camMix, euColors } from "./props";

type Params = { fig?: { ca?: string; eu?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ad = m.at("add", 2), ne = m.at("newest", 14), me = m.at("member", 22), al = m.at("alone", 30), si = m.at("size", 50), ev = m.at("every", 66), to = m.at("together", 80);
  const cam = camMix(ATLANTIC, { center: [-45, 58], scale: 700 }, m.lerp([si, m.end], [0, 1]));
  const sw = m.lerp([to, to + 14], [0, 1]);
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1, { lift: 0.4 * m.lerp([ad, ad + 10], [0, 1]) + 0.4 * m.pulse(ev, 16), outline: "#ffd84a" }),
          Canada: { fill: EU_BLUE, k: 1, flag: "European Union", lift: 0.3 * m.pulse(ne, 14) + 0.6 * m.lerp([al, al + 12], [0, 1]) + 0.3 * sw } }}>
          <On at={[-98, 62]} draw={(x, y) => <Sign x={x + 40} y={y + 200} text="NEW MEMBER" w={440} h={110} size={56} color="#f6e2a8" k={m.pop(me)} hit={to} />} />
        </AMap>
      </View>
      <Display x={140} y={260} w={800} h={200} label="CANADA, KM²" value={fig.ca ?? ""} k={m.pop(si)} hit={to} />
      <Display x={290} y={490} w={500} h={150} label="THE UNION, KM²" value={fig.eu ?? ""} k={m.pop(si + 6)} hit={ev} />
    </Stage>
  );
};
export default Payoff;
