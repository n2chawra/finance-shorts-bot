// Hook: "Why does Tesla use thousands of small cans?"
// Frame 0: an electric car's x-ray body on the dark stage, its floor pack already lighting row by row (medium).
// "thousands" (close): the whole pack lit and rising out of the floor, its label; "small": one can rises toward us;
// "cans" (medium): it turns to face us.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Cell, direct, EVChassis, Label3D, Stage3D, TECH } from "../../three/index";
import { FOG, k01, STUDIO, Lab } from "./props";

export const HOOK_LOOK: [number, number, number] = [0, 0.9, 0];
export const HOOK_DIR: [number, number, number] = [0.55, 0.5, 0.67];
const COLS = 18;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thousands = m.at("thousands", 30);
  const cans = thousands;
  const floor = cans + 8;
  const why = m.at("small", 52);
  const big = m.at("cans", 64);
  const end = Math.max(m.end, big + 20);
  const rows = (i: number) => (f - (i % COLS) * 1.5 + 30 > 0 ? 1 : 0.2);
  const lit = (i: number) => (f >= thousands ? 1 : rows(i) * (i % COLS < (f + 30) / 2.4 ? 1 : 0));
  const lift = 0.5 * k01(f, cans, 16);
  const rise = k01(f, why, 18);
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 7.4, to: 6.8, dur: Math.max(10, floor), fov: 40 },
    { at: floor, move: "push", look: [0, 1.0, 0], dir: [0.4, 0.75, 0.52], to: 4.6, dur: Math.max(10, why - floor) },
    { at: why, move: "push", look: [0.6, 1.9, 0.4], dir: [0.45, 0.35, 0.82], to: 5.2, dur: Math.max(12, end - why) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v120324-hook" />
        <Lab f={f} seed="hook" />
        <EVChassis see={1 - 0.6 * k01(f, cans, 14)} lit={lit} lift={lift} spin={f * 0.02} />
        {/* the one can that rises out of the pack and turns to face us */}
        {f >= why - 2 && (
          <group position={[0.6, 0.9 + 0.8 * rise, 0.4]} rotation-y={1.2 * (1 - k01(f, big, 16))} scale={0.15 + 0.55 * rise}>
            <Cell band={TECH.cyan} />
          </group>
        )}
        <Label3D at={[0, 1.1, 0]} offset={[-0.4, 1.1, 0.4]} text="Tesla" sub="battery pack" start={-20} end={thousands} px={62} color={TECH.white} align="center" />
        <Label3D at={[-0.8, 0.9, 0.3]} offset={[-0.3, 0.9, 0.5]} text="thousands of cells" start={thousands} end={why} px={58} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
