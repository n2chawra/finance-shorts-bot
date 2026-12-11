// Hook: "How did Figure's robot hit a target this small?"
// The welding cell, medium on the humanoid's hands over the fixture. "Figure's": the visor lights as the head tips
// down; "robot": the hands lower the part a little; "BMW": the cell light; "line": a body glides past behind;
// "target" (close on the plate): an amber outline draws on; "fingernail": it tightens in under the part.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Stage3D } from "../../three/index";
import { Cell, glide, HOVER_Y, k01, Loader, Punch, S, WeldFixture, RecTag } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = m.at("figures", 4);
  const robot = m.at("robot", 14);
  const hit = m.at("hit", 30);
  const target = m.at("target", 50);
  const nail = m.at("small", 70);
  const y = HOVER_Y + 0.14 - 0.14 * k01(f, robot, 18);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<RecTag />}>
        {/* the whole humanoid, its part and the fixture from frame 0; one eased push down onto the plate on "target" */}
        <Camera3D keys={glide([
          { at: 0, look: [0, 1.15, 0.25], dir: [0.3, 0.3, -1], d: 4.5 },
          { at: target - 4, look: [0, 0.99, 0.12], dir: [0.22, 0.85, -1], d: 3.5, dur: 34 },
        ])} seed="v1121-hook" />
        <Focus at={[0, 1.0, 0.2]} range={1.8} />
        <Cell f={f} cellLight={k01(f, hit, 10)} lineZ={3.6} lineShift={0.6 + 1.6 * k01(f, hit, 40, (x) => 1 - Math.pow(1 - x, 3))} />
        <Punch f={f} hit={[target, nail]} at={[0, 0.92, 0]}><WeldFixture showPins={false} showClamps={false} target={k01(f, target, 14)} tighten={k01(f, nail, 18, (x) => 1 - Math.pow(1 - x, 3))} targetWidth={0.03} /></Punch>
        <Punch f={f} hit={robot} at={[0, y, 0]} amount={0.04}><Loader c={[0, y, S[2]]} visor={k01(f, fig, 8)} look={0.15 + 0.3 * k01(f, fig, 12)} crouch={k01(f, robot, 14)} /></Punch>
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
