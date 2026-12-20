// Smear: "At night, the camera has to collect light for longer. Any shake drags that light across the chip, and the
// photo smears." The camera module cut open side-on, a street lamp glowing above it (medium). "night": the stage drops
// to night blue and the lamp lights; "collect": its light pours down through the lens stack onto one spot of the
// sensor; "longer": a ring round the lens fills slowly, the light still landing; "shake": the module jolts sideways;
// "drags" (close on the sensor): the spot stretches into a streak across the chip; "smears" (medium): a photo card
// beside it fills in blurred, its lights smeared.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CameraModule, Focus, glow, Label3D, LightBeam, LightSpot, Motes, PhotoCard, Stage3D, TECH, type V3 } from "../../three/index";
import { glide, IllTag, k01, NIGHT } from "./props";

const MOD: V3 = [0, 1.2, 0];
const S = 1.0; // the module's scale (CameraModule honours it since 2026-12-20)
const SEN: V3 = [MOD[0], MOD[1] + S * -0.155, MOD[2]];
const LAMP: V3 = [0, 4.1, 0.2];

const Smear: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const night = m.at("night", 2);
  const collect = m.at("collect", 30);
  const longer = m.at("longer", 50);
  const shake = m.at("shake", 70);
  const drags = m.at("drags", 82);
  const chip = m.at("chip", 100);
  const smears = m.at("smears", 120);
  const jolt = 0.22 * Math.sin(Math.PI * k01(f, shake, 16, Easing.out(Easing.quad))) * (1 - k01(f, smears + 10, 20));
  const drag = k01(f, drags, 22);
  const trail: [number, number][] = Array.from({ length: 9 }, (_, i) => [-(i + 1) * 0.042 * drag, 0.003 * i]);
  const fill = k01(f, longer, Math.max(20, smears - longer));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1} dof={1} blur={1} light={0.7 + 0.3 * (1 - k01(f, night, 14))}
        overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0.3, 2.2, 0], dir: [0.35, 0.45, 1], d: 7.4 },
          { at: drags - 4, look: [SEN[0] - 0.1, SEN[1] + 0.3, SEN[2]], dir: [0.2, 0.42, 1], d: 3.8, dur: 30 },
          { at: smears - 8, look: [0.45, 2.1, 0], dir: [0.3, 0.45, 1], d: 6.9, dur: 32 },
        ])} seed="v2021-smear" />
        <Focus at={f < drags ? [0, 2, 0] : SEN} range={2.5} />
        <Motes f={f} spec={{ c: [0, 2.2, 0], r0: 2.5, r1: 7, size: 0.03, n: 900 }} opacity={0.6} />
        <mesh position={LAMP} material={glow("#ffd27a", Math.round((0.25 + 0.75 * k01(f, night, 12)) * 10) / 10)}><sphereGeometry args={[0.28, 24, 16]} /></mesh>
        <group position={[jolt, 0, 0]}>
          <CameraModule position={MOD} scale={S} kind="sensor" lit={(0.3 + 0.5 * k01(f, collect, 12)) * (1 - 0.65 * drag)} f={f} hit={[shake, chip]} />
          {/* the exposure ring round the top of the lens: an arc that fills while the light lands */}
          {fill > 0.01 && (
            <mesh position={[MOD[0], MOD[1] + S * 1.34, MOD[2]]} rotation-x={-Math.PI / 2} material={glow(TECH.amber, 0.9)}>
              <ringGeometry args={[S * 0.5, S * 0.56, 48, 1, Math.PI / 2, Math.PI * 2 * fill]} />
            </mesh>
          )}
          <LightSpot position={[SEN[0] + 0.04, SEN[1] + 0.03, SEN[2]]} rotation-x={-Math.PI / 2} trail={drag > 0.02 ? trail : []} bright={k01(f, collect + 10, 10)} r={0.075} />
          {/* the smear itself: the light dragged into a bright streak across the chip */}
          {drag > 0.02 && <mesh position={[SEN[0] + 0.04 - 0.19 * drag, SEN[1] + 0.034, SEN[2]]} rotation-x={-Math.PI / 2} material={glow("#ffcf7a", 1)}><planeGeometry args={[0.38 * drag + 0.02, 0.09]} /></mesh>}
        </group>
        <LightBeam from={LAMP} to={[SEN[0] + 0.04 + jolt * 0.2, SEN[1] + 0.05, SEN[2]]} k={k01(f, collect, 16)} r0={0.32} r1={0.06} opacity={0.28} />
        <Label3D at={[SEN[0], SEN[1], SEN[2] + 0.3]} offset={[-0.8, -0.55, 0.3]} text="SENSOR" start={collect + 8} end={drags + 4} px={48} color={TECH.cyan} />
        <PhotoCard position={[0.98, 2.8, 0.75]} rotation-y={-0.2} w={0.85} blur={k01(f, smears, 16)} k={k01(f, smears - 4, 12)} />
      </Stage3D>
    </Freeze>
  );
};
export default Smear;
