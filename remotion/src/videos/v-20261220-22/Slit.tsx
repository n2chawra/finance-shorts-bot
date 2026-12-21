// Slit: "The mask holds the chip's pattern, but the light can only print one thin slit of it at a time." Close on the
// mask on its holder. "mask": the holder glides in, the mask facing us; "pattern": its chip pattern lights cyan;
// "light": violet light falls on it from above; "print": the light narrows; "slit" (medium): it closes to one thin slit,
// only that strip glowing; "time": the rest of the pattern dims, waiting.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, LITHO, ReticleStage, ScannerHousing, Stage3D, TECH } from "../../three/index";
import { CLEAN, glide, IllTag, k01, MASK } from "./props";

const Slit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mask = m.at("mask", 0);
  const pattern = m.at("pattern", 14);
  const light = m.at("light", 36);
  const print = m.at("print", 50);
  const slit = m.at("slit", 64);
  const time = m.at("time", 84);
  // the holder glides in from the right and settles (a little overshoot) under the light
  const glideIn = k01(f, Math.min(mask, 2) - 4, 24, Easing.out(Easing.back(1.4)));
  const x = 1.1 * (1 - glideIn);
  const wide = k01(f, light, 12);
  const narrow = k01(f, print, Math.max(12, slit - print + 8), Easing.inOut(Easing.cubic));
  // the sheet of EUV light falling on the mask: the mask's full width, closing down to one thin slit
  const sheetW = 0.12 + (LITHO.maskW + 0.1) * (1 - narrow);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={CLEAN} floor="reflect" bloom={0.6} dof={1} blur={1} light={0.85} overlay={<IllTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0, MASK[1] + 0.05, 0], dir: [0.18, 1.0, 1], d: 5.4 },
          { at: slit, look: [0, MASK[1] + 0.25, 0], dir: [0.25, 0.8, 1], d: 6.6, dur: 24 },
        ])} seed="v2022-slit" />
        <Focus at={MASK} range={2.5} />
        <ScannerHousing open />
        <ReticleStage x={x} lit={0.1 + 0.8 * k01(f, pattern, 10) * (1 - 0.5 * k01(f, slit, 10) - 0.35 * k01(f, time, 12))} slit={narrow} f={f} hit={[mask, pattern, slit]} />
        {wide > 0.02 && (
          <group position={[0, LITHO.maskY + 1.45, 0]}>
            <mesh material={glow(LITHO.euv, Math.round((0.12 + 0.18 * narrow) * wide * 20) / 20)}><boxGeometry args={[sheetW, 2.2 * wide, LITHO.maskD + 0.2]} /></mesh>
            {[-1, 1].map((sd) => (
              <mesh key={sd} position={[(sd * sheetW) / 2, 0, 0]} material={glow(LITHO.euv, Math.round(0.6 * wide * 10) / 10)}><boxGeometry args={[0.02, 2.2 * wide, LITHO.maskD + 0.2]} /></mesh>
            ))}
          </group>
        )}
        <Label3D at={[0.05, LITHO.maskY + 0.3, 0.45]} offset={[0.6, -0.6, 0.2]} text="SLIT" sub="the only strip printing" start={slit + 4} px={50} color={LITHO.euv} />
        <Label3D at={[0.4, LITHO.maskY + 0.3, -0.2]} offset={[0.35, 0.8, 0]} text="MASK" sub="the chip's pattern" start={pattern} end={slit + 2} px={50} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Slit;
