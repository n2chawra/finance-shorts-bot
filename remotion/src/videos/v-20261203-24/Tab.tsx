// Tab: "To get out, the charge runs the whole length of that strip, to one small tab at the top."
// A tall display rack: the strip hangs unrolled straight up from its roll at the bottom (medium). "out": the tab at
// its top end lights; "charge": dots all over the strip; "runs": they start climbing; "whole"/"length" (wide): the
// full height, an arrow up it; "small": they bunch at the top; "tab" (close): they squeeze into it; "top": it glows.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Dots3D, glow, JellyStrip, Label3D, Stage3D, TECH } from "../../three/index";
import { FOG, k01, Lab, STUDIO, stripDots } from "./props";

const LEN = 4.2;
const H = 1.6;
const R = 0.35;
const Y0 = 0.6; // the roll's height off the floor

const Tab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const get = m.at("get", 2);
  const out = m.at("out", 12);
  const charge = m.at("charge", 20);
  const runs = m.at("runs", 30);
  const length = m.at("length", 50);
  const strip = m.at("strip", 60);
  const tab = m.at("tab", 84);
  const top = m.at("top", 96);
  const end = Math.max(m.end, top + 20);
  const len = LEN * k01(f, get - 10, 24);
  const dots = f >= charge ? stripDots(f >= runs ? f - runs : 0, 110, 0.2, LEN - 0.3, 0.1, H - 0.2, R + 0.06, "tab", 0.05, "tab") : [];
  const tabGlow = f >= out ? (f >= top ? 1 : 0.6) : 0.3;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, Y0 + 2.2, 0], dir: [0.35, 0.18, 0.92], from: 9.4, to: 9.0, dur: Math.max(10, length), fov: 40 },
    { at: length, move: "pullback", look: [0, Y0 + 2.1, 0], dir: [0.35, 0.12, 0.93], to: 10.0, dur: Math.max(10, tab - length - 4) },
    { at: tab - 4, move: "push", look: [-0.2, Y0 + LEN - 0.2, 0.2], dir: [0.3, 0.2, 0.93], to: 5.0, dur: Math.max(12, end - tab) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v120324-tab" />
        <Lab f={f} seed="tab" />
        {/* the display rack behind the strip */}
        <Block size={[3.0, LEN + 1.6, 0.12]} preset="glossy" color="#232a3a" position={[0, (LEN + 1.6) / 2, -0.4]} />
        {/* the strip stands up out of its roll: local +x (its length) is world +y */}
        <group position={[H / 2, Y0, 0]} rotation-z={Math.PI / 2}>
          <JellyStrip len={len} h={H} roll={R} />
          {/* the one small tab sticking out of the strip's far end */}
          <mesh position={[LEN + 0.18, H * 0.5, R + 0.03]} material={glow(TECH.cyan, tabGlow)}>
            <boxGeometry args={[0.36, 0.22, 0.04]} />
          </mesh>
          {dots.length > 0 && <Dots3D points={dots} color={TECH.cyan} size={0.09} show={k01(f, charge, 10)} />}
          {/* the long path arrow up the strip */}
          {f >= strip && (
            <mesh position={[0.3 + (LEN - 0.6) * k01(f, strip, 14) / 2, -0.25, R + 0.04]} material={glow(TECH.amber, 0.8)}>
              <boxGeometry args={[(LEN - 0.6) * k01(f, strip, 14), 0.06, 0.02]} />
            </mesh>
          )}
        </group>
        <Label3D at={[0.05, Y0 + LEN + 0.2, R]} offset={[0.6, 0.5, 0.3]} text="one tab" start={out} px={60} color={TECH.cyan} align="center" />
        <Label3D at={[H / 2 + 0.25, Y0 + LEN * 0.45, R]} offset={[0.7, 0, 0.3]} text="the whole length" start={length} end={tab} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Tab;
