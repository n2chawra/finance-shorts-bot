// Loop: "Chad and Romania or Indonesia and Monaco: which merge is stranger? Same flag, one country." The map with the
// pairs linked; each link lights on its names, a comment bubble pops, then the camera glides back to Chad and Romania
// in their flags with their poles: the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { MapPin, MapRoute } from "../../flat/map";
import { Alive } from "../../flat/life";
import { AFRO_EU, CHAD, Map, On, Pole, ROM, SEA, camMix } from "./props";

const WIDE = { center: [62, 20] as [number, number], scale: 560 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chad", 2), ro = m.at("romania", 10), id = m.at("indonesia", 20), mo = m.at("monaco", 26), mg = m.at("merge", 30), st = m.at("stranger", 34), sa = m.at("same", 46), co = m.at("country", 58);
  const cam = camMix(WIDE, AFRO_EU, m.lerp([sa - 4, m.end - 2], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{ Chad: { fill: CHAD, k: 1, flag: "Chad" }, Romania: { fill: ROM, k: 1, flag: "Romania" }, Indonesia: { fill: "#ce1126", k: m.lerp([id - 4, id + 6], [0, 1]), flag: "Indonesia" }, Monaco: { fill: "#ce1126", k: 1 } }}>
          <MapRoute via={[[25, 45.5], [19, 16]]} k={m.lerp([ch, ro + 8], [0, 1])} color="#ffd84a" width={10} />
          <MapRoute via={[[7.4, 43.7], [60, 15], [115, -2]]} k={m.lerp([id, mo + 10], [0, 1])} color={m.t > mg && m.t < mg + 12 ? "#ffffff" : "#ffd84a"} width={10} />
          <MapPin at={[7.42, 43.74]} k={m.pop(mo)} hit={mg} color="#ffd84a" r={24} />
          <On at={[13, 45]} draw={(x, y) => <Pole name="Romania" x={x} y={y} w={230} k={m.pop(co - 6)} hit={co} />} />
          <On at={[30, 12]} draw={(x, y) => <Pole name="Chad" x={x} y={y} w={230} k={m.pop(co - 2)} hit={co + 4} />} />
        </Map>
      </View>
      <Alive x={820} y={380} k={m.pop(st)} out={sa} seed="bubble" shadow={120}>
        <path d="M 720 310 h 200 a 30 30 0 0 1 30 30 v 70 a 30 30 0 0 1 -30 30 h -120 l -40 40 l 6 -40 h -46 a 30 30 0 0 1 -30 -30 v -70 a 30 30 0 0 1 30 -30 z" fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
        {[780, 820, 860].map((x, i) => <circle key={i} cx={x} cy={375} r={12} fill={INK} opacity={(Math.floor(m.t / 6) + i) % 3 === 0 ? 1 : 0.35} />)}
      </Alive>
    </Stage>
  );
};
export default Loop;
