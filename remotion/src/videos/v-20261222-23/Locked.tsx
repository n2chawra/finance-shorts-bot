// Locked: "Both rotors hang off that one shaft, so neither can speed up or slow down alone, even lifting up to {fact3}
// pounds of fuel, crew and cargo." High over the x-rayed Chinook, the whole drive in frame, a cargo container resting on
// its slings on the valley floor below. "Both": both rotor rims and the shaft light together; "shaft": a pulse of light runs
// along it; "neither"/"speed": both rotors spin up together, blurring into discs at the same moment; "slow": both slow
// together, back to blades; "alone": a red ghost of a rear blade tries to run ahead and is pulled back as the shaft
// flashes; "lifting" (medium on the load): the Chinook climbs, the slings go taut and the container lifts off the ground;
// "load"/"pounds": the figure counts up on the container; "fuel": the fuel tanks light; "crew": the cabin seats; "cargo":
// the container.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CargoBox, CHK, FigLabel3D, Focus, glow, mat, TECH } from "../../three/index";
import { A, at, glideKeys, H, IllTag, k01, pulse, Valley3D } from "./props";

const Locked: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const both = m.at("both", 9);
  const steel = m.at("shaft", 62);
  const neither = m.at("neither", 79);
  const speed = m.at("speed", 96);
  const slow = m.at("slow", 123);
  const alone = m.at("alone", 140);
  const lifting = m.at("lifting", 157);
  const load = m.at("load", 201);
  const pounds = m.at("pounds", 227);
  const fuel = pounds + 14; // "fuel" follows "pounds of"
  const crew = m.at("crew", 253);
  const cargo = m.at("cargo", 270);
  const fig = (p.beat.params as { fig?: { load?: string } }).fig ?? {};
  // rotor speed (radians a frame): up on "speed", back down on "slow"; the angle is its running sum
  const v = (t: number) => 0.05 + 0.12 * k01(t, speed - 4, 12) - 0.12 * k01(t, slow, 14);
  let psi = 0;
  for (let t = 0; t < f; t++) psi += v(t);
  const fast = k01(f, speed - 4, 12) * (1 - k01(f, slow, 14));
  const ghost = k01(f, alone, 6) * (1 - k01(f, alone + 14, 8));
  const tug = Math.sin(Math.PI * k01(f, alone, 14, (x) => x)) * 0.7;
  // the lift: the Chinook climbs; the slings take up their slack, then the container leaves the ground
  const rise = 1.6 * k01(f, lifting, 40);
  const lift = 1.2 * k01(f, lifting + 14, 34);
  const drop = H[1] - 0.05 - 0.9 + rise - lift;
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />} rise={rise}
        heli={{ psi, blur: 0.9 * fast, see: 1, shaftLit: 0.4 + 0.6 * k01(f, both, 8) * (1 - 0.5 * k01(f, lifting, 10)) + 0.6 * pulse(f, steel + 6, 12) + 0.8 * pulse(f, alone + 8, 8), shaftSpin: psi * 3, frontLit: 0.7 * k01(f, both, 8), rearLit: 0.7 * k01(f, both, 8), combLit: 0.5, fwdLit: 0.5, fuelLit: k01(f, fuel, 8), trail: 1 - fast, markFront: 0, markRear: 1 }} hit={[steel, speed, slow, alone, lifting]}
        inHeli={<>
          {/* the cabin's troop seats and floor, lit on "crew" */}
          <mesh position={[0, 0.2, 0]} material={mat("brushed", "#59606a")}><boxGeometry args={[4.5, 0.06, 1.2]} /></mesh>
          {[-1.6, -1.0, -0.4, 0.2, 0.8, 1.4].map((x, i) => [0.42, -0.42].map((z, j) => <mesh key={`s${i}${j}`} position={[x, 0.55, z]} material={k01(f, crew + i, 6) > 0.5 ? glow("#38e1ff", 0.9) : mat("blackPlastic", "#2a3038")}><boxGeometry args={[0.3, 0.5, 0.26]} /></mesh>))}
          {/* the cargo container on four slings from the belly hook */}
          <group position={CHK.hook}><CargoBox drop={drop} lit={k01(f, cargo, 8)} /></group>
          {fig.load && <FigLabel3D fig={fig.load} caption="pounds of useful load" at={[CHK.hook[0], CHK.hook[1] - drop - 0.45, 0.62]} start={load} count={18} px={110} color={TECH.amber} />}
        </>}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 30)} seed="v2221-locked" />
        <Focus at={f < steel ? A.spineTop!.look : f < lifting ? A.shaftClose!.look : A.lift!.look} range={10} />
        {ghost > 0.02 && (
          <group position={at(CHK.rear)} rotation-y={-psi + 4 * Math.PI / 3 + 2 * Math.PI / 3 - tug}>
            <mesh position={[CHK.R / 2 + 0.31, 0.14, 0]} material={glow("#ff5a4a", 0.85 * ghost)}><boxGeometry args={[CHK.R - 0.62, 0.05, 0.32]} /></mesh>
          </group>
        )}
      </Valley3D>
    </Freeze>
  );
};
export default Locked;
