// Cans: "भैंस के डिब्बे में मलाई ज़्यादा, गाय के में कम, हर डिब्बा अलग।"
// In the yard in front of the shed a black buffalo and a red Gir cow stand side by side, each with its farmer's steel can
// at its feet. "भैंस": the buffalo's can turns to glass, white milk with a thick glowing yellow cream band on top;
// "मलाई": the camera pushes in on it and the band swells; "गाय": it eases right to take in both cans as the cow's can turns
// to glass; "कम": its cream shrinks to a thin line, the two bands side by side; "डिब्बा": the camera pulls back along the
// line of the morning's cans, each turning to glass in turn, every cream band a different height.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bovine, kick, MilkCan } from "../../three/daylight/dairy";
import { camAt, k01, SocietyWorld } from "./props";

const ROW: { x: number; cream: number }[] = [{ x: 3.05, cream: 0.13 }, { x: 3.5, cream: 0.05 }, { x: 3.95, cream: 0.17 }, { x: 4.4, cream: 0.08 }, { x: 4.85, cream: 0.03 }];
const S = 1.3;
const Z = 4.2;

const Cans: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const buf = m.at("भैंस", 9);
  const cream = m.at("मलाई", 32);
  const cow = m.at("गाय", 56);
  const less = m.at("कम", 70);
  const each = m.at("डिब्बा", 87);
  const pose = camAt(f, [
    { at: 0, pos: [1.8, 1.35, 9.4], look: [1.8, 0.9, 3.9], fov: 44 },
    { at: cream, pos: [1.47, 1.17, 7.82], look: [1.35, 0.55, Z], fov: 38 },
    { at: cow, pos: [1.8, 1.3, 9.08], look: [1.8, 0.55, Z], fov: 38 },
    { at: each, pos: [3.0, 1.7, 13.0], look: [3.0, 0.75, Z], fov: 44 },
  ], 20);
  return (
    <SocietyWorld f={f} pose={pose} boardText="अमूल" focus={f < each ? [1.8, 0.6, Z] : null}>
      <Bovine at={[1.25, 0, 3.0]} yaw={-Math.PI / 2 + 0.15} kind="buffalo" t={f} seed={4} />
      <Bovine at={[2.45, 0, 3.0]} yaw={-Math.PI / 2 - 0.12} kind="cow" t={f} seed={3} />
      <MilkCan at={[1.35, 0, Z]} s={S} see={k01(f, buf, 10)} cream={0.07 + 0.19 * k01(f, cream, 14)} hit={kick(f, buf, 14) + kick(f, cream, 14)} />
      <MilkCan at={[2.25, 0, Z]} s={S} see={k01(f, cow, 10)} cream={0.11 - 0.085 * k01(f, less, 12)} hit={kick(f, cow, 14) + kick(f, less, 14)} />
      {ROW.map((c, i) => <MilkCan key={i} at={[c.x, 0, Z + (i % 2) * 0.12]} s={S} see={k01(f, each + i * 3, 10)} cream={c.cream} hit={kick(f, each + i * 3, 14)} />)}
    </SocietyWorld>
  );
};
export default Cans;
