// Spin: "The disks turn together on one spindle, {fact3} times a minute, each {fact2} inches across."
// Inside the same cabinet, its sides now glass (3/4 on the stack, as the hook ended). "disks": the stack spins faster;
// "turn": a white mark on the top disk sweeps round; "together": it swings on as
// the whole stack turns as one; "spindle": the spindle lights from top to motor; "times": the speed starts counting on the motor's plate;
// "minute" (close on the motor): the housing shudders as it lands; "each": one disk lifts a little out of the stack and lights; "inches" (medium, side on): a dimension line draws across one disk with
// its width; "across": its arrowheads pop at the edges.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DimensionCallout, diskY, FigLabel3D, Focus, glow, RAMAC, Stage3D, TECH } from "../../three/index";
import { camKeys, Hit, k01, RecTag, Rig, SpeedArcs, WARM } from "./props";

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { rpm?: string; inch?: string } }).fig ?? {};
  const disks = m.at("disks", 1);
  const turn = m.at("turn", 10);
  const together = m.at("together", 16);
  const each = m.at("each", 64);
  const spindle = m.at("spindle", 22);
  const times = m.at("times", 44);
  const minute = m.at("minute", 50);
  const inches = m.at("inches", 70);
  const across = m.at("across", 80);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.28 + 0.12 * k01(x, disks, 10);
  const top = diskY(RAMAC.n - 1);
  const sk = k01(f, spindle, 14);
  const y = diskY(30) + 0.01;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.45} dof={0.5} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1422-spin" blur={0.4} />
        <Focus at={f >= minute && f < inches ? [0, -0.12, 0.15] : [0, 0.3, 0]} range={3} />
        <directionalLight position={[3, 6, 5]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[0.8, 0.6, 1.2]} intensity={3} color="#ffe6c2" />
        <Rig f={f} see={1} spin={spin} hot={30} gapOpen={k01(f, each, 10)} lit={k01(f, each, 8)} hit={[turn, minute]} />
        <Hit f={f} hit={minute} amount={0.08}><mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.152, 0.152, 0.02, 28]} /><meshStandardMaterial color="#4a4e55" roughness={0.5} metalness={0.6} /></mesh></Hit>
        <SpeedArcs y={top + 0.004} spin={spin} k={0.6 + 0.3 * k01(f, disks, 10) - 0.5 * k01(f, turn, 6) + 0.5 * k01(f, spindle, 10)} />
        {/* the mark on the top disk */}
        <group position={[0, top + 0.004, 0]} rotation-y={spin * 0.12 + 0.6 * k01(f, together, 10)}>
          <mesh position={[0.2, 0, 0]} material={glow("#ffffff", k01(f, turn, 6))}><boxGeometry args={[0.16, 0.002, 0.02]} /></mesh>
        </group>
        {/* the spindle lighting top to bottom */}
        {sk > 0.02 && <mesh position={[0, top + 0.05 - (top + 0.1) * sk / 2, 0]} material={glow(TECH.cyan, 0.8)}><cylinderGeometry args={[0.04, 0.04, (top + 0.1) * sk, 16]} /></mesh>}
        {/* the motor's plate with the speed */}
        <mesh position={[0, -0.12, 0.152]}><boxGeometry args={[0.2, 0.09, 0.006]} /><meshStandardMaterial color="#1c2430" roughness={0.55} /></mesh>
        {fig.rpm && <FigLabel3D fig={fig.rpm} caption="rpm" at={[0, -0.12, 0.158]} start={spindle + 24} count={Math.max(10, times - spindle - 24)} face="front" height={0.045} color={TECH.amber} plate={false} />}
        {fig.inch && <DimensionCallout a={[-RAMAC.r, y, 0.02]} b={[RAMAC.r, y, 0.02]} lift={[0, 0.03, 0]} at={inches} text={`${fig.inch} in`} sub="each disk" offset={[0, 0.16, 0]} color={TECH.amber} f={f} />}
        {f >= across && [-1, 1].map((s) => <mesh key={s} position={[s * RAMAC.r, y + 0.03, 0.02]} material={glow(TECH.amber, 0.9)} scale={1 + 0.5 * (1 - k01(f, across, 8))}><sphereGeometry args={[0.012, 10, 8]} /></mesh>)}
      </Stage3D>
    </Freeze>
  );
};
export default Spin;
