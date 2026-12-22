// Payoff: "और इनमें से हर एक निशान, बस {fact1} सेकंड का है।"
// "इनमें": close on the ruled gap between two minute lines, the shadow edge lying across the fine lines; "हर": one single
// fine line flashes gold; "निशान": in real time the shadow edge steps off that line onto the next with a tick of light;
// "सेकंड": the camera eases back and the seconds figure is cut big into the marble right beside the fine lines.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CarvedFigure, k01, motion, SamratYantra, scaleView, World } from "./props";
import { box, D1M, D2S, FineLine, FineMarks, Loupe, rulerView, TH_M, haFor } from "./shots";

type Params = { fig?: { seconds?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const secs = (p.beat.params as Params).fig?.seconds ?? "";
  const har = m.at("हर", 23);
  const nishan = m.at("निशान", 35);
  const sec = m.at("सेकंड", 60);
  const thF = TH_M + 15 * D2S;
  const thE = thF - 0.00004 + D2S * k01(f, nishan - 2, 5);
  const figTh = TH_M + D1M + 0.016;
  const a = scaleView(thF, 0.32, 0.04, 0, 40);
  const b = rulerView((thF + figTh) / 2, 1.2, 42, -0.42);
  const pose = camPath(f, [
    { at: 0, pos: a.pos, look: a.look, fov: a.fov },
    { at: sec - 18, pos: b.pos, look: b.look, fov: b.fov, glide: 26 },
  ], 22, 0.03, 90);
  return (
    <World f={f} look={pose.look} ha={haFor(thE)} shadowBox={Math.max(5, box(pose))} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      <FineMarks th0={TH_M} k={1} f={f} hit={m.at("इनमें", 15)} />
      <Loupe th={thF} th0={TH_M} thEdge={thE} f={f} hit={nishan} glowTh={thF} gk={k01(f, har - 3, 6) * (1 - 0.5 * k01(f, nishan + 4, 10))} />
      <FineLine th={thF} k={k01(f, har - 3, 6) * (1 - 0.6 * k01(f, nishan + 4, 10))} w={0.0024} col="#ffb000" />
      <FineLine th={thF + D2S} k={k01(f, nishan - 2, 6)} w={0.0024} col="#ffb000" />
      <FineLine th={thF + D2S} k={Math.max(0, 1 - Math.abs(f - nishan - 2) / 7)} w={0.007} col="#fff6d0" />
      <CarvedFigure th={figTh} text={secs} sub="सेकंड" k={k01(f, sec - 6, 14)} w={0.8} s={-0.62} turn={3.14} />
    </World>
  );
};
export default Payoff;
