// "Then came a war over who would be king. So which side did Aragon back? The one that lost." Smoke puffs over the
// map; two lines of soldiers face off across the old border; an empty throne with a crown appears between them;
// Aragon's soldiers raise banners and charge west; on "lost" they fall back, a banner drops and a broken sword lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Banner, Crown, GOLD, Map, Old, On, RED, Seam, Smoke, Soldier, Sword, Throne, mix, type KId, type KLook } from "./props";

const War: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("then", 2), md = m.at("madrid", 12), ch = m.at("child", 28), wa = m.at("war", 40), ki = m.at("throne", 100), sd = m.at("side", 140), br = m.at("broke", 70), si = m.at("sit", 90), ar = m.at("aragon", 52), ba = m.at("back", 60), lo = m.at("lost", 80);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1 }, aragon: { k: 1, glow: m.lerp([ar, ar + 10], [0, 0.5]) },
    granada: { k: 1, to: RED, join: 1 }, navarre: { k: 1, to: GOLD, join: 1 },
  };
  const f = mix({ center: [-2.0, 40.3], scale: 7600 }, { center: [-1.9, 40.5], scale: 8600 }, m.lerp([lo - 4, lo + 16], [0, 1]));
  const charge = m.lerp([ba, lo], [0, 1]) - 1.4 * m.lerp([lo, lo + 18], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(60, 0.01)}>
        <Map f={f}>
          <Old st={st} />
          <Seam k={1} width={8} />
          {[[-2.6, 41.4], [-1.2, 41.2], [-1.9, 39.9]].map((at, i) => <On key={i} at={at as [number, number]} draw={(x, y) => <Smoke x={x} y={y} s={110} k={m.pop(wa + i * 6, 14) * (1 + 0.4 * m.pulse(br + i * 3, 12))} t={m.t + i * 20} />} />)}
          <MapLabel at={[-3.7, 39.75]} text="MADRID" size={50} k={m.pop(md, 12)} type={m.lerp([md, md + 12], [0, 1])} />
          <On at={[-2.0, 40.5]} draw={(x, y) => <g>
            {[0, 1, 2].map((i) => <Soldier key={`c${i}`} x={x - 380 + i * 95} y={y + 120 + i * 45 - 10 * m.pulse(sd, 10)} s={150 * Math.min(1, m.pop(wa + i * 2, 10))} coat={RED} hat="#3a2a1a" face={1} />)}
            {[0, 1, 2].map((i) => <Soldier key={`a${i}`} x={x + 170 + i * 95 - 110 * Math.max(0, charge)} y={y + 120 + i * 45 - 10 * m.pulse(sd + 3, 10)} s={150 * Math.min(1, m.pop(wa + 4 + i * 2, 10))} coat={GOLD} hat={RED} face={-1} step={charge > 0 && charge < 1 ? m.t / 2.5 + i : 0} />)}
            <Banner x={x + 440 - 110 * Math.max(0, charge)} y={y + 100} s={170} k={m.pop(ar, 12)} colors={[GOLD, RED]} t={m.t} down={m.lerp([lo + 4, lo + 16], [0, 1])} />
            <Throne x={x - 40} y={y - 160} s={150 * (1 + 0.12 * m.pulse(si, 12))} k={m.pop(th, 12)} />
            <Crown x={x - 40 + 60 * m.lerp([ch, ch + 12], [0, 1]) - 60 * m.lerp([ki, ki + 12], [0, 1])} y={y - 330 + 120 * m.lerp([ch, ch + 12], [0, 1]) - 260 * m.lerp([ki, ki + 14], [0, 1])} s={90} k={m.pop(th + 4, 12)} />
            <Sword x={x + 260} y={y + 40} s={140} k={m.lerp([lo + 2, lo + 14], [0, 1])} />
          </g>} />
        </Map>
      </View>
    </Stage>
  );
};
export default War;
