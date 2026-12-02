// "Papua New Guinea alone would shatter into {fact2} countries, far more than the whole United Nations has today."
// Papua New Guinea lifts in its flag; it cracks into hundreds of tiny pieces, each its own colour; the count sign drops
// in; the pieces keep popping; the UN sign slides in beside it and shrinks next to the count; the pieces glow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Map, NG, Shards, Sign, mix, type Frame } from "./props";

const CLOSE: Frame = { center: [144.8, -9.0], scale: 4300 };
type Params = { fig?: { pieces?: string; un?: string } };

const Shatter: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const al = m.at("alone", 0), sh = m.at("shatter", 12), co = m.at("countries", 40), fa = m.at("far", 50), wh = m.at("whole", 60), na = m.at("nations", 72), to = m.at("today", 84);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={mix(NG, CLOSE, m.lerp([sh - 2, co], [0, 1]))} colors={{ "Papua New Guinea": { fill: "#ce1126", k: 0.5, lift: m.lerp([al, al + 10], [0, 1]), flag: m.t < sh + 6 ? "Papua New Guinea" : undefined } }}>
          <Shards name="Papua New Guinea" k={m.lerp([sh, fa + 20], [0, 1], (x) => x)} n={34} t={m.t} glow={m.pulse(to + 6, 14) + 0.3 * m.lerp([sh, sh + 10], [0, 1])} />
        </Map>
      </View>
      <Sign x={360} y={600} w={420} label="COUNTRIES" text={fig.pieces ?? ""} size={76} k={m.pop(co, 11)} />
      <g transform={`translate(${735} ${560}) scale(${1 - 0.3 * m.lerp([na, na + 12], [0, 1])}) translate(${-735} ${-560})`}>
        <Sign x={735} y={560} w={330} label="UN TODAY" text={fig.un ?? ""} size={62} bg="#cfe3f5" k={m.pop(wh, 11)} />
      </g>
    </Stage>
  );
};
export default Shatter;
