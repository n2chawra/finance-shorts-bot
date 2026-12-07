// "And Mexico adds another 11%, from the Sonora desert down to the jungles of Yucatan." Mexico traces with its flag; a
// share sign drops on it; the camera slides to Sonora where SONORA writes on and cacti spring up across the desert, then
// south where jungle trees spring up and YUCATAN writes on the peninsula.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Cactus, Map, MEXICO_F, MX_FILL, On, Sea, SEA, Tree, mixF, type LL } from "./props";

type Params = { fig?: { mx?: string } };
const CACTI: LL[] = [[-112, 30.5], [-110, 29.2], [-111.5, 28.4], [-109.2, 30.6], [-110.6, 31.2]];
const TREES: LL[] = [[-89.6, 20.2], [-88.6, 19.4], [-90.2, 19.0], [-88.2, 20.6], [-89.2, 18.4], [-87.8, 19.0]];

const Mexico: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mx = (p.beat.params as Params).fig?.mx ?? "";
  const me = m.at("mexico", 2), ad = m.at("adds", 12), an = m.at("another", 22), so = m.at("sonora", 46), de = m.at("desert", 56), ju = m.at("jungles", 76), yu = m.at("yucatan", 96);
  const f = mixF(mixF(MEXICO_F, { center: [-109, 28], scale: 2400 }, m.lerp([so - 4, so + 14], [0, 1])), { center: [-90, 20], scale: 2600 }, m.lerp([ju - 6, ju + 12], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Mexico: { fill: MX_FILL, k: 1, flag: "Mexico", trace: m.lerp([me, me + 20], [0, 1]) } }}>
          <Sea />
          <On at={[-102, 24]} draw={(x, y) => <Sign x={x} y={y} text={`+${mx} OF A RUSSIA`} h={110} size={50} k={m.pop(ad)} hit={an} />} />
          {CACTI.map((c, i) => <On key={i} at={c} draw={(x, y) => <Cactus x={x} y={y} k={m.pop(de + i * 3)} s={1.4} />} />)}
          {TREES.map((c, i) => <On key={`t${i}`} at={c} draw={(x, y) => <Tree x={x} y={y} k={m.pop(ju + i * 3)} t={m.t} s={1.4} />} />)}
          <MapLabel at={[-110.5, 32.6]} text="SONORA" size={56} k={m.pop(so)} />
          <MapLabel at={[-89, 22.2]} text="YUCATAN" size={56} k={m.pop(yu)} hit={yu} />
        </Map>
      </View>
    </Stage>
  );
};
export default Mexico;
