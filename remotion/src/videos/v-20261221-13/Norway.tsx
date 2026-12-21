// Promise: "Its fjords stretch the border so long it scores {shape_pct_norway}." The camera dives onto Norway's west
// coast: the fjords glow as they are named, a bright line races round the ragged coast on "border" and keeps going on
// "long", then the cut-out lifts back up over the dimmed map with its circle and the computed score.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { MapLabel } from "../../flat/map";
import { Map, SEA, Scored, mix } from "./props";

const Norway: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { score?: string } }).fig ?? {};
  const fj = m.at("fjords", 4), st = m.at("stretch", 16), bo = m.at("border", 28), lo = m.at("long", 40), sc = m.at("scores", 52), tg = m.at("tag", 108);
  // dive onto the fjord coast, hold while the border lights, then pull back out on "so" to the whole glowing coast
  const near = mix({ center: [10, 63], scale: 2600 }, { center: [6.2, 61.3], scale: 9000 }, m.lerp([fj, st + 10], [0, 1]));
  const f = mix(near, { center: [13, 64.8], scale: 1600 }, m.lerp([bo + 2, sc + 12], [0, 1]));
  const dim = m.lerp([sc - 6, sc + 16], [0, 0.5]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      {/* a clean red fill (no flag box on the close map); the cut-out carries the flag */}
      <Map f={f} colors={{ Norway: { fill: "#c8102e", k: 0.85 - 0.6 * m.lerp([sc, sc + 14], [0, 1]), trace: m.lerp([bo, sc + 2], [0, 1]), traceColor: "#ffe46b" } }}>
        <MapLabel at={[6.8, 61.15]} text="SOGNEFJORD" size={54} k={m.pop(fj + 2) * (1 - m.lerp([lo, lo + 6], [0, 1]))} hit={st} />
        <MapLabel at={[6.9, 62.3]} text="FJORDS" size={60} k={m.pop(st) * (1 - m.lerp([lo, lo + 6], [0, 1]))} hit={bo} dy={-60} />
      </Map>
      <rect x={0} y={0} width={1080} height={1920} fill="#10202a" opacity={dim} />
      <Scored m={m} name="Norway" flag="Norway" fill="#ba0c2f" x={540} y={860} size={780} inAt={sc + 1} circleAt={sc + 3} scoreAt={sc + 2} text={fig.score ?? ""} hit={tg} label="NORWAY" />
      <Stamp x={820} y={1150} text="FJORDS COST" size={56} k={m.pop(tg)} hit={tg + 8} rot={-8} />
    </Stage>
  );
};
export default Norway;
