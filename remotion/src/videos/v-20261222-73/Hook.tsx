// Hook: "बाइक का पेट्रोल और सड़क का तारकोल, एक टावर से निकले।"
// Frame 0 is already happening: close on the column's high side pipe, golden petrol rushing down it through the
// x-rayed pipe and the sight glass, its "पेट्रोल" sign swinging. "सड़क": the camera travels down the tower to the
// bottom line's end, where on "तारकोल" thick black tar pours out onto a road bed between black-and-white kerbs and
// spreads, steaming, its sign dropping in. "टावर": the camera pulls back to the whole tower: the golden line at the
// top, the black one at the bottom, a ? between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, FlowLine, k01, motion, QuestionMark, Tag, TarRoad, World } from "./props";
import { HOOK_VIEW, PET_TAG } from "./shots";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pet = m.at("पेट्रोल", 18);
  const road = m.at("सड़क", 55);
  const tar = m.at("तारकोल", 67);
  const tower = m.at("टावर", 94);
  if (f < pet) {
    // frame 0, a flash-forward from the heights beat: the whole tower cut open, petrol running from its high pipe and
    // black tar from its bottom at once, the middle under a big ?
    const fp = camPath(f, [{ at: 0, pos: [30, 29, 66], look: [3, 25, 2], fov: 46 }, { at: 1, pos: [27, 29, 60], look: [3, 25, 2], fov: 46, glide: Math.max(8, pet) }], 8, 0.02, 40);
    return (
      <World f={f + 900} look={fp.look} shadowBox={60}>
        <CamNow pose={fp} />
        <CrudeColumn t={f + 900} cut={1} heat={0.8} flows={{ naphtha: 0.012, residue: 0.012 }} />
        <FlowLine run="naphtha" fluid="naphtha" t={f + 900} k={1} scale={1.35} />
        <FlowLine run="bottoms" fluid="bottoms" t={f + 900} k={1} scale={1.3} />
        <TarRoad t={f + 900} pour={1} spread={0.22} lines={0} />
        <QuestionMark at={[0, 27, 6]} k={1} s={9} t={f} />
      </World>
    );
  }
  const pose = camPath(f, [
    { ...HOOK_VIEW, at: pet },
    { at: road - 16, pos: [21.0, 6.2, 21.5], look: [16.4, 0.8, 4.5], fov: 44, glide: 26 },
    { at: tower - 8, pos: [40, 27, 74], look: [8, 22, 4], fov: 46, glide: 34 },
  ], 24, 0.04, 133);
  return (
    <World f={f} look={pose.look} shadowBox={pose.pos[1] > 20 && pose.pos[2] > 40 ? 60 : 24}>
      <CamNow pose={pose} />
      <CrudeColumn t={f + 600} cut={0} inside={false} flows={{ naphtha: 0.012, residue: 0.012 }} />
      <FlowLine run="naphtha" fluid="naphtha" t={f + 600} k={1} scale={1.35} />
      <FlowLine run="bottoms" fluid="bottoms" t={f + 600} k={k01(f, road - 20, 24)} scale={1.3} />
      <TarRoad t={f} pour={k01(f, tar - 6, 10)} spread={0.02 + 0.32 * k01(f, tar - 2, 30)} lines={0.3 * k01(f, tar + 8, 24)} />
      <Tag {...PET_TAG} text="पेट्रोल" bg="#e0a10a" f={f + 30} hit={0} />
      <Tag at={[17.9, 3.1, 5.6]} w={2.8} ry={0.2} text="तारकोल" bg="#2b2b2b" f={f} hit={tar} />
      <QuestionMark at={[2, 24, 6]} k={k01(f, tower + 4, 12)} s={13} t={f} />
    </World>
  );
};
export default Hook;
