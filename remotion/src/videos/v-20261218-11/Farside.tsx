// Build: "So what's across it? Hohhot, the capital of Inner Mongolia, a city a Mongol khan built outside the wall."
// The built wall on its ridges, its walkway red; the camera glides north over it to Hohhot: a pin and its name, the
// city's skyline rising under a capital star, the land north of the wall painting amber with its name, a Mongol rider
// galloping in across the steppe toward the city, the khan's ger rising beside it, then the camera settles back so the
// city and the wall are both in frame, the city plainly outside it, the wall's red line flaring on "wall".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { CN_RED, FarSide, Ger, Land, Map, On, Rider, SEA, Skyline, Star, WALL, WallOn, mix, type Frame } from "./props";

const HOHHOT: [number, number] = [111.75, 40.84];
const S: Frame = { center: [112.6, 39.75], scale: 6600 };
const H: Frame = { center: [111.6, 40.5], scale: 9000 };
const OUT: Frame = { center: [111.4, 40.25], scale: 7600 };

const Farside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ac = m.at("across", 4), ho = m.at("hohhot", 18), ca = m.at("capital", 32), inn = m.at("inner", 44), mo = m.at("mongol", 66), kh = m.at("khan", 76), ou = m.at("outside", 96), wl = m.at("wall", 104);
  const f = mix(mix(S, H, m.lerp([ac - 2, ho + 6], [0, 1])), OUT, m.lerp([ou - 4, ou + 18], [0, 1]));
  const ride = m.lerp([mo - 4, kh + 10], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ China: { fill: CN_RED, k: 0.85 }, Mongolia: { fill: "#c4272f", k: 0.8, flag: "Mongolia" } }}>
          <FarSide k={m.lerp([inn - 2, inn + 16], [0, 1])} o={0.8 + 0.2 * m.pulse(inn + 8, 14)} t={m.t} />
          <Land box={[106, 36, 117, 43]} step={0.85} sc={1.0} k={m.lerp([inn - 4, inn + 20], [0.4, 1])} t={m.t} />
          <WallOn via={WALL.slice(10, 24)} sc={0.85} k={1} lit={1} red={1} redGlow={m.pulse(ac + 2, 14) + 1.4 * m.pulse(wl + 4, 14)} t={m.t} seed="farside" amp={80} towerEvery={9} />
          <MapLabel at={[110.6, 43.1]} text="INNER MONGOLIA" size={56} type={m.lerp([inn, inn + 16], [0, 1])} hit={mo} />
          <On at={HOHHOT} draw={(x, y) => (
            <g>
              <Skyline x={x + 60} y={y + 10} s={0.72} w={480} k={m.lerp([ho, ca + 10], [0, 1])} t={m.t} seed="hohhot" />
              <Star x={x + 225} y={y - 345} r={40} k={m.pop(ca - 2)} t={m.t} />
              <Ger x={x - 200} y={y + 40} s={1.3} k={m.pop(kh - 2)} t={m.t} />
              {ride > 0 ? <Rider x={x - 900 + 520 * ride} y={y + 130} s={1.6} t={m.t} coat="#3b6fb6" banner="#e8b923" /> : null}
            </g>
          )} />
          <MapPin at={HOHHOT} k={m.pop(ho - 2)} hit={ca} r={30} />
          <MapLabel at={[111.75, 41.55]} dy={-90} text="HOHHOT" size={70} type={m.lerp([ho, ho + 14], [0, 1])} hit={ca} />
        </Map>
      </View>
    </Stage>
  );
};
export default Farside;
