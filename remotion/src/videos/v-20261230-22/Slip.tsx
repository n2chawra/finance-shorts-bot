// Slip: "That finger sits loose in its notch, so the thread slips through the gap on either side."
// Close on the lit finger in its notch, from the case's open face, the red loop arriving at it. "finger": light comes
// through the gaps round its tip (two slivers either side). "loose": the case rocks a hair one way and the gap on one side
// opens. "slips": the red thread slides down through that gap. "gap": extreme close as it squeezes through; GAP writes
// on. "either": the case rocks back the other way and the thread passes the far side: the loop is now round the whole
// case.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH, type CamAnchor } from "../../three/index";
import { A_UNDER, camKeys, FINGER, HC, HOOK, k01, S, keys, linear, Machine, NOTCH, poseAtLoop, TableStage } from "./props";

// the gap shot pushes in from further out and straighter on, so the case face and the finger stay clear of the near plane
const A: Record<string, CamAnchor> = { finger: A_UNDER.finger!, gap: { look: [NOTCH[0], NOTCH[1] - 0.01, NOTCH[2]], dir: [-0.96, 0.14, 0.22], d: 1.6 } };

/** A sliver of light in the notch beside the finger (side -1 or +1), `k` 0..1. */
const Sliver: React.FC<{ side: number; k: number; rock: number }> = ({ side, k, rock }) => {
  const kq = Math.round(Math.max(0, Math.min(1, k)) * 10) / 10;
  if (kq <= 0) return null;
  const R = HOOK.notchBottomR + 0.0011;
  const phi = HOOK.fingerPhi + (side * (HOOK.notchW + HOOK.fingerW)) / (4 * R) + (rock * HOOK.rock) / 2;
  const pos: [number, number, number] = [HC[0] - 0.047, HC[1] + R * S * Math.cos(phi), HC[2] + R * S * Math.sin(phi)];
  return (
    <group position={pos} rotation={[phi, 0, 0]}>
      {/* the bright light coming through the gap, filling it edge to edge, and a soft halo round it */}
      <mesh material={glow("#fff4dc", kq)} userData={{ noClip: true }}><boxGeometry args={[0.004, 0.026, 0.009]} /></mesh>
      <mesh position={[-0.002, 0, 0]} material={glow("#ffd890", 0.35 * kq)} userData={{ noClip: true }}><boxGeometry args={[0.002, 0.034, 0.016]} /></mesh>
    </group>
  );
};

const Slip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const finger = m.at("finger", 16);
  const loose = m.at("loose", 32);
  const slips = m.at("slips", 86);
  const gap = m.at("gap", 109);
  const either = m.at("either", 124);
  const end = p.beat.frames;
  const l = keys(f, [[0, 0.836], [slips, 0.842], [gap + 10, 0.862], [either, 0.874], [end, 0.9]], linear);
  const rock = keys(f, [[loose, 0], [loose + 12, 1], [either, 1], [either + 12, -1]]);
  const light = k01(f, finger, 10);
  return (
    <TableStage f={f}>
      <Camera3D keys={camKeys(p, A)} seed="v3022-slip" drift={0.002} />
      <Focus at={NOTCH} range={0.15} />
      <Machine pose={poseAtLoop(l)} hook={{ finger: 1, rock, stop: 0.35, bobbinGlow: 0.4 }} f={f} hit={[slips, either]} />
      <Sliver side={-1} k={light * (0.6 + 0.4 * Math.max(0, rock))} rock={rock} />
      <Sliver side={1} k={light * (0.6 + 0.4 * Math.max(0, -rock))} rock={rock} />
      <Label3D at={NOTCH} offset={[-0.03, 0.06, 0.04]} text="LOOSE" start={loose + 2} end={slips} px={54} color={TECH.white} dot={0.003} />
      <Label3D at={[FINGER[0], FINGER[1] - 0.01, FINGER[2]]} offset={[-0.03, -0.06, 0.04]} text="GAP" start={gap + 2} px={56} color={TECH.amber} dot={0.003} />
    </TableStage>
  );
};
export default Slip;
