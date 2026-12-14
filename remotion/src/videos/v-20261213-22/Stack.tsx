// Stack: "Inside, its data sat on a stack of metal disks as wide as pizzas, all spinning." (QA round 2: no count, one part)
// The same cabinet (medium on "cab"); on "disks" one calm push in through the glass to the whole stack, top face to motor
// (medium on "stackWhole"), where it holds. "metal": the brown faces catch the light; "disks": the count tag lands;
// "wide": the top disk lifts clear, its full width showing, "pizzas": it settles back; "stacked": the gaps light one after
// another up the stack; "spinning": it speeds up; "shaft": the shaft through the stack and the motor under it light.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, diskY, Focus, glow, RAMAC, Stage3D, TECH } from "../../three/index";
import { calmKeys, Drive, k01, pulse, RecTag, ROOM, SpinBlur } from "./props";


const Stack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const inside = m.at("inside", 1);
  const data = m.at("data", 8);
  const metal = m.at("metal", 14);
  const disks = m.at("disks", 30);
  const wide = m.at("wide", 44);
  const pizzas = m.at("pizzas", 54);
  const stacked = m.at("stack", 20);
  const spinning = m.at("spinning", 76);
  const shaft = 100000;
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.4 + 0.5 * k01(x, spinning, 12);
  // the top disk lifts with a little overshoot and settles back down with weight
  const lift = 0.12 * k01(f, wide, 12, Easing.out(Easing.back(1.6))) * (1 - k01(f, pizzas, 14, Easing.in(Easing.quad)));
  const top = diskY(RAMAC.n - 1);
  const shaftK = k01(f, shaft, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.6} dof={0.35} blur={1} light={1} threshold={0.94} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 44)} seed="v1322-stack" drift={0.012} />
        <Focus at={[0, 0.22, 0]} range={2} />
        <directionalLight position={[3, 5, 4]} intensity={1.6 + 0.6 * pulse(f, metal + 6, 14)} color="#fff1dc" castShadow />
        <pointLight position={[1.2, 1.2, 1.2]} intensity={5} color="#cfe3ff" />
        <Drive f={f} spin={spin} see={1} armY={0.5} cabHit={[inside, data]} hit={stacked} n={lift > 0.002 ? RAMAC.n - 1 : RAMAC.n} />
        {/* the top disk itself, lifted clear of the stack (the stack drawn one disk short meanwhile) */}
        {lift > 0.002 && (
          <mesh position={[0, top + lift, 0]} rotation-y={spin} castShadow>
            <cylinderGeometry args={[RAMAC.r, RAMAC.r, RAMAC.thick, 64]} />
            <meshStandardMaterial color="#8a4a24" roughness={0.3} metalness={0.4} />
          </mesh>
        )}
        {lift > 0.01 && <mesh position={[0, top + lift, 0]} material={glow(TECH.amber, 0.5 * Math.min(1, lift / 0.08))}><cylinderGeometry args={[RAMAC.r + 0.006, RAMAC.r + 0.006, RAMAC.thick * 1.4, 64, 1, true]} /></mesh>}
        {Array.from({ length: 10 }, (_, i) => {
          const k = pulse(f, stacked + i * 2, 6);
          return k > 0.02 ? <mesh key={i} position={[0, diskY(i * 5 + 2), 0]} material={glow(TECH.cyan, k)}><cylinderGeometry args={[RAMAC.r + 0.006, RAMAC.r + 0.006, 0.004, 64, 1, true]} /></mesh> : null;
        })}
        <SpinBlur spin={spin} k={(lift > 0.002 ? 0 : 1) * k01(f, spinning, 10)} />
        {/* the one shaft: its top above the stack and the motor below light on "shaft" */}
        {shaftK > 0.02 && (
          <group>
            <mesh position={[0, top + 0.04, 0]} material={glow(TECH.cyan, 0.8 * shaftK)}><cylinderGeometry args={[0.042, 0.042, 0.1, 24]} /></mesh>
            <mesh position={[0, -0.12, 0]} material={glow(TECH.cyan, 0.35 * shaftK)}><cylinderGeometry args={[0.16, 0.17, 0.21, 32, 1, true]} /></mesh>
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Stack;
