// Hook: "Thought experiment: what if the Soviet Union never broke up?" From frame 0 the fifteen former republics are
// already one red country across the polar map, the Soviet flag waving at Moscow, the camera already drifting in.
// "thought": a THOUGHT EXPERIMENT sign drops in at the top and rocks; "Soviet": a gold line runs round the whole red
// land; "never": the camera pushes in toward the west; "broke": the red land cracks into its fifteen pieces, which jump
// apart with a flash, hang there, then slam back together into one (the "never").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Sign, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MOSCOW, On, PMap, SEA, Shards, Soviet, WEST, WHOLE, camMix } from "./props";

export const HOOK_END = 0.6;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("thought", 15), so = m.at("soviet", 61), ne = m.at("never", 84), br = m.at("broken", 91);
  const drift = m.lerp([0, ne - 2], [0, 0.12], (x) => x);
  const cam = camMix(WHOLE, WEST, drift + m.lerp([ne - 2, ne + 20], [0, HOOK_END - 0.12]));
  // broke: out fast with a kick, hang, then back hard
  const outK = m.lerp([br, br + 7], [0, 1]);
  const back = m.lerp([br + 20, br + 27], [0, 1], (x) => x * x);
  const apart = 0.16 * outK * (1 - back);
  const broken = apart > 0.002;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01) + 0.015 * m.pulse(br + 30, 10)}>
        <PMap cam={cam}>
          <Soviet red={1} redO={broken ? 0 : 1} trace={broken ? 0 : m.lerp([2, 40], [0, 1])} hit={m.t < br ? so : br + 27} />
          {broken ? <Shards apart={apart} /> : null}
          <On at={MOSCOW} draw={(x, y) => (
            <g transform={`translate(${x} ${y})`}>
              <line x1={0} y1={0} x2={0} y2={-260} stroke="#1d1a2b" strokeWidth={12} strokeLinecap="round" />
              <g transform={`translate(4 -256) skewY(${Math.sin(m.t / 9) * 5})`}><FlagArt name="Soviet Union" x={0} y={0} w={230} h={153} /></g>
              <circle cx={0} cy={-260} r={11} fill="#f2b134" stroke="#1d1a2b" strokeWidth={4} />
            </g>
          )} />
        </PMap>
        <Sign x={540} y={430} text="THOUGHT EXPERIMENT" size={58} k={m.pop(th)} hit={ne} />
      </View>
      <Flash k={m.pulse(br + 1, 4) * 0.3 + m.pulse(br + 27, 4) * 0.25} />
    </Stage>
  );
};
export default Hook;
