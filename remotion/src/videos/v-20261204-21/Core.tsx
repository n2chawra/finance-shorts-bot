// Core: "Something has to turn it. Hidden behind sits a smaller jet engine: the core."
// The engine side-on (medium). "something": the fan turns lazily; "turn": a curved arrow circles the hub; "hidden": the
// near half of the cowling slides away; "behind": the camera glides past the fan; "smaller": the core's casing lights;
// "core" (close): the core opens and is labelled.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, coreR, direct, FAN, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";
import { SIDE } from "./Fling";

const Core: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const turn = m.at("turn", 10);
  const hidden = m.at("hidden", 26);
  const behind = m.at("behind", 34);
  const smaller = m.at("smaller", 44);
  const core = m.at("core", 60);
  const end = Math.max(m.end, core + 24);
  const open = k01(f, hidden, 16);
  const arc = k01(f, turn, 12) * (1 - k01(f, hidden + 6, 8));
  const ring = k01(f, smaller, 8);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.8, EY, 0], dir: SIDE, from: 8.6, to: 8.0, dur: Math.max(10, behind), fov: 42 },
    { at: behind, move: "push", look: [1.6, EY, 0], dir: [0.3, 0.35, 0.89], to: 7.6, dur: Math.max(10, core - behind) },
    { at: core, move: "push", look: [1.8, EY, 0], dir: [0.25, 0.3, 0.92], to: 5.6, dur: Math.max(14, end - core) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={12} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-core" />
        <Apron f={f} seed="core" />
        <OnWing spin={f * 0.04} open={open} openCore={k01(f, core, 14)} squeeze={0.3 * k01(f, core, 14)} f={f} hit={[turn, core]} wing={false} />
        {arc > 0.05 && (
          <mesh position={[-0.55, EY, 0]} rotation-y={Math.PI / 2} rotation-z={f * 0.08} material={glow(TECH.amber, 0.9)}>
            <torusGeometry args={[0.45, 0.035, 8, 40, Math.PI * 1.5 * arc]} />
          </mesh>
        )}
        {ring > 0.05 && Array.from({ length: 3 }, (_, i) => {
          const x = FAN.coreX0 + i * 1.3;
          return (
            <mesh key={i} position={[x, EY, 0]} rotation-y={Math.PI / 2} material={glow(TECH.cyan, Math.round(ring * 9) / 10)}>
              <torusGeometry args={[coreR(x) * 1.02, 0.025, 8, 48]} />
            </mesh>
          );
        })}
        <Label3D at={[2.2, EY + coreR(2.2), 0]} offset={[0.2, 1.4, 0.3]} text="the core" sub="a small jet engine" start={core + 4} px={62} color={TECH.cyan} align="center" />
        <Label3D at={[0.05, EY + 0.9, 0]} offset={[-0.5, 1.0, 0]} text="fan" start={2} end={hidden} px={58} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Core;
