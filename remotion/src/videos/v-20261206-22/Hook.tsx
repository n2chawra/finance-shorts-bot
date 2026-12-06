// Hook: "This Mazda race engine has no pistons. Just a spinning triangle."
// Frame 0: the green and orange Mazda race car streaking down a floodlit straight (medium). "Mazda": its label;
// "engine" (close): the body turns to glass, the camera pushes into the glowing engine bay; "pistons": a red cross;
// "Just": the rotary housing grows big in front of the bay; "spinning": the rotor whirls; "triangle": its tips flash.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, NightTrack, PROTO, RaceProto, RotaryCut, Stage3D, TECH } from "../../three/index";
import { FOG, k01, NIGHT } from "./props";

export const OPEN_FROM = 10.2;
export const CAR_DIR: [number, number, number] = [0.6, 0.25, 0.76];
export const CAR_LOOK: [number, number, number] = [0.0, 1.05, 0];
export const INSET: [number, number, number] = [PROTO.engine[0] + 0.5, 2.75, 0.7];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thisW = m.at("this", 0);
  const mazda = m.at("mazda", 4);
  const race = m.at("race", 10);
  const engine = m.at("engine", 18);
  const pistons = m.at("pistons", 30);
  const just = pistons + 8;
  const spinning = pistons + 12;
  const triangle = pistons + 20;
  const end = Math.max(m.end, triangle + 16);
  const keys = direct({}, [
    { at: 0, move: "push", look: CAR_LOOK, dir: CAR_DIR, from: OPEN_FROM, to: 9.6, dur: Math.max(8, engine), fov: 40 },
    { at: engine, move: "push", look: [INSET[0], INSET[1] - 0.6, INSET[2]], dir: [0.35, 0.15, 0.92], from: 9.6, to: 5.2, dur: 18 },
    
  ]);
  const see = k01(f, engine, 10);
  const big = k01(f, just, 12);
  const cross = f >= pistons && f < just + 6 ? 1 - k01(f, just - 4, 10) : 0;
  const spin = f >= spinning ? 0.06 + 0.1 * k01(f, spinning, 10) : 0.06;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-hook" />
        <NightTrack shift={f * 0.45} kerbZ={-1.6} />
        <RaceProto f={f} hit={[thisW, race]} spin={f * 0.6} see={see} engine={0.3 + 0.6 * see} name="MAZDA" />
        {(
          <group position={INSET} scale={0.62 + 0.1 * big}>
            <RotaryCut f={f} hit={[spinning]} angle={f * spin} faces chamber={0.5} mark={f >= triangle} spark={Math.floor(f / 4) % 3 === 0 ? 1 : 0} />
          </group>
        )}
        {cross > 0.05 && (
          <group position={[INSET[0], INSET[1], INSET[2] + 0.6]} rotation-z={Math.PI / 4}>
            {[0, Math.PI / 2].map((r) => (
              <mesh key={r} rotation-z={r} material={glow("#ff3b30", Math.round(cross * 10) / 10)}>
                <boxGeometry args={[0.7, 0.08, 0.04]} />
              </mesh>
            ))}
          </group>
        )}
        <Label3D at={[1.6, 0.9, 0]} offset={[0.2, -0.6, 0.3]} text="Mazda" start={mazda} end={engine + 6} px={64} color={TECH.white} align="center" />
        <Label3D at={[INSET[0], INSET[1] - 0.7, INSET[2]]} offset={[0.6, -0.5, 0.2]} text="no pistons" start={pistons} end={just + 8} px={56} color="#ff3b30" align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
