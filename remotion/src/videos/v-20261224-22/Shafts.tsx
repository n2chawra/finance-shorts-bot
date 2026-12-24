// Shafts: "Hovey-Kelley, Apple's outside designers, let a loose steel ball ride on two shafts at right angles,"
// A workbench in the studio: the see-through Apple mouse on a pencil sketch of its own layout. "Apple's": its seams
// glow. "outside": the shell and button lift off and away, the works left on the base. "let": the sketch under it
// brightens. "loose": the steel ball drops back into its socket from above and rolls free. "steel": it catches the
// light as it turns. "ball" (medium on the ball): it settles against the two shafts. "shafts": both shafts light where
// they touch it. "angles" (close on the two): a right-angle mark draws between them.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BallMouse, Camera3D, Focus, glow, Label3D, MOUSE, mousePt, PaperSheet, TECH } from "../../three/index";
import { BenchTop, camKeys, k01, q, RecTag, StudioStage, W, WORKS } from "./props";

const Shafts: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const apples = m.at("apples", 9);
  const outside = m.at("outside", 44);
  const let_ = m.at("let", 83);
  const loose = m.at("loose", 89);
  const steel = m.at("steel", 96);
  const ball = m.at("ball", 106);
  const shafts = m.at("shafts", 134);
  const angles = m.at("angles", 155);
  const open = k01(f, outside, 30);
  // the ball is lifted out with the shell, then dropped back in on "loose" (a small bounce as it lands)
  const seat = f < loose ? 1 - 0.9 * k01(f, outside, 24) : 0.1 + 0.9 * k01(f, loose, 14, Easing.bounce);
  const rollMm = f > loose + 14 ? Math.sin((f - loose - 14) * 0.08) * 6 * (1 - k01(f, ball, 20)) : 0;
  const corner = mousePt(MOUSE.shaftX.x, MOUSE.ball[1], MOUSE.shaftZ.z);
  const mk = k01(f, angles, 16);
  const g = glow(TECH.amber, 0.95);
  return (
    <StudioStage f={f} overlay={<RecTag />} motes={[0, 1.5, 0]}>
      <Camera3D keys={camKeys(p, WORKS)} seed="v2422-shafts" drift={0.004} />
      <Focus at={f < ball ? [0, 0.8, 0] : W.ball} range={2} />
      <BenchTop color="#3d3a36" />
      <PaperSheet at={[0.2, 0.01, 0.2]} size={[6.5, 5]} flat kind="sketch" opacity={0.55 + 0.45 * k01(f, let_, 10)} />
      <BallMouse see={0.85} detSee={0.4} open={open} openBy={160} seat={seat} travel={[rollMm, rollMm * 0.5]} cable={false} f={f} hit={[ball, shafts]}
        hi={{ ball: 0.7 * k01(f, steel, 6) * (1 - k01(f, shafts, 10)), shaftX: 0.8 * k01(f, shafts, 8), shaftZ: 0.8 * k01(f, shafts, 8), spring: 0.3 * k01(f, apples, 8) * (1 - k01(f, outside, 10)) }} />
      {/* the right-angle mark: a line along each shaft from where they would meet, and a small square in the corner */}
      {mk > 0.02 && (
        <group position={[corner[0], corner[1] + 0.12, corner[2]]}>
          <mesh position={[0, 0, 0.6 * mk]} material={g} userData={{ noClip: true }}><boxGeometry args={[0.03, 0.03, 1.2 * mk]} /></mesh>
          <mesh position={[-0.6 * mk, 0, 0]} material={g} userData={{ noClip: true }}><boxGeometry args={[1.2 * mk, 0.03, 0.03]} /></mesh>
          {mk > 0.6 && <>
            <mesh position={[-0.11, 0, 0.22]} material={g} userData={{ noClip: true }}><boxGeometry args={[0.22, 0.025, 0.025]} /></mesh>
            <mesh position={[-0.22, 0, 0.11]} material={g} userData={{ noClip: true }}><boxGeometry args={[0.025, 0.025, 0.22]} /></mesh>
          </>}
        </group>
      )}
      <Label3D at={[1.6, 0.5, 0.9]} offset={[0.2, -0.5, 0.5]} text="HOVEY-KELLEY" sub="Apple's outside designers" start={outside - 10} end={loose} px={58} color={TECH.white} />
      <Label3D at={W.ball} offset={[-0.6, 0.55, 0.4]} text="STEEL BALL" start={steel} end={shafts} px={58} color={TECH.white} />
      <Label3D at={W.shaftX} offset={[0.4, 0.35, 0.4]} text="SHAFT" start={shafts} px={54} color={TECH.amber} />
      <Label3D at={W.shaftZ} offset={[-0.4, 0.4, 0.5]} text="SHAFT" start={shafts + 4} px={54} color={TECH.amber} />
      {mk > 0.3 && <mesh position={[corner[0], corner[1] + 0.14, corner[2]]} material={glow(TECH.amber, q(mk))} userData={{ noClip: true }}><sphereGeometry args={[0.05, 10, 8]} /></mesh>}
    </StudioStage>
  );
};
export default Shafts;
