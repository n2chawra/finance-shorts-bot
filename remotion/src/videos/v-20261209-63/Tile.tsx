// "तो पूरे अफ्रीका में? भारत पर भारत रखते जाइए।" Back out to Africa on "पूरे"; Africa lights on "अफ्रीका"; the first India
// drops on North Africa on "भारत", more follow on "रखते" and keep dropping south on "जाइए".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift } from "../../flat/india";
import { SAFF, TILES, W, World, africa, lerpFrame } from "./props";

const Tile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const po = m.at("poore", 2), af = m.at("africa", 10), bh = m.at("bharat", 20), rk = m.at("rakhte", 30), ja = m.at("jaiye", 40);
  const a = lerpFrame(W.both, W.africa, m.lerp([po, po + 16], [0, 1]));
  const frame = lerpFrame(a, W.north, m.lerp([rk - 2, rk + 16], [0, 1]));
  const drops = [bh, rk, rk + 6, ja, ja + 6, ja + 12];
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(rk + 4, 8)}>
        <World frame={frame} colors={africa(m.lerp([af - 4, af + 14], [0.4, 1]))}>
          {drops.map((d, i) => {
            const k = m.lerp([d, d + 8], [0, 1]);
            return k > 0 ? <Alive key={i} x={540} y={700} hit={d + 6}><g transform={`translate(0 ${(1 - k) * -220})`}><IndiaLift to={TILES[i]!} k={1} fill={SAFF} o={0.88 * Math.min(1, k * 2)} lines={false} /></g></Alive> : null;
          })}
        </World>
      </View>
    </Stage>
  );
};

export default Tile;
