// Loop: "Which old wall would cut through your country? Comment, then make the Great Wall a border." The world with
// the old walls glowing on their word (Hadrian's, Berlin's ring, the Great Wall), a big question mark over the
// viewer's world and a comment bubble, then the camera dives to northern China and lands on the hook's first frame:
// the built wall on its crests north of Beijing, its towers rising, the same frame the video opens on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Ring } from "../../flat/life";
import { BEIJING, BERLIN, Bubble, CN_RED, HADRIAN, Land, Line, Map, On, QMark, SEA, Star, WALL, WallOn, mix, type Frame } from "./props";
import { CLOSE, EAST } from "./Hook";

const WORLD: Frame = { center: [60, 45], scale: 520 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wa = m.at("wall", 4), co = m.at("country", 30), cm = m.at("comment", 46), tu = m.at("make", 70), gr = m.at("great", 80), bo = m.at("border", 100);
  const dive = m.lerp([tu - 16, gr + 8], [0, 1]);
  const f = mix(WORLD, CLOSE, dive);
  const close = f.scale > 2600;
  const glow = m.lerp([wa, wa + 14], [0, 1]);
  const sc = 1.45 * Math.min(1, f.scale / CLOSE.scale);
  const towers = 0.55 * m.lerp([gr - 6, bo + 4], [0, 1]);
  const yu = m.at("your", 24);
  // the viewer's country lights up, one region after another, then each gets a dashed "wall?" line pulse
  const yours = Object.fromEntries(["United Kingdom", "India", "Germany", "France", "Turkey", "Iran", "Kazakhstan", "Egypt"].map((n, i) =>
    [n, { fill: ["#ffd84a", "#7fd1c7", "#b9a6e0", "#f0a830"][i % 4]!, k: 0.9 * m.lerp([yu + i * 2, yu + i * 2 + 8], [0, 1]) * (1 - dive), trace: m.lerp([yu + i * 2, yu + i * 2 + 14], [0, 1]) * (1 - dive) }]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) * (1 - dive)}>
        <Map f={f} colors={{ China: { fill: CN_RED, k: 0.85 }, ...yours }} marks={close ? 0.3 : 0}>
          {!close ? <Line via={WALL} k={1} width={10} glow={glow + m.pulse(co, 14)} /> : null}
          {!close ? <Line via={HADRIAN} k={glow} width={10} glow={glow} /> : null}
          {!close ? <On at={BERLIN} draw={(x, y) => <Ring x={x} y={y} r={26} k={glow} color="#e8453c" width={8} />} /> : null}
          {!close ? <MapLabel at={[103, 48]} text="GREAT WALL" size={50} k={glow * (1 - dive)} hit={co} /> : null}
          {close ? <Land box={[104, 35, 122, 44]} step={1.05} sc={0.35 + 0.75 * sc / 1.45} k={m.lerp([tu, gr + 10], [0, 1])} t={m.t} /> : null}
          {close ? <WallOn via={EAST} sc={sc} k={towers} lit={0} t={m.t} seed="hook" amp={150} towerEvery={8} /> : null}
          {close ? <On at={BEIJING} draw={(x, y) => <Star x={x} y={y + 60 * sc} r={34 * sc + 16} k={1} t={m.t} />} /> : null}
          {close ? <MapLabel at={[116.4, 39.55]} text="BEIJING" size={52} k={1} /> : null}
        </Map>
      </View>
      <QMark x={540} y={820} k={m.pop(co - 2) * (1 - dive)} t={m.t} size={320} />
      <Bubble x={780} y={560} s={1.3} k={m.pop(cm - 2) * (1 - dive)} />
    </Stage>
  );
};
export default Loop;
