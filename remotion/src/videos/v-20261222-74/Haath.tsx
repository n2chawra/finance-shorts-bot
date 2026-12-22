// Haath: "यहाँ वही मिनट, हथेली जितनी चौड़ी जगह में फैल जाता है।"
// Back on the giant scale (on "यहाँ"), the shadow edge lying across the marks; "मिनट": the line ahead of it glows;
// "हथेली": an open hand comes down and lies flat on the stone in the shade, fingers toward the edge; "फैल": the
// sunlight sweeps over the hand from fingertips to wrist: one minute of the sun spread across a whole palm.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, Cam, camAt, edgeTh, haEdge, Hand, k01, motion, SamratYantra, scaleAt, scaleFrame, ScaleGlow, SY, World } from "./props";

type V = [number, number, number];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const S = 1.1;

const Haath: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yahan = m.at("यहाँ", 9);
  const min = m.at("मिनट", 23);
  const hath = m.at("हथेली", 31);
  const fail = m.at("फैल", 73);
  // the hand lies across the arc: fingertips toward lower th (where the light comes from), wrist toward higher th
  const thH = edgeTh(-0.88) + 0.012;
  const fr = scaleFrame(thH);
  const along: V = [-fr.arc[0], -fr.arc[1], -fr.arc[2]];
  const H = scaleAt(-1, thH, SY.R, 0.1);
  const thTip = thH - (0.13 * S) / SY.R, thWrist = thH + (0.075 * S) / SY.R;
  // the edge: waits just short of the fingertips, then crosses the hand to the wrist
  const cross = k01(f, hath + 4, Math.max(20, fail + 14 - hath - 4));
  const e = f < hath + 4 ? thTip - 0.004 + 0.004 * (f / (hath + 4)) : thTip + (thWrist - thTip) * cross;
  const ha = haEdge(e);
  const look = add(H, fr.arc, 0.01);
  const side = (d: number, a: number, s: number): V => add(add(add(H, fr.n, d), fr.arc, a), fr.across, s);
  const pose = camAt(f, [
    { at: 0, pos: side(1.5, 0.35, -0.9), look, fov: 42 },
    { at: yahan, pos: side(1.35, 0.3, -0.8), look, fov: 42 },
    { at: hath - 6, pos: side(0.75, 0.22, -0.42), look, fov: 40 },
  ], 22);
  const down = k01(f, hath - 10, 16);
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={3} contrast={0.3}>
      <Cam pose={pose} />
      <Punch f={f} hit={fail} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      {down > 0.01 && <Hand at={H} n={fr.n} along={along} s={S} lift={0.22 * (1 - down)} curl={0.8 * (1 - down)} spread={0.4 + 0.6 * down} sleeve="#2f5d8c" tilt={0.3 + 0.3 * (1 - down)} />}
      <ScaleGlow th={thTip} k={k01(f, min, 6) * (1 - k01(f, fail + 20, 10))} w={0.012} col="#ffcf3a" />
      <ScaleGlow th={thWrist} k={k01(f, min + 6, 6) * (1 - k01(f, fail + 20, 10))} w={0.012} col="#ffcf3a" />
    </World>
  );
};
export default Haath;
