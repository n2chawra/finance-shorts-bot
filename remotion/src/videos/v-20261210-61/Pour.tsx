// "अब सारे भारतीय उड़कर पूरे अमेरिका में फैल जाते हैं।" The whole USA from Alaska to Florida: India hovers with its people
// on "भारतीय", they fly out in arcs on "उड़कर", the camera pulls back as they land everywhere on "पूरे", India's outline
// fades to a ghost on "फैल".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { F, Hover, Hypo, OVER, World, lerpFrame, usSpots, usa , lerpN } from "./props";

const Pour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bharatiya", 4), ud = m.at("udkar", 12), pr = m.at("poore", 22), ph = m.at("phail", 32);
  const frame = lerpFrame(F.us, F.wide, m.lerp([pr - 6, pr + 18], [0, 1]));
  const spots = usSpots();
  return (
    <Stage p={p} bg="#0f2236" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <World frame={frame} colors={usa({ trace: 1, lift: 0.1 })}>
          <Alive x={540} y={860} hit={bh}>
            <Hover to={OVER} up={m.lerp([0, ud], [0, 90])} o={m.lerp([ph, ph + 16], [1, 0.35])} dots={lerpN(m.t, [0, bh, bh + 10], [0.3, 0.5, 1])} pour={m.lerp([ud, ph + 10], [0, 1])} toward={spots} t={m.t} />
          </Alive>
        </World>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Pour;
