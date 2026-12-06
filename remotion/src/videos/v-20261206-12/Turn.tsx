// "But at the equator, the old sea floor rises out of the water as brand-new land." The middle of the world: on
// "equator" the equator line flashes; on "floor" the sea round the middle drains and the sandy floor shows through; on
// "rises" ridges and islands rise out of the draining sea; on "land" the new land settles sandy between the continents.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion, rng } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { EMap, Equator, EQUATOR_F, On, PolarSea, SPACE, Nebula, Stars, dryingSea, mixF } from "./props";

const RIDGES = (() => { const r = rng("ridges"); return Array.from({ length: 16 }, () => [-45 + r() * 40, -18 + r() * 36] as [number, number]); })();

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const eq = m.at("equator", 6), fl = m.at("floor", 30), ri = m.at("rises", 50), la = m.at("land", 80), ol = m.at("old", 24), wa = m.at("water", 64), dr = m.at("dry", 76);
  const f = mixF({ center: [-30, 12], scale: 520 }, { center: [-22, 0], scale: 700 }, m.lerp([0, la], [0, 1]));
  const dry = m.lerp([ol, la + 10], [0, 1]);
  return (
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f} lon0={6} sea={dryingSea(dry)}>
          <PolarSea north edge={48} k={1} t={m.t} lon0={6} />
          <PolarSea north={false} edge={-46} k={1} t={m.t} lon0={6} seed={5} />
          <Equator k={1} lon0={6} w={8 + 8 * m.pulse(eq, 10)} glow={m.pulse(eq, 14)} />
          {RIDGES.map((ll, i) => <On key={i} at={ll} draw={(x, y) => { const k = m.lerp([ri + i * 2, ri + i * 2 + 10], [0, 1]); return k > 0 ? <path d={`M ${x - 40} ${y} l 20 ${-26 * k} l 16 ${10 * k} l 18 ${-20 * k} l 26 ${36 * k} z`} fill="#b89058" stroke="#4a3218" strokeWidth={4} /> : null; }} />)}
          <MapLabel at={[-22, 6]} text="NEW LAND" size={60} k={m.pop(dr)} hit={la + 10} />
          <MapLabel at={[-22, -6]} text="SEA FLOOR" size={50} k={m.pop(fl)} hit={wa} out={dr} />
        </EMap>
      </View>
    </Stage>
  );
};
export default Turn;
