// Heavy: "{fact5} टन की कलवरी, अब {fact2} टन की हो गई।"
// Back up at the surface (the camera rising out of the water from the flooding tank), the sail standing out of the sea
// with tonnage marks painted up its side: the surfaced weight (params.fig.surfaced) at its foot, on the waterline, the
// dived weight (params.fig.tonnes) near its top. "टन": the sea laps the low mark. "कलवरी": the boat sinks and the sea
// climbs the marks. "अब": the camera rises with the water. "टन" (again): the sea reaches the top mark. "गई": close on
// the masts as the last of the sail goes under, the sea closing white over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { boatPt, camPath, DraftMarks, k01, Kalvari, KV, SeaWorld, SK, type BoatPose } from "./seaset";

type Params = { fig?: { surfaced?: string; tonnes?: string } };

const Heavy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const fig = (p.beat.params as Params).fig ?? {};
  const low = fig.surfaced ? `${fig.surfaced} t` : "";
  const high = fig.tonnes ? `${fig.tonnes} t` : "";
  const ton = m.at("टन", 49);
  const kal = Math.max(m.at("कलवरी", 65), ton + 8);
  const ab = Math.max(m.at("अब", 73), kal + 6);
  const ton2 = Math.max(m.at("टनदूसरा", 121), ab + 20);
  const gayi = Math.max(m.end - 24, ton2 + 10);
  // the marks: the low one on the surfaced waterline at the sail's foot, the high one near its top
  const h = KV.sailTop - KV.sailBase - 0.3;
  const lowAt = 0.08, highAt = 0.72;
  // dive so the sea stands at a height y (model metres) on the boat: keel = -y, dive = (y - wl) / (sail top + 2 - wl)
  const at = (y: number) => (y - 5.8) / (KV.sailTop + 2 - 5.8);
  const yLow = KV.sailBase + 0.15 + h * lowAt, yHigh = KV.sailBase + 0.15 + h * highAt;
  const dive = at(yLow - 0.2) + (at(yLow + 0.05) - at(yLow - 0.2)) * k01(f, ton, 10)
    + (at(yHigh + 0.05) - at(yLow + 0.05)) * k01(f, kal, ton2 - kal)
    + 0.25 * (1.02 - at(yHigh + 0.05)) * k01(f, gayi - 4, m.end - gayi + 6);
  const boat: BoatPose = { dive };
  const rest: BoatPose = { dive: at(yLow) };
  const mark = boatPt([KV.sailMarkX, yLow, KV.sailMarkZ], rest);
  const cam = camPath(f, [
    SK(0, [36, -3, 15], [20, -5, 0], 40),
    // the sail side-on enough that the painted marks read, the low mark on the waterline
    SK(2, [mark[0] + 9, mark[1] + 4.5, 19], [mark[0], mark[1] + 1.2, 1], 40, 26),
    SK(ab, [mark[0] + 6, mark[1] + 3.2, 13], [mark[0], mark[1] + 0.6, 1], 38, 30),
    SK(gayi, [mark[0] + 4, mark[1] + 2.6, 9.5], [mark[0] + 0.3, mark[1] - 0.2, 1], 36, 12),
  ], 20, 0, m.end);
  const sail = boatPt([KV.sailMarkX, 0, 0], boat);
  const glowLow = k01(f, ton, 6) * (1 - k01(f, kal + 10, 10));
  const glowHigh = k01(f, ton2 - 4, 8) * (1 + 0.6 * Math.sin(Math.min(1, Math.max(0, (f - ton2) / 14)) * Math.PI));
  return (
    <SeaWorld f={f} pose={cam} overlay={<SourceLine p={p} />}
      foamAt={[[sail[0] + 4.5, 0, 2 + 2 * k01(f, kal, 20)], [sail[0] - 4, 0, 2.5], [sail[0], 0, 1 + 3.5 * k01(f, gayi, 12)]]}>
      <Kalvari pose={boat} f={f} hit={kal} ballast={1} masts={0.35} t={t}>
        <DraftMarks at={[KV.sailMarkX + 0.25, KV.sailBase + 0.15, 1.22]} w={2.8} h={h} low={low} high={high} lowAt={lowAt} highAt={highAt}
          glow={1.6 * Math.max(glowLow, glowHigh)} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Heavy;
