// Shrink: "The mirrors shrink that pattern down onto the wafer, so the mask has to cover far more ground in the same
// moment." The mirror column (medium). "mirrors": the curved mirrors light one by one; "shrink" (close on the mirrors):
// the beam narrows from mirror to mirror; "wafer": a small copy of the pattern lands on the wafer; "mask": a long
// bracket draws along the mask's path; "ground" (medium): a short bracket along the wafer's; "moment": both sweep at once.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, LITHO, Stage3D, TECH } from "../../three/index";
import { BracketX, glide, IllTag, k01, Scanner, slam } from "./props";

const Shrink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mirrors = m.at("mirrors", 2);
  const shrink = m.at("shrink", 20);
  const wafer = m.at("wafer", 40);
  const mask = m.at("mask", 56);
  const ground = m.at("ground", 76);
  const moment = m.at("moment", 96);
  // from "mask" the stages run: the mask the long way, the wafer a quarter of it the other way, in the same time
  const go = k01(f, mask - 4, 10);
  const mx = 1.3 * slam(Math.max(0, f - mask), 44) * go;
  // the beam narrows mirror by mirror on "shrink"
  const nar = 0.3 + 0.7 * k01(f, shrink, 18);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={0.45} dof={1} blur={1} light={0.72} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, 2.6, 0], dir: [-0.75, 0.12, 1], d: 10.4 },
          { at: shrink, look: [0, 2.5, 0], dir: [-0.6, 0.05, 1], d: 7.6, dur: 26 },
          { at: ground, look: [0, 2.6, 0], dir: [-0.75, 0.2, 1], d: 10.8, dur: 26 },
        ])} seed="v2022-shrink" />
        <Focus at={[0.3, 2.5, 0]} range={5} />
        <Scanner housing={false} mx={mx} wx={-0.25 * mx} slit={1} beam={k01(f, mirrors, 24)} narrow={nar} mirrors={(i) => k01(f, mirrors + i * 6, 6)} printed={k01(f, wafer, 16)} maskLit={0.9} f={f} hit={[mask, moment]} whit={[wafer]} />
        {/* the pattern's size on the mask and its small copy on the wafer, side by side in light */}
        {f >= mirrors && <mesh position={[mx, LITHO.maskY + 0.55, 0]} material={glow(TECH.cyan, Math.round(0.5 * k01(f, mirrors, 10) * 10) / 10)}><boxGeometry args={[LITHO.maskW, 0.02, LITHO.maskD]} /></mesh>}
        {f >= wafer && <mesh position={[-0.25 * mx, LITHO.waferY + 0.12, 0]} material={glow(TECH.cyan, Math.round(0.8 * k01(f, wafer, 10) * 10) / 10)}><boxGeometry args={[LITHO.maskW / 4, 0.02, LITHO.maskD / 4]} /></mesh>}
        <BracketX x0={-1.3} x1={1.3} y={LITHO.maskY + 0.6} z={1.0} k={k01(f, mask, 14)} color={TECH.cyan} />
        <BracketX x0={-0.33} x1={0.33} y={LITHO.waferY + 0.3} z={1.15} k={k01(f, ground, 12)} color={TECH.amber} />
        <Label3D at={[0, LITHO.maskY + 0.6, 1.0]} offset={[0.5, -0.7, 1.0]} text="MASK'S PATH" start={mask + 6} px={48} color={TECH.cyan} />
        <Label3D at={[0, LITHO.waferY + 0.35, 1.15]} offset={[0.2, -0.55, 0.5]} text="WAFER'S PATH" start={ground + 6} px={46} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Shrink;
