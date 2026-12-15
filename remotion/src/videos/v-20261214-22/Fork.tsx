// Fork: "Then it slides in between two disks. Its fork reads the face above and the face below."
// Close on the carriage level with the lit disk, the fork's two fingers in frame. "slides": the gap above the lit disk
// opens a little; "between": the fork glides in toward the spindle and eases to a stop, its heads just clear of both
// faces; "fork" (close, nearly level with the gap): its two heads light; "above": the upper head's beam touches the
// face above and its magnetic spots stream past it; "below" (medium on the gap): the lower head does the same on the
// face below, both streams running as the disks turn.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, diskY, Focus, glow, RAMAC, Stage3D } from "../../three/index";
import { ANCH, armAt, camKeys, HOT, k01, RecTag, Rig, WARM } from "./props";

type V3 = [number, number, number];
const anchors = {
  ...ANCH,
  fork: { look: [0.34, 0.52, 0.02] as V3, dir: [0.8, 0.28, 1] as V3, d: 2.2 },
  forkSide: { look: [0.2, 0.52, 0.04] as V3, dir: [0.5, 0.75, 1] as V3, d: 2.0 },
  gap: { look: [0.16, 0.52, 0.02] as V3, dir: [0.6, 0.7, 1] as V3, d: 1.5 },
};

/** Magnetic spots streaming past one head along its track (an arc on the face just above or below the fork). */
const Stream: React.FC<{ y: number; r: number; k: number; spin: number; color: string }> = ({ y, r, k, spin, color }) => (
  <group position={[0, y, 0]}>
    {Array.from({ length: 14 }, (_, i) => {
      const u = ((i / 14 + spin * 0.06) % 1 + 1) % 1;
      const a = -0.55 + 1.1 * u;
      const fade = Math.sin(Math.PI * u);
      return <mesh key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} rotation-y={-a} material={glow(color, k * fade)} scale={[0.014, 0.003, 0.03]}><boxGeometry args={[1, 1, 1]} /></mesh>;
    })}
  </group>
);

const Fork: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slides = m.at("slides", 20);
  const between = m.at("between", 42);
  const fork = m.at("fork", 97);
  const above = m.at("above", 132);
  const below = m.at("below", 166);
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.3;
  const gap = k01(f, slides, 14);
  const reach = k01(f, between, 30, Easing.out(Easing.back(0.5)));
  const inX = RAMAC.railX - 0.04 - (RAMAC.railX - 0.2) * Math.min(1, reach);
  const yFork = armAt(HOT, gap);
  const yUp = diskY(HOT + 1, HOT, gap) - RAMAC.thick / 2 - 0.0015;
  const yDn = diskY(HOT, HOT, gap) + RAMAC.thick / 2 + 0.0015;
  const kUp = k01(f, above, 10), kDn = k01(f, below, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.3} dof={0.5} blur={0.5} light={1} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, anchors)} seed="v1422-fork" blur={0.4} />
        <Focus at={[inX + 0.05, yFork, 0]} range={1.5} />
        <directionalLight position={[3, 5, 5]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[0.9, 1.1, 1.2]} intensity={1.6} color="#ffe6c2" />
        <Rig f={f} see={1} room={false} spin={spin} hot={HOT} gapOpen={gap} lit={0.6} armY={yFork} reach={reach} armLit={k01(f, fork, 6)} hit={[fork]} ghost={k01(f, fork - 4, 16)} />
        {/* the disk just above the fork, kept as a tinted see-through face so "the face above" still reads as a disk */}
        {(() => {
          const g = k01(f, fork - 4, 16);
          return g > 0.02 ? <mesh position={[0, yUp + RAMAC.thick / 2 + 0.0015, 0]}><cylinderGeometry args={[RAMAC.r + 0.001, RAMAC.r + 0.001, RAMAC.thick, 64]} /><meshStandardMaterial color="#9a5a32" transparent opacity={0.35 * g} depthWrite={false} roughness={0.4} /></mesh> : null;
        })()}
        {/* the beams from each head to its face, then the spots streaming past */}
        {kUp > 0.02 && <mesh position={[inX + 0.01, (yFork + 0.011 + yUp) / 2, 0]} material={glow("#9fe8ff", 0.8 * kUp)}><boxGeometry args={[0.02, Math.max(0.001, yUp - yFork - 0.011), 0.02]} /></mesh>}
        {kDn > 0.02 && <mesh position={[inX + 0.01, (yFork - 0.011 + yDn) / 2, 0]} material={glow("#ffd27a", 0.8 * kDn)}><boxGeometry args={[0.02, Math.max(0.001, yFork - 0.011 - yDn), 0.02]} /></mesh>}
        {kUp > 0.02 && <Stream y={yUp} r={inX + 0.01} k={kUp} spin={spin} color="#9fe8ff" />}
        {kDn > 0.02 && <Stream y={yDn} r={inX + 0.01} k={kDn} spin={spin} color="#ffd27a" />}
      </Stage3D>
    </Freeze>
  );
};
export default Fork;
