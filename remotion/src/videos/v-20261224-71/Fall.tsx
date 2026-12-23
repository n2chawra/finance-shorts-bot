// Fall: "ये छत अकेली छोड़ दें, तो इसका किनारा सीधा दर्शकों पर झुक आए।"
// The hook's roof, one slice of it up close from the pitch side, the hook's ? still hanging in the air under the edge.
// "ये"/"छत": one roof bay over the packed seats glows orange; "अकेली": what-if: in a white blink the bays round it are
// gone, the one bay left standing alone over its stand, the camera swinging round to its side; "किनारा": its inner
// edge bows down, the cables going slack, a line of light left where the edge stood; "दर्शकों": it hangs low over the
// spectators' heads and they lean back to look up at it, and the fall stops there, a ghost what-if.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BayGlow, CamNow, camPath, DropArrow, DTH, k01, KS, LightLine, MoteraWorld, motion, onRing } from "./props";
import { QAt, S, SEC_AIR, SEC_EDGE, SectorSet } from "./shots";

const Fall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chhat = m.at("छत", 10);
  const akeli = m.at("अकेली", 22);
  const kinara = m.at("किनारा", 70);
  const darsh = m.at("दर्शकों", 92);
  const alone = f >= akeli;
  const ten = 1 - k01(f, kinara - 2, 26);
  // every key stays over the field (within ~58 m of the bowl's centre at x = 110), never inside the bowl's stands
  const pose = camPath(f, [
    KS(0, [68, 16, 15], [26, 28, 0], 46),
    KS(chhat - 2, [65, 18, 18], [26, 29, 0], 46, 30),
    // the camera settles on the bay's side before the edge goes, and holds still while it bows, so the drop is the
    // only thing moving; then a slow push toward the seats under it
    KS(akeli, [58, 23, 22], [27, 27, 0], 46, 26),
    KS(darsh, [56, 22, 20], [28, 25, 0], 45, 30),
  ], 22, 0.03, p.beat.frames);
  const blink = f >= akeli - 2 && f < akeli + 6 ? Math.sin(((f - akeli + 2) / 8) * Math.PI) : 0;
  const was = onRing(-DTH * 0.5, [SEC_EDGE(1)[0], SEC_EDGE(1)[1], 0]), was2 = onRing(DTH * 0.5, [SEC_EDGE(1)[0], SEC_EDGE(1)[1], 0]);
  return (
    <MoteraWorld f={f} look={pose.look} near clear exposure={1.2 + 1.4 * blink}>
      <CamNow pose={pose} />
      <SectorSet f={f} n={alone ? 0 : 3} tension={ten} membrane={0.85} lean={k01(f, darsh - 4, 14)} highlight={f >= kinara - 2 ? "inner" : null} glow={k01(f, kinara - 2, 14)}>
        <BayGlow k={k01(f, chhat - 2, 8)} tension={ten} f={f} hit={chhat} />
        {/* "सीधा दर्शकों पर": a red arrow from the bowing edge straight down at the seats under it */}
        <DropArrow a={[SEC_EDGE(ten)[0] - 0.6, SEC_EDGE(ten)[1] - 1.6, 0]} b={[SEC_EDGE(ten)[0] - 3, 15.5, 0]} k={k01(f, darsh - 8, 14) * (1 - k01(f, p.beat.frames - 6, 6))} r={0.45} f={f} />
        <LightLine a={was} b={was2} k={k01(f, kinara + 4, 10)} r={0.5} f={f} hit={darsh} />
      </SectorSet>
      <QAt at={S(SEC_AIR)} cam={pose.pos} k={1} s={1.3} t={f + 140} />
    </MoteraWorld>
  );
};
export default Fall;
