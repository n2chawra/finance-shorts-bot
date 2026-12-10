// Filter: "इस नली के अंदर, बाल जैसे पतले हज़ारों धागे भरे हैं।"
// The dialyzer on the machine's front; "नली": blood enters at its top; "अंदर": its casing turns see-through;
// "बाल": a packed bundle of hair-thin threads shows top to bottom; "धागे": a pin names it DIALYZER while the
// threads fill red from the top down.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { TermPin } from "../../three/daylight/termpin";
import { MACH } from "../../three/daylight/dialysis";
import { Cam, camAt, FILTER_CLOSE, k01, Station, World } from "./props";

const Filter: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tube = m.at("नली", 4);
  const inside = m.at("अंदर", 20);
  const hair = m.at("बाल", 38);
  const threads = m.at("धागे", 66);
  const pose = camAt(f, [
    { at: 0, pos: [-0.62, 1.12, 1.3], look: [-0.83, 1.0, 0.42], fov: 40 },
    { at: tube, pos: [-0.58, 1.12, 1.25], look: [-0.8, 1.04, 0.43], fov: 38 },
    { at: inside, ...FILTER_CLOSE },
    { at: threads, pos: [-0.5, 1.02, 1.25], look: [-0.82, 0.96, 0.43], fov: 38 },
  ], 18);
  const see = k01(f, inside, 14);
  const fill = k01(f, hair + 6, 50);
  return (
    <World f={f} look={pose.look} focus={pose.look}>
      <Cam pose={pose} />
      <Punch f={f} hit={inside} at={[MACH.dx, 0.96, MACH.dz]} amt={0.04}>
        <Station f={f} filterSee={see} filterFill={fill} gauge={0.18} />
      </Punch>
      <TermPin at={[MACH.dx - MACH.dR, 1.02, MACH.dz + 0.02]} term="DIALYZER" start={threads} f={f} offset={[-0.18, 0.1, 0]} px={52} badge={0.012} />
    </World>
  );
};
export default Filter;
