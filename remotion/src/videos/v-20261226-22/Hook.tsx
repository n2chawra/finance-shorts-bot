// Hook: "The F-fourteen Tomcat swept its own wings back." ("own" stands for the old "back" moment, "back" for "pilot")
// Frame 0 (reworked by the animator): the whole Tomcat from above and behind its right side over the open sea, its wings
// already part-way back and still sliding, a glowing protractor on the right glove whose arc grows with the sweep (the
// oddity, readable with the sound off). "Tomcat": the wings slide faster and the TOMCAT tag writes on by the nose.
// "swept": both wings swing further back in step, the arc lighting behind the wing; "own": the HANDS OFF tag lands on
// the canopy over the still crew; "back": the camera eases a little nearer the glove as the roots run deeper in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { SweepDial } from "../../three/Tomcat";
import { A, camKeys, HOOK0, IllTag, Jet, k01, pulse, SeaStage, TOMCAT, tomcatPoint, travel } from "./props";

/** The hook's sweep at frame f (frame 0 = HOOK0, already moving). */
export function hookSweep(f: number, tomcat: number, swept: number, back = swept + 14): number {
  return HOOK0.sweep + HOOK0.rate * 0.5 * f + 6 * k01(f, tomcat, 22) + 5 * k01(f, swept, 18) + 5 * k01(f, back, 22);
}

/** The protractor on the right glove: the arc from fully spread to the wing's sweep (the loop's last frame draws it too). */
export const HookDial: React.FC<{ sweep: number; lit?: number }> = ({ sweep, lit = 0.6 }) => (
  <group position={[TOMCAT.pivot[0], 0.55, TOMCAT.pivot[2]]}>
    <SweepDial r={6.4} from={20} to={68} k={Math.max(0, Math.min(1, (sweep - 20) / 48))} side={1} w={0.34} lit={lit} track />
  </group>
);

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tomcat = m.at("tomcat", 37);
  const swept = m.at("swept", 58);
  const own = m.at("own", 73);
  const back = m.at("back", 88);
  const sweep = hookSweep(f, tomcat, swept, own);
  return (
    <SeaStage f={f} s={travel(f, 0.9)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p)} seed="v2622-hook" />
      <Focus at={A.hook0!.look} range={22} />
      <Jet f={f} sweep={sweep} pitch={0.01 * Math.sin(f / 23)} hit={[tomcat, swept, own]}
        panelLit={0.18 + 0.3 * k01(f, swept, 8) * (1 - k01(f, back + 8, 14))} burn={0.2} gear={0} />
      <HookDial sweep={sweep} lit={0.55 + 0.45 * pulse(f, swept + 6, 12)} />
      <Label3D at={tomcatPoint("nose")} offset={[-3.5, 1, -3]} text="TOMCAT" sub="Grumman, US Navy" start={tomcat} end={own} px={60} color={TECH.white} dot={0.08} />
      <Label3D at={tomcatPoint("canopy")} offset={[-2.6, 1.4, -3.2]} text="HANDS OFF" sub="no lever moved" start={own + 1} px={58} color={TECH.amber} dot={0.08} />
    </SeaStage>
  );
};
export default Hook;
