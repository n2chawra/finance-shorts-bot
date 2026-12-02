// Clicks: "Faint clicks, the letter S in Morse, ran down its wire to an earpiece."
// Inside the hut on the cliff, a stormy night (medium): "faint": a pulse slides down the wire through the wall;
// "clicks": a dot blinks on it; "letter" (close): dot, dot, dot light on the wall board; "morse": the letter S writes on;
// "ran": the pulse runs along the desk; "wire": the wire glows; "telephone": push to the earpiece; "earpiece"
// (extreme): its cup lights as each click arrives.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Earpiece, glow, Label3D, SagWire, Stage3D, TECH } from "../../three/index";
import { LAMP, k01, Planks } from "./props";

const Clicks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const faint = m.at("faint", 0);
  const clicks = m.at("clicks", 8);
  const letter = m.at("letter", 20);
  const morse = m.at("morse", 32);
  const ran = m.at("ran", 44);
  const wire = m.at("wire", 52);
  const tel = m.at("wire", 52) + 8;
  const ear = m.at("earpiece", 72);
  const end = Math.max(m.end, ear + 16);
  const ein: [number, number, number] = [0.6, 1.05, 0.2];
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.4, 1.6, -0.6], dir: [0.45, 0.2, 0.87], from: 5.2, to: 4.6, dur: Math.max(10, letter), fov: 40 },
    { at: letter, move: "push", look: [-0.6, 2.1, -1.4], dir: [0.3, 0.05, 0.95], to: 3, dur: Math.max(10, ran - letter) },
    { at: ran, move: "push", look: [0.3, 1.1, 0], dir: [0.4, 0.45, 0.8], to: 2.6, dur: Math.max(10, ear - ran) },
    { at: ear, move: "push", look: ein, dir: [0.35, 0.4, 0.85], to: 1.4, dur: Math.max(10, end - ear) },
  ]);
  // the pulse: down the wall wire, then along the desk to the earpiece, repeating three times
  const run = (s: number, dur: number) => (f >= s && f < s + dur ? (f - s) / dur : -1);
  const wall = run(faint, 18);
  const desk = Math.max(run(ran, 14), run(ran + 14, 14), run(ran + 28, 14));
  const dots = [0, 1, 2].map((i) => k01(f, letter + i * 4, 4));
  const blink = f >= ear ? 0.5 + 0.5 * Math.cos(((f - ear) / 6) * Math.PI) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={LAMP} floor={{ color: "#2a1c12", grid: false }} bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#0a0705", near: 5, far: 16 }}>
        <Camera3D keys={keys} seed="v120322-clicks" />
        {/* the hut's back wall and side wall, planks */}
        <Block size={[6, 4, 0.1]} preset="clay" color="#5a4130" position={[0, 2, -2]} />
        <Planks w={6} h={4} position={[0, 2, -1.94]} n={14} />
        <Block size={[0.1, 4, 4]} preset="clay" color="#4e3828" position={[-3, 2, 0]} />
        {/* a storm window: grey light and rain streaks */}
        <mesh position={[1.6, 2.4, -1.94]} material={glow("#8ea4c0", 0.25)}><boxGeometry args={[1, 0.8, 0.01]} /></mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[1.25 + i * 0.13, 2.4 + 0.35 - ((f * 0.06 + i * 0.37) % 0.7), -1.93]} material={glow("#d9e6ff", 0.6)}><boxGeometry args={[0.01, 0.12, 0.01]} /></mesh>
        ))}
        {/* the desk */}
        <Block size={[2.6, 0.08, 1.2]} preset="clay" color="#6b4a2e" position={[0.3, 0.95, 0]} />
        {[[-0.9, -0.5], [-0.9, 0.5], [1.5, -0.5], [1.5, 0.5]].map(([x, z], i) => <Block key={i} size={[0.08, 0.95, 0.08]} preset="clay" color="#4a3220" position={[x!, 0.47, z!]} />)}
        {/* the kite's wire: through the wall, down to the desk, along it to the earpiece */}
        <SagWire a={[-1.6, 4, -1.95]} b={[-1.4, 1.0, -0.3]} sag={0.1} pulse={wall} lit={k01(f, wire, 6)} />
        <SagWire a={[-1.4, 1.0, -0.3]} b={[0.45, 1.0, 0.2]} sag={0.02} pulse={desk} lit={k01(f, wire, 6)} />
        <Earpiece lit={blink} position={ein} rotation-z={-1.3} />
        {f >= clicks && f < clicks + 10 && <mesh position={[-1.55, 3.2, -1.9]} material={glow("#ffffff", 1 - (f - clicks) / 10)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>}
        {/* the board on the wall: three dots and the letter S */}
        <Block size={[1.6, 0.9, 0.04]} preset="clay" color="#22252c" position={[-0.6, 2.2, -1.93]} />
        {dots.map((d, i) => d > 0 && <mesh key={i} position={[-1.05 + i * 0.3, 2.3, -1.9]} material={glow(TECH.amber, d)}><sphereGeometry args={[0.08, 14, 10]} /></mesh>)}
        <Label3D at={[-0.6, 2.25, -1.9]} offset={[0.0, -0.75, 0.1]} text="S" start={morse} end={end + 10} px={110} color={TECH.amber} align="center" />
        <Label3D at={ein} offset={[-0.5, 0.55, 0.2]} text="earpiece" start={tel + 2} end={end + 10} px={56} color={TECH.cyan} align="center" />
        <pointLight position={[0.8, 2.2, 0.8]} intensity={5} distance={6} color="#ffcf8a" />
      </Stage3D>
    </Freeze>
  );
};
export default Clicks;
