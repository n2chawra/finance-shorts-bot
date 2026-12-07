// "Right now, the ground at the equator is racing round at {fact1} kilometres an hour." The camera dives from space
// onto the equator: on "ground" the dive; on "equator" the line draws round the world; on "racing" speed streaks run
// along it; on "kilometres" a speed sign counts up to the figure; on "hour" a little jet flying the same way falls
// behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, SourceLine, Stage, View, motion } from "../../flat/kit";
import { PolarSea, EMap, Equator, EQUATOR_F, Jet, On, SPACE, Nebula, Stars, WORLD, mixF } from "./props";

type Params = { fig?: { speed?: string } };

const Speed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const speed = (p.beat.params as Params).fig?.speed ?? "";
  const gr = m.at("ground", 6), eq = m.at("equator", 20), ra = m.at("races", 44), ro = m.at("round", 54), km = m.at("kilometres", 100), hr = m.at("hour", 112);
  const f = mixF({ center: [-30, 45], scale: 640 }, EQUATOR_F, m.lerp([0, eq + 10], [0, 1]));
  return (
    <>
    <Stage p={p} bg={SPACE} vignette={0.3}>
      <Nebula />
      <Stars />
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <EMap f={f} lon0={-25}>
          <PolarSea north edge={50} k={0.6} t={m.t} lon0={-25} />
          <Equator k={m.lerp([0, eq + 10], [0.5, 1])} lon0={-25} w={12 + 6 * m.pulse(ra, 10) + 8 * m.pulse(117, 10)} />
          {m.t > ra ? [0, 1, 2, 3].map((i) => <On key={i} at={[((m.t - ra) * 1.6 + i * 25) % 60 - 55, i % 2 ? 2 : -2]} draw={(x, y) => <line x1={x - 90} y1={y} x2={x} y2={y} stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.8 + 0.2 * m.pulse(90, 8)} />} />) : null}
          {m.t > 90 ? [0, 1].map((i) => <On key={`b${i}`} at={[((m.t - 90) * 2.4 + i * 40) % 60 - 55, i ? 5 : -5]} draw={(x, y) => <line x1={x - 120} y1={y} x2={x} y2={y} stroke="#ffd84a" strokeWidth={8} strokeLinecap="round" />} />) : null}
          <On at={[-20, 6]} draw={(x, y) => (m.t > hr - 6 ? <Jet x={x - m.lerp([hr, m.end], [0, 220])} y={y - 40} s={1.3} /> : null)} />
          <On at={[-28, 0]} draw={(x, y) => <Display x={x - 340} y={y - 400} w={680} h={230} label="KM PER HOUR" value={speed} k={1} hit={km} />} />
        </EMap>
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Speed;
