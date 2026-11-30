// "Within a day, black rock broke the surface, and a new island was born." The day counter ticks; black rock humps out
// of the water; the sea cracks white round it; steam bursts off it; the rock spreads into an island; its coast traces.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Foam, Isle, Map, On, SPOT, SURTSEY, Scenery, Under, Waves, mix } from "./props";

const Born: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const da = m.at("day", 4), ro = m.at("rock", 14), br = m.at("broke", 22), su = m.at("surface", 32), is = m.at("island", 50), bo = m.at("born", 60), sm = m.at("steaming", 70);
  const f = mix(SPOT, { center: [-20.52, 63.335], scale: 64000 }, m.lerp([is - 4, is + 16], [0, 1]));
  const r = m.lerp([ro, br + 6], [0, 70]) + m.lerp([is - 2, bo + 10], [0, 110]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Under x={x} y={y + 30} r={240} k={1 - m.lerp([is, is + 20], [0, 0.7])} t={m.t} boil={1} />
              <Waves x={x} y={y - 230} t={m.t} n={6} />
              <Foam x={x} y={y} r={r + 40} t={m.t} k={m.lerp([br, br + 8], [0, 1])} />
              <Isle x={x} y={y} r={r} t={m.t} steam={m.lerp([su, su + 10], [0, 1]) + m.lerp([sm, sm + 10], [0, 0.6])} trace={m.lerp([bo, bo + 22], [0, 1])} lava={0.6} />
              {m.t < ro ? <text x={x} y={y - 260} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={64} fill="#fff" stroke="#1d1a2b" strokeWidth={10} paintOrder="stroke" opacity={m.pop(da, 10)}>DAY ONE</text> : null}
            </g>
          )} />
          <MapLabel at={[SURTSEY[0], SURTSEY[1] - 0.04]} text="NEW ISLAND" size={60} k={m.pop(is + 4, 12)} type={m.lerp([is + 4, is + 16], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Flash k={m.pulse(br + 1, 6) * 0.5} /></svg>
    </Stage>
  );
};
export default Born;
