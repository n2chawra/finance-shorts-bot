// "Take everyone on Earth, all {world} people, and share them out evenly." The map pulls back from India and Tuvalu to
// the whole world; people light up on every continent; the sign drops in with the figure; streams of people start to
// swirl from country to country; every crowd pulses together on "evenly".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { MapRoute } from "../../flat/map";
import { BOTH, Crowd, INDIA_PEOPLE, Map, Sign, WORLD, WORLD_PEOPLE, mix, type LL } from "./props";

type Params = { fig?: { world?: string } };

export const STREAMS: LL[][] = [
  [[78, 22], [40, 30], [10, 48]], [[78, 22], [105, 30], [120, 38]], [[115, 30], [140, 0], [135, -25]], [[10, 48], [30, 20], [20, 0]],
  [[100, 50], [80, 40], [60, 50]], [[20, 8], [50, 25], [78, 22]], [[105, 10], [80, -10], [40, -5]], [[120, 38], [150, 10], [178, -8]],
];

const Everyone: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const world = (p.beat.params as Params).fig?.world ?? "";
  const ta = m.at("take", 2), ev = m.at("everyone", 10), ea = m.at("earth", 22), al = m.at("all", 30), pe = m.at("people", 60), sh = m.at("share", 70), en = m.at("evenly", 84);
  const f = mix(BOTH, WORLD, m.lerp([ta, ta + 30], [0, 1]));
  const ps = 15 + m.pulse(en, 10) * 3 + m.pulse(pe, 10) * 2;
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([0, m.end], [0, 0.04]) + m.wave(80, 0.006)}>
        <Map f={f} india="#f6a04d">
          <Crowd pts={INDIA_PEOPLE.slice(0, 90)} s={ps} t={m.t} />
          <Crowd pts={WORLD_PEOPLE} s={ps} t={m.t} k={m.lerp([ev, ev + 20], [0, 1])} />
          {STREAMS.map((v, i) => <MapRoute key={i} via={v} k={m.lerp([sh + i * 3, sh + 26 + i * 3], [0, 1])} color={i % 2 ? "#fff3b0" : "#ffffff"} width={6} />)}
          <g opacity={m.lerp([ea, ea + 6], [0, 0.6]) * (1 - m.lerp([al, al + 20], [0, 1]))}>
            <circle cx={540} cy={960} r={200 + (m.t - ea) * 12} fill="none" stroke="#e8f4f2" strokeWidth={6} />
          </g>
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={470} label="PEOPLE ON EARTH" value={countText(world, m.lerp([al, al + 22], [0.6, 1]))} k={m.pop(al, 12)} pulse={m.pulse(pe, 10) + m.pulse(en, 10)} w={560} />
      </svg>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Everyone;
