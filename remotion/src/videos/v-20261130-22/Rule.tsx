// Rule: "And the rule is still Faraday's: move copper through a magnetic field, and electricity flows."
// A dark stage: Faraday's disc on the left, a cut-open generator on the right (medium). "rule": they appear side by
// side; "still": both spin together; "move" (close): push in on the disc's copper crossing the field lines;
// "copper": its copper glows, the generator's coils too; "magnetic": the field lines light on both; "electricity":
// current pours out of both along wires; "flows" (wide): pull back, both glowing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GeneratorCut, GlowLine, Stage3D, TECH } from "../../three/index";
import { Bench, camAt, CY, k01, LIFT, PoleField, POLE_X } from "./Parts";

const DARK = { top: "#191426", bottom: "#040307", glow: "rgba(255,170,90,0.12)" };

const Rule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rule = m.at("rule", 2);
  const still = m.at("still", 14);
  const move = m.at("move", 30);
  const copper = m.at("copper", 38);
  const magnetic = m.at("magnetic", 46);
  const electricity = m.at("electricity", 56);
  const flows = m.at("flows", 66);
  const sp = k01(f, still, 12);
  const c = camAt(f, [
    { at: 0, pos: [1.2, 2.8, 8.4], look: [0.6, 2.4, -0.5], fov: 42 },
    { at: move, pos: [1.0, 2.8, 7.2], look: [0.6, 2.5, -0.8], fov: 40 },
    { at: flows, pos: [1.4, 3.0, 9.4], look: [0.6, 2.4, -0.5], fov: 42, blend: 20 },
  ]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const glowK = k01(f, copper, 10);
  const out = k01(f, electricity, 14);
  const appear = k01(f, rule, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DARK} floor="reflect" bloom={1.2} dof={0} blur={0.6} shadowBox={6}>
        <Camera3D keys={keys} seed="v3022-rule" />
        <group scale={Math.max(0.01, appear)}>
          <Bench angle={-f * 0.2 * sp} rim={0.3 + 0.6 * glowK} poles={0.4 + 0.6 * k01(f, magnetic, 8)} contacts={out} f={f} candles={false} />
          <PoleField k={k01(f, magnetic, 10)} f={f} />
          <GlowLine points={[[0.2, LIFT - 0.02, 0.1], [0.6, 0.05, 0.9], [1.6, 0.05, 1.2]]} color={TECH.amber} width={5} k={out} dashed dash={0.15} gap={0.08} flow={f * 0.03} />
        </group>
        <group position={[0.6, 4.2, -2.2]} scale={0.6 * Math.max(0.01, k01(f, rule + 4, 10))} rotation-y={-0.35}>
          <GeneratorCut r={2} length={3} angle={-f * 0.08 * sp} open={1} coil={(i) => 0.15 + 0.85 * glowK * (0.5 + 0.5 * Math.sin(i - f * 0.3))} poleGlow={0.4 + 0.6 * k01(f, magnetic, 8)} />
        </group>
        <GlowLine points={[[1.9, 3.6, -1.6], [2.6, 2.6, -1.0], [3.2, 1.2, -0.4]]} color={TECH.amber} width={5} k={out} dashed dash={0.15} gap={0.08} flow={f * 0.03} />
      </Stage3D>
    </Freeze>
  );
};
export default Rule;
