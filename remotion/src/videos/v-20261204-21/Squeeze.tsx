// Squeeze: "Rows of spinning blades squeeze the air, and by the fire it is at {fact5} times its pressure."
// Inside the core's front, the compressor rows (medium). "rows": they light; "spinning": they spin up; "squeeze"
// (close): the core's air dots bunch tighter at each smaller row; "fire": the dots reach the glowing ring behind the
// rows; "pressure" (medium): a pressure tag counts up to the figure.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, EngineAir, FAN, FigLabel3D, glow, Label3D, Stage3D, TECH, coreR } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing, SOURCE, SourcePill } from "./props";

type Params = { fig?: { ratio?: string } };

const Squeeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const rows = m.at("rows", 2);
  const spinning = m.at("spinning", 10);
  const squeeze = m.at("squeeze", 22);
  const airW = m.at("air", 30);
  const fire = m.at("fire", 40);
  const times = m.at("times", 60);
  const pressure = m.at("pressure", 70);
  const end = Math.max(m.end, pressure + 24);
  const fast = k01(f, spinning, 12);
  const spin = f * 0.05 + fast * (f - spinning) * 0.12;
  const ring = k01(f, fire, 8);
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.0, EY, 0], dir: [0.35, 0.3, 0.89], from: 4.6, to: 4.2, dur: Math.max(10, squeeze), fov: 42 },
    { at: squeeze, move: "push", look: [1.15, EY, 0], dir: [0.3, 0.25, 0.92], to: 2.9, dur: Math.max(12, pressure - squeeze) },
    { at: pressure, move: "pullback", look: [1.3, EY + 0.3, 0], dir: [0.3, 0.3, 0.9], to: 4.4, dur: Math.max(12, end - pressure) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={10} fog={FOG}
        overlay={f >= pressure ? <SourcePill text={SOURCE} /> : null}>
        <Camera3D keys={keys} seed="v120421-squeeze" />
        <Apron f={f} seed="squeeze" />
        <OnWing spin={spin} open={1} openCore={1} squeeze={k01(f, rows, 10)} f={f} hit={[squeeze, fire, times]} wing={false} />
        <group position={[0, EY, 0]}>
          <EngineAir f={f} speed={0.02 + 0.03 * fast} n={420} bypass={false} core x0={-0.6} x1={FAN.combX[0]} k={0.4 * k01(f, squeeze - 10, 12) + 0.6 * k01(f, airW, 10)} hot={0} seed="sq" size={0.045} />
          {ring > 0.05 && (
            <mesh position={[FAN.combX[0], 0, 0]} rotation-y={Math.PI / 2} material={glow("#ff8a2a", Math.round(ring * 8) / 10)}>
              <torusGeometry args={[coreR(FAN.combX[0]) * 0.75, 0.03, 8, 40]} />
            </mesh>
          )}
        </group>
        <Label3D at={[0.9, EY + 0.35, 0]} offset={[-0.4, 0.9, 0.3]} text="compressor" start={rows + 4} end={pressure} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[FAN.combX[0], EY + 0.3, 0.1]} offset={[0.5, -0.9, 0.3]} text="to the fire" start={fire + 2} px={54} color={TECH.amber} align="center" />
        {f >= times - 2 && <FigLabel3D fig={fig.ratio ?? ""} caption="times the pressure" at={[1.4, EY + 1.1, 0.2]} start={times} count={Math.max(10, pressure - times + 8)} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Squeeze;
