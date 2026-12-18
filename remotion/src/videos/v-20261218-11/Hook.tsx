// Hook: "Make the Great Wall a border. What's on the far side?" Frame 0: close on the Great Wall itself, a built wall
// with watchtowers riding the mountain crests north of Beijing, its towers still rising; on "Make" the last towers snap
// up, on "Great" the label writes on, on "Wall" the towers light in a wave, on "border" a glowing red border runs along
// the walkway and races west, on "What's" the camera pulls back across northern China, on "far" the land beyond the
// wall hatches amber, on "side" a big question mark drops onto it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BEIJING, CN_RED, FarSide, Land, Map, On, QMark, SEA, Star, WALL, WallOn, mix, type Frame } from "./props";

export const CLOSE: Frame = { center: [116.3, 40.75], scale: 7200 };
const WIDE: Frame = { center: [110.5, 40.6], scale: 3000 };
export const EAST = WALL.slice(14);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tu = m.at("make", 1), gr = m.at("great", 8), wl = m.at("wall", 14), bo = m.at("border", 26), la = m.at("what's", 40), fa = m.at("far", 66), si = m.at("side", 72);
  const pull = m.lerp([la - 4, la + 30], [0, 1]);
  const f = mix(CLOSE, WIDE, pull);
  const sc = 1.45 - 1.05 * pull * pull * (3 - 2 * pull);
  const red = m.lerp([bo - 4, bo + 10], [0, 0.6]) + m.lerp([bo + 10, si + 6], [0, 0.4]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map f={f} colors={{ China: { fill: CN_RED, k: 0.85 } }}>
          <FarSide k={m.lerp([fa, fa + 14], [0, 1])} o={0.7} t={m.t} />
          <Land box={[104, 35, 122, 44]} step={pull < 0.5 ? 1.05 : 1.9} sc={0.35 + 0.75 * sc / 1.45} t={m.t} />
          <WallOn via={pull < 0.5 ? EAST : WALL} sc={sc} k={0.55 + 0.45 * m.lerp([tu - 2, tu + 14], [0, 1])} lit={m.lerp([wl, wl + 18], [0, 1])}
            red={red} redRev redGlow={m.pulse(bo + 6, 14) + 0.6 * pull} t={m.t} seed="hook" amp={150} towerEvery={pull < 0.5 ? 8 : 12} />
          <On at={BEIJING} draw={(x, y) => <Star x={x} y={y + 60 * sc} r={34 * sc + 16} k={1} t={m.t} />} />
          <MapLabel at={[116.4, 39.55]} text="BEIJING" size={52} k={1} />
          <MapLabel at={[115.4, 43.0]} text="GREAT WALL" size={72} type={m.lerp([gr, gr + 16], [0, 1])} hit={bo} />
          <On at={[110.0, 42.9]} draw={(x, y) => <QMark x={x} y={y} k={m.pop(si - 2)} t={m.t} size={300} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
