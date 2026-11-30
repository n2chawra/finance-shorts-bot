// Hook: "Old motors spark as they spin. Dyson's motor never does. Here's the trick."
// Frame 0: an old brushed motor cut open, close on its copper ring, the brushes already throwing sparks. "spark":
// a bigger burst. "Dyson's": cut to a cordless stick vacuum's handle in x-ray, its brushless motor spinning cleanly
// in blue-violet light (medium). "never": a label writes on, no brushes. "trick": the camera pushes into the motor.
import React from "react";
import { Freeze } from "remotion";
import { Photo } from "../../studio/photo";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BRUSHED, BrushedMotor, BrushlessMotor, Camera3D, direct, Label3D, Stage3D, StickVac, TECH } from "../../three/index";
import { BACK, OLD_SPIN, k01 } from "./props";

export const HOOK_LOOK: [number, number, number] = [BRUSHED.commX + 0.5, 0.1, 0];
export const HOOK_DIR: [number, number, number] = [-0.35, 0.3, 0.89];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spark = m.at("spark", 18);
  const dyson = m.at("dyson's", 42);
  const never = m.at("never", 52);
  const trick = m.at("does", 60);
  const end = Math.max(m.end, trick + 20);
  const old = f < dyson;
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 3.6, to: 3.0, dur: Math.max(8, dyson), fov: 40 },
    { at: dyson, move: "cut", pos: [3.2, 5.4, 13.2], look: [2.1, 3.0, 0] },
    { at: dyson + 1, move: "push", look: [2.0, 3.1, 0], dir: [0.1, 0.15, 0.98], from: 13.0, to: 12.2, dur: Math.max(8, trick - dyson) },
    { at: trick, move: "push", look: [0, 4.6, 0], dir: [0.15, 0.25, 0.96], to: 4.4, dur: Math.max(10, end - trick) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 14, far: 36 }}
        overlay={!old ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, (f - dyson) / 6) }}>
            <g transform={`translate(560, ${470 - 20 * (1 - Math.min(1, (f - dyson) / 8))})`}>
              <Photo name="dyson" s={180} t={f / 30} />
            </g>
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v120121-hook" />
        {old ? (
          <group position={[0, 0.2, 0]}>
            <BrushedMotor spin={f * OLD_SPIN} coils={0.5} current={0.7} sparks={0.55 + 0.45 * k01(f, spark, 6) * (1 - k01(f, spark + 14, 10))} f={f} see={0.5} hot={0.5} seed="hook" />
            <Label3D at={[BRUSHED.commX, 0.9, 0]} offset={[0.2, 0.7, 0.3]} text="old motor" start={2} end={dyson} px={60} color={TECH.white} align="center" />
          </group>
        ) : (
          <StickVac see={1} glowMotor={0.8} position={[0, 4.6, 0]} rotation-y={0.25}>
            <BrushlessMotor scale={0.48} fan={false} angle={f * 0.9} blur={1} see={0} board={1} chip={0.6} coil={(i) => ((Math.floor(f * 1.5) % 6) === i ? 1 : 0.3)} />
            <Label3D at={[0, -0.3, 0.3]} offset={[-0.8, -1.2, 0.3]} text="motor" sub={f >= never ? "no brushes" : undefined} start={dyson + 4} end={end + 10} px={60} color={TECH.cyan} align="center" />
          </StickVac>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
