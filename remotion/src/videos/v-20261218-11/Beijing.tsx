// Promise: "The wall climbs Beijing's own northern hills, so China's capital becomes a border city." Stays on the hook's
// picture, closer: the built wall on its crests, the hills rising ridge by ridge with the wall riding them while the red
// border climbs along the walkway; on "Beijing's" the capital's skyline and gate tower rise just south of it under its
// star; on "capital" the camera pushes in; on "border" the wall's red line flares over the city and a BORDER CITY sign
// drops beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { BEIJING, CN_RED, Land, Map, On, SEA, Skyline, Star, WALL, WallOn, mix, type Frame } from "./props";

const START: Frame = { center: [116.3, 40.2], scale: 7400 };
const IN: Frame = { center: [116.4, 40.12], scale: 8600 };

const Beijing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wa = m.at("wall", 1), cl = m.at("climbs", 8), be = m.at("beijing's", 22), hi = m.at("hills", 36), ca = m.at("capital", 54), bo = m.at("border", 70);
  const push = m.lerp([ca - 2, ca + 22], [0, 1]);
  const f = mix(START, IN, push);
  const sc = 1.3 + 0.2 * push;
  const hills = m.lerp([cl - 4, hi + 8], [0.35, 1]);
  const red = m.lerp([cl, hi + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ China: { fill: CN_RED, k: 0.85 } }}>
          <Land box={[112, 37, 121, 43]} step={0.95} sc={1.1} t={m.t} />
          <WallOn via={WALL.slice(16)} sc={sc} k={1} lit={1} hills={hills} red={red} redGlow={m.pulse(wa + 2, 14) + 1.5 * m.pulse(bo + 4, 16)} t={m.t} seed="hook" amp={150} towerEvery={8} />
          <On at={BEIJING} draw={(x, y) => (
            <g>
              <Skyline x={x - 70} y={y + 190} w={460} s={0.9 + 0.1 * m.pulse(be + 10, 14)} k={m.lerp([be - 2, be + 18], [0, 1])} t={m.t} />
              <Star x={x - 70} y={y - 30} r={44 + 16 * m.pulse(be + 2, 10)} k={m.pop(be - 4)} t={m.t} />
            </g>
          )} />
          <MapLabel at={[116.0, 40.02]} text="BEIJING" size={64} type={m.lerp([be, be + 14], [0, 1])} hit={ca} />
          <On at={BEIJING} draw={(x, y) => <Sign x={Math.min(x + 300, 860)} y={y + 330} text="BORDER CITY" size={42} h={104} pole={150} k={m.pop(bo - 2)} hit={bo + 6} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Beijing;
