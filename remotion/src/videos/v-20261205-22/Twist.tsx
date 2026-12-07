// Twist: "Where the plate sits high, a rod twists its blade steeper, so it bites more air."
// The rotor head turning slowly, one blade painted white as it passes the high side at the back (medium). "high": the
// high side glows amber; "rod": its rod lights; "twists" (close): the blade turns about its length, front edge up;
// "steeper": blades colour amber where steep, cyan where flat; "bites": air streaks pour down under it; "air" (medium):
// a big lift arrow grows over it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, LiftArrow, RotorHead, Stage3D, TECH } from "../../three/index";
import { BACK, Field, FOG, k01 } from "./props";

const Twist: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const high = m.at("high", 6);
  const rod = m.at("rod", 24);
  const twists = m.at("twists", 36);
  const steeper = m.at("steeper", 50);
  const bites = m.at("bites", 66);
  const air = m.at("air", 84);
  const end = Math.max(m.end, air + 20);
  // the marked blade sweeps slowly through the back (azimuth pi) during the line
  const psi = Math.PI * 1.25 - 0.06 + f * 0.0012;
  const tilt = -0.22 * k01(f, rod, Math.max(10, steeper - rod));
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.7, 1.25, 0.7], dir: [-0.62, 0.38, 0.69], from: 4.0, to: 3.7, dur: Math.max(8, twists), fov: 40 },
    { at: twists, move: "push", look: [-1.3, 1.5, 1.3], dir: [-0.66, 0.3, 0.69], from: 3.7, to: 2.4, dur: 14 },
    { at: air, move: "pullback", look: [-1.1, 1.6, 1.1], dir: [-0.64, 0.34, 0.69], from: 2.4, to: 3.2, dur: Math.max(10, end - air) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-twist" />
        <group position={[0, -6, 0]}><Field f={f} /></group>
        <RotorHead psi={psi} tiltX={tilt} heat={0} mark={0} rodLit={f >= rod ? 0.6 : 0} topLit={f >= high && f < rod ? 0.7 : 0}
          f={f} hit={[high, rod, twists, bites]} bladeR={2.3} />
        {/* the level line beside the marked blade */}
        {/* the level line across the marked blade's root, for its angle */}
        {f >= twists && (
          <mesh position={[-1.5, 1.55, 1.5]} rotation-y={Math.PI / 4} material={glow(TECH.white, 0.5)}><boxGeometry args={[0.9, 0.012, 0.012]} /></mesh>
        )}
        {/* air streaks pouring down under the blade */}
        {f >= bites && Array.from({ length: 10 }, (_, i) => {
          const u = ((f - bites) * 0.04 + i * 0.1) % 1;
          return (
            <mesh key={i} position={[-0.9 - (i % 5) * 0.25 + (i % 2) * 0.2, 1.35 - u * 1.4, 0.9 + (i % 5) * 0.25]} material={glow("#9fe7ff", Math.round((1 - u) * 10) / 10)}>
              <boxGeometry args={[0.025, 0.28, 0.025]} />
            </mesh>
          );
        })}
        <LiftArrow position={[-1.4, 1.75, 1.4]} len={0.9 * k01(f, air, 14)} />
        <Label3D at={[-0.3, 0.75, 0.3]} offset={[-0.3, -0.6, 0.3]} text="high side" start={high} end={twists} px={56} color={TECH.amber} align="center" />
        <Label3D at={[-1.6, 1.6, 1.6]} offset={[0, 0.7, 0.2]} text="steeper" start={steeper} px={60} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Twist;
