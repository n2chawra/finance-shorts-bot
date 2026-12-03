// "Fill every belt in as land. Australia swells, Brazil and Chile push out, and the oceans start to shrink." Close
// on Australia: sand pours into its belt and sets as land under its flag; it swells; the camera swings to South
// America, where Brazil's and Chile's belts swell in their flags; the sea darkens and shrinks between the coasts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Belt, Map, mix } from "./props";

const Fill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fi = m.at("fill", 2), la = m.at("land", 24), au = m.at("australia", 36), sw = m.at("swells", 48), br = m.at("brazil", 64), ch = m.at("chile", 78), oc = m.at("oceans", 96), sh = m.at("shrink", 110);
  const swing = m.lerp([br - 8, br + 10], [0, 1]);
  const f = mix({ center: [134, -27], scale: 1000 }, { center: [-62, -22], scale: 700 }, swing);
  const au_land = Math.min(1, m.lerp([fi, la + 6], [0, 0.8]) + 0.2 * m.lerp([sw, sw + 12], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} lon0={swing < 0.5 ? 150 : -60} colors={{ Australia: { fill: "#3a5a9a", k: 1, flag: "Australia" }, Brazil: { fill: "#4f9a4a", k: m.lerp([br, br + 10], [0.3, 1]), flag: "Brazil" }, Chile: { fill: "#c8102e", k: m.lerp([ch, ch + 10], [0.3, 1]), flag: "Chile" } }}>
          <rect x={-2000} y={-2000} width={6000} height={6000} fill="#1d3a4a" opacity={0.3 * m.lerp([oc, sh + 20], [0, 1])} />
          {swing < 0.5 ? <Belt name="Australia" at={[134, -25]} look={{ land: au_land, flag: "Australia", flagK: m.lerp([au, au + 12], [0, 1]) }} /> : null}
          {swing >= 0.5 ? <Belt name="Brazil" at={[-52, -10]} look={{ land: m.lerp([br, br + 16], [0.1, 1]), flag: "Brazil", flagK: m.lerp([br + 4, br + 16], [0, 1]) }} /> : null}
          {swing >= 0.5 ? <Belt name="Chile" at={[-71, -30]} look={{ land: m.lerp([ch, ch + 16], [0.1, 1]), flag: "Chile", flagK: m.lerp([ch + 4, ch + 16], [0, 1]) }} /> : null}
          {swing >= 0.5 ? <Belt name="Peru" at={[-76, -10]} look={{ land: m.lerp([ch, ch + 16], [0.1, 1]) }} /> : null}
          {swing < 0.5 ? <MapLabel at={[134, -24]} text="AUSTRALIA" size={60} k={m.pop(au, 12)} /> : null}
          {swing >= 0.5 ? <MapLabel at={[-52, -8]} text="BRAZIL" size={58} k={m.pop(br + 4, 12)} /> : null}
          {swing >= 0.5 ? <MapLabel at={[-66, -42]} text="CHILE" size={58} k={m.pop(ch, 12)} /> : null}
        </Map>
      </View>
    </Stage>
  );
};
export default Fill;
