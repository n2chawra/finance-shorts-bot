// Tabless: "So Tesla got rid of the tab. The strip's whole edge touches the lid, and the charge takes the short way
// out." The strip standing up on the display rack, the old tab on top (medium). "rid": the tab lifts off and fades;
// "tab": a red cross where it was; "whole": a bare copper edge shows all down one side; "edge" (close): it glows;
// "touches"/"lid": a lid bar slides in against that edge and glows; "charge": dots across the strip; "short" (medium):
// each crosses sideways to the edge; "out": the lid glows as they pour out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Dots3D, glow, JellyStrip, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { FOG, k01, Lab, STUDIO, stripDots } from "./props";

const LEN = 4.2;
const H = 1.6;
const R = 0.35;
const Y0 = 0.6;

const Tabless: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rid = m.at("rid", 14);
  const tab = m.at("tab", 26);
  const whole = m.at("whole", 44);
  const edge = m.at("edge", 56);
  const touches = m.at("touches", 64);
  const lid = m.at("lid", 74);
  const charge = m.at("charge", 86);
  const short = m.at("short", 100);
  const out = m.at("out", 112);
  const end = Math.max(m.end, out + 20);
  const gone = k01(f, rid, 14);
  const slideIn = k01(f, touches, 12);
  // dots in local coords cross the strip's height (local y) to its top edge, which stands as the left side
  const dots = f >= charge ? stripDots(f >= short ? f - short : 0, 110, 0.3, LEN - 0.6, 0.1, H - 0.1, R + 0.06, "edge", 0.03, "tl") : [];
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, Y0 + 2.4, 0], dir: [0.35, 0.18, 0.92], from: 9.6, to: 9.2, dur: Math.max(10, edge), fov: 40 },
    { at: edge, move: "push", look: [-0.6, Y0 + 2.0, 0.2], dir: [0.2, 0.14, 0.97], to: 6.0, dur: Math.max(12, short - edge) },
    { at: short, move: "pullback", look: [-0.2, Y0 + 2.1, 0], dir: [0.3, 0.15, 0.94], to: 8.6, dur: Math.max(12, end - short) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v120324-tabless" />
        <Lab f={f} seed="tabless" />
        <Block size={[3.4, LEN + 1.6, 0.12]} preset="glossy" color="#232a3a" position={[-0.2, (LEN + 1.6) / 2, -0.4]} />
        <group position={[H / 2, Y0, 0]} rotation-z={Math.PI / 2}>
          <JellyStrip len={LEN} h={H} roll={R} tabless={k01(f, whole, 12)} edge={f >= lid ? (f >= out ? 1 : 0.7) : 0} />
          {/* the old single tab at the top end, lifting away */}
          {gone < 1 && (
            <mesh position={[LEN + 0.18 + 1.0 * gone, H * 0.5, R + 0.03]} material={glow(TECH.white, Math.max(0.1, Math.round((1 - gone) * 10) / 10))}>
              <boxGeometry args={[0.36, 0.22, 0.04]} />
            </mesh>
          )}
          {/* the lid: a long bar sliding in against the bared edge */}
          {f >= touches - 10 && (
            <mesh position={[LEN / 2, H + 0.2 + 0.9 * (1 - slideIn), R + 0.03]} material={f >= lid ? glow(TECH.cyan, f >= out ? 0.9 : 0.5) : mat("brushed", "#cfd5dd")}>
              <boxGeometry args={[LEN, 0.14, 0.24]} />
            </mesh>
          )}
          {dots.length > 0 && <Dots3D points={dots} color={TECH.cyan} size={0.09} show={k01(f, charge, 10)} />}
        </group>
        {/* the cross where the tab was */}
        {f >= tab && [0.7, -0.7].map((a) => (
          <mesh key={a} position={[0, Y0 + LEN + 0.2, R + 0.1]} rotation-z={a} material={glow("#ff4d4d", 0.9)} scale={k01(f, tab, 6)}>
            <boxGeometry args={[0.6, 0.08, 0.02]} />
          </mesh>
        ))}
        <Label3D at={[0, Y0 + LEN + 0.2, R]} offset={[0.7, 0.4, 0.3]} text="no tab" start={tab} end={whole + 10} px={58} color="#ff6b6b" align="center" />
        <Label3D at={[-H / 2 - 0.1, Y0 + LEN * 0.55, R]} offset={[-0.4, 0.6, 0.3]} text="the whole edge" start={whole} end={short} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[0, Y0 + LEN * 0.35, R]} offset={[0.5, -0.6, 0.3]} text="the short way out" start={short} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Tabless;
