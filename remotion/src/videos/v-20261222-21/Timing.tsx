// Timing: "Get one blade there a moment early and they'd hit. So what keeps time, with no computer watching?"
// Close over the overlap. "early": a ghost front blade swings in early toward a rear blade; "hit": a red flash where it
// would hit, then it fades; "time": the "?" over the spine pulses; "computer": a ghost chip over the hub, crossed out;
// "watching" (medium): the real blades keep crossing cleanly.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, ChipPackage, CHK, Focus, glow, Label3D, rotorAngles, TECH } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

const Timing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bladeW = m.at("blade", 3);
  const timing = m.at("early", 8);
  const perfect = m.at("hit", 20);
  const time = m.at("time", 40);
  const computer = m.at("computer", 52);
  const turn = m.at("watching", 64);
  const chip = k01(f, computer, 6) * (1 - k01(f, turn + 6, 10));
  const psi = Math.PI - 0.6 + f * 0.03;
  const ghost = k01(f, timing, 8) * (1 - k01(f, perfect + 8, 10));
  const ga = rotorAngles(psi + 0.5).front[0]!;
  const fh = at(CHK.front);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />}
        heli={{ psi, blur: 0, frontLit: 0.3, rearLit: 0.3, overlap: 0.7, markFront: f >= bladeW ? 0 : -1, markRear: f >= bladeW ? 1 : -1 }} hit={[perfect, time, turn]}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 24)} seed="v2221-timing" />
        <Focus at={A.overlap!.look} range={6} />
        {ghost > 0.02 && (
          <group position={[fh[0], fh[1] + 0.06, 0]} rotation-y={ga}>
            <mesh position={[CHK.R / 2 + 0.15, 0, 0]}>
              <BevelGeometry args={[CHK.R - 0.3, 0.04, 0.26]} />
              <meshBasicMaterial color="#ffd23a" transparent opacity={0.7 * ghost} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        )}
        {pulse(f, perfect + 4, 10) > 0.02 && (
          <mesh position={at([0, (CHK.front[1] + CHK.rear[1]) / 2 + 0.1, 0])} material={glow("#ff4a4a", 0.3 + 0.6 * pulse(f, perfect + 4, 10))}><sphereGeometry args={[0.45 + 0.9 * pulse(f, perfect + 4, 10), 20, 14]} /></mesh>
        )}
        <Label3D at={at([0, CHK.shaftY + 1.6, 0])} offset={[0, 0.6, 0.6]} text="?" start={0} px={Math.round(140 + 30 * Math.max(0, 1 - Math.abs(f - time - 4) / 10))} color={TECH.amber} />
        {chip > 0.02 && (
          <group position={at([CHK.front[0] - 0.6, CHK.front[1] + 1.2, 0.4])} rotation-x={0.5} rotation-y={0.5} scale={Math.min(1.08, chip * 1.08) * 1.1}>
            <ChipPackage size={1} seed="v2221-fc" lit={0.5} />
            <mesh position={[0, 0.25, 0]} rotation-y={0.8} material={glow("#ff4a4a", 0.95)}><boxGeometry args={[1.5 * k01(f, computer + 6, 8), 0.06, 0.12]} /></mesh>
          </group>
        )}
      </Valley3D>
    </Freeze>
  );
};
export default Timing;
