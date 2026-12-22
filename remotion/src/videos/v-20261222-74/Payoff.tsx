// Payoff: "इन बारीक निशानों से, {fact1} सेकंड तक का फ़र्क पढ़ा जाता है।"
// The palm lifts off the stone (on "बारीक") and the camera settles close over the fine lines beside the edge;
// "निशानों": the finest lines light one after another; "सेकंड": the figure is cut into the stone beside them;
// "पढ़ा": the shadow edge steps from one fine line to the next, each one flashing as it is uncovered.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { ShadeOverlay, Punch, bandPose, CarvedFigure, Cam, camAt, edgeTh, EdgeTicks, haEdge, Hand, k01, motion, SamratYantra, scaleAt, scaleFrame, ScaleGlow, SY, World } from "./props";

type Params = { fig?: { secs?: string } };
type V = [number, number, number];
const STEP = Math.PI / 2 / 360;
const S = 1.1;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const secs = (p.beat.params as Params).fig?.secs ?? "";
  const bareek = m.at("बारीक", 14);
  const nis = m.at("निशानों", 23);
  const sec = m.at("सेकंड", 52);
  const padha = m.at("पढ़ा", 76);
  const thH = edgeTh(-0.88) + 0.012;
  const fr = scaleFrame(thH);
  const along: V = [-fr.arc[0], -fr.arc[1], -fr.arc[2]];
  const H = scaleAt(-1, thH, SY.R, 0.1);
  const thWrist = thH + (0.075 * S) / SY.R;
  // the edge where haath left it, then from "पढ़ा" stepping a fine line at a time
  const j0 = Math.ceil(thWrist / STEP);
  const steps = Math.floor(k01(f, padha, 28) * 3 + 0.0001);
  const glide = k01(f, padha + steps * 9.3, 5) * (steps < 3 ? 1 : 0);
  const e = f < padha ? thWrist : (j0 + steps + glide * 0.999) * STEP + 0.0002;
  const ha = haEdge(Math.max(thWrist, e));
  const lift = k01(f, bareek - 2, 16);
  const lipCam = (th: number, d: number): V => {
    const P = scaleAt(-1, th + 0.03, SY.R, -0.45), n = scaleFrame(th + 0.02).n;
    return [P[0] + n[0] * d, P[1] + n[1] * d, P[2] + n[2] * d];
  };
  // each step of the edge lands with a flash on the line it reaches
  const stepAt = padha + steps * 9.3;
  const flash = f >= padha ? Math.exp(-(f - stepAt) / 6) : 0;
  const pose = camAt(f, [
    { ...bandPose(thH, "mid"), at: 0 },
    { at: bareek + 2, pos: lipCam(j0 * STEP + 0.006, 0.9), look: scaleAt(-1, j0 * STEP + 0.007, SY.R, 0.1), fov: 50 },
  ], 24);
  return (
    <World f={f} look={pose.look} ha={ha} shadowBox={3} contrast={0.3}>
      <Cam pose={pose} />
      <Punch f={f} hit={padha} at={pose.look} amt={0.002}><SamratYantra /></Punch>
      <ShadeOverlay edge={edgeTh(ha)} k={0.9} />
      {lift < 0.99 && <Hand at={H} n={fr.n} along={along} s={S} lift={0.5 * lift} curl={0.6 * lift} />}
      {[0, 1, 2, 3, 4].map((i) => <ScaleGlow key={i} th={(j0 + 1 + i) * STEP} k={k01(f, nis + i * 5, 5) * (1 - 0.6 * k01(f, sec, 10))} w={0.008} col="#ffd75a" />)}
      <EdgeTicks edge={e} k={k01(f, padha, 4)} span={0.006} />
      <ScaleGlow th={e - 0.0002} k={flash} w={0.03} col="#fff3c4" />
      <CarvedFigure th={j0 * STEP + 0.014} s={0.12} size={0.36} text={secs} sub="सेकंड" k={k01(f, sec - 2, 14)} />
    </World>
  );
};
export default Payoff;
