// Payoff: "It's France: {fact1} time zones, from the Caribbean to the South Pacific." The world with France and its
// islands in its flag, the crown landing on it, the sign with the count dropping on France, a clock popping on each
// French island, and a gold line sweeping from the Caribbean across to French Polynesia.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapRoute, MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { ATLANTIC, Crown, INDIAN, PACIFIC } from "./Winner";
import { Clock, On, SEA, TZMap, dataOf, figOf } from "./props";

const FR = "#0055a4";
const ISLES = ["Fr. Polynesia", "New Caledonia", "Wallis and Futuna Is.", "St. Pierre and Miquelon", "Fr. S. Antarctic Lands", "St-Martin", "St-Barthélemy"];

const France: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const fr = m.at("france", 2), ti = m.at("time", 20), zo = m.at("zones", 28), ca = m.at("caribbean", 44), so = m.at("south", 56), pa = m.at("pacific", 66);
  const W = p.tl.width, H = p.tl.height;
  const extra = Object.fromEntries(ISLES.map((n) => [n, { fill: FR, k: m.lerp([fr, fr + 12], [0, 1]) }]));
  const all = [...ATLANTIC, ...INDIAN, ...PACIFIC];
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={m.lerp([ca, m.end], [1.08, 1.0])}>
        <TZMap w={W} h={H} center={[-20, 18]} scale={172} data={d} flagged={{ France: { flag: "France", lift: 0.4 + 0.3 * m.pulse(fr, 16) } }} extra={extra}>
          {all.map((ll, i) => (
            <On key={i} at={ll} draw={(x, y) => <Clock x={x} y={y} r={26} t={m.t + i * 7} seed={`f${i}`} k={m.pop(zo + i * 2)} />} />
          ))}
          <MapRoute via={[[-61.5, 16.2], [-90, 5], [-120, -8], [-149.5, -17.6]]} k={m.lerp([ca, pa + 6], [0, 1])} color="#ffd84a" width={14} />
          <MapLabel at={[-61.5, 22]} text="CARIBBEAN" size={46} k={m.pop(ca)} />
          <MapLabel at={[-149.5, -24]} text="TAHITI" size={46} k={m.pop(pa)} hit={pa + 6} />
          <On at={[2.5, 47]} draw={(x, y) => <Crown x={x} y={y - 60} s={0.9} k={1} hit={fr} mark={false} />} />
          <On at={[2.5, 47]} draw={(x, y) => (
            <Sign x={Math.min(Math.max(x, 360), 720)} y={Math.max(y - 330, 360)} text={`${fig.zones ?? ""} TIME ZONES`} size={64} w={600} h={124} pole={150} k={m.pop(ti - 4)} hit={zo + 6} />
          )} />
        </TZMap>
      </View>
    </Stage>
  );
};
export default France;
