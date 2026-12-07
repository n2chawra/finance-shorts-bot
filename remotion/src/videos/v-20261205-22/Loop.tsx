// Loop: "Tip the plate or lift it: which would you try first?"
// Back over the dark field, the helicopter hovering (wide). "Stick": a warm glow in the cockpit; "lever": it glows
// again; "grab" (medium): the camera glides in; "first": it settles on the hook's opening framing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Stage3D } from "../../three/index";
import { BACK, Field, FOG, Heli, HOVER, k01 } from "./props";
import { OPEN_DIR, OPEN_FROM, OPEN_LOOK } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stick = m.at("tip", 2);
  const lever = m.at("lift", 18);
  const grab = m.at("try", 36);
  const first = m.at("first", 50);
  const end = Math.max(m.end, first + 10);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, 1.6, 0], dir: OPEN_DIR, from: 3.8, to: 3.5, dur: Math.max(8, grab), fov: 40 },
    { at: grab, move: "push", look: OPEN_LOOK, dir: OPEN_DIR, from: 3.5, to: OPEN_FROM - 0.15, dur: Math.max(10, end - grab) },
  ]);
  const cab = Math.max(k01(f, stick, 6) * (1 - k01(f, lever - 4, 6)), k01(f, lever, 6) * (1 - k01(f, grab, 10)));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-loop" />
        <Field f={f} />
        <Heli f={f} hit={[stick, lever, first]} ring={0.4} pitch={0.06 * Math.sin(Math.min(1, Math.max(0, (f - stick) / 20)) * Math.PI)} y={1.6 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - lever) / 20)) * Math.PI)} />
        {cab > 0.05 && (
          <mesh position={[0.75, HOVER[1] + 0.05, 0.2]} material={glow("#ffb340", Math.round(cab * 10) / 10)}><sphereGeometry args={[0.09, 12, 10]} /></mesh>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
