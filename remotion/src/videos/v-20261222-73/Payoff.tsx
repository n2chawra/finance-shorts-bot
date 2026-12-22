// Payoff: "वही गाढ़ा हिस्सा आगे आपकी सड़क का तारकोल बनता है।"
// From the column's foot: on "गाढ़ा" the thick black residue crawls out along the x-rayed bottoms line and the camera
// runs with it to the line's end; "सड़क": it pours out onto the road bed between black-and-white kerbs, hot and
// steaming; "तारकोल": it spreads into a black strip along the bed and its sign drops in; "बनता": a road roller rolls
// onto the fresh tar, its drums turning, white edge lines and centre dashes paint along behind it, and the camera
// rises to see the new road run away from the refinery.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, FlowLine, k01, motion, Plume, Roller, Tag, TarRoad, World } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const gadha = m.at("गाढ़ा", 16);
  const sadak = m.at("सड़क", 55);
  const tar = m.at("तारकोल", 69);
  const ban = m.at("बनता", 86);
  const pose = camPath(f, [
    { at: 0, pos: [10.8, 6.8, 7.4], look: [9.8, 1.3, 0.9], fov: 44 },
    { at: gadha - 4, pos: [21.5, 4.4, 11.5], look: [15, 1.1, 3.2], fov: 44, glide: 34 },
    { at: ban - 8, pos: [24.5, 9.5, 1.5], look: [16.6, 0, 28], fov: 46, glide: 32 },
  ], 22, 0.04, 112);
  const rz = 30 - 10 * k01(f, ban + 2, 30);
  return (
    <World f={f} look={pose.look} shadowBox={30} focus={null}>
      <CamNow pose={pose} />
      <CrudeColumn t={f + 1290} cut={0} inside={false} flows={{ residue: 0.012 }} />
      <FlowLine run="bottoms" fluid="bottoms" t={f} k={0.62 + 0.38 * k01(f, 0, sadak - 4)} scale={1.25} />
      <TarRoad t={f} pour={k01(f, sadak - 4, 10)} spread={0.02 + 0.5 * k01(f, tar - 4, 26) + 0.48 * k01(f, ban, 26)} lines={k01(f, ban + 6, 24)} />
      {f >= ban + 2 && <Roller at={[16.6, 0.12, rz]} roll={-rz} t={f} s={0.9} />}
      {f >= ban + 2 && <Plume at={[16.6, 0.3, rz - 1.6]} t={f} k={1} col="#f2efe8" n={8} rise={2.4} spread={1.6} size={1.4} rate={0.03} opacity={0.5} />}
      <Tag at={[17.8, 2.9, 6.2]} w={2.4} ry={0.59} text="तारकोल" bg="#2b2b2b" f={f} hit={tar} />
    </World>
  );
};
export default Payoff;
