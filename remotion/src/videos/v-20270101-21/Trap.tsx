// Trap: "So the tips came down like walls, and the squeezed air stayed trapped under the wing,"
// The same head-on view. "tips": both tips swing down hard; "down": they lock; "walls" (medium): their inner faces
// light blue; "trapped" (close under the wing): the amber dots pile up between the walls and stop leaking; "wing": an
// arrow pushes up under the wing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { A, glideKeys, headAir, IllTag, k01, Sky } from "./props";

const Trap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tips = m.at("tips", 6);
  const down = m.at("down", 16);
  const walls = m.at("walls", 30);
  const squeezed = m.at("squeezed", 66);
  const trapped = m.at("trapped", 100);
  const wing = m.at("wing", 70);
  const droop = k01(f, tips, Math.max(10, down - tips + 6));
  // close on the right half from ahead, still far enough out that the camera is not inside the streaming air
  const under = { look: [-4.2, -0.9, 2.0] as [number, number, number], dir: [1, -0.05, 0.12] as [number, number, number], d: 34 };
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.0}
        plane={{ droop, shock: 0.9, shockFlare: k01(f, squeezed, 8) * (1 - 0.5 * k01(f, trapped, 14)), burn: 0.8, wallLit: k01(f, walls, 8), lift: k01(f, wing, 12) }} hit={[down, trapped]}
        air={headAir(f, { leak: 1, trap: k01(f, down - 4, 12) * 0.6 + 0.4 * k01(f, trapped, 10) })}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, { front: { ...A.front, d: 19 }, under }, m.end, 30)} seed="v0121-trap" />
        <Focus at={f < trapped ? A.front.look : under.look} range={10} />
      </Sky>
    </Freeze>
  );
};
export default Trap;
