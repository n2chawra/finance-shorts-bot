// WhatIf: "पर यही पानी लोगों तक पहुँचे, तो कलवरी कभी ऊपर न आए।"
// The same sea, carried on from the hook's last framing over the spot where the sail went under. "पानी": the camera dips
// through the surface to the boat just below it and the near half of the hull slides away: the dry, lit crew tube.
// "लोगों": what-if, the sea bursts in through the forward bulkhead and floods the tube, the sailors at the consoles
// waist-deep (harm). "कलवरी": the flooded boat tips nose-down and sinks away into the dark. "ऊपर": the what-if runs back
// in plain sight: the boat climbs back level, the water drains, the tube dry again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { boatPt, Bubbles, camPath, Crew, k01, Kalvari, SeaWorld, SK, TubeFlood, type BoatPose, DraftMarks, KV } from "./seaset";

const WhatIf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const ye = m.at("ये", 6);
  const pani = Math.max(m.at("पानी", 19), ye + 4);
  const log = Math.max(m.at("लोगों", 27), pani + 6);
  const kal = Math.max(m.at("कलवरी", 59), log + 14);
  const upar = Math.max(m.at("ऊपर", 75), kal + 10);
  // the what-if grows from "लोगों" and runs back from "ऊपर"
  const back = k01(f, upar, 22);
  const sink = k01(f, kal, upar + 4 - kal) * (1 - back);
  const flood = k01(f, log, kal - log + 6) * (1 - back);
  // carried on from the hook's last frame (the boat half under), settling to just under the surface
  const settle = k01(f, 0, pani + 6);
  const boat: BoatPose = { dive: 0.41 + 0.59 * settle, deep: 2 * settle + 26 * sink, pitch: 0.24 * sink };
  const rest: BoatPose = { dive: 1, deep: 2 };
  const tube = boatPt([6, 3.1, -0.8], rest);
  const cam = camPath(f, [
    SK(0, [42, -4.5, 24], [18, -3, 0], 40),
    // from "ये": through the surface, down to the cut-open tube
    SK(ye, [13, -8, 9.5], [tube[0], tube[1] - 0.5, tube[2]], 40, 14),
    // the boat sinks away nose-first: the camera pulls back ahead of the bow so the whole flooded boat is in frame
    SK(kal, [52, -5, 34], [8, -16, 0], 42, 16),
    // wide: the whole boat climbing back level and dry
    SK(upar, [53, -4.6, 35.5], [7, -13, 0], 42, 20),
  ], 20, 0, m.end);

  return (
    <SeaWorld f={f} pose={cam} depth={Math.max(4, -cam.look[1])}>
      <Kalvari pose={boat} f={f} hit={log} cut={1} ballast={1} light={1} t={t}>
        <Crew t={t} />
        {/* the sail's painted ladder, the waterline still climbing it as the boat settles */}
        <DraftMarks at={[KV.sailMarkX, KV.sailBase + 0.15, KV.sailMarkZ]} w={1.35} h={KV.sailTop - KV.sailBase - 0.3} low="" high="" lowAt={0.08} highAt={0.88} />
        {/* the sea bursting in at the forward bulkhead, white where it hits */}
        <Bubbles from={[[20.6, 3.4, -0.6], [20.6, 2.6, -1.1]]} t={(f - log) / 30} dur={2.4} push={[-3, -0.5, 0.4]} rise={0.6} rate={30} size={0.12} seed={17} top={6} max={300} />
        <TubeFlood level={0.6 * flood} t={t} pour={1.3 * flood * (1 - k01(f, kal + 10, 10))} />
      </Kalvari>
    </SeaWorld>
  );
};
export default WhatIf;
