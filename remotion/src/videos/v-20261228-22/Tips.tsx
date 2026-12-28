// Tips: "In flight, its wing never moves, though something inside it spins."
// From above the right wing in plane flight, the nacelle at the top of the frame, the desert far below. "flight": the
// desert starts streaming past below; "wing": a cold line runs along the wing's leading edge from root to tip, the wing
// rock still; "never": a lock clamps onto the wing root; "inside": the camera pushes in on the patch where the skin goes
// see-through over a dark bar under its "?"; "spins": the bar spins up to a blur (its yellow stripe whirling).
import { Easing } from "remotion";
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, GlowLine, OSP, TECH, type V3 } from "../../three/index";
import { Ask, BAR_Q, Dusk3D, k01, patchSee, shot, travelled } from "./props";

const LE = (z: number): V3 => [1.24 + z * Math.tan((6 * Math.PI) / 180) + 0.05, OSP.wingY + 0.12, z];

/** A padlock standing on the wing root, turned to face the camera (`yaw`, `pitch`): a body with a keyhole and a steel
 * shackle; `k` 0..1 drops it in on an arc, it slams on `hit` (squash, then settles). */
const Lock: React.FC<{ at: V3; k: number; f: number; hit: number; yaw: number; pitch: number }> = ({ at, k, f, hit, yaw, pitch }) => {
  if (k < 0.02) return null;
  const e = 1 - (1 - k) * (1 - k);
  const slam = Math.max(0, 1 - Math.abs(f - hit - 2) / 4);
  const settle = f > hit + 2 ? 0.06 * Math.exp(-(f - hit - 2) / 5) * Math.sin((f - hit - 2) / 1.6) : 0;
  return (
    <group position={[at[0], at[1] + 2.2 * (1 - e), at[2]]} rotation-y={yaw}>
      <group rotation-x={pitch} scale={[1 + 0.12 * slam, 1 - 0.14 * slam + settle, 1]}>
        <mesh position={[0, 0.5, 0]} material={glow(TECH.amber, 0.95)} userData={{ noClip: true }}><boxGeometry args={[1.0, 0.8, 0.3]} /></mesh>
        <mesh position={[0, 0.98, 0]} material={glow("#e8eef5", 0.9)} userData={{ noClip: true }}><torusGeometry args={[0.3, 0.075, 10, 24, Math.PI]} /></mesh>
        <mesh position={[-0.3, 0.92, 0]} material={glow("#e8eef5", 0.9)} userData={{ noClip: true }}><cylinderGeometry args={[0.075, 0.075, 0.16, 10]} /></mesh>
        <mesh position={[0.3, 0.92, 0]} material={glow("#e8eef5", 0.9)} userData={{ noClip: true }}><cylinderGeometry args={[0.075, 0.075, 0.16, 10]} /></mesh>
        <mesh position={[0, 0.52, 0.16]} material={glow("#3a2208", 1)} userData={{ noClip: true }}><circleGeometry args={[0.1, 16]} /></mesh>
        <mesh position={[0, 0.38, 0.16]} material={glow("#3a2208", 1)} userData={{ noClip: true }}><planeGeometry args={[0.07, 0.2]} /></mesh>
      </group>
    </group>
  );
};

/** From behind and above the right wing: the cabin roof, the whole right wing and its nacelle pointing ahead. */
const VIEW: V3 = [-0.42, 0.72, 0.62];
const YAW = Math.atan2(VIEW[0], VIEW[2]);
const PITCH = -Math.atan2(VIEW[1], Math.hypot(VIEW[0], VIEW[2]));

const Tips: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const flight = m.at("flight", 6);
  const wing = m.at("wing", 24);
  const never = m.at("never", 30);
  const inside = m.at("inside", 62);
  const spins = m.at("spins", 74);
  const travel = travelled(f, (g) => 1.2 + 1.6 * k01(g, flight - 2, 16));
  const spinRate = (g: number) => 0.12 + 0.55 * k01(g, spins - 2, 14);
  const spin = travelled(f, spinRate);
  const wide = { look: [0.2, 3.5, 3.4] as V3, dir: VIEW, d: 21 };
  const close = { look: [OSP.shaftX(2.7), OSP.shaftY, 2.7] as V3, dir: VIEW, d: 21 };
  // held on the whole right wing while it says the wing doesn't move; one push on "inside" onto the see-through patch
  const cam = [shot(wide, 0, 1), shot(wide, inside, 0.97), shot(close, Math.max(inside + 30, p.beat.frames - 2), 0.66, { ease: Easing.inOut(Easing.sin) })];
  const le: V3[] = Array.from({ length: 20 }, (_, i) => LE(0.6 + (5.7 * i) / 19));
  return (
    <Dusk3D f={f} ground={{ kind: "run", y: -45, travel }} bob={0.03}
      jet={{ tilt: 0, gear: 0, wingSee: patchSee(0.75 + 0.25 * k01(f, inside, 10)), shaft: true, shaftSpin: spin, shaftLit: 0.35 * k01(f, spins - 2, 10) }} hit={[never, spins]}>
      <Camera3D keys={cam} seed="v2822-tips" />
      <Focus at={f < inside + 10 ? wide.look : close.look} range={8} />
      <GlowLine points={le} color="#bfe9ff" width={7} k={k01(f, wing - 2, 14)} />
      <Lock at={[0.3, OSP.wingY + 0.35, 0.9]} k={k01(f, never - 8, 8)} f={f} hit={never} yaw={YAW} pitch={PITCH} />
      <Ask at={[BAR_Q[0], BAR_Q[1] + 0.12 * Math.sin(f / 7), BAR_Q[2]]} start={-30} end={spins + 6} px={110} />
    </Dusk3D>
  );
};
export default Tips;
