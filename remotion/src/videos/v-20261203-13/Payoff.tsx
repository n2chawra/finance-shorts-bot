// "That's {ratio} as many people as live there today, all on a few specks of coral." Close on Funafuti: the sign drops
// in with the figure; the crowd swells and spills out into the shallows as the camera pulls back; the flag pulses; the
// old crowd of a few glows small beside the new one; the camera pushes in on one crowded atoll and its coral glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { Atoll, AtollCrowd, FUNAFUTI, Map, On, Person, Pole, Sign, Surf, TUVALU, mix } from "./props";

type Params = { fig?: { ratio?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const th = m.at("that's", 2), as = m.at("as", 60), ma = m.at("many", 66), pe = m.at("people", 72), li = m.at("live", 84), to = m.at("today", 96), sp = m.at("specks", 120), co = m.at("coral", 132);
  const f = mix(mix({ center: [179.0, -8.3], scale: 16000 }, { center: [178.4, -8.2], scale: 6500 }, m.lerp([pe, li + 10], [0, 1])), { center: [179.1, -8.45], scale: 12000 }, m.lerp([sp, sp + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(60, 0.008)}>
        <Map f={f} india="#f6a04d">
          {TUVALU.map((pt, i) => <On key={i} at={pt} draw={(x, y) => <g>
            <Surf x={x} y={y} r={150} k={1} t={m.t + i * 5} />
            <Atoll x={x} y={y} s={95} k={1} t={m.t} glow={i === 0 ? m.pulse(co, 14) + 0.3 : 0.2} />
            <AtollCrowd x={x} y={y} s={95} n={40} k={1} t={m.t} seed={`pay${i}`} spill={0.3 + m.lerp([ma, ma + 20], [0, 0.9]) + 0.1 * m.pulse(as, 10)} />
          </g>} />)}
          <On at={FUNAFUTI} draw={(x, y) => <g>
            <Pole x={x + 120} y={y - 90} flag="Tuvalu" k={1} t={m.t} s={1.5 + 0.25 * m.pulse(li, 10)} />
            <g opacity={m.lerp([to - 4, to + 8], [0, 1])}>
              <Glow x={x - 150} y={y - 150} r={90} color="#ffe08a" o={0.7} />
              {[0, 1, 2].map((i) => <Person key={i} x={x - 180 + i * 30} y={y - 130} s={36} c="#f2b134" />)}
            </g>
          </g>} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={400} label="TIMES TODAY'S PEOPLE" value={m.t >= th + 8 ? ratio : ""} k={m.pop(th, 12)} pulse={m.pulse(as, 10) + m.pulse(to, 10)} w={620} />
      </svg>
    </Stage>
  );
};
export default Payoff;
