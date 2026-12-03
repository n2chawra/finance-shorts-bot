// "Fill it in, and three huge new lands rise out of the Pacific, right across the equator." Sand pours into the
// western zone, then the middle and eastern ones; the new lands swell to their edges in Kiribati's flag, lift out of
// the sea with a shadow, waves break on their coasts, the old atolls pulse small inside, and the equator line glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { KIRI, KIRIBATI_GROUPS, Map, On, Rings, Surf, mix } from "./props";

const Grow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fi = m.at("fill", 2), th = m.at("three", 20), hu = m.at("huge", 28), la = m.at("lands", 38), ri = m.at("rise", 46), pa = m.at("pacific", 60), bi = m.at("bigger", 80), is = m.at("islands", 100), rg = m.at("right", 116), eq = m.at("equator", 126);
  const f = mix(KIRI, { center: [-168, -1.5], scale: 1250 }, m.lerp([ri - 4, ri + 20], [0, 1]) - m.lerp([eq - 4, eq + 20], [0, 1]));
  const starts = [fi, th, th + 6];
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} detail="50m">
          <MapRoute via={[[160, 0], [-140, 0]]} k={m.lerp([rg, rg + 18], [0, 1])} color="#ffe08a" width={6 + 4 * m.pulse(eq, 14)} />
          {KIRIBATI_GROUPS.map((g, i) => (
            <Rings key={g.id} id={`g${g.id}`} pts={g.pts} look={{ dots: 1, land: Math.min(1, m.lerp([starts[i]!, starts[i]! + 14], [0, 0.7]) + m.lerp([hu, hu + 14], [0, 0.3])), flag: "Kiribati", flagK: m.lerp([la, la + 12], [0, 1]), lift: m.lerp([ri, ri + 12], [0, 1]), glow: m.pulse(bi, 12) + m.pulse(is, 12) }} />
          ))}
          {KIRIBATI_GROUPS.map((g) => <On key={`s${g.id}`} at={g.pts[0]!} draw={(x, y) => <Surf x={x} y={y} r={150} k={m.lerp([pa, pa + 8], [0, 1])} t={m.t} />} />)}
          <MapLabel at={[-166, 1.2]} text="EQUATOR" size={44} k={m.pop(eq, 12)} />
        </Map>
      </View>
    </Stage>
  );
};
export default Grow;
