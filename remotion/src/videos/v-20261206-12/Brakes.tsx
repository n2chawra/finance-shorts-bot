// "Now hit the brakes. With no spin, nothing holds that bulge of water up." The world map with the bulge band: on
// "brakes" a brake lever slams down at the map edge in a shower of sparks; on "spin" the spin arrow fades; on "nothing"
// the band wobbles; on "holds" it sags; on "water" the water starts running north and south off it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Brake, BulgeBand, EMap, EQUATOR_F, MapArrow, SPACE, Nebula, Stars, mixF } from "./props";

const Brakes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const br = m.at("brakes", 10), sp = m.at("spin", 40), no = m.at("nothing", 50), ho = m.at("holds", 66), wa = m.at("water", 90);
  const f = mixF({ center: [-20, 2], scale: 520 }, { center: [-10, 5], scale: 420 }, m.lerp([wa - 6, m.end], [0, 1]));
  const sag = m.lerp([ho, ho + 20], [1, 0.6]);
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(br + 6, 6)}>
        <EMap f={f} lon0={6}>
          <BulgeBand k={sag + 0.12 * Math.sin(m.t / 2) * m.pulse(no + 8, 14)} lon0={6} t={m.t} />
          <MapArrow from={[-60, 3]} to={[-10, 3]} k={1 - m.lerp([sp, sp + 12], [0, 1])} t={m.t} color="#ffd84a" />
          <MapArrow from={[-30, 10]} to={[-30, 36]} k={m.lerp([wa, wa + 14], [0, 1])} t={m.t} />
          <MapArrow from={[-20, -10]} to={[-20, -36]} k={m.lerp([wa, wa + 14], [0, 1])} t={m.t} />
        </EMap>
      </View>
      <Alive x={800} y={640} k={1} hit={br + 8}><Brake x={800} y={640} pull={m.lerp([br, br + 8], [0, 1])} spark={m.pulse(br + 8, 12)} s={1.1} /></Alive>
    </Stage>
  );
};
export default Brakes;
