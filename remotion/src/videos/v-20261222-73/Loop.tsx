// Loop: "और ऊपर से, बाइक का पेट्रोल।"
// Back on our column, the camera rises up the column on "ऊपर" toward the high side pipe, and on "बाइक" settles
// close on the golden petrol running down it past the sight glass, its sign swinging in: exactly the hook's first view.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, FlowLine, k01, motion, Tag, World } from "./props";
import { HOOK_VIEW, PET_TAG } from "./shots";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const upar = m.at("ऊपर", 16);
  const bike = m.at("बाइक", 38);
  const pose = camPath(f, [
    { at: 0, pos: [16, 30, 30], look: [2, 33, 0], fov: 42 },
    { at: upar - 6, pos: [12.5, 39, 15], look: [3.6, 40.5, 0], fov: 40, glide: 22 },
    { ...HOOK_VIEW, at: bike - 10, glide: Math.max(12, end - (bike - 10) - 2) },
  ], 22, 0, end);
  // the hook draws its first frame at clock 600 with the sign 30 frames after it dropped: end on that same moment
  const clock = f + 600 - (end - 1);
  return (
    <World f={f} look={pose.look} shadowBox={24}>
      <CamNow pose={pose} />
      <CrudeColumn t={clock} cut={0} inside={false} flows={{ naphtha: 0.012, residue: 0.012 }} />
      <FlowLine run="naphtha" fluid="naphtha" t={clock} k={0.3 + 0.7 * k01(f, upar - 4, 26)} scale={1.35} />
      <Tag {...PET_TAG} text="पेट्रोल" bg="#e0a10a" f={f} hit={end - 1 - 30} />
    </World>
  );
};
export default Loop;
