// Cloud: "बादल भूरे से सलेटी हुआ, यानी बिट मिट्टी छोड़ चट्टान में पहुँचा।"
// Back in the field at the casing mouth. "बादल": a brown cloud pours out of the hole round the turning pipe; "सलेटी": it
// turns grey as the camera pulls back over the rig and the field; "मिट्टी": a white flash and the ground beside the hole
// is cut open: close on the bit drilling down out of the brown soil layer, brown chips rising past it up the gap;
// "चट्टान": it bites into the speckled grey granite below and the chips rising past it turn grey, the cloud's colour.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { AnnulusChips, BoreWorld, ChipBurst, CamNow, camPath, CutFlash, DustCloud, EarthCut, Field, HOLE, HX, K, k01, motion, Villagers } from "./props";
import { CROWD, drillSpin, Hammer, Rig, TRENCH_W } from "./shots";
import type { Layer } from "./props";

const BROWN = "#6b4425", GREY = "#a6a39e";
const SOIL = 3.6;
const LAYERS: Layer[] = [{ to: SOIL, kind: "soil" }, { to: 6, kind: "rock" }];

/** a colour between two hex colours */
const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
};

const Cloud: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const badal = m.at("बादल", 9);
  const saleti = m.at("सलेटी", 30);
  const mitti = m.at("मिट्टी", 74);
  const chattan = m.at("चट्टान", 86);
  const spin = drillSpin(f + 600);
  const cut = f >= mitti;
  // the bit goes down through the boundary as the line says it: its face crosses SOIL just before "चट्टान"
  const hole = SOIL - 0.32 + 0.5 * k01(f, mitti - 6, chattan - mitti + 14);
  const inRock = k01(f, chattan - 4, 8);
  const pose = cut
    ? camPath(f, [K(mitti, [-7.4, -SOIL + 0.32, 0.5], [HX, -SOIL + 0.18, 0], 40), K(mitti + 1, [-7.35, -SOIL + 0.22, 0.42], [HX, -SOIL + 0.06, 0], 40, chattan - mitti), K(chattan, [-7.25, -SOIL - 0.02, -0.38], [HX, -SOIL - 0.02, 0], 40, 30)], 22, 0, 60)
    : camPath(f, [
      K(0, [-13.2, 2.4, 7.4], [HX + 0.3, 2.6, 0], 46),
      K(badal, [-12.6, 2.3, 6.8], [HX + 0.3, 2.9, 0], 46, 20),
      K(saleti - 2, [-23, 7.6, 13.5], [-3.4, 4.0, -1.0], 46, 30),
    ], 22, 0, 122);
  const col = mix(BROWN, GREY, k01(f, saleti - 2, 18));
  return (
    <BoreWorld f={f + 600} look={pose.look} exposure={cut ? 0.98 : 1.18} shadowBox={cut ? 4 : pose.pos[1] > 5 ? 16 : 8} overlay={<CutFlash f={f} at={mitti} len={5} />}>
      <CamNow pose={pose} />
      {!cut && <>
        <Field />
        <Rig f={f + 600} spin={spin} heap={0.7} />
        <Villagers f={f} at={CROWD} />
        <DustCloud f={f + 600} at={HOLE} k={0.45 + 0.55 * k01(f, badal - 3, 8)} col={col} burst={badal} grains={0.4} size={1.35} n={80} rise={4.2} wind={[0.4, 0, 0.3]} />
      </>}
      {cut && <>
        <Field notch={{ W: TRENCH_W, D: 6, layers: LAYERS }} />
        <Rig f={f + 600} spin={spin} heap={0} />
        <EarthCut D={6} hole={hole} W={TRENCH_W} layers={LAYERS} spin={spin} bottom={<Hammer spin={spin} cut={1} />} />
        <AnnulusChips hole={hole} k={1} t={f / 30} col={mix("#9a6a40", "#d2cdc6", inRock)} speed={3} n={380} s={2.4} />
        {[0, 1, 2, 3].map((i) => <ChipBurst key={i} f={f} at={[HX - 0.12, -hole + 0.03, 0]} hit={chattan - 3 + i * 6} s={0.22} n={16} len={18} />)}
      </>}
    </BoreWorld>
  );
};
export default Cloud;
