// Push: "so the higher it stands, the harder it shoves, down the hill and up into your house."
// The town in the morning, the main seen through the ground: "higher" a band of light runs from the tank's water level
// out over every roof; "harder" our house's upstairs window lights; "shoves" water surges down the riser and along the
// main under the streets; "house" the camera follows it up into the house, the shower window bursting with steam.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, Stage, View, motion } from "../../flat/kit";
import { T, TownHill, townMain } from "../../flat/home/tower";
import { Steam } from "../../flat/home/effects";
import { Surge, cam } from "./props";

const Push: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hi = m.at("higher", 4), ha = m.at("harder", 22), sv = m.at("shoves", 40), hl = m.at("hill", 56), ho = m.at("house", 74);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 700, cy: 760 }, { f: sv, z: 1.0, cx: 560, cy: 1000 }, { f: ho - 8, z: 1.3, cx: 420, cy: 1160 }], 32);
  const win: [number, number] = [T.house.x + T.house.w * 0.24, T.house.y - T.house.h * 0.82 + 20];
  return (
    <Stage p={p} bg="#8fc5ef">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <TownHill t={f} dawn={0.4} lights={0.4} levelLine={m.lerp([hi, hi + 20], [0, 1])} xray={m.lerp([ha, ha + 14], [0.3, 1])}
          flow={m.lerp([sv, sv + 8], [0, 1])} drain={m.lerp([sv, sv + 8], [0, 1])} shower={m.lerp([ha, ha + 10], [0, 1])} steam={m.lerp([hl, hl + 30], [0, 0.4])} />
        {/* the shove: surges of bright water run down from the tank, under the street and up into our house, faster as it goes */}
        {[0, 1, 2].map((i) => <Surge key={i} pts={[[T.tower.x, T.tower.tankY + T.tower.ry], ...townMain()]} k={m.lerp([sv + i * 14, ho + i * 14], [0, 1.15])} w={30} />)}
        <Steam x={win[0]} y={win[1] - 40} t={f} h={260} k={m.lerp([ho - 4, ho + 10], [0, 1])} />
        <Alive x={win[0]} y={win[1]} hit={ho}><Glow x={win[0]} y={win[1]} r={110} color="#ffe9b8" o={0.8 * m.lerp([ho, ho + 8], [0, 1])} /></Alive>
      </View>
    </Stage>
  );
};
export default Push;
