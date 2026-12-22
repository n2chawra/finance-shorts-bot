// Loop: "अगली बार जयपुर जाओ, तो हथेली रखकर परछाईं को गुज़रते देखना।"
// Wide: two visitors cross the Jaipur courtyard toward the great wall (on "जयपुर"); "हथेली": close on a palm laid flat on
// the scale in the shade; "परछाईं": the edge of sunlight reaches the fingertips and slides over the hand; "गुज़रते": the
// camera rises along the band to the hook's first frame, the edge lying across the marks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, bandPose, Cam, camAt, edgeTh, haEdge, Hand, k01, motion, Visitor, SamratYantra, scaleAt, scaleFrame, SY, World } from "./props";
import { HOOK_HA0 } from "./Hook";

type V = [number, number, number];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const S = 1.1;

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const jai = m.at("जयपुर", 24);
  const hath = m.at("हथेली", 51);
  const par = m.at("परछाईं", 69);
  const guz = m.at("गुज़रते", 82);
  const e0 = edgeTh(HOOK_HA0);
  // the hand lies a little up the band from the hook's edge, so the camera's rise ends on the hook's first frame
  const thH = e0 - 0.008;
  const fr = scaleFrame(thH);
  const along: V = [-fr.arc[0], -fr.arc[1], -fr.arc[2]];
  const H = scaleAt(-1, thH, SY.R, 0.25);
  const thTip = thH - (0.13 * S) / SY.R;
  const e = f < hath ? thTip - 0.03 : thTip - 0.03 + (e0 - (thTip - 0.03)) * k01(f, hath, Math.max(20, guz + 10 - hath));
  const ha = f < hath ? -0.95 : haEdge(e);
  const walk = k01(f, 0, Math.max(30, hath + 6));
  const side = (d: number, a: number, s: number): V => add(add(add(H, fr.n, d), fr.arc, a), fr.across, s);
  const pose = camAt(f, [
    { at: 0, pos: [-13, 6, 34], look: [-8, 6, 0], fov: 48 },
    { at: jai, pos: [-12.5, 6.5, 31], look: [-8, 7, -2], fov: 46 },
    { at: hath - 4, pos: side(0.8, 0.22, -0.45), look: add(H, fr.arc, -0.03), fov: 40 },
    { ...bandPose(e0, "long"), at: guz },
  ], 22);
  const wide = f < hath - 4;
  const W = (x0: number, z0: number, x1: number, z1: number): V => [x0 + (x1 - x0) * walk, 0.1, z0 + (z1 - z0) * walk];
  const a1 = W(-14, 26, -11, 16), a2 = W(-15.5, 27, -12.5, 17.5);
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={wide ? 40 : 3} contrast={wide ? 0 : 0.3}>
      <Cam pose={pose} />
      <Punch f={f} hit={par} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      <Visitor at={a1} yaw={1.25} walk={f * 0.33} look={[-4, 10, -6]} who={1} />
      <Visitor at={a2} yaw={1.3} walk={f * 0.33 + 1.6} look={[-4, 12, -6]} who={3} />
      {f > hath - 16 && <Hand at={H} n={fr.n} along={along} s={S} lift={0.2 * (1 - k01(f, hath - 16, 14))} curl={0.7 * (1 - k01(f, hath - 16, 14))} sleeve="#8a2f3c" />}
    </World>
  );
};
export default Loop;
