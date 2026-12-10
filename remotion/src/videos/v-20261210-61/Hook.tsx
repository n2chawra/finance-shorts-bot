// Hook: "अगर सारे भारतीय अमेरिका की ज़मीन पर रहें, तो भीड़ कितनी?" Frame 0: North America at night, the USA lit with its
// flag, India's official outline already hovering over it packed with people dots, the "काल्पनिक" tag on the map.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { F, Hover, Hypo, OVER, OnMap, Question, World, lerpFrame, usa , lerpN } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sr = m.at("sare", 3), bh = m.at("bharatiya", 9), am = m.at("america", 16), zm = m.at("to", 24), bd = m.at("bheed", 34);
  const frame = lerpFrame(F.hook, { center: [OVER[0], OVER[1] - 2], scale: 1000 }, m.lerp([bd - 4, bd + 16], [0, 1]));
  const up = lerpN(m.t, [0, bh, bh + 12, zm, zm + 18], [70, 80, 130, 130, 45]);
  const dots = lerpN(m.t, [0, sr, sr + 14], [0.75, 0.8, 1]);
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <World frame={frame} colors={usa({ trace: m.lerp([am, am + 26], [0, 1]), lift: 0.15 })}>
          <Alive x={540} y={760} hit={bh}><Hover to={OVER} up={up} dots={dots} t={m.t} /></Alive>
          <OnMap at={[OVER[0] + 6, OVER[1] + 3]}>{(x, y) => <Alive x={x + 170} y={y - 330} hit={bd}><Question x={x + 170} y={y - 330} k={m.pop(bd, 9)} t={m.t} /></Alive>}</OnMap>
        </World>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Hook;
