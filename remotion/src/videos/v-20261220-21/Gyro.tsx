// Gyro: "Which way should it slide? A gyroscope feels your hand tip, and tiny magnet motors push the sensor back,
// as far as the picture would drift." Inside the iPhone, seen from above: a detailed logic board running up the frame,
// the gyroscope chip at the top and the sensor stage with its four magnet motors below it, both whole in a medium
// shot (animator 2026-12-20: the board is laid out along the frame's height, so no shot frames empty board).
// "Which": a ring pulses round the stage; "way": arrows on it swing left and right; "gyroscope" (close, an eased
// push): its lid turns see-through, GYROSCOPE writes on; "feels"/"tip": the board tips, the tiny mass inside rocks,
// a red arrow on the side going down shows the tip; "motors" (medium on the stage, gyroscope still in frame): a pulse runs down the trace and
// the four coils glow; "push"/"back": the coils push the sensor the opposite way, a cyan arrow on it; "far": a bracket
// spans the slide, from a ghost of where the sensor sat; "picture": the light spot holds on the same pixel.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Board, Camera3D, Focus, glow, GyroChip, Label3D, LightSpot, mat, SensorChip, Stage3D, TECH, type V3 } from "../../three/index";
import { Arrow, glide, IllTag, k01, Punch } from "./props";

const B: V3 = [0, 1.0, 0];
const GY: V3 = [0, 0.09, -1.25];
const ST: V3 = [0, 0.09, 0.75];
const SLIDE = 0.32;

const Gyro: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const know = m.at("know", 0);
  const way = m.at("way", 12);
  const gyro = m.at("gyroscope", 30);
  const feels = m.at("feels", 44);
  const tip = m.at("tip", 56);
  const motors = m.at("motors", 76);
  const push = m.at("push", 88);
  const back = m.at("back", 96);
  const far = m.at("far", 112);
  const picture = m.at("picture", 124);
  const settle = picture + 14;
  // the tip: anticipation (a small lift the other way), the lean, a small overshoot, then back level after "picture"
  const lean = k01(f, tip - 8, 18, Easing.out(Easing.back(1.6)));
  const tipK = lean * (1 - k01(f, settle, 26));
  const tipA = 0.16 * tipK - 0.03 * Math.sin(Math.PI * k01(f, tip - 14, 8)) + 0.01 * Math.sin(f * 0.35);
  // the sensor answers the tip: pushed on "push", all the way by "back", easing home as the board levels
  const slideK = k01(f, push, Math.max(12, back - push + 6), Easing.inOut(Easing.cubic)) * (1 - k01(f, settle + 4, 26));
  const slide = -SLIDE * slideK;
  const pulseU = k01(f, motors - 4, 16);
  const coils = k01(f, motors + 8, 8) * (1 - 0.6 * k01(f, settle + 10, 20));
  const ringK = k01(f, know, 8) * (1 - k01(f, gyro, 12));
  const swing = Math.sin(Math.max(0, f - way) * 0.22) * k01(f, way, 8);
  const ghost = k01(f, push, 8) * (1 - k01(f, settle + 20, 14));
  const bracket = k01(f, far, 12) * (1 - k01(f, settle + 20, 14));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.9} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 1.0, -0.25], dir: [0.12, 1.25, 1], d: 6.2 },
          { at: gyro - 4, look: [0, 1.1, -1.2], dir: [0.14, 1.3, 1], d: 2.9, dur: 32 },
          { at: motors - 2, look: [0, 1.05, 0.25], dir: [0.12, 1.3, 1], d: 4.8, dur: 34 },
        ])} seed="v2021-gyro" drift={0.015} />
        <Focus at={f < motors ? [B[0] + GY[0], B[1], GY[2]] : [B[0] + ST[0], B[1], ST[2] - 0.4]} range={3} />
        <group position={B} rotation-z={tipA}>
          <Board size={[2.6, 4.2]} seed="v2021-logic" dark parts={70} avoid={[[0, -1.25, 1.0, 1.0], [0, 0.75, 1.7, 1.5], [0, -0.3, 0.2, 1.0]]} />
          {/* the trace from the gyroscope down to the stage, and the pulse running along it */}
          <mesh position={[0, 0.05, (GY[2] + 0.42 + ST[2] - 0.7) / 2]} material={mat("copper")}><boxGeometry args={[0.06, 0.012, ST[2] - 0.7 - GY[2] - 0.42]} /></mesh>
          {pulseU > 0.01 && pulseU < 0.99 && (
            <mesh position={[0, 0.09, GY[2] + 0.42 + (ST[2] - 0.7 - GY[2] - 0.42) * pulseU]} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.075, 16, 12]} /></mesh>
          )}
          <Punch f={f} hit={[gyro, feels]} at={GY} amount={0.08}>
            <GyroChip position={GY} scale={1.35} see={k01(f, gyro, 14)} rock={0.4 * Math.sin(f * 0.9) * k01(f, feels, 8)} lit={0.3 + 0.6 * k01(f, feels, 8)} />
          </Punch>
          {/* the sensor stage: base, four coil motors, the floating sensor */}
          <group position={ST}>
            <mesh material={mat("ceramic", "#2a2d36")}><BevelGeometry args={[1.5, 0.06, 1.3]} radius={0.02} /></mesh>
            {([[-0.62, 0], [0.62, 0], [0, -0.52], [0, 0.52]] as [number, number][]).map(([x, z], i) => (
              <group key={i} position={[x, 0.08, z]}>
                <mesh material={mat("copper")}><BevelGeometry args={i < 2 ? [0.14, 0.1, 0.5] : [0.5, 0.1, 0.14]} radius={0.02} /></mesh>
                <mesh position={[0, 0.06, 0]} material={glow(TECH.amber, Math.round((0.1 + 0.85 * coils * (i < 2 ? 1 : 0.6)) * 10) / 10)}><boxGeometry args={i < 2 ? [0.1, 0.01, 0.44] : [0.44, 0.01, 0.1]} /></mesh>
              </group>
            ))}
            {/* where the sensor sat, ghosted, so the slide reads */}
            {ghost > 0.02 && (
              <mesh position={[0, 0.115, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.white, Math.round(0.4 * ghost * 10) / 10)}><ringGeometry args={[0.36, 0.385, 4, 1, Math.PI / 4]} /></mesh>
            )}
            <group position={[slide, 0.1, 0]} rotation-x={-Math.PI / 2}>
              <SensorChip w={0.85} lit={0.4 + 0.3 * coils} f={f} hit={[push, back]} bayer={0.75} />
              <LightSpot position={[0.05, 0.04, 0.035]} bright={0.4 + 0.6 * k01(f, far - 6, 8)} r={0.07} />
            </group>
            {ringK > 0.02 && (
              <mesh position={[0, 0.2, 0]} rotation-x={-Math.PI / 2} material={glow(TECH.white, Math.round(ringK * (0.5 + 0.3 * Math.sin(f * 0.4)) * 10) / 10)}><ringGeometry args={[0.95, 1.0, 48]} /></mesh>
            )}
            <Arrow at={[0.22 + 0.15 * swing, 0.3, 0.8]} dir={[1, 0]} len={0.35} k={ringK * k01(f, way, 6)} color={TECH.white} r={0.03} />
            <Arrow at={[-0.22 + 0.15 * swing, 0.3, 0.8]} dir={[-1, 0]} len={0.35} k={ringK * k01(f, way, 6)} color={TECH.white} r={0.03} />
            <Arrow at={[0.3 + slide, 0.35, -0.1]} dir={[-1, 0]} len={0.55 * slideK} k={k01(f, back - 4, 8) * (1 - k01(f, settle, 12))} color={TECH.cyan} r={0.035} />
            {/* the slide, measured: as far as the picture would have drifted */}
            {bracket > 0.02 && (
              <group position={[-SLIDE / 2, 0.3, -0.85]}>
                <mesh material={glow(TECH.white, 0.9)}><boxGeometry args={[SLIDE * bracket, 0.03, 0.03]} /></mesh>
                {[-1, 1].map((sd) => <mesh key={sd} position={[sd * SLIDE * bracket / 2, 0, 0]} material={glow(TECH.white, 0.9)}><boxGeometry args={[0.03, 0.03, 0.16]} /></mesh>)}
              </group>
            )}
          </group>
        </group>
        {/* the hand's tip, on the gyroscope's side of the board */}
        <Arrow at={[-0.5, 1.62, -1.0]} dir={[0, -1]} len={0.3 * lean} r={0.024} k={k01(f, tip - 2, 8) * (1 - k01(f, motors, 12))} />
        <Label3D at={[B[0] + GY[0], B[1] + 0.2, GY[2]]} offset={[0.15, 0.35, -0.4]} text="GYROSCOPE" sub="feels the tip" start={gyro + 4} end={motors + 6} px={50} color={TECH.cyan} align="center" />
        <Label3D at={[B[0] + ST[0] + 0.62, B[1] + 0.2, ST[2]]} offset={[0.05, 0.5, 0.5]} text="magnet motors" start={motors + 8} end={far} px={48} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Gyro;
