// "और ग्रीनलैंड? सिर्फ़ {fact2}। तो मैप पर इतना बड़ा क्यों?" The camera swings north on "और"; Greenland traces and fills with
// its flag on "ग्रीनलैंड"; its area board drops on "सिर्फ़"; the wall map's frame slides round it on "मैप"; Greenland swells
// on "इतना"; a question mark pops on "क्यों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { WorldMap } from "../../flat/map";
import { Board, GL_RED, Question } from "./props";

type Params = { fig?: { area?: string } };
const NORTH = ["Greenland", "Canada", "Iceland", "Norway", "United Kingdom", "Ireland", "Sweden", "Finland", "Denmark"];

const Greenland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const au = m.at("aur", 2), gl = m.at("greenland", 8), sf = m.at("sirf", 18), mp = m.at("map", 40), it = m.at("itna", 48), ky = m.at("kyun", 56);
  const swell = m.lerp([it, it + 16], [0, 1]);
  const frameK = m.lerp([mp, mp + 14], [0, 1]);
  return (
    <Stage p={p} bg="#8ec5e0" vignette={0.3}>
      <View zoom={1.0 + m.lerp([au, au + 20], [0.1, 0]) + 0.08 * swell + m.wave(80, 0.008)} cy={m.lerp([au, au + 20], [1100, 900])}>
        <g transform={`translate(520 820) scale(${1 + 0.35 * swell}) translate(-520 -820)`}>
          <WorldMap w={1080} h={1920} kind="world" center={[-40, 68]} scale={1080} only={NORTH} detail="110m" land="#e9dcc1" sea="#8ec5e0"
            colors={{ Greenland: { fill: GL_RED, flag: "Greenland", trace: m.lerp([gl, gl + 22], [0, 1]), paint: m.lerp([gl, gl + 18], [0, 1]), lift: 0.4 } }} />
        </g>
        {frameK > 0 ? (
          <g opacity={frameK}>
            <rect x={60} y={180} width={960} height={1230} rx={18} fill="none" stroke="#8a5a32" strokeWidth={60 * frameK} />
            <rect x={30} y={150} width={1020} height={1290} rx={22} fill="none" stroke="#1d1b26" strokeWidth={6} />
          </g>
        ) : null}
        <Question x={820} y={560} k={m.pop(ky, 10)} r={72} />
      </View>
      <Board x={540} y={1180} k={m.pop(sf, 12) * (1 - m.lerp([it, it + 10], [0, 1]))} label="ग्रीनलैंड का एरिया" value={m.t >= sf + 80 ? area : countText(area, m.lerp([sf + 6, sf + 80], [0, 1]))} bg={GL_RED} pulse={m.pulse(sf + 30, 10) + m.pulse(sf + 62, 10)} />
    </Stage>
  );
};

export default Greenland;
