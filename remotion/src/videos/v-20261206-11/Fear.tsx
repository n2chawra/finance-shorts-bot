// "Historians say Russia feared British ships would simply sail up and take Alaska." The Pacific coast from British
// land up to Alaska: on "Historians" an open history book drops onto the corner of the map; on "feared" Alaska's
// Russian flag shakes; on "ships" British warships sail north up the coast in a line; on "take" they reach Alaska and
// a British flag rises over it as the camera pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Book, COAST_F, On, PMap, RU_FILL, SEA, UK_FILL, VICTORIA, Warship, lerpLL, mixF, type LL, ChartGrain } from "./props";

const COURSE: LL[] = [[VICTORIA[0] - 3, VICTORIA[1] - 0.5], [-131, 52], [-135.5, 55.5], [-139, 58.2]];

const Fear: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ag = m.at("again", 20), hi = m.at("historians", 40), fe = m.at("feared", 30), sh = m.at("ships", 46), ta = m.at("take", 80);
  const f = mixF(COAST_F, { center: [-140, 57], scale: 1500 }, m.lerp([ta - 6, m.end], [0, 1]));
  const run = m.lerp([sh, ta + 6], [0, 1]);
  const shake = m.t > fe && m.t < fe + 20 ? Math.sin(m.t * 1.7) * 6 : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{ Alaska: { fill: RU_FILL, k: 1, flag: m.t < ta + 6 ? "Russia" : "United Kingdom", lift: m.pulse(fe + 4, 10) }, Canada: { fill: UK_FILL, k: 1 } }}>
          {[0, 1, 2].map((i) => (
            <On key={i} at={lerpLL(COURSE, Math.max(0, run - i * 0.12))} draw={(x, y) => <Warship x={x - 40} y={y} s={0.75} flag="United Kingdom" k={m.pop(sh + i * 4)} t={m.t + i * 9} dir={-1} />} />
          ))}
          <On at={[-146, 61.2]} draw={(x, y) => (
            <g transform={`translate(${x + shake} ${y + m.lerp([ta, ta + 14], [80, 0])})`} opacity={m.lerp([ta, ta + 8], [0, 1])}>
              <line x1={0} y1={0} x2={0} y2={-200} stroke="#1d1a2b" strokeWidth={10} strokeLinecap="round" />
              <FlagArt name="United Kingdom" x={4} y={-196} w={120} h={80} />
            </g>
          )} />
        </PMap>
      </View>
      <ChartGrain />
      <g opacity={m.pulse(ag + 4, 10)}><circle cx={760} cy={620} r={90} fill="#ffd84a" /><circle cx={760} cy={620} r={150} fill="#ffd84a" opacity={0.4} /></g>
      <Alive x={540} y={360} k={m.pop(hi)} hit={fe}><Book x={540} y={360} s={1.1} k={1} t={m.t} label="HISTORY" /></Alive>
    </Stage>
  );
};
export default Fear;
