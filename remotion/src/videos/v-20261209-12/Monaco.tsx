// Turn: "But the strangest pair is Indonesia and Monaco: red over white, almost exactly." Indonesia's islands in its
// flag, a question mark, two poles rise; on "Monaco" the camera cuts down to the Riviera and Monaco's pin drops; the red
// halves of both flags light, then the white, and an almost-equal stamp lands.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Alive, Ring, Stamp } from "../../flat/life";
import { Map, Pole, Rooftops, SEA } from "./props";

const Monaco: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const st = m.at("strangest", 4), pa = m.at("pair", 14), id = m.at("indonesia", 22), mo = m.at("monaco", 36), re = m.at("red", 46), wh = m.at("white", 54), al = m.at("almost", 64);
  const riv = m.t >= mo;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={riv ? m.lerp([mo, mo + 20], [1.12, 1.02]) : 1.02 + m.wave(80, 0.01)}>
        {riv ? (
          <Map w={p.tl.width} h={p.tl.height} center={[7.42, 43.74]} scale={300000} only={["France", "Italy", "Monaco"]}
            colors={{ Monaco: { fill: "#ce1126", k: 1, flag: "Monaco", trace: m.lerp([mo, mo + 16], [0, 1]) } }}>
            <Rooftops k={1} skip={0.75} />
            <MapPin at={[7.42, 43.74]} k={m.pop(mo + 2)} color="#ffd84a" r={28} hit={al} />
            <MapLabel at={[7.42, 43.80]} text="MONACO" size={58} k={m.pop(mo + 4)} />
          </Map>
        ) : (
          <Map w={p.tl.width} h={p.tl.height} center={[118, -3]} scale={1250}
            colors={{ Indonesia: { fill: "#ce1126", k: 1, flag: "Indonesia", trace: m.lerp([id, id + 20], [0, 1]), lift: 0.3 } }}>
            <MapLabel at={[118, -12]} text="INDONESIA" size={56} k={m.pop(id)} />
          </Map>
        )}
        {!riv ? (
          <Alive x={540} y={700} k={m.pop(st)} seed="q" ring="#ffd84a" ringR={80}>
            <text x={540} y={760} fontFamily="Poppins" fontWeight={900} fontSize={200} textAnchor="middle" fill="#ffd84a" stroke={INK} strokeWidth={8}>?</text>
          </Alive>
        ) : null}
        <Pole name="Indonesia" x={250} y={1240} w={250} k={1} hit={m.t < re ? pa : re} />
        <Pole name="Monaco" x={650} y={1240} w={250} k={1} hit={m.t < re ? pa + 4 : re + 4} />
        {[254, 654].map((x, i) => <Ring key={i} x={x + 125} y={1240 - 350 + 42} r={150} ry={55} k={m.lerp([re, re + 12], [0, 1])} out={wh} color="#ffffff" />)}
        {[254, 654].map((x, i) => <Ring key={`w${i}`} x={x + 125} y={1240 - 350 + 125} r={150} ry={55} k={m.lerp([wh, wh + 12], [0, 1])} out={al} color="#ffd84a" />)}
        <Stamp x={540} y={720} text="≈" size={110} k={m.pop(al - 2)} />
      </View>
    </Stage>
  );
};
export default Monaco;
