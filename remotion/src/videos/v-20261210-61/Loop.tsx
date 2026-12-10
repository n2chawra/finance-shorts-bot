// "न्यूयॉर्क या टेक्सास, आप कहाँ बसेंगे? कमेंट कीजिए।" The USA at night covered in India's people: a pin drops on New York
// on "न्यूयॉर्क", one on Texas on "या", both bounce with a pick badge on "कहाँ"; on "कमेंट" the pins fade and the people fly
// back into India's outline hovering over the USA, the first frame again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapLabel, MapPin } from "../../flat/map";
import { F, USA, Hover, Hypo, OVER, OnMap, Question, World, lerpFrame, usSpots, usa } from "./props";

const NY: [number, number] = [-74.0, 40.7], TX: [number, number] = [-99.0, 31.3];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ny = m.at("newyork", 2), ya = m.at("ya", 12), kh = m.at("kahan", 20), cm = m.at("comment", 32);
  const back = m.lerp([cm, m.end - 4], [0, 1]);
  const frame = lerpFrame({ center: [-92, 36], scale: 1000 }, F.hook, back);
  const pinsOut = m.lerp([cm, cm + 10], [1, 0]);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <World frame={frame} colors={usa({ trace: 1, lift: 0.15, flag: back > 0.5 ? USA : undefined })}>
          <Hover to={OVER} up={70 * back} o={back} dots={1} pour={1 - back} toward={usSpots()} t={m.t} />
          <g opacity={pinsOut}>
            <MapPin at={NY} k={m.pop(ny, 9)} hit={kh} r={26} />
            <MapLabel at={NY} text="न्यूयॉर्क" size={50} k={m.pop(ny + 2, 9)} dy={-70} />
            <MapPin at={TX} k={m.pop(ya, 9)} hit={kh} r={26} color="#2a9d8f" />
            <MapLabel at={TX} text="टेक्सास" size={50} k={m.pop(ya + 2, 9)} dy={-70} />
            <OnMap at={[-86, 37]}>{(x, y) => <Alive x={x} y={y - 330} hit={kh}><Question x={x} y={y - 330} k={m.pop(kh, 9)} t={m.t} /></Alive>}</OnMap>
          </g>
        </World>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Loop;
