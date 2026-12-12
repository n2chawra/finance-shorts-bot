// Slack: "ढीला तार ठंड में सिकुड़ता है, तो बस झोल कम होता है।"
// The same winter night under the stars: "ढीला": the wire is let back down into its curve with a heavy swing and the
// leaning poles stand up; "सिकुड़ता": the camera eases back to the whole span as frost forms and the curve lifts, a dashed
// straight line and a blue arrow measuring the sag shrinking; "झोल": the sag is smaller but still there, green arrows
// run along the wire to the upright poles: safe.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { insulator, SagGauge, Span, StrainArrows, wirePoint } from "../../three/daylight/powerline";
import { SAG } from "./Hook";
import { camFlow, k01, Street } from "./props";
import type { CamKey } from "./props";

/** where slack lands: turn opens on exactly this view (a match), the whole span from across the street */
export const SLACK_END: Omit<CamKey, "at"> = { pos: [0.6, 3.4, 13], look: [0, 4.6, -1.2], fov: 48 };

const Slack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const loose = m.at("ढीला", 2);
  const shrink = m.at("सिकुड़ता", 18);
  const curve = m.at("झोल", 40);
  // "ढीला": let back down into its curve, a heavy swing that overshoots and settles; the leaning poles stand up
  const t = f - loose;
  const swing = t > 14 ? 0.18 * Math.exp(-(t - 14) / 10) * Math.sin((t - 14) * 0.45) : 0;
  const deep = 0.01 + (SAG + 0.2 - 0.01) * k01(f, loose, 14) + swing;
  // "सिकुड़ता": the cold shortens it, the curve lifts (slowly, as the frost forms)
  const sag = deep - 0.4 * k01(f, shrink, Math.max(20, curve - shrink));
  const lean = 1 - k01(f, loose, 20);
  const a = insulator(0, 2), b = insulator(1, 2);
  const mid = wirePoint(a, b, 0.5, sag);
  const pose = camFlow(f, [
    { at: 0, pos: [0.5, 4.8, 10.2], look: [0, 5.7, -1.2], fov: 48 },
    { at: shrink, ...SLACK_END },
  ], 34, 0.15);
  return (
    <Street f={f} pose={pose} weather="night" lean={lean}>
      <Punch f={f} hit={curve} at={mid} amt={0.04}><Span sag={sag} lean={lean} ice={0.5 + 0.5 * k01(f, shrink, 24)} /></Punch>
      <SagGauge a={a} b={b} sag={sag} line={k01(f, shrink - 6, 12)} drop={k01(f, shrink + 4, 12)} color="#6fd0ff" />
      <StrainArrows sag={sag} k={k01(f, curve, 12)} color="#3fdc74" size={1.2} />
    </Street>
  );
};
export default Slack;
