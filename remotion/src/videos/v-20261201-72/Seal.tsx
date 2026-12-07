// Seal: "रुकते ही गेंद मुँह बंद करती है, और गाढ़ी स्याही अंदर रहती है।"
// Frame 0 (close): the tip still on the paper at the end of its line; "रुकते": the pen stops and lifts; "गेंद": the
// ball stops turning; "मुँह": the camera closes on the gap round the ball; "बंद" (extreme): the ball presses up
// against the socket's lip and closes it; "गाढ़ी": the thick ink sits still behind it, not a drop out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { TS, TipStudio, k01, drift } from "./props";

const Seal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rukte = m.at("रुकते", 2);
  const gend = m.at("गेंद", 16);
  const munh = m.at("मुँह", 30);
  const band = m.at("बंद", 44);
  const gaadhi = m.at("गाढ़ी", 60);
  const travel = 30 + Math.max(0, Math.min(f, rukte + 6)) * 0.35;
  const slow = 1 - k01(f, rukte, Math.max(8, gend - rukte));
  const spin = (30 + Math.min(f, gend) * 0.35 * slow) / TS;
  const lift = k01(f, rukte + 2, 14);
  const seat = k01(f, band - 2, 10);
  const y = TS + lift * 4;
  const pose = drift(camAt(f, [
    { at: 0, pos: [-11, 3.4, 19], look: [-4, 0.8, 0], fov: 34 },
    { at: rukte, pos: [4, y + 6, 28], look: [0, y + 2, 0], fov: 34 },
    { at: munh, pos: [2.6, y - 0.6, 15], look: [0, y - 1.4, 0], fov: 32 },
    { at: band, pos: [2, y - 1.0, 12], look: [0, y - 1.6, 0], fov: 32 },
    { at: gaadhi, pos: [4, y + 9, 32], look: [0, y + 6, 0], fov: 36 },
  ], 14), f);
  return (
    <Freeze frame={f}>
      <TipStudio pose={pose} paper={1} travel={travel} lift={lift} spin={spin} seat={seat} film={1} />
    </Freeze>
  );
};
export default Seal;
