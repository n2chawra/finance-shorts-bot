// Loop: "Pistons or a spinning triangle: which would you race?"
// Back on the floodlit straight at night (wide). "Pistons": a piston fades out on the left; "spinning": the rotor
// glows in the car's engine bay; "triangle": its tips flash; "which" (medium): the camera glides toward the car;
// "race": it settles on the hook's opening framing (loop).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, mat, NightTrack, RaceProto, RotaryCut, Stage3D } from "../../three/index";
import { FOG, k01, NIGHT } from "./props";
import { CAR_DIR, CAR_LOOK, INSET, OPEN_FROM } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pistons = m.at("pistons", 0);
  const spinning = m.at("spinning", 10);
  const triangle = m.at("triangle", 18);
  const which = m.at("which", 26);
  const race = m.at("race", 40);
  const end = Math.max(m.end, race + 10);
  const keys = direct({}, [
    { at: 0, move: "push", look: [CAR_LOOK[0] - 0.3, CAR_LOOK[1] + 0.2, 0], dir: CAR_DIR, from: 11.4, to: 11.0, dur: Math.max(8, which), fov: 40 },
    { at: which, move: "push", look: CAR_LOOK, dir: CAR_DIR, from: 11.0, to: OPEN_FROM, dur: Math.max(12, end - which) },
  ]);
  const piston = 1 - k01(f, pistons + 6, 14);
  const glowK = k01(f, spinning, 8) * (1 - k01(f, race, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={7} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-loop" />
        <NightTrack shift={f * 0.45} kerbZ={-1.6} />
        <RaceProto f={f} hit={[which]} spin={f * 0.6} see={glowK > 0.3 && f < race ? 1 : 0} engine={0.3 + 0.5 * glowK} name="MAZDA" />
        {(
          <group position={INSET} scale={0.6 + 0.12 * glowK}>
            <RotaryCut f={f} hit={[triangle]} angle={f * 0.12} faces mark={f >= triangle} chamber={0.5} />
          </group>
        )}
        {piston > 0.02 && (
          <group position={[-2.6, 0.9 + 0.2 * Math.sin(f * 0.5), 0.9]} scale={piston}>
            <mesh material={mat("aluminium")}>
              <cylinderGeometry args={[0.3, 0.3, 0.35, 28]} />
            </mesh>
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
