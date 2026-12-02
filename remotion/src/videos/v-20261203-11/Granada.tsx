// "Together they marched south, to Granada, the last kingdom in the south outside their rule. It fell in {fact2}."
// Red and gold soldiers line up and march south along a route; Granada lights green and traces; the Alhambra stands
// on its hill; GRANADA writes on; on "fell" the year sign flips, Granada turns red and a banner rises.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Royal, Alhambra, GOLD, GRANADA, Map, Old, On, RED, SOUTHF, Soldier, YearSign, mix, type KId, type KLook } from "./props";

type Params = { fig?: { year?: string } };

const Granada: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const to = m.at("together", 2), isa = m.at("isabella", 12), fd = m.at("ferdinand", 22), ma = m.at("led", 32), gr = m.at("granada", 34), la = m.at("last", 46), ou = m.at("outside", 70), ru = m.at("rule", 84), fe = m.at("fell", 100), an = m.at("was", 140), the = m.at("theirs", 150);
  const fall = m.lerp([fe, fe + 16], [0, 1]);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1 }, aragon: { k: 1 }, navarre: { k: 1, to: RED, join: 1 },
    granada: { k: 1, glow: m.pulse(gr, 16) + m.pulse(ru, 14) + m.pulse(an, 14), trace: m.lerp([gr, gr + 28], [0, 1]), to: RED, join: Math.max(fall, m.lerp([fe, 150], [0, 1])) },
  };
  const f = mix({ center: [-3.7, 38.3], scale: 7200 }, SOUTHF, m.lerp([gr - 6, gr + 18], [0, 1]));
  const march = m.lerp([ma, gr + 10], [0, 1]) + 0.25 * m.lerp([ru, ru + 12], [0, 1]);
  const route: [number, number][] = [[-3.8, 39.4], [-3.7, 38.6], [-3.62, 37.6]];
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <MapRoute via={route} k={march} color="#fff6c8" width={10} />
          <On at={[-3.75 + 0.05 * march, 38.9 - 0.75 * march]} draw={(x, y) => (
            <g opacity={1 - m.lerp([fe, fe + 10], [0, 1])}>
              {[0, 1, 2, 3].map((i) => <Soldier key={i} x={x - 330 + i * 70 + (i > 1 ? 380 : 0)} y={y - 40 + (i % 2) * 30} s={110 * Math.min(1, m.pop(to + i * 2, 10))} coat={i > 1 ? GOLD : RED} hat={i > 1 ? RED : "#3a2a1a"} step={march < 1 ? m.t / 3 + i : 0} />)}
              <Royal who="isabella" x={x - 90} y={y + 30} s={150} k={m.pop(isa, 12)} step={march > 0 && march < 1 ? m.t / 3 : 0} armR={[110, 30]} />
              <Royal who="ferdinand" x={x + 110} y={y + 30} s={150} k={m.pop(fd, 12)} step={march > 0 && march < 1 ? m.t / 3 + 1 : 0} armL={[110, 30]} />
            </g>
          )} />
          <On at={GRANADA} draw={(x, y) => <Alhambra x={x} y={y + 40} s={260} k={m.pop(la, 14)} banner={m.lerp([the, the + 14], [0, 1])} t={m.t} />} />
          <MapLabel at={[-3.0, 36.75]} text="GRANADA" size={64} k={m.pop(ou, 12)} type={m.lerp([ou, ou + 12], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><YearSign text={year} k={m.pop(fe - 4, 12)} flip={m.lerp([fe, fe + 10], [0, 1])} /></svg>
    </Stage>
  );
};
export default Granada;
