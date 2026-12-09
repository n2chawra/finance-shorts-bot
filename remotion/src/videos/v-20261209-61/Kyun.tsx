// "पर ये पतली सी पट्टी इतनी ज़रूरी क्यों है?" Higher up, the northeast to the right: the strip pulses on "पट्टी", a red
// ज़रूरी board drops on it on "ज़रूरी", a big question mark pops over the northeast on "क्यों".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Neighbour } from "../../flat/india";
import { AT, Board, F, MapView, NARROW, NE, OnMap, Question, RED, Strip, lerpFrame, mainland, northeast } from "./props";

const Kyun: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pt = m.at("patti", 2), zr = m.at("zaroori", 10), ky = m.at("kyun", 18);
  const frame = lerpFrame(F.east, { center: [F.east.center[0] - 1.0, F.east.center[1] - 0.4], scale: F.east.scale * 1.35 }, m.lerp([ky - 2, ky + 16], [0, 1]));
  const states = { ...mainland(1), ...northeast(Object.fromEntries(NE.map((n) => [n, 1]))) };
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Neighbour name="Nepal" fill="#cdbb9e" flag="Nepal" flagK={0.5} />
          <Neighbour name="Bangladesh" fill="#cdbb9e" flag="Bangladesh" flagK={0.5} />
          <Neighbour name="Bhutan" fill="#cdbb9e" flag="Bhutan" flagK={0.5} />
          <Strip k={1} glow={m.pulse(pt + 4, 12)} pinch={m.pulse(pt + 4, 12)} t={m.t} />
          <OnMap at={NARROW.mid}>{(x, y) => (
            <Alive x={x} y={y} hit={zr}><Board x={x - 60} y={y - 20} k={m.pop(zr, 10)} t={m.t} text="ज़रूरी" fill={RED} swing={m.pulse(zr + 10, 14)} /></Alive>
          )}</OnMap>
          <OnMap at={AT.ne}>{(x, y) => (
            <Alive x={x} y={y} hit={ky}><Question x={Math.min(x, 820)} y={Math.max(320, y - 260)} k={m.pop(ky, 9)} t={m.t} /></Alive>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Kyun;
