// "यानी पूरे {fact2} स्टेट्स, ज़मीन के रास्ते, बाकी भारत से बस इसी गले से जुड़े हैं।" The eight states lift together and
// the count sign stamps on "पूरे"; a thread runs into the strip on "ज़मीन"; the camera pulls back to all India on
// "भारत"; the strip flashes on "गले"; the thread pulses through it on "जुड़े".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapRoute } from "../../flat/map";
import { F, MapView, NE, Sign, Strip, lerpFrame, mainland, northeast } from "./props";

type Params = { fig?: { count?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const po = m.at("poore", 2), zm = m.at("zameen", 12), bh = m.at("bharat", 22), gl = m.at("gale", 32), jd = m.at("jude", 40);
  const a = lerpFrame(F.ne, F.india, m.lerp([bh - 2, bh + 18], [0, 1]));
  const frame = lerpFrame(a, F.east, m.lerp([jd, jd + 20], [0, 1]));
  const lift = 0.6 * m.lerp([po, po + 10], [0, 1]);
  const states = { ...mainland(1), ...northeast(Object.fromEntries(NE.map((n) => [n, 1])), lift) };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(gl + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Strip k={1} glow={m.pulse(gl + 4, 12) + 0.3 * m.pulse(jd + 6, 14)} pinch={m.pulse(gl + 4, 12)} t={m.t} />
          {zm <= m.t ? <MapRoute via={[[93.2, 26.2], [90.5, 26.35], [88.6, 26.7], [88.2, 26.5], [86.0, 25.5], [80.9, 26.8]]} k={m.lerp([zm, jd + 14], [0, 1])} color="#ffd84a" width={10} /> : null}
        </MapView>
      </View>
      <Alive x={540} y={330} hit={po + 4}><Sign x={540} y={330} k={m.pop(po, 10)} value={fg?.count ?? ""} unit="स्टेट्स" fill="#2a9d8f" rot={3} /></Alive>
    </Stage>
  );
};

export default Payoff;
