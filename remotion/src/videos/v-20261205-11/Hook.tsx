// Hook: "Egypt is almost all desert, yet its people are packed in tighter than almost anywhere on Earth." Frame 0: Egypt
// from above, dunes rolling over all of it, the green Nile strip and delta down the middle already swarming with tiny
// people. On "Egypt" the border traces and the flag is planted on the dunes; on "desert" the dunes ripple and DESERT
// writes on; on "packed" more crowds pour along the strip and the camera pushes in on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Crowd, DeltaCrowd, Dunes, EG_FILL, Green, Map, On, Pole, River, Sea, SEA, VALLEY, WIDE, mixF } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const eg = m.at("egypt", 2), de = m.at("desert", 20), pk = m.at("packed", 50), ti = m.at("people", 70), ea = ti;
  const f = mixF({ center: [30.6, 26.4], scale: 5200 }, { center: [31.2, 27.6], scale: 6200 }, m.lerp([pk, ea + 10], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1, trace: m.lerp([eg, eg + 26], [0, 1]) } }}>
          <Sea />
          <Dunes t={m.t + (m.t > de ? (m.t - de) * 2 : 0)} o={0.9 + 0.1 * m.pulse(de + 4, 10)} />
          <Green k={1} d={1} w={44} glow={0.4 + 0.6 * m.pulse(ti, 16)} />
          <River path={VALLEY} k={1} w={8} t={m.t} />
          <Crowd path={VALLEY} n={70} k={0.5 + 0.5 * m.lerp([pk, pk + 30], [0, 1])} t={m.t} s={14} spread={20} />
          <DeltaCrowd n={60} k={0.5 + 0.5 * m.lerp([pk, pk + 30], [0, 1])} t={m.t} s={14} />
          <MapLabel at={[27.2, 27.4]} text="DESERT" size={64} type={m.lerp([de, de + 14], [0, 1])} hit={de + 14} />
          <MapLabel at={[29.4, 23.1]} text="EGYPT" size={60} k={m.pop(eg)} hit={eg} />
          <On at={[26.5, 24.0]} draw={(x, y) => <Pole x={x} y={y} k={m.pop(eg + 4)} t={m.t} s={0.9}><FlagArt name="Egypt" w={150} h={100} k={1} wave /></Pole>} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
