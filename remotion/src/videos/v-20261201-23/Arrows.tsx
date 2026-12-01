// Arrows: "Next, it compares two real frames and works out where every pixel moved, as motion arrows."
// Two real game frames floating in the dark (medium). "compares": they slide apart; "real": white tags; "works": the
// second slides over the first, the car ghosted twice; "pixel" (close): one pixel lit in each; "moved": a line from
// the old to the new; "arrows" (medium): amber arrows spread over the whole picture, long on the car, dots on the sky.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, MotionField, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Dust, k01, paintAt } from "./props";

const A = 0.35, Bc = 0.6; // the car's place in frame one and frame two
const S = 1.5;

const Arrows: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const compares = m.at("compares", 6);
  const real = m.at("real", 24);
  const works = m.at("works", 40);
  const pixel = m.at("pixel", 60);
  const moved = m.at("moved", 70);
  const arrows = m.at("arrows", 90);
  const end = Math.max(m.end, arrows + 24);
  const apart = Math.max(f < compares ? 1 : 0, k01(f, compares, 12)) * (1 - k01(f, works, 14));
  const vec = (u: number, v: number): [number, number] => (Math.abs(u - (A + Bc) / 2) < 0.25 && v > 0.17 && v < 0.4 ? [Bc - A, 0] : [0, 0]);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.8, 0], dir: [0.15, 0.15, 0.98], from: 6.4, to: 5.8, dur: Math.max(10, pixel), fov: 40 },
    { at: pixel, move: "push", look: [-S / 2 + ((A + Bc) / 2) * S, 1.8 - S / 2 + 0.27 * S, 0], dir: [0.1, 0.1, 0.99], to: 2.6, dur: Math.max(10, arrows - pixel) },
    { at: arrows, move: "pullback", look: [0, 1.8, 0], dir: [0.12, 0.12, 0.98], to: 3.8, dur: Math.max(12, end - arrows) },
  ]);
  const px = (c: number): [number, number, number] => [-S / 2 + c * S, 1.8 - S / 2 + 0.27 * S, 0.25];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}>
        <Camera3D keys={keys} seed="v120123-arrows" />
        <Dust f={f} seed="arrows" />
        <PixelFrame position={[-0.85 * apart, 1.8 + 0.9 * apart, -0.3]} res={28} size={S} paint={paintAt(A)} gap={0} glowK={0.25} />
        <PixelFrame position={[0.85 * apart, 1.8 - 0.9 * apart, f >= works ? 0.02 : -0.3]} res={28} size={S} paint={paintAt(Bc)} gap={0} glowK={0.25} />
        {f >= pixel && <mesh position={px(A)} material={glow(TECH.white, 1)}><sphereGeometry args={[0.06, 12, 8]} /></mesh>}
        {f >= pixel && <mesh position={px(Bc)} material={glow(TECH.amber, 1)}><sphereGeometry args={[0.06, 12, 8]} /></mesh>}
        {f >= moved && (
          <mesh position={[(px(A)[0] + px(Bc)[0]) / 2, px(A)[1], 0.26]} scale={[k01(f, moved, 10), 1, 1]} material={glow(TECH.amber, 1)}>
            <boxGeometry args={[(Bc - A) * S, 0.03, 0.02]} />
          </mesh>
        )}
        <MotionField position={[0, 1.8, 0.05]} size={S} cols={10} rows={10} vec={vec} k={k01(f, arrows, 14)} />
        <Label3D at={[-0.85 * apart, 1.8 + 0.9 * apart + 0.8, -0.3]} offset={[0, 0.3, 0.2]} text="real frame" start={real} end={works} px={54} color={TECH.white} align="center" />
        <Label3D at={[0.85 * apart, 1.8 - 0.9 * apart + 0.8, -0.3]} offset={[0, 0.3, 0.2]} text="next real frame" start={real + 4} end={works} px={54} color={TECH.white} align="center" />
        <Label3D at={[0, 2.6, 0.05]} offset={[0, 0.3, 0.2]} text="motion arrows" start={arrows + 4} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Arrows;
