// Hook: "आईएनएस कलवरी डूबने के लिए अपनी खाल के अंदर समुद्र भरती है।"
// Frame 0 (story.json first_ten.frame0, from the vents beat): close on Kalvari's black bow going under, white spray roaring
// from the vents on its back and the sea foaming in over the nose, the boat big in the middle. To "कलवरी": cut to the hook's
// own shot, the boat riding the morning swell off Mumbai on its waterline, the coast low behind, the camera gliding back
// along its back. "डूबने": the vents burst open and air roars up as spray (acts). "खाल": close on the bow as it settles,
// the sea foaming over the casing, the waterline climbing the black skin. "समुद्र": the hull slides under, sail last,
// the sea boiling white where it went.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, DraftMarks, floodPts, Inflow, k01, Kalvari, KV, SeaWorld, SK, toBoat, VentPlume, ventPts } from "./seaset";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kal = m.at("कलवरी", 22);
  const doob = Math.max(m.at("डूबने", 32), kal + 6);
  const khaal = Math.max(m.at("खाल", 71), doob + 14);
  const sam = Math.max(m.at("समुद्र", 100), khaal + 12);
  const cut = Math.max(14, kal - 4);
  const t = f / 30;

  if (f < cut) {
    // frame 0: the bow half under, vents roaring, the sea pouring over the casing; moving from the first frame
    const dive = 0.07 + 0.0025 * f;
    const cam = camPath(f, [SK(0, [40, 9.5, 6.5], [19, 1.8, 0], 38), SK(1, [39, 9.1, 6.3], [19, 1.7, 0], 38, Math.max(8, cut))], 12, 0, cut);
    return (
      <SeaWorld f={f} pose={cam} foamAt={[[30, 0, 5], [24, 0, 4], [18, 0, 4]]}>
        <Kalvari pose={{ dive, pitch: 0.035 }} f={f} vents={1} ballast={0.5} t={t + 3}>
          <VentPlume at={ventPts()} t={t + 2} k={0.8} height={7} bold={0.6} eye={toBoat(cam.pos, { dive, pitch: 0.035 })} seed={3} />
          <DraftMarks at={[KV.sailMarkX, KV.sailBase + 0.15, KV.sailMarkZ]} w={1.35} h={KV.sailTop - KV.sailBase - 0.3} low="" high="" lowAt={0.08} highAt={0.88} />
        </Kalvari>
      </SeaWorld>
    );
  }

  // the hook's own shot: the boat on its waterline, then it opens its vents and goes down
  const cam = camPath(f, [
    // bow-on three-quarter so the long boat fills the tall frame, both vent pairs in view
    SK(cut, [56, 16, 30], [16, 1.5, 0], 42),
    SK(cut + 1, [50, 14, 27], [17, 1.5, 0], 42, Math.max(14, doob + 10 - cut)),
    // "खाल": close on the bow's black skin, the sea foaming up over the casing round the roaring vents
    SK(khaal, [44, 13, 25], [19, 1.6, 0], 40, 14),
    // "समुद्र": the camera dips under the waterline beside the bow, the skin opens: the sea streaming into the tanks
    SK(sam, [42, -4.5, 24], [18, -3, 0], 40, 12),
  ], 20, 0, m.end);
  const vents = k01(f, doob, 6);
  const dive = 0.1 * k01(f, doob + 8, khaal + 6 - doob) + 0.55 * k01(f, sam - 4, m.end - sam + 30);
  const plume = vents * (1 - k01(f, sam + 14, 16));
  const foam = k01(f, khaal - 6, 12);
  const boat = { dive, pitch: 0.02 * foam };
  const flash = f < cut + 4 ? 1 - (f - cut) / 4 : 0;
  return (
    <SeaWorld f={f} pose={cam} exposure={flash > 0 ? 1.28 * (1 + 0.4 * flash) : undefined}
      foamAt={[[30, 0, 1 + 5 * foam], [-24, 0, 1 + 5 * foam], [5, 0, 1 + 9 * k01(f, sam, 20)], [14, 0, 1 + 4 * foam]]}>
      <Kalvari pose={boat} f={f} hit={doob} vents={vents} ballast={Math.min(1, k01(f, doob + 4, m.end - doob))} cut={k01(f, sam + 4, 12)} light={k01(f, sam + 4, 12)} t={t}>
        <Inflow to={floodPts().filter((q) => q[0] > 0 && q[2] > 0)} t={t} k={k01(f, sam, 6)} reach={2.8} seed={13} n={220} water />
        {/* the ladder painted up the sail: the sea climbs it as the boat settles (first_ten.on_screen) */}
        <DraftMarks at={[KV.sailMarkX, KV.sailBase + 0.15, KV.sailMarkZ]} w={1.35} h={KV.sailTop - KV.sailBase - 0.3} low="" high="" lowAt={0.08} highAt={0.88} />
        <VentPlume at={ventPts()} t={(f - doob) / 30 + 1} k={plume} height={9} bold={1} eye={toBoat(cam.pos, boat)} seed={3} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Hook;
