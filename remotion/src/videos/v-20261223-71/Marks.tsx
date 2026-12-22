// Marks: "इतनी तेज़, कि मिनटों के बीच भी पत्थर पर बारीक निशान कट सके।"
// "इतनी": low along the scale, which runs away like a ruler of minute lines and red hour lines; the shadow edge still
// races down it with its gold trail; "मिनटों": it slows to a crawl as the camera comes over two minute lines, which glint
// as they are named; "पत्थर": the bare marble between them; "बारीक": fine lines are cut into the gap one after another
// from the middle out, each with a bright scratch of light, until the whole gap is ruled.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, k01, motion, SamratYantra, scaleView, World } from "./props";
import { ArcTrail, box, D1M, D2S, EdgeBead, FineLine, Loupe, rulerView, TH_M, haFor } from "./shots";

const Marks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const minat = m.at("मिनटों", 37);
  const barik = m.at("बारीक", 84);
  // the edge's th: fast until "मिनटों", then a slow creep up to just short of the first minute line
  const fast = D1M / 3.2;
  const thE = f < minat ? TH_M - D1M * 0.5 - fast * (minat - f) : TH_M - D1M * 0.5 + (D1M * 0.5 + 2.5 * D2S) * k01(f, minat, 70);
  // the magnifying glass comes down over the start of the gap, where the edge is creeping in
  const thL = TH_M + 3 * D2S;
  const ha = thE - Math.PI / 2;
  const a = rulerView(TH_M - D1M * 3, 2.0, 46);
  const b = scaleView(thL, 0.5, 0.08, 0, 40);
  const pose = camPath(f, [
    { at: 0, pos: a.pos, look: a.look, fov: a.fov },
    { at: minat - 10, pos: b.pos, look: b.look, fov: b.fov, glide: 40 },
  ], 22, 0.04, 127);
  const glint = (th: number, at: number) => (
    <ArcTrail th0={th - 0.0005} th1={th + 0.0005} k={Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - at) / 18)) * Math.PI))} col="#ffe27a" s={0.42} lift={0.003} />
  );
  return (
    <World f={f} look={pose.look} ha={haFor(Math.PI / 2 - Math.abs(ha))} shadowBox={Math.max(5, box(pose))} shadowAt={pose.look}>
      <CamNow pose={pose} />
      <SamratYantra />
      <EdgeBead th={thE} f={f} hit={minat} s={0.01} k={1 - k01(f, minat + 6, 10)} />
      <Loupe th={thL} th0={TH_M} thEdge={thE} f={f} hit={barik} k={k01(f, m.at("पत्थर", 62) - 10, 16)} reveal={k01(f, barik - 4, 34)} />
      {glint(TH_M, minat - 2)}
      {glint(TH_M + D1M, minat + 4)}
      {/* the fine lines are cut one after another down the gap, each with a bright scratch where the cut is running */}
      {Array.from({ length: 29 }, (_, i) => {
        const at = barik - 4 + i * 1.15;
        const k = k01(f, at, 4);
        const thL = TH_M + (i + 1) * D2S;
        return (
          <React.Fragment key={i}>
            {k > 0.01 && <FineLine th={thL} k={0.85 * k} w={0.0008} col={f < at + 10 ? "#d99a1e" : "#2b2a28"} />}
            {f >= at && f < at + 5 && <ArcTrail th0={thL - 0.00015} th1={thL + 0.00015} k={1} col="#fff6d0" s={0.32} lift={0.002} />}
          </React.Fragment>
        );
      })}
    </World>
  );
};
export default Marks;
