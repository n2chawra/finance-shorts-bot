// Payoff: "On the newest cards, DLSS Four Point Five can add up to {fact4} AI frames for every one the game draws."
// The timeline again (medium): "newest": a new graphics card slides in under it; "DLSS": a newer tag; "add": AI frames
// drop in behind one real frame; "frames" (wide): their count climbs on a plate; "every": the real frame lights white
// at the head of its train; "one": the camera pushes to it; "draws" (close): the whole train rushes forward.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Label3D, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Card3, Dust, carAt, k01, paintAt } from "./props";

type Params = { fig?: { frames?: string } };
const N = 5, S = 0.9;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const newest = m.at("newest", 4);
  const dlss = m.at("dlss", 22);
  const add = m.at("add", 44);
  const frames = m.at("frames", 66);
  const every = m.at("every", 78);
  const one = m.at("one", 86);
  const draws = m.at("draws", 98);
  const end = Math.max(m.end, draws + 24);
  const rush = k01(f, draws, Math.max(12, end - draws)) * 1.2;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 2.2, 0], dir: [0.15, 0.12, 0.98], from: 6.2, to: 5.8, dur: Math.max(10, frames), fov: 40 },
    { at: frames, move: "push", look: [0, 2.1, 0], dir: [0.2, 0.12, 0.97], to: 6.2, dur: Math.max(10, one - frames) },
    { at: one, move: "push", look: [-0.4, 3.0, 0], dir: [0.15, 0.1, 0.98], to: 4.2, dur: Math.max(12, end - one) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={8} fog={{ color: "#05070f", near: 10, far: 30 }}>
        <Camera3D keys={keys} seed="v120123-payoff" />
        <Dust f={f} seed="payoff" />
        <Card3 position={[0, 0.9, 1.0]} scale={0.45} f={f} />
        {/* one real frame (top left) and the AI frames it gets, in a grid */}
        <group position={[0, 0, rush * 0.5]}>
          {Array.from({ length: N + 1 }, (_, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            const big = 1 - k01(f, add - 6, 12);
            const pos: [number, number, number] = i === 0 ? [-0.62 * (1 - big), 3.4 - 1.2 * big, 0.4 * big] : [-0.62 + col * 1.24, 3.4 - row * 0.95, 0];
            if (i === 0) {
              return <PixelFrame key={i} position={pos} res={20} size={S * (1 + 1.2 * (1 - k01(f, add - 6, 12)))} paint={paintAt(carAt(f))} gap={0} glowK={f >= every ? 0.6 : 0.25} />;
            }
            const k = k01(f, add + (i - 1) * 4, 10);
            return k > 0.02 ? (
              <PixelFrame key={i} position={pos} res={20} size={S * k} paint={paintAt(carAt(f + i * 4))} gap={0.02} gen={() => 1} glowK={0.4} />
            ) : null;
          })}
        </group>
        <Label3D at={[-0.62, 3.85, 0]} offset={[-0.1, 0.3, 0.2]} text="drawn by the game" start={every} px={50} color={TECH.white} align="center" />
        <Label3D at={[0, 1.3, 1.0]} offset={[0, 0.3, 0.2]} text="DLSS Four Point Five" start={dlss} end={frames + 6} px={54} color={TECH.cyan} align="center" />
        {f >= frames && <FigLabel3D fig={fig.frames ?? ""} caption="AI frames for each real one, up to" at={[0.6, 0.75, 0.9]} start={frames + 2} count={Math.max(10, one - frames)} px={100} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
