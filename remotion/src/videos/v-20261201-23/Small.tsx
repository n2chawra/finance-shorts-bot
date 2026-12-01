// Small: "The game draws only a small, blurry frame. Then AI on the card sharpens it to full size."
// Over the graphics chip (close): "draws": a small picture of big blocky pixels builds up; "blurry": the blocks
// wobble; "frame": a tag "drawn by the game"; "AI": the chip's AI cores light cyan, labelled; "sharpens" (medium): the
// picture slides through the cores and comes out as tiny sharp pixels; "full" (wide): the sharp picture grows full size.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Chip3, Dust, carAt, k01, paintAt } from "./props";

const Small: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const draws = m.at("draws", 6);
  const blurry = m.at("blurry", 20);
  const frame = m.at("frame", 30);
  const ai = m.at("ai", 50);
  const sharp = m.at("sharpens", 66);
  const full = m.at("full", 90);
  const end = Math.max(m.end, full + 24);
  const build = Math.max(0.35, k01(f, draws, 14));
  const pass = k01(f, sharp, Math.max(14, full - sharp)); // the picture's trip through the cores
  const grow = k01(f, full, 16);
  const car = carAt(f);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.8, 0], dir: [0.1, 0.15, 0.98], from: 5.4, to: 4.9, dur: Math.max(10, ai), fov: 40 },
    { at: ai, move: "pullback", look: [0, 1.6, 0], dir: [0.1, 0.2, 0.97], to: 5.6, dur: Math.max(10, full - ai) },
    { at: full, move: "pullback", look: [0, 2.1, 0], dir: [0.1, 0.15, 0.98], to: 6.6, dur: Math.max(12, end - full) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}>
        <Camera3D keys={keys} seed="v120123-small" />
        <Dust f={f} seed="small" />
        <Chip3 position={[0, 0.75, -0.1]} size={1.8} />
        {/* the AI cores: a row of glowing blocks on the chip */}
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[-0.75 + i * 0.3, 0.75, 0.2]} material={f >= ai ? glow(TECH.cyan, (f + i * 4) % 12 < 6 ? 1 : 0.6) : glow("#2b3550", 0.6)}>
            <boxGeometry args={[0.22, 0.22, 0.22]} />
          </mesh>
        ))}
        {/* the small blocky frame drops into the cores; the sharp one rises out of them and grows */}
        {pass < 0.5 && (
          <PixelFrame position={[0, 2.7 - 1.9 * k01(pass, 0, 0.5) + Math.sin(f * 0.3) * 0.02 * k01(f, blurry, 6), 0.35]} res={8} size={0.8 * Math.max(0.05, build) * (1 - 0.6 * k01(pass, 0.3, 0.2))} paint={paintAt(car)} gap={0.03} />
        )}
        {pass >= 0.5 && (
          <PixelFrame position={[0, 0.8 + 2.0 * k01(pass, 0.5, 0.5), 0.35]} res={40} size={0.5 + 0.4 * k01(pass, 0.5, 0.5) + 0.8 * grow} paint={paintAt(car)} gap={0} glowK={0.3} />
        )}
        <Label3D at={[0, 3.1, 0.35]} offset={[0, 0.3, 0.2]} text="drawn by the game" start={-20} end={sharp + 8} px={54} color={TECH.white} align="center" />
        <Label3D at={[0, 0.9, 0.2]} offset={[0.3, -0.5, 0.4]} text="AI cores" start={ai + 2} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[0, 3.6, 0.35]} offset={[0, 0.3, 0.2]} text="full size" start={full + 4} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Small;
