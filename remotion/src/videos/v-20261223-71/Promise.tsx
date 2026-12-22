// Promise: "पर विशाल पत्थर पर परछाई रेंगती है, सबसे बारीक कमाल निशानों में है।"
// "विशाल": the camera cranes up and back off the little copy until the giant yantra stands over the courtyard, its
// west quadrant curving beside the steps; "रेंगती": it comes down low along that scale, which runs away like a ruler of
// minute lines: the shadow edge crawls down it, a gold trail growing behind as it leaves one line for the next;
// "कमाल": the minute lines ahead glint one after another; "निशानों": push in between two of them, where a faint
// shimmer of finer marks waits, too fine to read yet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, motion, SamratYantra, World } from "./props";
import { ArcTrail, box, D1M, EdgeBead, FineMarks, MINI, MiniYantra, miniPt, rulerView, TH_M, haFor } from "./shots";

const Promise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const vishal = m.at("विशाल", 14);
  const rengti = m.at("रेंगती", 46);
  const kamal = m.at("कमाल", 83);
  const nishan = m.at("निशानों", 90);
  // a sped-up crawl, so the edge visibly leaves a minute line in the shot
  const rate = D1M / 14;
  const thE = TH_M - D1M * 0.6 - rate * (nishan + 6 - f);
  const ha = thE - Math.PI / 2;
  const wide = { pos: [5, 22, 46] as [number, number, number], look: [-5, 7, -4] as [number, number, number], fov: 50 };
  const close = rulerView(TH_M - D1M * 2.5, 2.0, 46);
  const push = rulerView(TH_M + D1M / 2, 0.9, 42);
  const pose = camPath(f, [
    { at: 0, pos: [MINI[0] - 0.08, MINI[1] + 0.36, MINI[2] + 0.34], look: miniPt(0.82), fov: 42 },
    { at: 0, pos: wide.pos, look: wide.look, fov: wide.fov, glide: Math.max(24, vishal + 18) },
    { at: rengti - 12, pos: close.pos, look: close.look, fov: close.fov, glide: 30 },
    { at: kamal - 4, pos: push.pos, look: push.look, fov: push.fov, glide: 28 },
  ], 22, 0.02, 123);
  const th0 = TH_M - D1M * 0.6 - rate * (nishan + 6 - (rengti - 10));
  const trail = k01(f, rengti - 10, 10);
  return (
    <World f={f} look={pose.look} ha={haFor(Math.PI / 2 - Math.abs(ha))} shadowBox={Math.max(5, box(pose))} shadowAt={pose.look} focus={f > kamal ? pose.look : null}>
      <CamNow pose={pose} />
      <SamratYantra />
      <MiniYantra />
      <EdgeBead th={thE} f={f} hit={rengti} s={0.012} k={trail * (1 - k01(f, kamal, 10))} />
      {/* each minute line flashes as the crawling edge reaches it */}
      {[-4, -3, -2, -1].map((i) => {
        const thL = TH_M + D1M * i;
        const at = nishan + 6 - (TH_M - D1M * 0.6 - thL) / rate;
        const g = f >= at ? Math.exp(-(f - at) / 8) : 0;
        return g > 0.03 ? <ArcTrail key={`x${i}`} th0={thL - 0.0007} th1={thL + 0.0007} k={g} col="#ffffff" s={0.45} lift={0.003} /> : null;
      })}
      {/* the minute lines ahead of the edge glint one after another on "कमाल" */}
      {[1, 2, 3, 4].map((i) => (
        <ArcTrail key={i} th0={TH_M - D1M * (2 - i) - 0.0006} th1={TH_M - D1M * (2 - i) + 0.0006} k={Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - kamal + 8 - i * 3) / 14)) * Math.PI))} col="#ffe27a" s={0.4} lift={0.003} />
      ))}
      <FineMarks th0={TH_M} k={0.35 * k01(f, nishan - 2, 18)} />
    </World>
  );
};
export default Promise;
