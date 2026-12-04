// "So the wide Atlantic on your map is only a pause, because Pangaea is coming back." The continents slide back to
// today's places; the Atlantic opens wide; the camera pulls back to the map the video opens on; the counter flips to
// TODAY; arrows on the Americas point east again and the New York pin drops.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute } from "../../flat/map";
import { ATL, Arrow, Counter, INDIAN, NY, PlateMap, RED, SEA, between } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mo = m.at("model", 4), wi = m.at("wide", 14), at = m.at("atlantic", 20), mp = m.at("map", 30), pl = m.at("plane", 44), cx = m.at("crosses", 50), td = m.at("today", 60), pa = m.at("pause", 76), pg = pa, bk = pa + 4;
  const k = m.lerp([mo, at + 14], [1, 0]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(90, 0.008)} cy={960}>
        <PlateMap cam={between(INDIAN, ATL, m.lerp([wi, mp + 10], [0, 1]))} s={{ na: k, sa: k, af: k, au: k }}>
          <MapLabel at={[-35, 22]} text="ATLANTIC" size={56} k={m.pop(at)} />
          <Arrow at={[-95, 40]} deg={0} k={m.pop(pg)} />
          <Arrow at={[-62, -10]} deg={0} k={m.pop(pg + 4)} />
          <MapPin at={NY} k={m.pop(bk)} color={RED} />
          {m.t >= pl ? <MapRoute via={[[-74, 40.7], [-0.1, 51.5]]} k={m.lerp([cx, cx + 30], [0.02, 1])} color="#ffffff" width={8} mover={(x, y, a) => <g transform={`translate(${x} ${y}) rotate(${a})`}><path d="M 30 0 L -20 -8 L -30 -30 L -38 -30 L -30 -6 L -40 0 L -30 6 L -38 30 L -30 30 L -20 8 Z" fill="#ffffff" stroke="#1d1a2b" strokeWidth={4} transform={`scale(${Math.min(1.4, m.pop(pl) * 1.4)})`} /></g>} /> : null}
        </PlateMap>
      </View>
      <Counter value={m.t >= td ? "TODAY" : "ROUGHLY"} label={m.t >= td ? "MILLION YEARS" : "ONE MODEL"} />
    </Stage>
  );
};
export default Loop;
