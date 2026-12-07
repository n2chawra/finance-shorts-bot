// Debate: "Historians still argue how clearly he heard it."
// Marconi's notebook on the hut desk by lamplight (close): "historians": the page turns; "argue": a question mark
// pencils on beside the dots; "clearly": the dots blur and sharpen; "really": the lamp flickers; "heard" (medium): the
// camera rises off the page to the earpiece beside it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Earpiece, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { LAMP, k01 } from "./props";

const Debate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hist = m.at("historians", 0);
  const argue = m.at("argue", 12);
  const clearly = m.at("clearly", 22);
  const really = m.at("still", 6);
  const heard = m.at("heard", 40);
  const end = Math.max(m.end, heard + 16);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.0, 0], dir: [0.15, 0.9, 0.42], from: 2.4, to: 2.1, dur: Math.max(10, heard), fov: 40 },
    { at: heard, move: "pullback", look: [0.5, 1.05, 0], dir: [0.3, 0.6, 0.74], to: 3.2, dur: Math.max(10, end - heard) },
  ]);
  const turn = k01(f, hist, 12);
  const blur = f >= clearly ? 0.5 + 0.5 * Math.cos((f - clearly) / 3) : 1;
  const flick = f >= really ? 0.75 + 0.25 * Math.sin(f * 1.7) * Math.sin(f * 0.9) : 1;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={LAMP} floor={{ color: "#2a1c12", grid: false }} bloom={1} dof={0} blur={1} shadowBox={4} fog={{ color: "#0a0705", near: 4, far: 12 }}>
        <Camera3D keys={keys} seed="v120322-debate" />
        <Block size={[3, 0.08, 1.6]} preset="clay" color="#6b4a2e" position={[0, 0.9, 0]} />
        {/* the notebook's leather cover, a pencil and an inkwell */}
        <Block size={[1.36, 0.02, 0.92]} preset="clay" color="#5a2a1e" position={[0, 0.94, 0]} />
        <mesh position={[0.25, 0.97, 0.55]} rotation-y={0.4} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.012, 0.012, 0.5, 8]} /><meshStandardMaterial color="#d9a21b" /></mesh>
        <mesh position={[-0.85, 1.0, 0.35]}><cylinderGeometry args={[0.08, 0.1, 0.14, 16]} /><meshStandardMaterial color="#1c2230" roughness={0.2} /></mesh>
        {/* the notebook: two pages, the right one turning over */}
        <Block size={[0.6, 0.02, 0.8]} preset="clay" color="#b9ac8a" position={[-0.31, 0.955, 0]} />
        {Array.from({ length: 7 }, (_, i) => <mesh key={`l${i}`} position={[-0.31, 0.962, -0.3 + i * 0.07]}><boxGeometry args={[0.5, 0.002, 0.008]} /><meshStandardMaterial color="#7d8aa6" /></mesh>)}
        <group position={[0, 0.955, 0]} rotation-z={Math.PI * (1 - turn)}>
          <Block size={[0.6, 0.01, 0.8]} preset="clay" color="#cbbf9f" position={[0.31, 0, 0]} />
        </group>
        {/* the pencilled dots */}
        {[0, 1, 2].map((i) => <mesh key={i} position={[-0.45 + i * 0.12, 0.965, 0.05]} material={glow("#3a3a40", 0.4 + 0.6 * blur)}><sphereGeometry args={[0.028, 10, 8]} /></mesh>)}
        <Label3D at={[-0.15, 0.97, 0.05]} offset={[0.25, 0.25, 0.1]} text="?" start={argue} end={end + 10} px={110} color={TECH.amber} align="center" />
        <mesh position={[-1, 1.3, -0.4]} material={glow("#ffcf7a", flick)}><sphereGeometry args={[0.12, 14, 10]} /></mesh>
        <pointLight position={[-1, 1.5, -0.4]} intensity={3 * flick} distance={5} color="#ffcf8a" />
        <Earpiece position={[0.7, 1.0, 0.1]} rotation-z={-1.4} lit={0.3 * k01(f, heard, 8)} />
        <Label3D at={[-0.3, 0.97, 0.2]} offset={[-0.2, -0.35, 0.2]} text="S S S" start={hist + 4} end={end + 10} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Debate;
