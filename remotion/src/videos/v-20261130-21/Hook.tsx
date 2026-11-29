// Hook: "Japan's maglev train flies with nothing touching its track."
// Frame 0: the white maglev races toward the camera through its lit U-shaped guideway at night (wide);
// "maglev": its label writes on the nose; "flies": speed streaks run along the wall tops; "nothing": the
// glowing gap of air under it brightens; "touching": the wall coils beside it glow; the camera drifts in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { NightSky } from "../../three/index";
import { camAt, CYAN, HOOK_LOOK, HOOK_POS, k01, NIGHT, NIGHT_FOG, q, Run } from "./Parts";

export const HOOK_SPEED = 0.3; // world units a frame
export const hookNose = (f: number) => -6 + HOOK_SPEED * f;
/** the guideway re-centred in whole coil steps so the coils stay put in the world */
export const step = (x: number) => Math.round(x / 4.2) * 4.2;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const maglev = m.at("maglev", 8);
  const flies = m.at("flies", 22);
  const nothing = m.at("nothing", 40);
  const touching = m.at("touching", 50);
  const nx = hookNose(f);
  const drift = k01(f, 0, Math.max(30, m.end));
  const c = camAt(f, [
    { at: 0, pos: [nx + HOOK_POS[0] - 0.8 * drift, HOOK_POS[1] - 0.3 * drift, HOOK_POS[2] - 0.6 * drift], look: [nx + HOOK_LOOK[0], HOOK_LOOK[1], HOOK_LOOK[2]], fov: 38 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const streak = k01(f, flies, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} fog={NIGHT_FOG} light={0.55} bloom={1.2} dof={0} blur={1} shadowBox={8}>
        <Camera3D keys={keys} seed="v3021-hook" />
        <NightSky cx={nx} f={f} />
        <Run nx={nx} lift={1} gear={0} centre={step(nx)} gap={0.6 + 0.6 * k01(f, nothing, 8)} lev={(x) => (x < nx - 1 && x > nx - 12 ? 0.25 + 0.65 * k01(f, touching, 8) : 0.1)} />
        {/* speed streaks along the wall tops */}
        {streak > 0 && Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[nx - 2 - i * 2.3, 1.12, (i % 2 ? 1 : -1) * 1.0]} material={glow(CYAN, q(0.5 * streak))}>
            <boxGeometry args={[1.6, 0.02, 0.02]} />
          </mesh>
        ))}
        {f >= maglev && <Label3D at={[nx - 0.8, 0.9, 0]} offset={[0.2, 0.8, 0]} text="SCMaglev" start={maglev} px={56} color={TECH.white} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
