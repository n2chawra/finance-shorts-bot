// "Its red covered about {fact1}, with land on every inhabited continent." The camera carries on from where the hook
// left it, easing out to the whole world in one move as the red keeps spreading from Britain. "Its": the red races on
// across the oceans; "red": it reaches India and Africa; "covered": an area sign drops onto the top of the map and its count
// is the red's spread (full as "kilometres" ends); "land": it reaches Australia and New Zealand; "continent": a pin drops on each continent's red land,
// one after another, and the empire's edge pulses.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { EMap, Empire, HOOK_END, HOOK_SPREAD, On, SEA, UK, WORLD, camMix } from "./props";

type Params = { fig?: { area?: string } };
const PINS: [number, number][] = [[-100, 58], [8, 9], [78, 22], [134, -25], [-58, -51]];
const WIDE = { center: WORLD.center, scale: WORLD.scale * 1.12 };

const Red: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const area = (p.beat.params as Params).fig?.area ?? "";
  const it = m.at("its", 11), re = m.at("red", 16), co = m.at("covered", 23), la = m.at("land", 104), cn = m.at("continent", 138);
    const cam = camMix(HOOK_END, WIDE, m.lerp([0, co + 30], [0, 1]));
  // the red and the figure grow together: the sign's count IS the red's spread, full as "kilometres" ends
  const grow = m.lerp([it, co + 62], [0, 1], (x) => x * (2 - x));
  const spread = HOOK_SPREAD + (1 - HOOK_SPREAD) * grow;
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.03 + m.lerp([co, m.end], [0, 0.04]) + 0.02 * m.pulse(cn + 2, 8)}>
          <EMap cam={cam} colors={{ [UK]: { fill: "#2d4f9e", k: 1, flag: "United Kingdom" } }}>
            <Empire k={spread} except={[UK]} hit={cn} />
            {PINS.map((pt, i) => <MapPin key={i} at={pt} r={44} k={m.pop(cn + i * 4)} hit={cn + i * 4 + 8} />)}
          </EMap>
          <Sign x={540} y={700} pole={130} h={140} text={countText(area, m.lerp([co, 66], [0.05, 1]))} size={76} k={m.pop(co)} hit={66} />
        </View>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Red;
