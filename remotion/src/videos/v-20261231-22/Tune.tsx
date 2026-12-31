// Tune: "and a computer times every coil, giving a light jet and a heavy one their own push."
// The catapult control station below deck, dim, a window onto the trough behind it. "computer": the launch screen
// lights up: the catapult as a row of coil cells along a track line, two push sliders. "times": through the window the
// real coils blink in a timed pattern. "coil": on the screen each coil cell lights as it fires, in order. "light": a cut
// to the deck at night, two catapults side by side: a light jet on the left one. "heavy": a heavy jet with three fuel
// tanks on the right one, squatting on its legs. "push": back on the screen, close on the two push sliders settling at
// different marks, the heavy jet's further along.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH, mat, paintedMetal, glass, type CamAnchor } from "../../three/index";
import { EmalsTrough, LaunchConsole } from "../../three/Emals";
import { Box, camKeys, Flash, IllTag, J0, Jet, k01, NightDeck, pulse } from "./props";

const A: Record<string, CamAnchor> = {
  screen: { look: [0.8, 1.85, -0.6], dir: [0.25, 0.12, 1], d: 6.4 },
  slider: { look: [0.15, 1.75, -0.4], dir: [0.12, 0.12, 1], d: 5 },
  jets: { look: [3, 0.8, 0], dir: [0.22, 0.62, -0.76], d: 15.5 },
};

/** The control room: floor, back wall with a window onto the trough, the console. */
const Station: React.FC<{ f: number; on: number; cell: (i: number) => number; pattern: (i: number) => number; push: [number, number]; pushLit: number; hit: number[]; overlay?: React.ReactNode; children?: React.ReactNode }> = ({
  f, on, cell, pattern, push, pushLit, hit, overlay, children,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#0d1117", bottom: "#040507" }} floor={false} bloom={0.6} dof={0.2} blur={0.4} light={0.3} keyFrom={[3, 6, 6]} shadowBox={6} threshold={0.92} overlay={overlay}>
      <hemisphereLight args={["#7a8aa0", "#161616", 0.35]} />
      <pointLight position={[0, 2.0, 1.2]} intensity={2 + 5 * on} distance={5} decay={1.5} color="#9fc4ff" />
      <pointLight position={[-2.4, 2.6, 1]} intensity={3} distance={6} decay={1.6} color="#ffd9b0" />
      <mesh rotation-x={-Math.PI / 2} material={mat("clay", "#2c3338", { roughness: 0.9 })} receiveShadow><planeGeometry args={[12, 8]} /></mesh>
      {/* back wall with a window to the right of the console */}
      <Box args={[4.4, 3.2, 0.12]} position={[-0.7, 1.6, -1.45]} material={paintedMetal("#59626a")} />
      <Box args={[1.2, 3.2, 0.12]} position={[4.1, 1.6, -1.45]} material={paintedMetal("#59626a")} />
      <Box args={[2.0, 0.9, 0.12]} position={[2.5, 0.45, -1.45]} material={paintedMetal("#59626a")} />
      <Box args={[2.0, 0.7, 0.12]} position={[2.5, 2.85, -1.45]} material={paintedMetal("#59626a")} />
      <mesh position={[2.5, 1.7, -1.44]} material={glass("#bfe0ff", { opacity: 0.12 })}><planeGeometry args={[2.0, 1.6]} /></mesh>
      <group position={[0, 2.1, -3.0]}>
        <EmalsTrough x0={-6} x1={14} pattern={pattern} field={0.3} f={f} />
      </group>
      <LaunchConsole on={on} cells={24} cell={cell} push={push} pushLit={pushLit} f={f} hit={hit} />
      {children}
    </Stage3D>
  </Freeze>
);

const Tune: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const computer = m.at("computer", 6);
  const times = m.at("times", 14);
  const coil = m.at("coil", 30);
  const light = m.at("light", 50);
  const heavy = m.at("heavy", 64);
  const push = m.at("push", 82);
  const cam = camKeys(p, A);
  const on = k01(f, computer, 8);
  const pattern = (i: number) => (f >= times ? (((((f - times) / 3 - i) % 12) + 12) % 12 < 2 ? 1 : 0) : 0);
  const cell = (i: number) => (f >= coil ? ((f - coil) / 2 >= i ? 1 : 0) : 0);
  if (f >= light && f < push) {
    const squat = k01(f, heavy, 8);
    return (
      <NightDeck f={f} X={J0} overlay={<><IllTag /><Flash k={0.5 * pulse(f, light, 4)} /></>}
        deck={{ tracks: [{ z: 6, lamps: 0.8 }, { z: -6, lamps: 0.8 }] }}>
        <Camera3D keys={cam} seed="v3122-tune2" drift={0.004} />
        <Focus at={A.jets!.look} range={30} />
        <group position={[0, 0, 6]}><Jet f={f} burn={0.3} bar={1} hit={[light]} /></group>
        <group position={[0, 0, -6]}><Jet f={f} burn={0.3} bar={1} tanks dy={-0.12 * squat} pitch={-0.01 * squat} hit={[heavy]} /></group>
        <Label3D at={[2, 2.6, 6]} offset={[2, 2.6, 1]} text="LIGHT JET" start={light + 2} px={54} color={TECH.cyan} dot={0.15} />
        <Label3D at={[2, 2.6, -6]} offset={[2, 2.6, -1]} text="HEAVY JET" sub="full fuel tanks" start={heavy} px={54} color={TECH.amber} dot={0.15} />
      </NightDeck>
    );
  }
  const settle = k01(f, push, 14);
  const wob = 0.03 * Math.sin(f / 4) * (1 - settle);
  const sliders: [number, number] = [0.2 + wob + 0.22 * settle + 0.1 * k01(f, coil, 20), 0.2 - wob + 0.64 * settle + 0.1 * k01(f, coil, 20)];
  return (
    <Station f={f} on={on} cell={cell} pattern={pattern} push={sliders} pushLit={settle} hit={[computer, push]} overlay={<><IllTag /><Flash k={0.4 * pulse(f, push, 4)} /></>}>
      <Camera3D keys={cam} seed="v3122-tune" drift={0.003} />
      <Focus at={f < push ? A.screen!.look : A.slider!.look} range={1.5} />
      {f >= push && <Label3D at={[-0.55, 1.6, -0.27]} offset={[-0.3, -0.35, 0.3]} text="light" start={push + 4} px={50} color={TECH.cyan} dot={0.02} />}
      {f >= push && <Label3D at={[0.9, 1.6, -0.27]} offset={[0.3, -0.35, 0.3]} text="heavy" start={push + 8} px={50} color={TECH.amber} dot={0.02} />}
    </Station>
  );
};
export default Tune;
