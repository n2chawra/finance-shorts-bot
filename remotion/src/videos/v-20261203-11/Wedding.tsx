// "Then, in {fact1}, two teenagers married: Isabella, heir to Castile, and Ferdinand, heir to Aragon." Close on
// Valladolid by the old border: the year sign drops; two rings drop together and glow; Isabella steps in on
// Castile's red, Ferdinand walks over from Aragon's gold, and they join hands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { SourceLine } from "../../flat/kit";
import { Map, Old, On, Rings, Royal, Seam, VALLADOLID, YearSign, mix, type KId, type KLook } from "./props";

type Params = { fig?: { year?: string } };

const Wedding: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const th = m.at("then", 2), te = m.at("teenagers", 30), ma = m.at("married", 40), is = m.at("isabella", 56), ca = m.at("castile", 80), fe = m.at("ferdinand", 96), ar = m.at("aragon", 120), dr = m.at("door", 140);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1, glow: m.lerp([ca, ca + 10], [0, 0.8]) * (1 - m.lerp([fe, fe + 10], [0, 0.6])) },
    aragon: { k: 1, glow: m.lerp([ar, ar + 10], [0, 0.8]) },
    navarre: { k: 1, to: "#b8333a", join: 1 }, granada: { k: 1 },
  };
  const f = mix({ center: [-3.2, 40.6], scale: 6400 }, { center: [-2.9, 40.4], scale: 7400 }, m.lerp([ma - 4, ma + 20], [0, 1]) - 0.4 * m.lerp([ar, ar + 20], [0, 1]));
  const walk = m.lerp([fe, fe + 24], [0, 1]);
  const hands = m.t >= dr;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Seam k={1} color="#fff6c8" width={8} />
          <On at={VALLADOLID} draw={(x, y) => <g>
            <Rings x={x + 150} y={y - 520} s={90} k={m.pop(te, 14) * (1 + 0.15 * m.pulse(ma, 12))} glow={m.lerp([ma, ma + 10], [0, 1])} />
            <Royal who="isabella" x={x + 20} y={y + 120} s={150} k={m.pop(is, 12)} armR={hands ? [70, 20] : [20, 10]} />
            <Royal who="ferdinand" x={x + 560 - 260 * walk} y={y + 120} s={150} k={m.pop(fe, 12)} step={walk < 1 ? m.t / 3 : 0} armL={hands ? [70, 20] : [20, 10]} />
          </g>} />
          <MapLabel at={[-4.75, 39.9]} text="ISABELLA" size={50} k={m.pop(is + 4, 12)} type={m.lerp([is + 4, is + 16], [0, 1])} />
          <MapLabel at={[-2.7, 39.9]} text="FERDINAND" size={50} k={m.pop(fe + 18, 12)} type={m.lerp([fe + 18, fe + 30], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <YearSign text={year} k={m.pop(th, 12)} flip={m.lerp([39, 49], [0, 1])} />
        <SourceLine p={p} />
      </svg>
    </Stage>
  );
};
export default Wedding;
