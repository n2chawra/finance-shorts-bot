// Payoff: "यानी मंदिर अपनी चढ़ाई के साथ उठा, चढ़ाई मिटा दी गई, और बस पत्थर गवाह है।"
// The finished Brihadeeswarar today, evening: the tower on its paved court, visitors small on the stones, lawns and the
// compound wall, the plain beyond. "चढ़ाई": a see-through ghost of the long earth ramp flashes up along the west face and
// out across the plain, where it once stood. "मिटा": the ghost slumps, breaks into clods that fall, and fades in a
// cloud of dust; the plain is bare again. "पत्थर": the camera rushes up close on the capstone under its gilt finial, the
// evening light sweeping across it. "गवाह": the stone sits unmoved while the sun races round and round it and the
// shadows of the centuries sweep across its face.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import type { V3 } from "../../three/daylight/stage";
import { camPath, CK, GhostRamp, k01, LONG_L, Plain, Puff, rampEndX, SiteWorld, SUN_EVENING, TOP, Vimana, Visitors } from "./siteset";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t, end = m.end;
  const chad = m.at("चढ़ाई", 27);
  const mita = Math.max(m.at("मिटा", 67), chad + 14);
  const pat = Math.max(m.at("पत्थर", 107), mita + 16);
  const gaw = Math.max(m.at("गवाह", 115), pat + 6);
  const ghost = k01(f, chad - 3, 10);
  const crumble = k01(f, mita, 26);
  // the sun: the evening sun, a slow sweep from "पत्थर", racing round from "गवाह"
  const a0 = Math.atan2(SUN_EVENING[2], SUN_EVENING[0]);
  const sweep = 0.5 * k01(f, pat, gaw - pat + 6) + (f > gaw ? Math.pow(f - gaw, 1.35) * 0.09 : 0);
  const a = a0 - sweep;
  const sun: V3 = [Math.cos(a) * 85, 24 + 12 * Math.abs(Math.sin(sweep * 0.5)), Math.sin(a) * 85];
  const cam = camPath(f, [
    CK(0, [140, 130, 24], [-110, 5, 0], 50),
    CK(chad, [134, 126, 28], [-130, 4, 0], 50, 40),
    CK(pat, [15, 67, 25], [0, 58.4, 0], 38, 14),
  ], 18, 0, end);
  const x1 = rampEndX(TOP);
  return (
    <SiteWorld f={f} pose={cam} evening sun={sun}>
      <Plain today />
      <Vimana built={1} court />
      <Visitors t={f} />
      <GhostRamp o={ghost} crumble={crumble} t={f} />
      {/* the dust of the crumbling ghost along its length */}
      {[0.2, 0.5, 0.8].map((q, i) => <Puff key={i} at={[x1 - LONG_L * q, 0, 12]} f={f} hit={mita + 4 + i * 4} r={16} seed={`pg${i}`} len={36} />)}
    </SiteWorld>
  );
};
export default Payoff;
