// Sold: "और हंट ने पूरे अधिकार बेच दिए, सिर्फ़ {fact4} में।"
// Frame 0 (medium): back at Hunt's bench at dusk, the lamp lit, the patent sheet beside the pin; "पूरे": the sheet
// folds in half; "अधिकार": it slides off the bench; "बेच": banknotes drop into a pile; "सिर्फ़" (close): a paper
// band wraps the pile with the price on it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt, k01 } from "../../three/daylight/rack";
import { NotePile, PriceBand, SafetyPin, Sheet, paperTex } from "../../three/daylight/pin";
import { Bench } from "./props";

type Params = { fig?: { price?: string; year?: string; number?: string } };

const Sold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const poore = m.at("पूरे", 15);
  const adhikar = m.at("अधिकार", 30);
  const bech = m.at("बेच", 45);
  const sirf = m.at("सिर्फ़", 65);
  const fold = k01(f, poore, 12);
  const away = k01(f, adhikar, 16);
  const notes = k01(f, bech - 4, 18);
  const band = k01(f, sirf, 10);
  const tex = paperTex("patent", ["UNITED STATES PATENT OFFICE", "W. HUNT"], fig.number ?? "");
  const pose = camAt(f, [
    { at: 0, pos: [0, 34, 52], look: [2, 0, 8], fov: 38 },
    { at: adhikar, pos: [-6, 30, 50], look: [-4, 0, 6], fov: 38 },
    { at: bech, pos: [14, 28, 44], look: [14, 0, 10], fov: 36 },
    { at: sirf, pos: [16, 14, 28], look: [14, 1, 10], fov: 34 },
  ], 18);
  return (
    <Freeze frame={f}>
      <Bench f={f} year={fig.year ?? ""} pose={pose} dusk={1}>
        <Sheet at={[-6 - away * 50, 0, 8 + away * 6]} w={16} d={20} tex={tex} fold={fold} yaw={-0.15 + away * 0.8} />
        <group position={[2, 0.15, 18]} rotation-x={-Math.PI / 2} scale={3}><SafetyPin open={0} /></group>
        <NotePile at={[14, 0, 10]} k={notes} />
        <PriceBand at={[14, 0.3, 10]} text={fig.price ?? ""} k={band} />
      </Bench>
    </Freeze>
  );
};
export default Sold;
