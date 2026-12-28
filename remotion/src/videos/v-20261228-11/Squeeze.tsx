// Squeeze: "until Lithuania is boxed in: Latvia, Belarus, Poland and Kaliningrad hold three colours. Which is left?"
// Close on the Baltic, Lithuania blank in the middle. On "Lithuania" it traces round; on "boxed" its neighbours'
// borders thicken; Latvia, Belarus and Poland paint in on their names (the code's colours); on "Kaliningrad" Russia's
// piece on the Baltic flashes in its colour; on "three" the crayon row comes down and the three colours its neighbours
// hold are crossed out, the fourth lifting; a "?" sits on Lithuania. LITH_HELD (props) is the code's count of colours
// its neighbours hold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BALTIC, KAL_VIEW, CrayonRow, PinFlag, FULL, LITH_HELD, MID, Map, On, QMark, RED, SEA, col, fills, mixF } from "./props";


const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const li = m.at("lithuania", 4), bx = m.at("boxed", 16), la = m.at("latvia", 26), be = m.at("belarus", 36), po = m.at("poland", 46), ka = m.at("kaliningrad", 56), th = m.at("three", 72), wh = m.at("which", 84), lf = m.at("left", 94);
  // one slow eased push in from the first neighbour to Kaliningrad, then it holds while the colours are counted
  const f = mixF(KAL_VIEW, BALTIC, m.lerp([0, m.end], [0, 1]));
  const wall = m.lerp([bx, bx + 10], [0, 1]);
  const colors = fills(m.t, { Latvia: la, Belarus: be, Poland: po, Russia: ka }, 10, {
    Lithuania: { fill: "#fbf3df", k: 1, trace: m.lerp([li, li + 14], [0, 1]), traceColor: RED, lift: 0.3 * m.pulse(th + 6, 12) },
    Latvia: { trace: wall, traceColor: "#ffffff", lift: 0.3 * m.pulse(la + 4, 10) },
    Belarus: { trace: wall, traceColor: "#ffffff", lift: 0.3 * m.pulse(be + 4, 10) },
    Poland: { trace: wall, traceColor: "#ffffff", lift: 0.3 * m.pulse(po + 4, 10) },
    Russia: { trace: wall, traceColor: "#ffffff" },
    Kaliningrad: { fill: col("Russia"), k: 1, paint: m.lerp([ka, ka + 10], [0, 1]), trace: m.lerp([ka, ka + 14], [0, 1]), traceColor: "#ffffff", lift: 0.45 * m.pulse(ka + 6, 14) },
  });
  // the crayons the neighbours hold, in the row's order; the free one is the one none of them holds
  const held = new Set(["Latvia", "Belarus", "Poland", "Russia"].map((n) => FULL[n]));
  const free = [0, 1, 2, 3].find((c) => !held.has(c)) ?? 3;
  const order = [0, 1, 2, 3].filter((c) => c !== free).concat([free]);
  return (
    <Stage p={p} bg={SEA} vignette={0.32}>
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <Map f={f} colors={colors} political={0.2}>
          <MapLabel at={[23.9, 55.35]} text="LITHUANIA" size={58} hit={li} out={wh} />
          <MapLabel at={[25.3, 56.85]} text="LATVIA" size={52} hit={la} enter={la - 2} />
          <MapLabel at={[26.6, 53.7]} text="BELARUS" size={52} hit={be} enter={be - 2} />
          <MapLabel at={[20.6, 53.3]} text="POLAND" size={52} hit={po} enter={po - 2} />
          <MapLabel at={[20.6, 55.75]} text="KALININGRAD" size={46} hit={ka} enter={ka - 2} />
          <PinFlag at={[23.0, 55.75]} flag="Lithuania" k={m.pop(li + 2) * (1 - m.lerp([wh - 6, wh + 2], [0, 1]))} t={m.t} />
          <PinFlag at={[26.6, 56.4]} flag="Latvia" k={m.pop(la + 2)} t={m.t} />
          <PinFlag at={[27.2, 54.3]} flag="Belarus" k={m.pop(be + 2)} t={m.t} />
          <PinFlag at={[22.3, 52.4]} flag="Poland" k={m.pop(po + 2)} t={m.t} />
          <On at={MID.Lithuania!} draw={(x, y) => <QMark x={x} y={y + 70} k={m.pop(wh)} t={m.t} size={210} />} />
        </Map>
      </View>
      <g>
        {/* the row shows the three held colours first, then the free one */}
        <CrayonRowOrdered t={m.t} order={order} k={m.lerp([th - 8, th + 6], [0, 4])} crossed={m.lerp([th + 4, th + 20], [0, 1])} held={LITH_HELD} lift={m.t >= lf} />
      </g>
    </Stage>
  );
};

/** The crayon row with its colours in `order` (held ones first); the first `held` are crossed out. */
const CrayonRowOrdered: React.FC<{ t: number; order: number[]; k: number; crossed: number; held: number; lift: boolean }> = ({ t, k, crossed, held, lift }) => (
  <CrayonRow t={t} n={k} y={470} crossed={crossed} cross={held} active={lift ? 3 : -1} />
);

export default Squeeze;
export { col };
