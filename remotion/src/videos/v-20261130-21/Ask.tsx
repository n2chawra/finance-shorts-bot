// Ask: "So what holds it up?"
// Low beside the racing train, the guideway's near wall cut away, the glowing gap under it (close);
// "holds": a white ring pulses out across the empty gap; "up": the camera rises to a medium shot of the
// train in its guideway and the gap's label writes on.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, cue, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { NightSky } from "../../three/index";
import { camAt, CYAN, NIGHT, NIGHT_FOG, q, Run } from "./Parts";
import { HOOK_SPEED, step } from "./Hook";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const holds = m.at("holds", 10);
  const up = m.at("up", 22);
  const nx = 40 + HOOK_SPEED * f;
  const c = camAt(f, [
    { at: 0, pos: [nx + 1.2, 0.5, 2.6], look: [nx - 2.6, 0.25, 0], fov: 38 },
    { at: up, blend: 18, pos: [nx + 1.6, 3.2, 2.6], look: [nx - 3.4, 0.45, 0], fov: 36 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const ring = cue(f, holds, 18, Easing.out(Easing.cubic));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} fog={NIGHT_FOG} light={0.55} bloom={1.2} dof={0} blur={1} shadowBox={8}>
        <Camera3D keys={keys} seed="v3021-ask" />
        <NightSky cx={nx} f={f} />
        <Run nx={nx} lift={1} gear={0} centre={step(nx)} gap={1.2} open lev={(x) => (x < nx - 1 && x > nx - 12 ? 0.6 : 0.1)} />
        {f >= holds && ring < 1 && (
          <mesh position={[nx - 1.6, 0.2, 0]} rotation-y={Math.PI / 2} scale={0.2 + 0.6 * ring} material={glow(TECH.white, q(1 - ring))}>
            <torusGeometry args={[0.35, 0.02, 8, 40]} />
          </mesh>
        )}
        {f >= up && <Label3D at={[nx - 3, 0.2, 0.45]} offset={[0.4, 1.3, 0.5]} text="air gap" start={up + 2} px={52} color={CYAN} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Ask;
