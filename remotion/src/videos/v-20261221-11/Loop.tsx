// Loop: "Four islands, one city, one giant." Back out to the whole world as the hook framed it: on "Four" the four
// island lenses land again round the map on their leader lines, on "city" the Vatican lens lands as the camera
// settles on the hook's frame, on "giant" Suriname lifts and swells in its flag with a big green beacon, and the "?"
// sign drops where the hook's stands, so the last frame is the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Beacon, LENSES, Lens, Map, SEA, mix, type Frame, type LL } from "./props";

const SPECKS: LL[] = [[12.45, 41.9], [166.93, -0.53], [-62.75, 17.3], [73.4, 3.6], [55.5, -4.6]];
const NEAR: Frame = { center: [-40, 0], scale: 330 };
const WIDE: Frame = { center: [40, 8], scale: 188 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fv = m.at("five", 2), sp = m.at("specks", 10), gi = m.at("giant", 24), su = m.at("surprised", 40);
  const f = mix(NEAR, WIDE, m.lerp([0, sp + 14], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g transform={`translate(540 900) scale(${1.04 + m.wave(80, 0.012)}) translate(-540 -900)`}>
        <Map f={f} kind="world" colors={{ Suriname: { fill: "#377e3f", k: 1, flag: "Suriname", lift: m.lerp([gi, gi + 10], [0, 1]) } }} marks={0.28}>
          {SPECKS.map((s, i) => <Beacon key={i} at={s} k={m.lerp([fv + i * 2, fv + i * 2 + 6], [0, 1])} t={m.t + i * 7} r={30 + 8 * m.pulse(sp + i * 2, 6)} />)}
          {LENSES.map((l, i) => <Lens key={l.flag} {...l} k={m.pop(l.flag === "Vatican" ? sp - 2 : fv - 2 + i * 3)} t={m.t} seed={i} hit={gi + 30} dim={0.45 * m.lerp([gi, gi + 8], [0, 1]) * (1 - m.lerp([su, su + 10], [0, 1]))} />)}
          <Lens flag="Suriname" at={[-55.9, 4.1]} x={250} y={880} r={150} k={m.pop(gi - 2)} t={m.t} seed={7} hit={gi + 6} label="SURINAME" labelK={m.pop(gi + 4)} />
          <Beacon at={[-55.9, 4.0]} k={m.lerp([gi, gi + 8], [0, 1])} t={m.t} r={60 + 14 * m.pulse(gi + 4, 8)} color="#7dffa0" />
        </Map>
      </g>
      <Sign x={540} y={1160} text="?" size={150} w={190} h={190} pole={120} k={m.pop(su - 2)} hit={su + 8} seed="q" color="#ffe46b" />
    </Stage>
  );
};
export default Loop;
