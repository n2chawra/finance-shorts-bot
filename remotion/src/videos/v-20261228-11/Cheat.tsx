// Cheat: "Its piece in South America wears France's blue, like Russia's Kaliningrad, and that's where it gets tight."
// The camera slides from the Atlantic down to South America on "South", French Guiana paints in France's blue on "blue"
// (a brush from the coast), the camera cuts to Russia, which traces on "Russia's", then on "Kaliningrad" and Kaliningrad paints in Russia's colour with a dotted arc back to Russia; on "tight"
// the camera goes in close on blank Lithuania wedged between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ATLANTIC, KAL_VIEW, Arc, PinFlag, MID, Map, On, RED, SEA, col, mixF, solid, type Frame } from "./props";
import { ImpactRing } from "../../flat/life";

const RUSSIA_VIEW: Frame = { center: [27, 56], scale: 2600 };
/** Close on French Guiana: the piece of France big enough to see it take France's blue. */
const FG_CLOSE: Frame = { center: [-53.0, 3.4], scale: 3000 };

const Cheat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("south", 6), bl = m.at("blue", 30), ru = m.at("russias", 48), ka = m.at("kaliningrad", 60), ti = m.at("tight", 90), we = m.at("wears", 14), wh = m.at("where", 80);
  const baltic = m.t >= ru - 2;
  if (!baltic) {
    // one eased glide down the arc onto French Guiana, landing on "wears" and holding while it paints
    const f = mixF(ATLANTIC, FG_CLOSE, m.lerp([so - 6, we + 14], [0, 1]));
    const paint = m.lerp([bl - 6, bl + 10], [0, 1]);
    return (
      <Stage p={p} bg={SEA} vignette={0.3}>
        <View zoom={1.03 + m.wave(80, 0.01)}>
          <Map f={f} colors={solid(["France"], {
            France: { trace: 1, traceColor: "#ffffff", flag: "France" },
            "French Guiana": { fill: col("France"), k: 1, paint, from: [-52.3, 5.2], flag: "France", trace: m.lerp([we, we + 14], [0, 1]), traceColor: "#ffffff", lift: 0.4 * m.pulse(bl + 8, 14) + 0.25 * m.pulse(we + 4, 10) },
            Brazil: { fill: "#fbf3df", k: 1, trace: 1, traceColor: RED },
          })}>
            <Arc a={[-52.0, 5.3]} b={MID.France!} k={1} t={m.t} lift={0.3} />
            <MapLabel at={[-53.0, 6.3]} text="FRENCH GUIANA" size={60} hit={bl} enter={so} />
            <MapLabel at={[-53.0, 5.65]} text="FRANCE" size={46} k={m.lerp([bl + 4, bl + 12], [0, 1])} enter={bl + 4} underline={false} />
            <MapLabel at={[-52.8, 0.6]} text="BRAZIL" size={64} />
            <On at={[-53.1, 3.9]} draw={(x, y) => (m.t >= bl + 6 ? <ImpactRing x={x} y={y} r={150} p={m.lerp([bl + 6, bl + 24], [0, 1])} color="#ffffff" /> : null)} />
          </Map>
        </View>
        <Flash k={m.pulse(ru - 3, 3) * 0.6} />
      </Stage>
    );
  }
  // Russia first, then one eased glide west onto its Baltic piece; Lithuania lights up between them on "where"
  const f = mixF(RUSSIA_VIEW, KAL_VIEW, m.lerp([ru + 2, wh + 6], [0, 1]));
  const kal = m.lerp([ka + 2, ka + 18], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <Map f={f} colors={solid(["Russia"], {
          Russia: { trace: m.lerp([ru - 2, ru + 14], [0.2, 1]), traceColor: "#ffffff", lift: 0.2 * m.pulse(ru + 4, 10) },
          Kaliningrad: { fill: col("Russia"), k: 1, trace: m.lerp([ka + 6, ka + 22], [0, 1]), traceColor: "#ffffff", lift: 0.45 * m.pulse(ka + 14, 16) + 0.3 * m.pulse(ti + 4, 12) },
          Lithuania: { fill: "#fbf3df", k: 1, trace: m.lerp([wh, wh + 12], [0, 1]), traceColor: RED, lift: 0.3 * m.pulse(ti + 8, 12) },
        })} political={0.18}>
          <Arc a={[37.6, 55.75]} b={MID.Kaliningrad!} k={kal} t={m.t} lift={0.25} />
          <PinFlag at={[36.0, 56.2]} flag="Russia" k={m.pop(ru + 2)} t={m.t} w={130} />
          <MapLabel at={[34.5, 58.2]} text="RUSSIA" size={70} hit={ru} />
          <MapLabel at={[20.6, 55.85]} text="KALININGRAD" size={54} hit={ka + 14} enter={ka + 4} />
          <MapLabel at={[20.6, 55.6]} text="RUSSIA" size={56} k={m.lerp([ka + 16, ka + 24], [0, 1])} enter={ka + 16} underline={false} />
          <MapLabel at={[24.2, 55.3]} text="LITHUANIA" size={60} hit={ti} enter={wh - 2} />
          <On at={MID.Kaliningrad!} draw={(x, y) => (m.t >= ka + 14 ? <ImpactRing x={x} y={y} r={110} p={m.lerp([ka + 14, ka + 32], [0, 1])} color="#ffffff" /> : null)} />
        </Map>
      </View>
      <Flash k={m.pulse(ru - 2, 4) * 0.5} />
    </Stage>
  );
};
export default Cheat;
