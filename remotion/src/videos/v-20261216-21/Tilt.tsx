// Tilt: "Bolt a step to that slope and it tilts, and you'd ride up leaning back. So why don't these?"
// One medium shot of a test rig in a dark workshop, the step and its rider big in frame. "Bolt": a step drops onto a
// flat steel beam, its two bolts flash, its rider stands on it; "slope": the beam swings up on its hinge to the
// escalator's 30 degrees, and the bolted step and its rider tilt with it; "tilts": the spirit level on the tread
// swings red; "leaning back": the rider sways back further and reaches forward. "these": the rig rides away up and out
// of frame and a real escalator section rides up in its place: two glowing tracks, cyan under the front wheels, amber
// under the back ones, its steps level, its rider upright, the level green.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, ESC, EscStep, Focus, glow, Label3D, Rider, Stage3D, steel, paintedMetal, type CamAnchor } from "../../three/index";
import { anc, blinkAt, glideKeys, IllTag, k01, pulse, BackWall } from "./props";

const ANG = Math.PI / 6;
const C = Math.cos(ANG), S = Math.sin(ANG);
/** a spirit level on the tread: the glass tube and its bubble, red off level, green level */
const Gauge: React.FC<{ off: number; good: number }> = ({ off, good }) => (
  <group position={[-0.17, 0.235, 0.36]} scale={1.6}>
    <mesh material={paintedMetal("#2b2f36")}><BevelGeometry args={[0.3, 0.06, 0.08]} radius={0.01} /></mesh>
    <mesh position={[0, 0.03, 0.03]} material={glow(good > 0.5 ? "#1f6b3a" : "#3a2a2a", 0.5)}><boxGeometry args={[0.24, 0.035, 0.02]} /></mesh>
    <mesh position={[0.1 * off, 0.03, 0.042]} material={glow(good > 0.5 ? "#59ff8a" : off > 0.2 ? "#ff4a4a" : "#d8f6ff", 0.95)}><sphereGeometry args={[0.022, 12, 10]} /></mesh>
  </group>
);

const Tilt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bolt = m.at("bolt", 10);
  const slope = m.at("slope", 36);
  const tilts = m.at("tilts", 50);
  const lean = m.at("how", 89);
  const these = m.at("flat", 133);
  const drop = 1 - k01(f, bolt - 8, 10, (t) => t * t);
  const a = ANG * k01(f, slope - 2, 18, (t) => (t < 1 ? 1 - (1 - t) ** 3 * Math.cos(t * 6) : 1));
  const sway = 0.12 * k01(f, lean, 12) + 0.03 * Math.sin((f - lean) * 0.25) * k01(f, lean, 8);
  // the rig rides up and away; the real section rides up into its place
  const rigOut = k01(f, these - 4, 20, (t) => t * t);
  const realIn = k01(f, these - 2, 22, (t) => 1 - (1 - t) ** 3);
  const travel = (1 - realIn) * -3.2 + Math.max(0, f - these - 20) * 0.006;
  const A: Record<string, CamAnchor> = {
    rig: anc([3.0, 2.05, 6.0], [0.1, 1.15, 0]),
  };
  // the real section: three steps whose front axles run up the cyan track; the back wheels run up the amber one, a
  // riser higher, so each tread stays level
  const O: [number, number] = [0.42, 0.62];
  const steps = [-1, 0, 1].map((k) => k * ESC.P + travel);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={0.55} dof={0.15} light={1} overlay={<IllTag />}>
        <BackWall z={-4.5} x0={-12} x1={12} y0={0} y1={12} />
        <Camera3D keys={glideKeys(p, m.at, A, m.end)} seed="v1621-tilt" drift={0.02} />
        <Focus at={[0.25, 1.3, 0]} range={4} />
        <pointLight position={[1.5, 3.5, 3]} intensity={60} distance={12} color="#ffe2bf" />
        {rigOut < 0.99 && (
          <group position={[rigOut * 3.6 * C, rigOut * 3.6 * S, 0]}>
            {/* the beam hinged at its left foot */}
            <group position={[-1.0, 0.35, 0]} rotation-z={a}>
              <mesh position={[1.2, 0, 0]} material={steel("#8d949e")} castShadow receiveShadow><BevelGeometry args={[2.4, 0.12, 1.2]} radius={0.02} /></mesh>
              <group position={[1.45, 0.06 + 1.4 * drop, 0]}>
                <EscStep wheels={false} lit={0.6 * pulse(f, bolt + 2, 8)} litColor="#ffe08a" f={f} hit={[bolt + 2, tilts]} />
                {[-0.3, 0.3].map((z) => (
                  <mesh key={z} position={[-0.17, 0.02, z]} material={glow("#ffd36a", 0.3 + 0.7 * pulse(f, bolt + 2, 8))}><cylinderGeometry args={[0.03, 0.03, 0.06, 10]} /></mesh>
                ))}
                <group position={[-0.17, 0.2, -0.15]} rotation-z={sway}><Rider color="#c8584a" detail hand={0.3 + 0.9 * k01(f, lean, 10)} blink={blinkAt(f, [24, 70, 118])} /></group>
                <Gauge off={Math.min(1, a / ANG)} good={0} />
              </group>
            </group>
            <mesh position={[-1.0, 0.2, 0]} rotation-x={Math.PI / 2} material={steel("#5d646e")}><cylinderGeometry args={[0.12, 0.12, 1.3, 16]} /></mesh>
            <mesh position={[-1.0, 0.08, 0]} material={paintedMetal("#2c3038")}><BevelGeometry args={[0.5, 0.16, 1.4]} radius={0.02} /></mesh>
          </group>
        )}
        {realIn > 0.01 && (
          <group>
            {[1, -1].map((sd) => (
              <React.Fragment key={sd}>
                <mesh position={[O[0], O[1] - ESC.wheel - 0.02, sd * ESC.zFront]} rotation-z={ANG} material={glow(ESC.colors.front, 0.85 * realIn)}><boxGeometry args={[7, 0.035, 0.035]} /></mesh>
                <mesh position={[O[0], O[1] - ESC.wheel - 0.02 + ESC.R, sd * ESC.zBack]} rotation-z={ANG} material={glow(ESC.colors.back, 0.85 * realIn)}><boxGeometry args={[7, 0.035, 0.035]} /></mesh>
              </React.Fragment>
            ))}
            {steps.map((s, i) => (
              <group key={i} position={[O[0] + s * C, O[1] + s * S, 0]}>
                <EscStep frontLit={0.8} backLit={0.8} spin={-f * 0.25} lit={i === 1 ? 0.5 * k01(f, these + 14, 10) : 0} litColor="#59ff8a" f={f} hit={these + 16} />
                {i === 1 && <group position={[-0.17, 0.2, -0.15]}><Rider color="#3e7bd6" detail hand={1} blink={blinkAt(f, [these + 20])} /></group>}
                {i === 1 && <Gauge off={0} good={1} />}
              </group>
            ))}
            <Label3D at={[O[0] + 1.2 * C, O[1] + 1.2 * S - 0.08, ESC.zFront]} offset={[0.3, -0.7, 0.3]} text="TWO TRACKS" start={these + 12} px={54} color="#ffffff" />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Tilt;
