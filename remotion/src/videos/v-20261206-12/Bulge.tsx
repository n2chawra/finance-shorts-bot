// "That spin flings the oceans outward, so they pile up in a bulge around the middle." The world map: on "spin" arrows
// sweep along the equator; on "flings" arrows push the water toward the middle from north and south; on "oceans" the
// sea shimmers; on "pile" a band of water heaps up along the equator; on "bulge" BULGE writes on; on "middle" the band
// glows round the whole world.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BulgeBand, EMap, Equator, EQUATOR_F, MapArrow, SPACE, Nebula, Stars, mixF } from "./props";

const Bulge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sp = m.at("spin", 4), fl = m.at("flings", 14), oc = m.at("oceans", 30), pi = m.at("pile", 60), bu = m.at("bulge", 80), mi = m.at("middle", 100);
  const f = mixF(EQUATOR_F, { center: [-20, 2], scale: 520 }, m.lerp([0, m.end], [0, 1]));
  const ar = m.lerp([fl, fl + 16], [0, 1]) * (1 - m.lerp([mi, mi + 10], [0, 1]));
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f} lon0={6} sea={m.pulse(oc + 6, 12) > 0.3 ? "#6fb2c0" : "#5f9fae"}>
          <Equator k={1} lon0={6} glow={0.3} w={6} />
          <BulgeBand k={m.lerp([pi, bu + 10], [0, 1])} lon0={6} t={m.t} o={1 + 0.0 * m.pulse(mi, 10)} />
          <MapArrow from={[-35, 32]} to={[-35, 12]} k={ar} t={m.t} />
          <MapArrow from={[-25, -32]} to={[-25, -12]} k={ar} t={m.t} />
          <MapArrow from={[-60, 3]} to={[-10, 3]} k={m.lerp([sp, sp + 14], [0, 1]) * (1 - m.lerp([fl + 10, fl + 20], [0, 1]))} t={m.t} color="#ffd84a" />
          <MapLabel at={[-30, 8]} text="BULGE" size={60} type={m.lerp([bu, bu + 12], [0, 1])} hit={mi} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Bulge;
