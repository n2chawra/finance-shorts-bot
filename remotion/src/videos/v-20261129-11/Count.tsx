// "The world has {fact1} countries with no coast at all." The whole world map; the landlocked countries light one
// after another while a counter sign counts them; on "all" the camera pushes in and they pulse.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Signpost } from "./props";
import { World } from "./World";

type Params = { fig?: { count?: string } };

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const wo = m.at("world", 2), cn = m.at("countries", 14), co = m.at("coast", 28), al = m.at("all", 40);
  const scale = m.lerp([wo, wo + 26], [260, 320]) + m.lerp([al, al + 20], [0, 20]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <World t={m.t} center={[20, 12]} scale={scale} lit={m.lerp([cn, cn + 26], [0, 1])} pulse={m.pulse(al + 6, 10)} />
      </View>
      <Signpost x={540} y={760} w={560} text={`${countText(fig.count ?? "", m.lerp([co, co + 20], [0, 1]))} NO COAST`} size={60} k={m.pop(co - 4, 11)} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Count;
