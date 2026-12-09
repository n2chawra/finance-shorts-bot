// "And Poland? Its flag is Indonesia's, upside down." Poland close in its flag, its flag on a pole waving, Indonesia's
// flag dropping in beside it, Poland's flag turning upside down to match, a tick landing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Map, Pole, SEA, Tick } from "./props";

const Poland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("poland", 2), fl = m.at("flag", 14), id = m.at("indonesias", 22), up = m.at("upside", 34), dn = m.at("down", 42);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([0, up], [1.12, 1.0])} cy={m.lerp([0, up], [1000, 960])}>
        <Map w={p.tl.width} h={p.tl.height} center={[19.4, 50.5]} scale={2600}
          colors={{ Poland: { fill: "#dc143c", k: 1, flag: "Poland", trace: m.lerp([po, po + 20], [0, 1]), lift: 0.35 } }}>
          <MapLabel at={[19.4, 50.3]} text="POLAND" size={60} hit={po} />
        </Map>
        <Pole name="Poland" x={300} y={760} w={280} k={m.pop(fl - 4)} flip={m.lerp([up, dn + 4], [0, 1])} hit={dn} />
        <Pole name="Indonesia" x={680} y={760} w={280} k={m.pop(id)} hit={dn} />
        <Tick x={830} y={330} k={m.pop(dn + 2)} size={90} />
      </View>
    </Stage>
  );
};
export default Poland;
