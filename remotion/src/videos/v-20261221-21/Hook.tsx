// Hook: "The Blackbird's engine barely pushes. So what does?"
// Frame 0: close on the Blackbird's near engine pod, cut open, the cone at its mouth already sliding back and air dots
// streaming in around it. "engine": the camera glides back to the whole black jet over the dusk clouds; "barely": the
// thrust bar over the pod drains to its small engine slice and a big "?" lands over the empty rest; "pushes": the air streams in;
// "what" (close): back in on the sliding cone as the air splits round the dark core and the afterburner flares.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, ThrustBar3D } from "../../three/index";
import { glideKeys, HERO, IllTag, k01, podAt, Sky, WHOLE } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("engine", 14);
  const barely = m.at("barely", 26);
  const pushes = m.at("pushes", 34);
  const what = m.at("what", 50);
  const top = what;
  const spike = 0.3 + 0.2 * k01(f, 0, Math.max(30, m.end));
  const bar = podAt(3.0);
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[engine, pushes, what]} pitch={0.02 + 0.01 * Math.sin(f / 15)} speed={1.1}
        plane={{ cut: 1, spike, burn: 0.45 + 0.5 * k01(f, top, 10), air: 1, airProps: { slow: 0.6, hot: 1, bypass: 0.35 + 0.4 * k01(f, what, 14) }, pod: { spikeLit: 0.5 + 0.4 * k01(f, 0, 10), dim: 0.4 * k01(f, what, 12), tubes: 0.6 * k01(f, what, 12) } }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, { mouth: HERO, plane: WHOLE }, m.end, 30)} seed="v2121-hook" />
        <Focus at={f < engine || f > top ? HERO.look : WHOLE.look} range={10} />
        {/* the thrust gauge stands above the near pod, facing the camera: full, then draining to the engine's sliver */}
        <group position={[bar[0] + 0.6, 2.2, bar[2] + 0.6]} rotation-y={0.75} rotation-x={-0.35}>
          <group scale={1.6 * k01(f, engine, 14) * (1 - k01(f, what - 2, 12))}>
            <ThrustBar3D soft fill={k01(f, engine + 4, 10)} drain={k01(f, barely, 18)} share={0.2} lit={k01(f, barely + 12, 6)} f={f} />
          </group>
        </group>
        <Label3D at={[bar[0] + 0.6 + 0.6, 2.9, bar[2] + 0.6 - 0.55]} offset={[0, 0.5, 0]} text="?" start={barely + 10} end={what + 12} px={130} color={TECH.amber} />
        <Label3D at={[5.2, 0.3, 0]} offset={[0.3, 1.0, 0.6]} text="BLACKBIRD" start={engine} end={top} px={64} color={TECH.white} />
      </Sky>
    </Freeze>
  );
};
export default Hook;
