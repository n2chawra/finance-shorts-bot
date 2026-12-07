// "And who would live there? 341.8 million people from the USA alone, before a single Canadian or Mexican joins." The
// merged continent: crowds of tiny people pop up across the USA and houses among them; a population board drops over the
// Midwest and rolls up to the figure; one tiny figure waits at the old Canadian line, then Canadians stream south and
// Mexicans stream north into the country.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Display, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Map, Merged, On, People, Sea, SEA, Tiny, US } from "./props";

type Params = { fig?: { pop?: string } };

const Pop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pop = (p.beat.params as Params).fig?.pop ?? "";
  const wh = m.at("who", 2), li = m.at("live", 12), pe = m.at("people", 30), fr = m.at("from", 40), us = m.at("usa", 50), al = m.at("alone", 60), si = m.at("single", 70), ca = m.at("canadian", 84), mx = m.at("mexican", 100);
  const f = { center: [-100 + m.lerp([wh, m.end], [2, -2]), 42] as [number, number], scale: 1050 * (1 + 0.08 * m.lerp([us, us + 14], [0, 1])) };
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.02 + m.wave(80, 0.01)}>
          <Map f={f}>
            <Sea />
            <Merged names={["Canada", US, "Mexico"]} />
            <People box={[-120, 32, -75, 46]} n={70 + Math.round(20 * m.lerp([li, li + 10], [0, 1]))} k={m.lerp([wh, wh + 30], [0, 1])} t={m.t} s={18} seed="usp" />
            <People box={[-118, 50, -70, 56]} n={14} k={m.lerp([ca, ca + 14], [0, 1])} t={m.t} s={18} seed="cap" dy={m.lerp([ca, m.end], [0, 140])} />
            <People box={[-108, 20, -95, 27]} n={14} k={m.lerp([mx, mx + 14], [0, 1])} t={m.t} s={18} seed="mxp" dy={-m.lerp([mx, m.end], [0, 140])} />
            <On at={[-100, 49.5]} draw={(x, y) => m.t > si - 4 ? <Tiny x={x} y={y + 30} s={26} c="#d9584a" t={m.t} ph={0} /> : null} />
            <On at={[-96, 41]} draw={(x, y) => <Display x={x - 270} y={y - 330} w={540} h={190} label="USA ALONE" value={countText(pop, m.lerp([fr, us + 10], [0, 1]))} k={m.pop(pe)} hit={al} />} />
          </Map>
        </View>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Pop;
