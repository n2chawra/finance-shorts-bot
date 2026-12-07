// "It has happened before: about {ago} million years ago, every continent was one, Pangaea." The counter spins back;
// the Americas slide east and the Atlantic closes; the counter lands on the figure; every coast of the joined land glows;
// PANGAEA writes across it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ATL, Counter, PlateMap, SEA, between } from "./props";

type Params = { fig?: { ago?: string } };

const Past: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ago = (p.beat.params as Params).fig?.ago ?? "";
  const ab = m.at("about", 20), mi = m.at("million", 40), ev = m.at("every", 62), ha = m.at("happened", 2), be = m.at("before", 12), ag = m.at("ago", 50), co = m.at("continent", 70), pg = m.at("pangaea", 84);
  const past = m.lerp([be, ag + 6], [0, 1]);
  return (
    <>
      <Stage p={p} bg={"#2f6f85"} vignette={0.4}>
        <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
          <PlateMap cam={between({ center: [-36, 28], scale: 800 }, { center: [-14, 10], scale: 520 }, m.lerp([ha, ag], [0, 1]))} s={{ past, edge: m.lerp([co, co + 10], [0, 1]) }}>
            <MapLabel at={[-12, 12]} text="PANGAEA" size={76} k={m.pop(pg)} type={m.lerp([pg, pg + 14], [0, 1])} fill="#ffd84a" />
          </PlateMap>
        </View>
        <Counter value={m.t < ab ? "TODAY" : countText(ago, m.lerp([ab, ag], [0.05, 1]))} label="MILLION YEARS AGO" k={1 - 0.12 * m.pulse(mi + 3, 6) - 0.1 * m.pulse(ev + 3, 6)} />
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Past;
