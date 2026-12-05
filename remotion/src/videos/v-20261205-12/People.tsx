// "Together they would speak English, Spanish and French, from Alaska to Quebec to Oaxaca." The merged country glows as
// one; ENGLISH, SPANISH and FRENCH bubbles rise over the middle, Mexico and Quebec on their words; pins drop on Alaska,
// Quebec and Oaxaca as the camera drifts across.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Bubble, Map, Merged, On, People as Crowd, Sea, SEA, US } from "./props";

const People: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tg = m.at("together", 2), en = m.at("english", 20), sp = m.at("spanish", 32), fr = m.at("french", 46), al = m.at("alaska", 64), qu = m.at("quebec", 80), oa = m.at("oaxaca", 98);
  const lon = m.t < al ? -102 : m.t < qu ? -102 + m.lerp([al - 4, al + 10], [0, -28]) : m.t < oa ? -130 + m.lerp([qu - 4, qu + 10], [0, 46]) : -84 + m.lerp([oa - 4, oa + 10], [0, -12]);
  const lat = m.t < oa ? (m.t < al ? 44 : m.t < qu ? 44 + m.lerp([al - 4, al + 10], [0, 12]) : 56 + m.lerp([qu - 4, qu + 10], [0, -10])) : 46 + m.lerp([oa - 4, oa + 10], [0, -18]);
  const f = { center: [lon, lat] as [number, number], scale: 760 };
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f}>
          <Sea />
          <Merged names={["Canada", US, "Mexico"]} glow={0.5 + 0.5 * m.pulse(tg, 18)} />
          <Crowd box={[-122, 30, -72, 52]} n={80} k={1} t={m.t} s={18} seed="ppl" />
          <Crowd box={[-110, 17, -90, 28]} n={20} k={1} t={m.t} s={18} seed="ppm" />
          <On at={[-98, 40]} draw={(x, y) => <Bubble x={x} y={y - 40} text="ENGLISH" k={m.pop(en)} t={m.t} />} />
          <On at={[-101, 22]} draw={(x, y) => <Bubble x={x} y={y - 40} text="SPANISH" k={m.pop(sp)} t={m.t} color="#d9f5c8" />} />
          <On at={[-72, 52]} draw={(x, y) => <Bubble x={x - 60} y={y - 40} text="FRENCH" k={m.pop(fr)} t={m.t} color="#dbe6ff" />} />
          <MapPin at={[-150, 64]} k={m.pop(al)} hit={al} />
          <MapLabel at={[-150, 68.5]} text="ALASKA" size={50} k={m.pop(al)} />
          <MapPin at={[-71.2, 46.8]} k={m.pop(qu)} hit={qu} />
          <MapPin at={[-96.7, 17.06]} k={m.pop(oa)} hit={oa} />
          <MapLabel at={[-96.7, 14.6]} text="OAXACA" size={50} k={m.pop(oa)} />
        </Map>
      </View>
    </Stage>
  );
};
export default People;
