// "From Arctic ice in the north to tropical beaches on Hainan in the south." Ice floes drift on the Arctic coast and
// a polar bear steps onto them; the camera sweeps south to Hainan, where palm trees spring up under a warm sun.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMap, ARCTIC, Bear, Floe, HAINAN, On, Palm, SEA, camMix, pairColors } from "./props";

const FLOES: [number, number][] = [[82, 77.5], [92, 78.5], [104, 78.2], [116, 76.5], [128, 75.5], [98, 80]];
const PALMS: [number, number][] = [[109.2, 19.4], [110.2, 19.9], [109.8, 18.6], [108.9, 18.9]];

const Climate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ar = m.at("arctic", 2), ic = m.at("ice", 10), no = m.at("north", 22), tr = m.at("tropical", 36), be = m.at("beaches", 48), ha = m.at("hainan", 58), so = m.at("south", 74);
  const cam = camMix(ARCTIC, HAINAN, m.lerp([tr, be + 6], [0, 1], (x) => x * x * (3 - 2 * x)));
  return (
    <Stage p={p} bg={SEA} vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={pairColors(1)}>
          {FLOES.map((f, i) => <On key={i} at={f} draw={(x, y) => <Floe x={x} y={y} s={60} t={m.t + i * 13} k={m.pop(ar + i * 2)} />} />)}
          <On at={[103, 77.2]} draw={(x, y) => <Bear x={x - 40 + m.lerp([ic, ic + 40], [0, 50])} y={y} s={90} t={m.t} k={m.pop(ic)} />} />
          <MapLabel at={[95, 81.5]} text="ARCTIC" size={56} k={m.pop(no)} hit={no} />
          {PALMS.map((f, i) => <On key={i} at={f} draw={(x, y) => <Palm x={x} y={y} s={80} t={m.t} k={m.pop(be + i * 3)} />} />)}
          <On at={[112.5, 22.5]} draw={(x, y) => <Glow x={x} y={y} r={160} color="#ffd166" o={0.6 * m.lerp([so, so + 10], [0, 1])} />} />
          <MapLabel at={[106.5, 17.4]} text="HAINAN" size={52} k={m.pop(ha)} hit={ha} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Climate;
