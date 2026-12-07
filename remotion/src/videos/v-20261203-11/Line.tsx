// "But the wedding didn't join the kingdoms. The line between Castile and Aragon stayed on the map." Wide on Spain:
// a crown on each side; the rings shrink away; the two colours try to blend and spring back; the old border runs
// bright from the Pyrenees south; a banner plants on each side; a border post stands on the line, its barrier dropping.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Banner, Crown, GOLD, KINGDOMS, MIDF, Map, Old, On, Post, RED, Rings, Seam, mix, seamAt, type KId, type KLook } from "./props";

const Line: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bu = m.at("but", 2), ke = m.at("kept", 34), cw = m.at("crown", 40), we = m.at("wedding", 10), jo = m.at("join", 26), li = m.at("line", 44), ca = m.at("castile", 54), ar = m.at("aragon", 66), sy = m.at("stayed", 78);
  const tryJoin = Math.sin(Math.min(1, m.lerp([jo, jo + 20], [0, 1])) * Math.PI) * 0.45;
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1, to: GOLD, join: tryJoin, glow: 0.5 * m.pulse(bu, 14) },
    aragon: { k: 1, to: RED, join: tryJoin },
    navarre: { k: 1, to: RED, join: 1 }, granada: { k: 1 },
  };
  const f = mix({ center: [-2.9, 39.0], scale: 5000 }, { center: [-1.7, 40.4], scale: 6200 }, m.lerp([li - 4, li + 24], [0, 1]));
  const postAt = seamAt(0.45);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Seam k={m.lerp([li, li + 26], [0, 1])} />
          <On at={[-2.4, 41.0]} draw={(x, y) => <Rings x={x} y={y - 60} s={80} k={1 - m.lerp([we, we + 14], [0, 1])} />} />
          <On at={KINGDOMS.castile.at} draw={(x, y) => <Crown x={x} y={y - 60 - 14 * m.pulse(cw, 10)} s={100} k={m.pop(ke, 12)} />} />
          <On at={[0.2, 40.6]} draw={(x, y) => <Crown x={x} y={y - 60 - 14 * m.pulse(cw + 3, 10)} s={100} k={m.pop(ke + 4, 12)} />} />
          <On at={[-2.9, 41.3]} draw={(x, y) => <Banner x={x} y={y} s={150} k={m.pop(ca, 12)} colors={[RED, "#f4e6c4"]} t={m.t} />} />
          <On at={[-0.9, 40.1]} draw={(x, y) => <Banner x={x} y={y} s={150} k={m.pop(ar, 12)} colors={[GOLD, RED]} t={m.t} />} />
          <On at={postAt} draw={(x, y) => <Post x={x} y={y} s={130} k={m.pop(sy, 12)} drop={m.lerp([sy + 8, sy + 20], [0, 1])} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Line;
