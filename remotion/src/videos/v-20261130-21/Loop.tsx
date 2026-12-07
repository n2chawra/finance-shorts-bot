// Loop: "Coils that lift it, coils that pull it, and that's how" (into the hook's first line).
// Back in the night guideway, low ahead of the nose (close): "lift": the coils under the train glow and the
// gap shines; "pull" (medium): the wall coils flash in a running band; "how" (wide): the camera rises to
// the hook's first framing, the train racing toward it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, MAGLEV, Stage3D } from "../../three/index";
import { NightSky } from "../../three/index";
import { camAt, HOOK_LOOK, HOOK_POS, k01, NIGHT, NIGHT_FOG, Run } from "./Parts";
import { HOOK_SPEED, step } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const liftW = m.at("lift", 4);
  const pull = m.at("pull", 24);
  const how = m.at("how", 44);
  const end = Math.max(m.end, how + 16);
  // the train arrives at the hook's starting point on the last frame
  const nx = -6 + HOOK_SPEED * (f - end);
  const c = camAt(f, [
    { at: 0, pos: [nx + 1.2, 1.6, 2.4], look: [nx - 2.6, 0.3, 0], fov: 38 },
    { at: pull, pos: [nx + 1.6, 3.0, 2.6], look: [nx - 3.2, 0.45, 0], fov: 36 },
    { at: how, blend: Math.max(8, end - how), pos: [nx + HOOK_POS[0], HOOK_POS[1], HOOK_POS[2]], look: [nx + HOOK_LOOK[0], HOOK_LOOK[1], HOOK_LOOK[2]], fov: 38 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const lev = 0.3 + 0.7 * k01(f, liftW, 8);
  const band = k01(f, pull, 8);
  const pole = (x: number) => (Math.sin((x - nx) * Math.PI / MAGLEV.spacing + f * 0.2) >= 0 ? 1 : -1) * (0.15 + 0.6 * band * Math.exp(-(((x - nx + 4) / 3) ** 2)));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} fog={NIGHT_FOG} light={0.55} bloom={1.2} dof={0} blur={1} shadowBox={8}>
        <Camera3D keys={keys} seed="v3021-loop" />
        <NightSky cx={nx} f={f} />
        <Run nx={nx} lift={1} gear={0} centre={step(nx)} gap={0.6 + 0.4 * lev} lev={(x) => (x < nx - 1 && x > nx - 12 ? lev : 0.1)} pole={pole} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
