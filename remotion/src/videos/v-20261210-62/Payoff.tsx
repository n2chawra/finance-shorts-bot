// "जो ज़मीन बची, वो पूरे सेंट्रल अमेरिका से भी {rest_ratio} बड़ी है।" The gold leftover pulses on "जो", the seven lift off India
// and gather as one cluster over the Bay of Bengal on "पूरे", its outline traces on "सेंट्रल", the ratio sign slams on "बड़ी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CA, F, GOLD, IndiaView, MEX, MEX_ROT, MX, SEVEN, Shape, Sign, lerpFrame, mix } from "./props";

type Params = { fig?: { ratio?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const jo = m.at("jo", 2), po = m.at("poore", 10), ce = m.at("central", 18), am = m.at("america", 24), bh = m.at("bhi", 30), bd = m.at("badi", 50);
  const mid = Math.round(4.5 * 30);
  const frame = lerpFrame(F.india, F.wide, m.lerp([po - 2, po + 18], [0, 1]));
  const go = m.lerp([po, po + 16], [0, 1]), settle = m.pulse(am + 4, 10);
  const trace = m.pulse(ce + 6, 16);
  return (
    <Stage p={p} bg="#0e2438" vignette={0.36}>
      <View zoom={1.02 + m.wave(80, 0.01) + m.lerp([bd, bd + 14], [0, 0.06])}>
        <IndiaView frame={frame} gold={0.8 + 0.2 * m.pulse(jo + 4, 14) + 0.2 * m.pulse(mid + 4, 14) + 0.2 * m.pulse(bd + 4, 14)}>
          <Shape name="Mexico" at={MEX} fill={MX} rot={MEX_ROT} o={0.4} flagK={0.4} />
          {SEVEN.map((c, i) => {
            const home: [number, number] = [91 + (i % 3) * 3.2, 16 - Math.floor(i / 3) * 3];
            return <Shape key={c.name} name={c.name} at={mix(c.slot, home, go)} up={40 * Math.sin(go * Math.PI) + 8 * trace + 12 * settle} fill={trace > 0.3 ? GOLD : CA} />;
          })}
        </IndiaView>
      </View>
      <Alive x={520} y={330} hit={bd + 2}><Sign x={520} y={330} k={m.pop(bh, 10)} value={countText(fg?.ratio ?? "", m.lerp([bh, bd], [0, 1]))} unit="बड़ी" fill={CA} /></Alive>
    </Stage>
  );
};

export default Payoff;
