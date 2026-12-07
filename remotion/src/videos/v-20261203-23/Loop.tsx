// Loop: "Your calls across that ocean still ride on flashes in a strand of glass."
// Under the sea (wide): "Your": a phone, its screen lit with a call, sinks through the water; "calls": the call badge
// pulses; "ocean": the camera sinks toward the seabed; "ride": the old cable comes into view; "flashes" (medium): red
// flashes race along its glass seam; "glass" (close): the camera settles on the seam, framed as the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, mat, SeaFloor, Stage3D, SubseaCable, TECH } from "../../three/index";
import { Flecks, SEA_BACK, SEA_FOG, k01 } from "./props";
import { HOOK_DIR, HOOK_LOOK } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const calls = m.at("calls", 6);
  const ocean = m.at("ocean", 18);
  const ride = m.at("ride", 30);
  const flashes = m.at("flashes", 40);
  const glassW = m.at("glass", 60);
  const end = Math.max(m.end, glassW + 16);
  const sink = k01(f, 0, Math.max(20, ride));
  const gone = k01(f, ride, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.8, 1.8, 0], dir: [0.35, 0.2, 0.91], from: 5.6, to: 5.2, dur: Math.max(8, ocean), fov: 40 },
    { at: ocean, move: "push", look: [0.7, 0.6, 0], dir: [0.4, 0.3, 0.87], to: 4.2, dur: Math.max(12, flashes - ocean) },
    { at: flashes, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, to: 2.9, dur: Math.max(10, end - flashes - 4) },
  ]);
  const pulse = f >= calls ? 0.6 + 0.4 * Math.abs(Math.sin((f - calls) / 5)) : 0.5;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SEA_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={SEA_FOG}>
        <Camera3D keys={keys} seed="v120323-loop" />
        <SeaFloor seed="hook" />
        <SubseaCable x0={-20} x1={24} f={f} speed={0.16} pulse={0.35 + 0.65 * k01(f, flashes, 6)} />
        {/* the viewer's phone, screen lit with a call, sinking toward the cable and fading into the dark */}
        {gone < 1 && (
          <group position={[1.0, 2.6 - 1.4 * sink, 0.6]} rotation-z={0.2 + 0.1 * Math.sin(f / 14)} rotation-y={-0.3} scale={1 - gone}>
            <mesh material={mat("glossy", "#101218")}><boxGeometry args={[0.62, 1.24, 0.07]} /></mesh>
            <mesh position={[0, 0, 0.04]} material={glow("#1f3b66", 0.5)}><boxGeometry args={[0.54, 1.12, 0.01]} /></mesh>
            <mesh position={[0, 0.15, 0.05]} material={glow(TECH.lime, Math.round(pulse * 10) / 10)}><sphereGeometry args={[0.12, 20, 14]} /></mesh>
          </group>
        )}
        {f >= calls && gone < 1 && <Label3D at={[1.0, 2.6 - 1.4 * sink + 0.7, 0.6]} offset={[0, 0.3, 0]} text="your call" start={calls} end={ride} px={56} color={TECH.white} align="center" />}
        <Flecks f={f} seed="hook" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
