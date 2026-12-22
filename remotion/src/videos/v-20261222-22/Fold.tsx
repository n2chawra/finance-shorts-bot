// Fold: "Before any photo, both mirrors fold flat together, out of the light's way, and they can't stay there."
// The mirror box, light up into the prism. "photo": the shutter button on top presses down. "both": both mirrors light.
// "fold" (close on the small mirror): it folds onto the big one's back as both swing up. "flat": they lie flat under the
// focusing screen. "way" (medium on the shutter): the light now runs straight back onto the closed shutter. "stay": the
// folded mirrors tremble and the return spring below them glows, straining to pull them back down.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, DslrStage, IllTag, k01, pulse } from "./props";

const Fold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const photo = m.at("photo", 26);
  const both = m.at("both", 35);
  const fold = m.at("fold", 51);
  const flat = m.at("flat", 60);
  const way = m.at("way", 110);
  const stay = m.at("stay", 144);
  // slow enough to follow: the small mirror swings in onto the big one's back first, then both rise together and
  // land flat under the screen with a small bounce off the stop
  const sub = k01(f, fold - 2, 14);
  const rise = k01(f, fold + 6, Math.max(14, flat - fold + 12), Easing.inOut(Easing.cubic));
  const land = fold + 6 + Math.max(14, flat - fold + 12);
  const up = Math.max(0, rise - (f > land && f < land + 12 ? 0.06 * Math.sin(((f - land) / 12) * Math.PI) : 0));
  const lit = k01(f, both, 6);
  // "can't stay": the spring keeps tugging, the folded mirrors shiver and sag a little, then snap back up
  const tug = k01(f, stay, 6) * (0.5 + 0.5 * Math.sin((f - stay) * 0.55)) * 0.05;
  return (
    <DslrStage f={f} hit={[photo, flat, stay]} overlay={<IllTag />}
      cam={{
        mirror: up - tug, sub, mirrorLit: 0.8 * lit, subLit: lit, press: pulse(f, photo + 4, 10) > 0 ? Math.min(1, 2 * pulse(f, photo + 4, 10)) : 0,
        back: k01(f, way - 4, 10), curtainLit: 0.7 * k01(f, way, 8), spring: k01(f, stay, 6), topAsk: true, topBars: 0.3,
      }}>
      <Camera3D keys={camKeys(p)} seed="v2222-fold" />
      <Focus at={f < fold ? A.box!.look : f < way ? A.sub!.look : A.shutterIn!.look} range={8} />
      <Label3D at={dslrPt(5, 0, 0)} offset={[-0.5, -0.9, 0.4]} text="SHUTTER" start={way} px={58} color={TECH.cyan} />
      <Label3D at={dslrPt(3, -4, -18)} offset={[-0.6, -0.6, 0.5]} text="SPRING" start={stay} px={52} color={TECH.amber} />
    </DslrStage>
  );
};
export default Fold;
