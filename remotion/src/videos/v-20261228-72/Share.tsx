// Share: "जो दोस्त पनडुब्बी को लोहे का बंद डिब्बा समझता है, उसने इसे साँस लेते नहीं देखा।"
// Back at the surface off Mumbai. "दोस्त": the boat breaks the surface, the sea pouring off its casing. "डिब्बा": it
// settles, floating on its waterline, the coast behind. "साँस": close on the bow, the vents open and air plumes up again;
// the last frame is the hook's first: the bow close, spraying, about to go under (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, k01, Kalvari, SeaWorld, SheetOff, SK, toBoat, topAt, VentPlume, ventPts, type BoatPose } from "./seaset";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const dost = m.at("दोस्त", 17);
  const dibba = Math.max(m.at("डिब्बा", 65), dost + 20);
  const saans = Math.max(m.at("साँस", 105), dibba + 16);
  const surface = k01(f, 0, dost + 18);
  const boat: BoatPose = { dive: 0.95 * (1 - surface) + 0.075 * k01(f, saans + 6, m.end - saans - 6), pitch: -0.09 * Math.sin(Math.PI * Math.min(1, surface * 1.15)) + 0.035 * k01(f, saans + 6, m.end - saans - 6) };
  const cam = camPath(f, [
    SK(0, [42, 11, 26], [11, 0.5, 0], 40),
    SK(dibba, [45, 13, 27], [11, 1, 0], 40, 24),
    // to the hook's frame 0: close on the bow, a little above it
    SK(saans, [44, 12.5, 22], [17.5, 2.2, 0], 46, 22),
  ], 20, 0, m.end);
  const pour = k01(f, dost - 4, 6) * (1 - k01(f, dibba + 10, 20));
  const vents = k01(f, saans, 6);
  return (
    <SeaWorld f={f} pose={cam} foamAt={[[30, 0, 2 + 5 * pour], [-24, 0, 2 + 5 * pour], [6, 0, 2 + 10 * pour], [30, 0, 2 + 4 * vents]]}>
      <Kalvari pose={boat} f={f} hit={dost} vents={vents} ballast={0.15 + 0.3 * k01(f, saans + 6, 30)} t={t}>
        <SheetOff a={[-22, topAt(-22), 0]} b={[28, topAt(28), 0]} t={(f - dost) / 30} k={pour} seed={61} n={480} />
        <VentPlume at={ventPts()} t={(f - saans) / 30} k={vents} height={9.5} bold={vents} perVent={120} eye={toBoat(cam.pos, boat)} seed={3} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Share;
