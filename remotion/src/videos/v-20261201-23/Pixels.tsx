// Pixels: "So how much of it is real? With DLSS Four, AI makes {fact1} of every sixteen pixels."
// One patch of the picture magnified (medium). "much": a magnifier ring swoops on; "real": a four by four block of
// pixels pulls out; "DLSS": a tag; "makes" (close): the pixels turn cyan one by one, counting on a plate; "every": one
// white pixel stays; "pixels" (medium): the block drops back into the picture with its count.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, glow, Label3D, mat, PixelFrame, Stage3D, TECH } from "../../three/index";
import { BACK, Dust, carAt, k01, paintAt } from "./props";

type Params = { fig?: { made?: string } };

const Pixels: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const much = m.at("much", 6);
  const real = m.at("real", 18);
  const dlss = m.at("dlss", 30);
  const makes = m.at("make", 44);
  const every = m.at("every", 66);
  const pixels = m.at("pixels", 84);
  const end = Math.max(m.end, pixels + 24);
  const pull = k01(f, real, 12) * (1 - k01(f, pixels, 14));
  const turned = k01(f, makes, Math.max(10, every - makes)) * 15;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.8, 0], dir: [0.1, 0.12, 0.99], from: 5.6, to: 5.0, dur: Math.max(10, makes), fov: 40 },
    { at: makes, move: "push", look: [0.1, 1.7, 1.2], dir: [0.15, 0.1, 0.98], to: 3.8, dur: Math.max(10, pixels - makes) },
    { at: pixels, move: "pullback", look: [0.2, 1.8, 0.4], dir: [0.12, 0.12, 0.98], to: 5.2, dur: Math.max(10, end - pixels) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}
        overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v120123-pixels" />
        <Dust f={f} seed="pixels" />
        <PixelFrame position={[0, 1.8, 0]} res={36} size={3.0} paint={paintAt(carAt(f))} gap={0} glowK={0.25} />
        {/* the magnifier ring */}
        {f >= much && (
          <mesh position={[0.55, 2.0, 0.1 + 0.9 * pull]} material={mat("brushed", "#c9ced6")} scale={k01(f, much, 10)}>
            <torusGeometry args={[0.75, 0.05, 10, 48]} />
          </mesh>
        )}
        {/* the four by four block pulled out toward the camera */}
        {pull > 0.02 && (
          <group position={[0.55, 2.0, 0.2 + 1.0 * pull]}>
            {Array.from({ length: 16 }, (_, i) => {
              const x = (i % 4) - 1.5, y = Math.floor(i / 4) - 1.5;
              const isReal = i === 5;
              const cyan = !isReal && i < turned + (i > 5 ? 1 : 0);
              return (
                <mesh key={i} position={[x * 0.27, y * 0.27, 0]} material={isReal ? glow(TECH.white, 0.9) : cyan ? glow(TECH.cyan, 0.8) : mat("glossy", "#5d7da8")}>
                  <boxGeometry args={[0.24, 0.24, 0.06]} />
                </mesh>
              );
            })}
          </group>
        )}
        <Label3D at={[-0.75, 1.35, 1.0]} offset={[0, 0.2, 0.2]} text="DLSS Four" start={dlss} px={56} color={TECH.white} align="center" />
        {f >= makes && <FigLabel3D fig={fig.made ?? ""} caption="of every sixteen pixels: AI" at={[-0.75, 2.35, 1.3]} start={makes + 2} count={Math.max(12, every - makes)} px={100} />}
        <Label3D at={[0.33, 2.0, 0.25 + 1.0 * pull]} offset={[0.5, -0.6, 0.2]} text="drawn by the game" start={every} end={pixels} px={50} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Pixels;
