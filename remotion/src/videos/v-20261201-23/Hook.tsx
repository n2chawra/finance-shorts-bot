// Hook: "That smooth game on your screen? The graphics card is making up most of it."
// Frame 0: a gaming monitor on a dark desk, split: the left half a blocky, stuttering picture of a racing game, the
// right half smooth and sharp; a graphics card glows below (medium). "smooth": the sharp half glows; "screen": the
// blocky half's car jumps in steps; "graphics" (close): down to the card, fans spinning, labelled; "making": cyan
// frames fly up from it into the screen; "most" (medium): back up to the monitor, most passing frames cyan.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Label3D, Monitor, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Card, Card3, Dust, carAt, k01, paintAt } from "./props";

export const HOOK_LOOK: [number, number, number] = [0, 2.1, 0];
export const HOOK_DIR: [number, number, number] = [0.15, 0.12, 0.98];

/** the hook's desk, monitor and card at frame f (the loop beat draws it again) */
export const DeskShot: React.FC<{ f: number; fly?: number }> = ({ f, fly = 0 }) => {
  const stepped = carAt(Math.floor(f / 8) * 8);
  return (
    <group>
      <Block size={[7, 0.2, 3.4]} preset="clay" color="#2a211b" position={[0, -0.1, 0.4]} />
      <Monitor position={[0, 2.1, 0]} w={2.3} h={1.2} lit={0.6}>
        <PixelFrame position={[-0.57, 0, 0.05]} res={10} size={1.1} paint={paintAt(stepped)} gap={0.04} frame={false} />
        <PixelFrame position={[0.57, 0, 0.05]} res={36} size={1.1} paint={paintAt(carAt(f))} gap={0} frame={false} glowK={0.3} />
      </Monitor>
      <Card3 position={[0.2, 0.35, 1.3]} scale={0.45} f={f} />
      {/* frames flying up from the card into the screen */}
      {fly > 0.02 && Array.from({ length: 6 }, (_, i) => {
        const u = ((f * 0.03 + i / 6) % 1);
        return <Card key={i} position={[0.2 - 0.1 * i, 0.6 + u * 1.5, 1.2 - u * 1.1]} real={i % 4 === 0} k={fly * (1 - u * 0.6)} s={0.35} />;
      })}
    </group>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const smooth = m.at("smooth", 8);
  const screen = m.at("game", 22);
  const gfx = m.at("where", 40);
  const making = m.at("frames", 52);
  const most = m.at("come", 70);
  const end = Math.max(m.end, most + 20);
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 6.4, to: 5.9, dur: Math.max(10, gfx), fov: 40 },
    { at: gfx, move: "push", look: [0.2, 0.5, 1.3], dir: [0.2, 0.45, 0.87], to: 2.6, dur: Math.max(10, most - gfx) },
    { at: most, move: "pullback", look: [0, 1.7, 0.3], dir: HOOK_DIR, to: 6.4, dur: Math.max(10, end - most) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}>
        <Camera3D keys={keys} seed="v120123-hook" />
        <Dust f={f} seed="hook" />
        <DeskShot f={f} fly={k01(f, making, 8)} />
        <Label3D at={[0.57, 2.75, 0]} offset={[0.1, 0.35, 0.2]} text="smooth" start={smooth} end={gfx} px={56} color={TECH.cyan} align="center" />
        <Label3D at={[-0.57, 2.75, 0]} offset={[-0.1, 0.35, 0.2]} text="blocky" start={screen} end={gfx} px={56} color={TECH.white} align="center" />
        <Label3D at={[0.2, 0.6, 1.3]} offset={[0.2, 0.3, 0.2]} text="graphics card" start={gfx + 2} end={most + 6} px={58} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
