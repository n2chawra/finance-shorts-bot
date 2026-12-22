// Timing: "Get one blade there a moment early and they'd hit. So what keeps time, with no computer watching?"
// Close over the overlap, the rotors turning slowly. "early": a ghost of the yellow front blade swings ahead of it, into the
// patch where a red rear blade is passing; "hit": the two meet, a red shock ring and a HIT tag at the spot, then the ghost
// fades; "time": the "?" over the spine pulses; "computer": a flight-computer chip rises over the front hub and is struck
// through in red; "watching" (medium): the camera eases back, the real blades still taking turns cleanly.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, ChipPackage, CHK, Focus, glow, Label3D, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

const Timing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bladeW = m.at("blade", 21);
  const timing = m.at("early", 49);
  const perfect = m.at("hit", 20);
  const time = m.at("time", 40);
  const computer = m.at("computer", 52);
  const turn = m.at("watching", 64);
  const chip = k01(f, computer, 8) * (1 - k01(f, turn + 8, 10));
  // at "hit" a rear blade points straight at the front hub (psi ≡ 0 mod 2π/3): the real front blades are 60° clear of it
  const psi = (f - perfect - 3) * 0.022;
  const ghost = k01(f, bladeW, 8) * (1 - k01(f, perfect + 14, 10));
  // the ghost leaves the marked front blade's angle (psi) and swings ahead to π, into the patch, landing on "hit"
  // it creeps ahead from "blade", then lunges on "early" so it lands in the patch on "hit"
  const reach = 0.3 * k01(f, bladeW + 4, Math.max(8, timing - bladeW - 4)) + 0.7 * k01(f, timing, Math.max(8, perfect - timing));
  const ga = psi + (Math.PI - psi) * reach;
  const fh = at(CHK.front);
  const meet = at([0, (CHK.front[1] + CHK.rear[1]) / 2 + 0.1, 0]);
  const bang = pulse(f, perfect + 3, 12);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi, blur: 0, frontLit: 0.35, rearLit: 0.35 + 0.5 * bang, overlap: 0.7, turns: 1 - 0.6 * ghost, trail: 1, markFront: 0, markRear: 1 }} hit={[perfect, time, turn]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 28)} seed="v2221-timing" />
        <Focus at={A.overlap!.look} range={9} />
        {/* the early swing's streak: a wedge of yellow light behind the ghost, from where the blade should be to where it is */}
        {ghost > 0.02 && ga - psi > 0.05 && (
          <group position={[fh[0], fh[1] + 0.2, 0]} rotation-x={-Math.PI / 2}>
            <mesh><ringGeometry args={[CHK.R * 0.35, CHK.R, 32, 1, psi, ga - psi]} /><meshBasicMaterial color="#ffe14a" transparent opacity={0.6 * ghost} depthWrite={false} side={2} toneMapped={false} /></mesh>
          </group>
        )}
        {ghost > 0.02 && (
          <group position={[fh[0], fh[1] + 0.07, 0]} rotation-y={ga}>
            <mesh position={[CHK.R / 2 + 0.31, 0.12, 0]} material={glow("#ffd23a", 0.95 * ghost)}>
              <BevelGeometry args={[CHK.R - 0.62, 0.06, 0.34]} />
            </mesh>
          </group>
        )}
        {bang > 0.02 && (
          <group position={meet} rotation-x={-Math.PI / 2}>
            <mesh material={glow("#ff3a3a", 0.95 * bang)}><torusGeometry args={[0.3 + 1.0 * (1 - bang), 0.08, 8, 40]} /></mesh>
            <mesh material={glow("#ffd0c0", 0.9 * bang)}><circleGeometry args={[0.28 * bang + 0.05, 24]} /></mesh>
          </group>
        )}
        <Label3D at={meet} offset={[0.3, 0.9, 0.6]} text="HIT" start={perfect} end={perfect + 22} px={84} color="#ff5a4a" />
        {/* the open question sits over the spine behind the aft hub, clear of the patch where the blades meet */}
        <Label3D at={at([-1.3, CHK.shaftY + 1.0, 0.3])} offset={[-0.3, 0.3, 0.6]} text="?" start={0} px={Math.round(140 + 40 * pulse(f, time + 4, 10))} color={TECH.amber} />
        {chip > 0.02 && (
          <group position={at([CHK.front[0] - 0.6, CHK.front[1] + 1.0 + 0.4 * chip, 0.4])} rotation-x={0.5} rotation-y={0.5 + f * 0.01} scale={Math.min(1.08, chip * 1.08) * 1.2}>
            <ChipPackage size={1} seed="v2221-fc" lit={0.5} />
            <mesh position={[0, 0.25, 0]} rotation-y={0.8} material={glow("#ff4a4a", 0.95)}><boxGeometry args={[1.9 * k01(f, computer + 8, 8), 0.1, 0.22]} /></mesh>
          </group>
        )}
      </Valley3D>
    </Freeze>
  );
};
export default Timing;
