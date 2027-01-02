// Power: "and gave it about {fact7} horsepower, as much as either giant engine."
// A slow push on the spinning rotor: "horsepower": the figure counts up over the turbine; "either" (flash, cut): both
// engines from above, pumping side by side; "giant": the starboard engine's cylinders light in turn as the camera
// glides down to it.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, TITANIC } from "../../three/index";
import { A, Flash, IllTag, k01, Room, TURB_AT, poseAt } from "./props";

type Params = { fig?: { hp?: string } };

const Power: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const gave = m.at("gave", 4);
  const hp = m.at("horsepower", 30);
  const either = m.at("either", 56);
  const giant = m.at("giant", 80);
  const litAt = (n: number) => 0.6 * k01(f, giant + n * 5, 6);
  return (
    <Freeze frame={f}>
      <Room f={f} hit={[gave, hp, giant]} crank={f * 0.09} fire={0.5} bulkhead={1} exhaust={0.4}
        turbine={{ open: 1, spin: f * 0.16, rings: 1, blur: 0.8, shaftLit: 1, lit: 0.4 * k01(f, gave, 10) * (f < either ? 1 : 0), hit: [gave, hp] }}
        starboard={{ lit: [litAt(0), litAt(1), litAt(2), litAt(3)], puff: 0.6, hit: [giant] }} port={{ puff: 0.6 }}
        overlay={<><IllTag /><Flash f={f} at={either} /></>}>
        <Camera3D keys={[
          { f: 0, ...poseAt(A.plate, 1.15), fov: 40 },
          { f: either - 1, ...poseAt(A.plate, 0.95), fov: 40, ease: Easing.inOut(Easing.sin) },
          { f: either, ...poseAt(A.both, 1.7), fov: 40, cut: true },
          { f: Math.max(either + 4, giant - 2), ...poseAt(A.both, 1.6), fov: 40 },
          { f: Math.min(m.end - 2, giant + 30), ...poseAt(A.engine, 1.05), fov: 40, ease: Easing.inOut(Easing.sin) },
        ]} seed="v0221-power" />
        <Focus at={f < either ? A.plate.look : A.engine.look} range={16} />
        {fig.hp && f < either + 4 && <FigLabel3D fig={fig.hp} caption="HORSEPOWER" at={[TURB_AT[0] + 0.5, TURB_AT[1] + 3.2, 1.2]} start={hp - 4} count={16} px={110} color={TECH.amber} />}
      </Room>
    </Freeze>
  );
};
export default Power;
