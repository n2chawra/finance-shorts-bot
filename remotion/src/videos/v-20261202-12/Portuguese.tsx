// "Portuguese ties Brazil back to Portugal and Angola, on three continents." PORTUGUESE writes on in green; Brazil,
// Portugal and Angola fill green on their words, Portugal and Brazil with their flags; three dashed arcs join them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Arc, Map, PORTUGUESE, PORT_C, SPANISH, SPANISH_C, Word, fuse, mix, type Frame } from "./props";
import { ATL } from "./Spanish";

const SOUTH: Frame = { center: [-18, -6], scale: 380 };

const Portuguese: React.FC<SceneProps> = (p) => {
  const flag = ["Portugal", "Brazil"];
  const m = motion(p);
  const po = m.at("portuguese", 0), br = m.at("brazil", 12), pt = m.at("portugal", 24), an = m.at("angola", 34), th = m.at("three", 46);
  const when: Record<string, number> = { Brazil: br, Portugal: pt, Angola: an };
  const k = (n: string) => m.lerp([when[n]! - 2, when[n]! + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={mix(ATL, SOUTH, m.lerp([0, br + 10], [0, 1]))} colors={{ ...fuse(SPANISH, SPANISH_C, () => 0.55), ...fuse(PORTUGUESE, PORT_C, k, flag) }}>
          <Arc a={[-47, -12]} b={[-8, 39.5]} k={m.lerp([th - 2, th + 14], [0, 1])} color={PORT_C} lift={0.25} />
          <Arc a={[-8, 39.5]} b={[17.5, -12]} k={m.lerp([th + 4, th + 20], [0, 1])} color={PORT_C} lift={0.2} />
          <Arc a={[-38, -10]} b={[13.5, -11]} k={m.lerp([th + 8, th + 24], [0, 1])} color={PORT_C} lift={0.15} />
        </Map>
      </View>
      <Word x={540} y={430} text="PORTUGUESE" k={m.lerp([po, po + 14], [0, 1])} color={PORT_C} size={88} />
    </Stage>
  );
};
export default Portuguese;
