// Between: "Following those arrows, it paints brand new frames in between, ones the game never drew."
// A row of frames on a glowing timeline (wide). "Following": arrows drift into a gap; "paints" (medium): a new frame
// builds up pixel by pixel there, the car halfway; "new": it glows cyan, labelled; "between": more cyan frames fill
// the gaps; "never" (wide): the real frames dim, the cyan stay bright; "drew": the row slides past like film.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, MotionField, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Dust, k01, paintAt } from "./props";

const S = 0.95, STEP = 1.1;

const Between: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const following = m.at("following", 4);
  const paints = m.at("paints", 26);
  const fresh = m.at("new", 40);
  const between = m.at("between", 58);
  const never = m.at("never", 76);
  const drew = m.at("drew", 88);
  const end = Math.max(m.end, drew + 24);
  const slide = k01(f, drew, Math.max(14, end - drew)) * 2.0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.6, 0], dir: [0.15, 0.15, 0.98], from: 5.6, to: 5.2, dur: Math.max(10, paints), fov: 40 },
    { at: paints, move: "push", look: [0, 1.6, 0], dir: [0.12, 0.12, 0.98], to: 3.2, dur: Math.max(10, never - paints) },
    { at: never, move: "pullback", look: [0.3, 1.6, 0], dir: [0.2, 0.15, 0.97], to: 5.8, dur: Math.max(12, end - never) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={8} fog={{ color: "#05070f", near: 10, far: 30 }}>
        <Camera3D keys={keys} seed="v120123-between" />
        <Dust f={f} seed="between" />
        <mesh position={[0, 0.7, 0]} material={glow(TECH.cyan, 0.5)}><boxGeometry args={[14, 0.04, 0.04]} /></mesh>
        {Array.from({ length: 7 }, (_, i) => {
          const slot = i - 3;
          const x = slot * STEP - slide;
          const isReal = slot % 2 !== 0;
          const car = 0.2 + 0.1 * (slot + 3);
          if (isReal) {
            return <PixelFrame key={i} position={[x, 1.6, 0]} res={20} size={S} paint={paintAt(car)} gap={0} glowK={f >= never ? 0.05 : 0.25} />;
          }
          const start = slot === 0 ? paints : between + Math.abs(slot) * 4;
          const k = k01(f, start, 12);
          if (k <= 0.02) return null;
          return (
            <group key={i}>
              <PixelFrame position={[x, 1.6, 0]} res={20} size={S * k} paint={paintAt(car)} gap={0.02} gen={() => 1} glowK={0.4} />
              <mesh position={[x, 1.6 - S / 2 - 0.12, 0]} material={glow(TECH.cyan, 0.9)}><boxGeometry args={[S * 0.8 * k, 0.05, 0.02]} /></mesh>
            </group>
          );
        })}
        <MotionField position={[-STEP * 0.5 * (1 - k01(f, following, 18)), 1.6, 0.2]} size={S} cols={6} rows={6}
          vec={(u, v) => (v > 0.17 && v < 0.4 && Math.abs(u - 0.4) < 0.25 ? [0.1, 0] : [0, 0])} k={1 - k01(f, paints, 10)} />
        <Label3D at={[0, 2.15, 0]} offset={[0, 0.3, 0.2]} text="made by the card" start={fresh} end={never + 10} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[STEP, 1.05, 0]} offset={[0.1, -0.35, 0.2]} text="drawn by the game" start={fresh + 4} end={never + 10} px={52} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Between;
