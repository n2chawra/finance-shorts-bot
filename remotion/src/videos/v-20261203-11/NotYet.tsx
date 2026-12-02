// "So, by then, was Spain one country? Not yet. Aragon still kept its own laws, coins and parliament." The old border
// glows; a question mark pops over Spain; the colours flicker as if to merge; NOT YET stamps on the border; the camera
// slides to Zaragoza where a law book, a stack of coins and a parliament hall land one after another.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Coins, GOLD, Hall, LawBook, MIDF, Map, Old, On, QMark, RED, Seam, ZARAGOZA, mix, seamAt, type KId, type KLook } from "./props";

const NotYet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("so", 2), sp = m.at("spain", 18), co = m.at("country", 28), no = m.at("not", 40), ar = m.at("aragon", 56), la = m.at("laws", 76), cn = m.at("coins", 86), pa = m.at("parliament", 100);
  const flick = m.t > co && m.t < no ? 0.3 + 0.2 * Math.sin(m.t / 1.5) : 0;
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1, to: GOLD, join: flick }, aragon: { k: 1, glow: m.lerp([ar, ar + 10], [0, 0.5]) },
    granada: { k: 1, to: RED, join: 1 }, navarre: { k: 1, to: GOLD, join: 1 },
  };
  const f = mix(MIDF, { center: [-1.3, 41.0], scale: 7600 }, m.lerp([ar - 4, ar + 20], [0, 1]));
  const stamp = m.pop(no, 8);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Old st={st} />
          <Seam k={1} width={10 + 6 * m.pulse(so, 16)} />
          <On at={[-3.6, 41.6]} draw={(x, y) => <QMark x={x} y={y - 40} size={130} k={m.pop(sp, 10) * (1 - m.lerp([no, no + 8], [0, 1]))} t={m.t} />} />
          <On at={seamAt(0.35)} draw={(x, y) => stamp > 0 ? (
            <g transform={`translate(${x},${y}) rotate(-12) scale(${1.5 - 0.5 * Math.min(1, stamp)})`} opacity={Math.min(1, stamp * 2)}>
              <Block x={-190} y={-60} w={380} h={120} fill="#f4e6c4" r={10} />
              <rect x={-176} y={-48} width={352} height={96} fill="none" stroke="#c8102e" strokeWidth={8} rx={8} />
              <Txt x={0} y={22} size={64} fill="#c8102e" weight={900}>NOT YET</Txt>
            </g>
          ) : null} />
          <On at={ZARAGOZA} draw={(x, y) => <g>
            <LawBook x={x - 170} y={y - 40} s={170} k={m.pop(la, 12)} />
            <Coins x={x + 60} y={y + 30} s={120} k={m.lerp([cn, cn + 12], [0, 1])} />
            <Hall x={x + 230} y={y + 10} s={180} k={m.pop(pa, 14)} />
          </g>} />
          <MapLabel at={[-0.88, 42.3]} text="ZARAGOZA" size={50} k={m.pop(ar + 6, 12)} type={m.lerp([ar + 6, ar + 18], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default NotYet;
