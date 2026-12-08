// "On its west side lies the Pacific Ocean, along a coastline of {fact5} kilometres." The camera slides west onto
// the ocean; waves roll in toward Chile's shore; PACIFIC OCEAN writes on the sea; a ship sails up the coast; the
// coastline draws on in white foam north to south and the coast sign drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { CL_RED, COAST, Line, Map, On, SEA, Ship, Signpost, Waves, mix } from "./props";

type Params = { fig?: { coast?: string } };

const Pacific: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const we = m.at("west", 2), si = m.at("side", 10), li = m.at("lies", 20), pa = m.at("pacific", 30), oc = m.at("ocean", 40), co = m.at("coastline", 56), al = m.at("along", 48);
  const f = mix({ center: [-70.5, -34], scale: 2000 }, { center: [-73.5, -31], scale: 2600 }, m.lerp([we, co + 20], [0, 1]));
  const sail = m.lerp([oc, m.end], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Chile: { fill: CL_RED, k: 1, flag: "Chile", trace: 1, traceColor: m.pulse(si, 16) > 0.1 ? "#ffffff" : undefined } }}>
          {COAST.slice(3, 14).map((c, i) => (
            <On key={i} at={[c[0] - 2.2 + Math.sin((m.t + i * 20) / 16) * 0.25 * m.pop(li), c[1]]} draw={(x, y) => <Waves x={x} y={y} t={m.t + i * 9} n={2} k={m.pop(li + i * 2)} gap={50} color={m.pulse(al, 14) > 0.2 ? "#ffffff" : "#e7f3f5"} />} />
          ))}
          <Line via={COAST} k={m.lerp([co, co + 30], [0, 1])} color="#ffffff" width={9} glow={m.pulse(m.at("kilometres", 90), 14)} />
          <On at={[-74.2 + 0 * sail, -36 + 8 * sail]} draw={(x, y) => <Ship x={x} y={y} s={60} t={m.t} k={m.pop(oc)} flag="Chile" />} />
          <MapLabel at={[-78.5, -27]} text="PACIFIC OCEAN" size={54} k={m.pop(pa)} hit={pa} />
        </Map>
      </View>
      <Signpost x={560} y={1340} w={580} text={`${countText(fig.coast ?? "", m.lerp([m.at("of", 64), m.at("kilometres", 90)], [0, 1]))} KM`} size={66} k={m.pop(m.at("of", 64))} hit={m.pulse(m.at("kilometres", 90), 10)} bg="#e7f3f5" />
    </Stage>
  );
};
export default Pacific;
