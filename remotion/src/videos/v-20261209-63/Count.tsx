// "पूरे {afc_ratio} भारत, तब जाकर अफ्रीका भरता है।" The count board stamps on "पूरे", the last tiles drop on "भारत", a
// part-India squeezes in at the tip on "तब", the camera pulls back on "अफ्रीका", every tile flashes on "भरता".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift } from "../../flat/india";
import { GOLD, SAFF, Sign, TILES, W, World, africa, lerpFrame } from "./props";

type Params = { fig?: { ratio?: string } };

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const po = m.at("poore", 2), bh = m.at("bharat", 12), tb = m.at("tab", 22), af = m.at("africa", 30), bt = m.at("bharta", 38);
  const a = lerpFrame(W.north, W.south, m.lerp([0, bh + 10], [0, 1]));
  const frame = lerpFrame(a, W.africa, m.lerp([af - 2, af + 16], [0, 1]));
  const flash = m.pulse(bt + 6, 12);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(po + 2, 8)}>
        <World frame={frame} colors={africa(1)}>
          {TILES.map((ll, i) => {
            const d = i < 6 ? -100 : bh + (i - 6) * 5;
            const k = m.lerp([d, d + 8], [0, 1]);
            return k > 0 ? <g key={i} transform={`translate(0 ${(1 - k) * -220})`}><IndiaLift to={ll} k={1} fill={flash > 0.3 && i % 2 ? GOLD : SAFF} o={0.88 * Math.min(1, k * 2)} lines={false} /></g> : null;
          })}
          {tb <= m.t ? <Alive x={540} y={1200} hit={tb + 4}><IndiaLift to={[30, -31]} k={1} fill={GOLD} o={0.85} rot={20} lines={false} /></Alive> : null}
        </World>
      </View>
      <Alive x={540} y={300} hit={po + 4}><Sign x={540} y={300} k={m.pop(po, 10)} value={fg?.ratio ?? ""} unit="भारत" fill={SAFF} /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Count;
