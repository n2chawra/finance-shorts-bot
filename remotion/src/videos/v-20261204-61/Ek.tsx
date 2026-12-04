// "उससे पहले ये दोनों एक ही स्टेट थे: एक बड़ा आंध्र प्रदेश।" The colours wash out on "पहले"; both states pulse on
// "दोनों"; the border melts and both fill one orange on "एक"; the camera pulls back on "बड़ा" and the tag stamps on
// "प्रदेश", the capital star still on Hyderabad.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AP, AP_C, AT, F, MapView, OnMap, Star, TG, TG_C, United, lerpFrame } from "./props";

const Ek: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ph = m.at("pehle", 4), dn = m.at("donon", 16), ek = m.at("ek", 28), bd = m.at("bada", 40), pr = m.at("pradesh", 52);
  const frame = lerpFrame(F.north, F.wide, m.lerp([bd - 4, bd + 28], [0, 1]));
  const wash = m.lerp([ph, ph + 12], [0, 1]);
  const melt = m.lerp([ek, ek + 16], [0, 1]);
  const states: Record<string, StateFx> = {
    [AP]: { fill: AP_C, k: (1 - 0.5 * wash) * (1 - melt), lift: 0.6 * m.pulse(dn + 4, 12) },
    [TG]: { fill: TG_C, k: (1 - 0.5 * wash) * (1 - melt), lift: 0.6 * m.pulse(dn + 4, 12) },
  };
  return (
    <Stage p={p} bg="#18304a" vignette={0.32}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <United k={melt} lift={0.4 * melt} trace={m.lerp([bd, bd + 26], [0, 1])} />
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y} r={44 + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <StateTag state={AP} at={[79.4, 16.2]} text="एक आंध्र प्रदेश" k={m.pop(pr, 10)} size={54} dy={30} bg="#fffaf0" />
        </MapView>
      </View>
      <Flash k={0.5 * m.pulse(ph, 8)} color="#fff4dc" />
    </Stage>
  );
};

export default Ek;
