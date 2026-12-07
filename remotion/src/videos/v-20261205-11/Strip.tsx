// "From Aswan, past Luxor, to Cairo, it paints one green strip, with sand on both sides." Down on the valley: a felucca
// sets sail at Aswan, the camera riding with it north; pins drop at Aswan, Luxor and Cairo on their names, each board
// fading as the next pops; a green brush paints the valley behind the boat; on "both" the sand either side flashes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, useAt } from "../../flat/map";
import { ASWAN, CAIRO, Dunes, EG_FILL, Felucca, Green, LUXOR, Map, River, Sea, SEA, VALLEY, lerpLL } from "./props";

const Boat: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const xy = useAt()(lerpLL(VALLEY, u));
  return xy ? <Felucca x={xy[0]} y={xy[1]} s={120} t={t} /> : null;
};

const Strip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const as = m.at("aswan", 2), lu = m.at("luxor", 22), ca = m.at("cairo", 44), pa = m.at("paints", 60), st = m.at("strip", 80), bo = m.at("both", 105);
  // the boat: Aswan at 0, Luxor at ~0.2, Cairo at 1 along the valley
  const u = m.t < lu ? m.lerp([as, lu], [0, 0.2]) : m.lerp([lu, ca + 8], [0.2, 1]);
  const here = lerpLL(VALLEY, u);
  const pull = m.lerp([pa, st + 10], [0, 1]);
  const f = { center: [here[0] + 0.6 * pull, here[1] - 0.5 + (27.6 - here[1]) * pull] as [number, number], scale: 9000 * Math.pow(5200 / 9000, pull) };
  const sandF = m.pulse(bo + 2, 16);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 } }}>
          <Sea />
          <Dunes t={m.t} o={0.85 + 0.15 * sandF} />
          {sandF > 0 ? <Dunes t={m.t} o={0.5 * sandF} /> : null}
          <Green k={Math.max(u, m.lerp([pa, pa + 20], [0, 1]))} w={38} glow={0.8 * m.pulse(st, 18)} />
          <River path={VALLEY} k={1} w={10} t={m.t} />
          <Boat u={u} t={m.t} />
          <MapPin at={ASWAN} k={m.pop(as)} out={lu + 10} />
          <MapLabel at={[ASWAN[0] + 1.2, ASWAN[1]]} text="ASWAN" size={56} k={m.pop(as)} out={lu + 10} />
          <MapPin at={LUXOR} k={m.pop(lu)} out={ca + 10} />
          <MapLabel at={[LUXOR[0] + 1.2, LUXOR[1]]} text="LUXOR" size={56} k={m.pop(lu)} out={ca + 10} />
          <MapPin at={CAIRO} k={m.pop(ca)} hit={pa} />
          <MapLabel at={[CAIRO[0] + 1.3, CAIRO[1] + 0.2]} text="CAIRO" size={56} k={m.pop(ca)} />
        </Map>
      </View>
    </Stage>
  );
};
export default Strip;
