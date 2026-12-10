// Payoff: "Send them home: only Chile lands in the Americas."
// The world map: the seven cut-outs lift off the word on "Send" and fly back to their own countries on "home", each
// country lighting up in its flag as its piece lands; the camera swings to South America on "Chile", where Chile glows,
// a pin drops on "lands" and an AMERICAS stamp lands on "Americas".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, WorldMap, type Fill } from "../../flat/map";
import { Stamp } from "../../flat/life";
import { LETTERS, NIGHT, Piece } from "./props";

const Home: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("send", 0), ho = m.at("home", 10), ch = m.at("chile", 36), la = m.at("lands", 44), am = m.at("americas", 56);
  const fly = (i: number) => m.lerp([ho - 4 + i * 2, ho + 22 + i * 2], [1, 0]);
  const swing = m.lerp([ch - 4, ch + 18], [0, 1]);
  const center: [number, number] = [15 + (-68 - 15) * swing, 20 + (-30 - 20) * swing];
  const scale = 230 + (620 - 230) * swing;
  const colors: Record<string, Fill> = {};
  LETTERS.forEach((l, i) => {
    const landed = m.lerp([ho + 18 + i * 2, ho + 26 + i * 2], [0, 1]);
    colors[l.name] = { fill: l.fill, k: landed, flag: l.flag, lift: l.name === "Chile" ? 0.3 * m.pulse(ch + 6, 10) : 0, trace: l.name === "Chile" ? m.lerp([ch, ch + 22], [0, 1]) : undefined };
  });
  return (
    <Stage p={p} bg="#5f9fae">
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <WorldMap w={1080} h={1920} center={center} scale={scale} political={0.35} colors={colors}>
          {LETTERS.map((l, i) => <Piece key={i} l={l} k={fly(i)} hit={se + i * 2} />)}
          <MapPin at={[-70.6, -33.4]} k={m.pop(la)} hit={am} />
          <MapLabel at={[-71, -45]} text="CHILE" size={58} k={m.pop(ch + 4)} />
        </WorldMap>
        <Stamp x={560} y={560} text="AMERICAS" size={70} k={m.pop(am)} rot={-6} />
      </View>
    </Stage>
  );
};
export default Home;
