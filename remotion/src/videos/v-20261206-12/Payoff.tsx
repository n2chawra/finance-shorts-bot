// "It all joins into one giant continent, wrapping right around the middle of the planet." The dried world: on
// "joins" the continents fuse with the sea floor into one belt; on "giant" its edge glows; on "continent" ONE
// CONTINENT writes on; on "wrapping" the camera pulls back into space to show the whole belt between two polar
// oceans; on "middle" the belt pulses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { EMap, Equator, EQUATOR_F, PolarSea, SEABED, SPACE, Nebula, Stars, WORLD, mixF } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const jo = m.at("joins", 6), gi = m.at("giant", 24), co = m.at("continent", 36), wr = m.at("wrapping", 60), mi = m.at("middle", 90);
  const f = mixF(EQUATOR_F, WORLD, m.lerp([wr, mi], [0, 1]));
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(jo, 8)}>
        <EMap f={f} lon0={6} sea={SEABED}>
          <PolarSea north edge={48} k={1} t={m.t} lon0={6} />
          <PolarSea north={false} edge={-46} k={1} t={m.t} lon0={6} seed={5} />
          <Equator k={1} lon0={6} w={10} color="#fff1b8" glow={0.4 + 0.6 * Math.max(m.pulse(gi, 14), m.pulse(mi, 14))} />
        </EMap>
      </View>
      <Sign x={540} y={430} text="ONE CONTINENT" w={560} h={120} size={64} color="#f6e2a8" k={m.pop(co)} hit={mi} />
    </Stage>
  );
};
export default Payoff;
