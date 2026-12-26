// Aim: "So why squash it? The laser can't focus that small, so the first shot spreads the tin into a wide target,"
// Back in the vessel, looking up the laser's path at the falling drop from just above the collector (close): the tiny
// round drop against the dark top of the vessel, the stream of drops far behind. "laser": the thick main beam's glow
// rises up its path toward the drop. "focus" (medium): a wide gold ring, the big laser's spot, snaps round the tiny
// drop, far bigger than it. "first": the weak red pulse comes up and hits the drop. "spreads" (a slow turn round it):
// the drop spreads into a wide thin disc that fills the ring. "target": the ring locks onto the disc's edge and the
// main beam's aiming dot lands on its centre.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH } from "../../three/index";
import { LASER_PATH, LaserPulse, TinDrop } from "../../three/EuvSource";
import { A, camKeys, DROP_UP, IllTag, k01, SourceStage } from "./props";

const Aim: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const laser = m.at("laser", 46);
  const focus = m.at("focus", 63);
  const first = m.at("first", 105);
  const spreads = m.at("spreads", 122);
  const target = m.at("target", 165);
  const state = k01(f, spreads, 18, (t) => 1 - Math.pow(1 - t, 2.4));
  const ringIn = k01(f, focus, 12, Easing.out(Easing.back(1.8)));
  const lock = k01(f, target, 10);
  const ringR = (0.135 - 0.025 * lock) * (1.8 - 0.8 * ringIn);
  const ringCol = lock > 0.5 ? TECH.cyan : "#ffc23a";
  const dot = k01(f, target + 4, 8, Easing.out(Easing.back(2)));
  const pre = f < first - 9 ? 0 : k01(f, first - 9, 10) + k01(f, first + 6, 20);
  return (
    <SourceStage f={f} stream={{ clear: 0.25 }} hit={[focus, spreads]} vessel={{ mirrorLit: 0.15 }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2621-aim" drift={0.002} />
      <Focus at={[0, 0, 0]} range={0.5} />
      <TinDrop state={state} size={DROP_UP} at={[0, 0, 0]} face={0} f={f} seed="v2621-aim" />
      {/* the main pulse waits under the drop (it fires in the next beat) */}
      <LaserPulse from={LASER_PATH.from} to={[0, -0.02, 0]} k={0.86 * k01(f, laser, 14)} power={1} flare={false} f={f} />
      <LaserPulse from={LASER_PATH.from} to={[0, 0, 0]} k={pre} power={0} f={f} />
      {ringIn > 0.01 && (
        <group rotation-x={Math.PI / 2}>
          <mesh material={glow(ringCol, Math.round((0.6 + 0.35 * ringIn) * 20) / 20)}><torusGeometry args={[ringR, 0.0045, 10, 72]} /></mesh>
          <mesh material={glow(ringCol, 0.25)}><ringGeometry args={[ringR * 0.97, ringR * 1.03, 72]} /></mesh>
        </group>
      )}
      {dot > 0.01 && (
        <group position={[0, -0.006, 0]} rotation-x={Math.PI / 2}>
          <mesh scale={dot} material={glow("#ff9a4a", 0.95)}><circleGeometry args={[0.014, 24]} /></mesh>
          {[0, Math.PI / 2].map((r) => <mesh key={r} rotation-z={r} scale={[1, dot, 1]} material={glow("#ff9a4a", 0.8)}><planeGeometry args={[0.0035, 0.09]} /></mesh>)}
        </group>
      )}
      <Label3D at={[ringR * 0.7, 0, ringR * 0.7]} offset={[0.06, 0.09, 0.05]} text="BIG LASER'S SPOT" sub="wider than the drop" start={focus + 6} end={target} px={52} color="#ffc23a" />
      <Label3D at={[0.1, 0, 0.06]} offset={[0.05, 0.1, 0.05]} text="WIDE TARGET" start={target + 4} px={58} color={TECH.cyan} />
    </SourceStage>
  );
};
export default Aim;
