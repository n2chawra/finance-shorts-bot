// Ginti: "पर पत्थर पर, एक सेकंड का निशान कितना बड़ा होगा?"
// Along the band, the engraved minute lines running away like the rungs of a ladder, the edge beside them (on "पत्थर" the
// camera glides down the stone toward them); "सेकंड": close on one minute's gap between two lines, the gap glowing;
// "निशान": a ? drops into the gap; "कितना": the two lines either side flash, framing it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Hand, scaleFrame, ShadeOverlay, Punch, bandPose, Cam, camAt, edgeTh, FaceQ, k01, motion, SamratYantra, scaleAt, ScaleGlow, SY, World } from "./props";

const HA0 = -0.8;
const STEP = Math.PI / 2 / 360;

const Ginti: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pat = m.at("पत्थर", 14);
  const sec = m.at("सेकंड", 42);
  const nis = m.at("निशान", 54);
  const kitna = m.at("कितना", 70);
  const ha = HA0 + 0.0002 * f;
  const e = edgeTh(ha);
  // the gap just ahead of the edge, on the lit side
  const j = Math.floor(edgeTh(HA0) / STEP) - 3;
  const a = j * STEP, b = (j + 1) * STEP;
  const mid = (a + b) / 2;
  const ar = scaleFrame(b).arc;
  const nAlong: [number, number, number] = [-ar[0], -ar[1], -ar[2]];
  const lipCam = (th: number, d: number): [number, number, number] => {
    const P = scaleAt(-1, th + 0.03, SY.R, -0.45), n = scaleFrame(th + 0.02).n;
    return [P[0] + n[0] * d, P[1] + n[1] * d, P[2] + n[2] * d];
  };
  const pose = camAt(f, [
    { at: 0, pos: scaleAt(-1, mid + 0.012, SY.R - 0.9, 2.9), look: scaleAt(-1, mid, SY.R, -0.2), fov: 48 },
    { at: pat + 2, pos: scaleAt(-1, mid + 0.01, SY.R - 0.8, 2.4), look: scaleAt(-1, mid, SY.R, -0.1), fov: 46 },
    { at: sec, pos: lipCam(mid, 0.9), look: scaleAt(-1, mid + 0.004, SY.R, 0.12), fov: 50 },
  ], 22);
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={f < sec ? 8 : 4} contrast={0.3}>
      <Cam pose={pose} />
      <Punch f={f} hit={sec} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      {/* the gap glows: a band of light between the two lines */}
      {[0.2, 0.4, 0.6, 0.8].map((t, i) => <ScaleGlow key={i} th={a + (b - a) * t} k={0.55 * k01(f, sec, 8)} w={0.012} col="#ffe7a0" />)}
      <ScaleGlow th={a} k={k01(f, kitna, 4)} w={0.016} col="#ffcf3a" />
      <ScaleGlow th={b} k={k01(f, kitna + 6, 4)} w={0.016} col="#ffcf3a" />
      <ScaleGlow th={e} k={0.35} w={0.008} col="#fff3c4" />
      {/* a visitor's fingertip comes down to the gap: the size of a minute against a finger */}
      <Hand at={scaleAt(-1, b + 0.0105, SY.R, 0.3)} n={scaleFrame(b + 0.0105).n} along={nAlong} s={1.05} lift={0.12 * (1 - k01(f, sec - 6, 14))} curl={0.5 * (1 - k01(f, sec - 6, 14))} sleeve="#7a3f8f" tilt={0.5} />
      <FaceQ at={scaleAt(-1, mid, SY.R - 0.16, -0.02)} k={k01(f, nis, 8)} s={0.14 + 0.02 * k01(f, kitna, 10)} t={f} />
    </World>
  );
};
export default Ginti;
