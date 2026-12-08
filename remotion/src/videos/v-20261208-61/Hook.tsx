// Hook: "गोवा पर आज़ादी के बाद भी पुर्तगाल का झंडा लहराता रहा।" Frame 0: Goa painted and lifted on the west coast with
// Portugal's flag on its pole. Goa traces on "गोवा"; the states round it brush in free India's colours on "आज़ादी";
// the flag punches on "पुर्तगाल", the camera pushes in on "झंडा", the flag waves big on "लहराता".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, F, GOA, MapView, OnMap, Pole, TEAL, freeStates, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const g = m.at("goa", 2), az = m.at("azadi", 10), pt = m.at("purtgal", 22), jh = m.at("jhanda", 32), lh = m.at("raha", 40);
  const frame = lerpFrame(F.coast, F.close, m.lerp([jh - 2, jh + 16], [0, 1]));
  const states: Record<string, StateFx> = { ...freeStates(m.lerp([az, az + 24], [0, 1])), [GOA]: { fill: TEAL, trace: m.lerp([g, g + 22], [0, 1]), lift: 0.7 } };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(pt + 2, 6)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={GOA} at={AT.goa} k={1 + 0.15 * m.pulse(g + 2, 10)} size={56} dy={60} bg={TEAL} />
          <OnMap at={AT.pole}>{(x, y) => (
            <Alive x={x} y={y} hit={pt}>
              <Pole x={x} y={y} t={m.t} s={1 + 0.12 * m.lerp([lh, lh + 12], [0, 1])} wave={1 + 1.5 * m.lerp([lh, lh + 10], [0, 1])} flags={[{ name: "Portugal", h: 1 }]} />
            </Alive>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hook;
