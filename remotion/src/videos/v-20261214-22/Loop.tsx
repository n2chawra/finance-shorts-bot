// Loop: "Then the arm slides back out, and the stack keeps spinning in IBM's first hard drive."
// The cabinet in its fifties computer room (medium). "arm": the fork eases back out of the stack; "back": the carriage
// glides down to the foot of its rail and settles; "stack" (the camera glides in on the spinning stack): the side
// panels close up grey again; "spinning": the speed streaks brighten on the top disk; "IBM's": the room's light warms
// up; "drive" (3/4 on the stack): the camera glides to the hook's first framing, the stack spinning as in frame 0.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, diskY, Focus, RAMAC, Stage3D } from "../../three/index";
import { ANCH, armAt, camKeys, HOT, k01, RecTag, Rig, SpeedArcs, WARM } from "./props";

type V3 = [number, number, number];
const anchors = {
  ...ANCH,
  cabinet: { look: [0.22, 0.32, 0.02] as V3, dir: [0.6, 0.24, 1] as V3, d: 3.2 },
  plate: { look: [0.12, 0.36, 0.04] as V3, dir: [0.75, 0.3, 1] as V3, d: 3.7 },
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const arm = m.at("arm", 22);
  const back = m.at("back", 44);
  const stack = m.at("stack", 78);
  const spinning = m.at("spinning", 98);
  const ibm = m.at("ibm", 116);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.2 + 0.08 * k01(x, spinning, 8);
  const down = k01(f, back, 22, Easing.out(Easing.back(0.8)));
  const light = 2.0 + 0.8 * k01(f, ibm, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.45} dof={0.5} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, anchors)} seed="v1422-loop" blur={0.4} />
        <Focus at={[0.15, 0.3, 0]} range={3} />
        <directionalLight position={[3, 6, 5]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[0.9, 1.0, 1.4]} intensity={light} color="#ffe6c2" />
        <Rig f={f} see={1 - 0.3 * k01(f, stack, 18)} spin={spin} hot={HOT} lit={1 - k01(f, back, 10)}
          armY={armAt(HOT) * (1 - down) + 0.04 * down} reach={0.35 * (1 - k01(f, arm, 14, Easing.inOut(Easing.cubic)))} armLit={1 - k01(f, back + 10, 10)} hit={[back + 22]} />
        <SpeedArcs y={diskY(RAMAC.n - 1) + RAMAC.thick / 2 + 0.002} spin={spin} k={0.7 + 0.3 * k01(f, spinning, 10)} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
