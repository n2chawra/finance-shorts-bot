// Spring: "Most engines just use a spring, which snaps the valve back once the cam lets go."
// An ordinary car engine's head on a steel workshop stand, cold blue light (wide). "Most": a row of ordinary heads
// slides in; "engines": the camera picks out the middle one; "spring" (medium): its coil spring lights, label;
// "snaps": the spring stretches and the valve slams up; "back": a flash at the seat; "once"/"cam": the cam's bump
// presses the valve down again, the cam lit; "lets"/"go": the bump rolls past and the spring snaps it back.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, SpringHead, Stage3D, TECH } from "../../three/index";
import { COLD, FOG, k01 } from "./props";

const Spring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const most = m.at("most", 0);
  const engines = m.at("engines", 8);
  const spring = m.at("spring", 20);
  const snaps = m.at("snaps", 30);
  const back = m.at("back", 38);
  const once = m.at("once", 44);
  const cam = m.at("cam", 52);
  const lets = m.at("lets", 58);
  const go = m.at("go", 64);
  const end = Math.max(m.end, go + 16);
  // open at the start, snapped shut on "snaps", pressed open again from "once" to "cam", released on "go"
  const angle = f < snaps ? 0.2 : -1.6 + 1.6 * k01(f, once, Math.max(6, cam - once)) + 1.6 * k01(f, lets, Math.max(5, go - lets));
  const slide = 1 - k01(f, most, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, -0.9, 0], dir: [0.2, 0.2, 0.96], from: 11.5, to: 10.5, dur: Math.max(8, engines), fov: 40 },
    { at: engines, move: "push", look: [0, -0.7, 0], dir: [0.2, 0.18, 0.96], from: 10.5, to: 8.4, dur: Math.max(10, spring - engines) },
    { at: spring, move: "push", look: [0, -0.2, 0], dir: [0.28, 0.14, 0.95], from: 8.4, to: 6.0, dur: 14 },
    { at: go, move: "push", look: [0, -0.25, 0], dir: [0.24, 0.14, 0.96], from: 6.0, to: 5.8, dur: Math.max(10, end - go) },
  ]);
  const flash = f >= snaps && f < back + 20 ? 1 - k01(f, back, 16) : f >= go ? 1 - k01(f, go + 4, 14) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={COLD} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0621-spring" />
        {/* the stand */}
        <mesh position={[0, -2.6, -0.1]}>
          <boxGeometry args={[9, 0.16, 1.2]} />
          <meshStandardMaterial color="#59616d" metalness={0.8} roughness={0.4} />
        </mesh>
        {[-3.1, 3.1].map((x, i) => (
          <SpringHead key={x} position={[x + slide * (i ? 6 : -6), 0, -0.4]} scale={0.8} angle={f * 0.09 + i * 2} tone="#28303c" />
        ))}
        <SpringHead f={f} hit={[engines, snaps, cam]} angle={angle} springLit={f >= spring ? 0.7 : 0} camLit={f >= cam && f < go ? 0.7 : 0} flash={flash} tone="#26303d" piston={0.3} />
        <Label3D at={[0.2, 0.45, 0.1]} offset={[0.55, 0.45, 0.2]} text="spring" start={spring} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Spring;
