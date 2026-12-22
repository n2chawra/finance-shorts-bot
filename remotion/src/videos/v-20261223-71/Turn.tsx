// Turn: "तो ये इतनी बड़ी क्यों बनी? पत्थर जितना बड़ा, परछाई उतनी तेज़।"
// One sun on both, in time-lapse. "बड़ी": looking down on the little copy, its shadow edge leaves a gold trail where it
// has run: a short sliver on the tiny scale. "पत्थर": the camera rises up and away to the giant's west quadrant, where in
// the same moments its shadow edge has swept a long way down the stone, the gold trail stretching metres behind it;
// "बड़ा": it holds on the long trail; "उतनी": the edge races on over the minute lines, its bead flashing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, motion, SamratYantra, scaleAt, thOf, World } from "./props";
import { ArcTrail, box, EdgeBead, MINI, MiniYantra, MS, haFor } from "./shots";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const badi = m.at("बड़ी", 26);
  const patthar = m.at("पत्थर", 59);
  const utni = m.at("उतनी", 99);
  const t0 = Math.max(0, badi - 18);
  const rate = 0.0055;
  const ha = -1.08 + rate * Math.max(0, f - t0);
  const th0 = thOf(-1.08), th = thOf(ha);
  const gv: [number, number, number] = [-3.5, 18.5, 18];
  const pose = camPath(f, [
    { at: 0, pos: [MINI[0] + 0.2, MINI[1] + 0.72, MINI[2] + 1.55], look: [MINI[0] - 0.02, MINI[1] + 0.12, MINI[2] - 0.05], fov: 44 },
    { at: patthar - 22, pos: [MINI[0] - 1.5, MINI[1] + 7, MINI[2] + 4], look: scaleAt(-1, th0 + 0.25), fov: 52, glide: 18 },
    { at: patthar - 6, pos: gv, look: scaleAt(-1, th0 + 0.25), fov: 54, glide: 26 },
  ], 22, 0.03, 129);
  const on = k01(f, t0, 8);
  return (
    <World f={f} look={pose.look} ha={haFor(th)} shadowBox={box(pose)} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      <MiniYantra f={f} hit={badi} />
      {/* the copy's trail, at its own scale: the same angle, a seventieth of the length */}
      <group position={MINI} scale={MS}>
        <ArcTrail th0={th0} th1={th} k={on} col="#ff9a00" s={0.9} lift={0.1} edge={1} />
      </group>
      <ArcTrail th0={th0} th1={th} k={on} col="#ff9a00" s={0.75} lift={0.01} edge={1} />
      <EdgeBead th={th} f={f} hit={utni} s={0.12} k={k01(f, patthar - 10, 8)} />
    </World>
  );
};
export default Turn;
