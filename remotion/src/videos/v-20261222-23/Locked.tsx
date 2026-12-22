// Locked: "Both rotors hang off that one shaft, so neither can speed up or slow down alone, even lifting up to {fact3}
// pounds of fuel, crew and cargo." The whole Chinook in x-ray. "Both": rotors and shaft light; "shaft": it flashes white; "neither": both spin
// up together; "speed": faster in step; "slow": slower in step; "alone": a ghost rear rotor tries to run ahead and snaps
// back; "lifting": to its side as it rises; "pounds": a useful-load plate on
// the fuselage lights with the figure; "crew": seats light in the cabin; "cargo": pallets on the floor and fuel cells.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CHK, FigLabel3D, Focus, glow, mat, paintedMetal, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

const Locked: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const both = m.at("both", 2);
  const steel = m.at("shaft", 20);
  const neither = m.at("neither", 34);
  const speed = m.at("speed", 46);
  const slow = m.at("slow", 62);
  const alone = m.at("alone", 74);
  const carrying = m.at("lifting", 80);
  const upW = m.at("up", 96);
  const crew = m.at("crew", 124);
  const cargo = m.at("cargo", 132);
  const pounds = m.at("pounds", 110);
  const fuel = m.at("fuel", 118);
  const fig = (p.beat.params as { fig?: { load?: string } }).fig ?? {};
  const ghost = k01(f, alone, 6) * (1 - k01(f, alone + 16, 8));
  // speed (radians a frame) rises on "speed" and falls on "slow"; the angle is its running sum, closed form per stretch
  const v = (t: number) => 0.06 + 0.08 * k01(t, speed, 10) - 0.11 * k01(t, slow, 10);
  let psi = 0;
  for (let t = 0; t < f; t++) psi += v(t);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi, blur: 0.15, see: 1, shaftLit: k01(f, both, 8) + 0.6 * pulse(f, steel + 4, 10), shaftSpin: psi * 3, frontLit: 0.6 * k01(f, both, 8), rearLit: 0.6 * k01(f, both, 8), overlap: 0.5, combLit: 0.5, fwdLit: 0.5, fuelLit: k01(f, fuel, 8) }} hit={[steel, neither, slow, alone]}
        rise={0.4 * k01(f, carrying, 20)}
        inHeli={<>
          {/* the useful-load plate on the cabin side: a dark panel in an amber frame that lights on "up" */}
          <mesh position={[0.3, 1.2, CHK.w / 2 + 0.03]} material={k01(f, upW, 6) > 0.5 ? glow("#ffb340", 0.95) : mat("brushed", "#8a929c")}><boxGeometry args={[1.9, 0.78, 0.03]} /></mesh>
          <mesh position={[0.3, 1.2, CHK.w / 2 + 0.05]} material={mat("blackPlastic", "#0c1018")}><boxGeometry args={[1.78, 0.66, 0.02]} /></mesh>
          {[-1.2, -0.6, 0, 0.6, 1.2].map((x, i) => <mesh key={i} position={[x, 0.6, 0.42]} material={k01(f, crew + i * 2, 6) > 0.5 ? glow("#38e1ff", 0.9) : mat("blackPlastic", "#2a3038")}><boxGeometry args={[0.26, 0.42, 0.26]} /></mesh>)}
          {[-1.6, -0.4, 0.8].map((x, i) => <mesh key={`c${i}`} position={[x, 0.45, -0.2]} material={k01(f, cargo + i * 2, 6) > 0.5 ? mat("glossy", "#c8742e", { emissive: "#ffb340", emissiveIntensity: 0.6 }) : paintedMetal("#6b5a3a")}><boxGeometry args={[0.9, 0.42, 0.6]} /></mesh>)}
          <mesh position={[0, 0.2, 0]} material={mat("brushed", "#59606a")}><boxGeometry args={[4.5, 0.06, 1.2]} /></mesh>
        </>}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 50)} seed="v2221-locked" />
        <Focus at={f < carrying ? A.whole!.look : A.plate!.look} range={8} />
        {ghost > 0.02 && (
          <group position={at(CHK.rear)} rotation-y={-psi - 0.9 * ghost}>
            <mesh position={[0, 0.3, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.3, CHK.R, 48, 1, 0, Math.PI / 3]} /><meshBasicMaterial color="#ff6a6a" transparent opacity={0.45 * ghost} depthWrite={false} side={2} toneMapped={false} /></mesh>
          </group>
        )}
        {fig.load && <FigLabel3D fig={fig.load} caption="pounds of useful load" at={at([0.3, 1.2, CHK.w / 2 + 0.09])} start={m.at("load", pounds - 12)} count={18} px={118} color={TECH.amber} />}
      </Valley3D>
    </Freeze>
  );
};
export default Locked;
