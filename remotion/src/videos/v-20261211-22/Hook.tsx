// Hook: "What holds Hovertravel's hovercraft up above the sea?"
// Frame 0 (animator, 2026-12-11): the whole craft, 3/4 from the front (medium on "hero"), skimming at us over moving
// waves, propellers a blur. "holds": it surges a touch and noses up; "Hovertravel's": spray bursts round its skirt;
// "hovercraft": it slides sideways and back, the tail swinging after the nose; "up" (close on "low", the camera
// drops toward the waterline, front half still in frame): it lifts on its cushion and air spills out under the
// skirt; "sea": a bright line traces the gap between skirt and water.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CushionAir, Focus, HOVER, Stage3D, TECH } from "../../three/index";
import { camKeys, Craft, k01, OpenSea, SKY, RecTag } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hv = m.at("holds", 2);
  const hc = m.at("hovertravels", 10);
  const cross = m.at("hovercraft", 20);
  const up = m.at("up", 30);
  const touching = m.at("sea", 40);
  // sideways slide with follow-through: out, overshoot back, settle (nose leads, tail yaws after)
  const sl = k01(f, cross, 14) - 1.25 * k01(f, cross + 10, 16) + 0.25 * k01(f, cross + 22, 12);
  const slide = 0.5 * sl;
  const yaw = -0.12 * (k01(f, cross + 4, 14) - k01(f, cross + 16, 18));
  const surge = 0.25 * k01(f, hv, 12) - 0.1 * k01(f, hv + 12, 14);
  const lift = 0.8 + 0.2 * k01(f, up, 14);
  const gapY = 0.03 + 0.02 * k01(f, up, 14);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.6} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-hook" />
        <Focus at={[0.6, 0.6, 0.3]} range={5} />
        <directionalLight position={[5, 9, 6]} intensity={1.5} color="#fff6e6" castShadow />
        <OpenSea f={f} travel={0.07 * f} />
        <group position={[surge, 0, slide]} rotation-y={yaw} rotation-z={0.03 * k01(f, hv, 10) * (1 - k01(f, hv + 14, 14))}>
          <Craft f={f} hit={[hc, up]} lift={lift} fan={f * 0.9} props={f * (0.6 + 0.3 * k01(f, hv, 10))} spray={0.45 + 0.55 * k01(f, hc, 8)} air={1} />
          <CushionAir k={k01(f, up, 12)} t={f} lift={lift} escape={1.4} seed="hook" n={60} />
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, gapY, s * (HOVER.W / 2 + 0.2)]}>
              <boxGeometry args={[(HOVER.L + 0.3) * k01(f, touching, 12), 0.018, 0.012]} />
              <meshBasicMaterial color={TECH.cyan} toneMapped={false} />
            </mesh>
          ))}
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
