// Fluid: "धागों के बाहर, एक साफ़ घोल उल्टी दिशा में बहता है।"
// The same magnified threads. "धागों": the camera eases back past the open thread; "बाहर": to the space round
// the threads; "घोल": pale-blue cleaning liquid floods in round them; "उल्टी": arrows show it, red inside running
// right, blue outside running left.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Cells, FibreBundle, FlowArrow } from "../../three/daylight/dialysis";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, Macro } from "./props";

const Fluid: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const th = m.at("धागों", 2);
  const outside = m.at("बाहर", 18);
  const liquid = m.at("घोल", 40);
  const rev = m.at("उल्टी", 60);
  const pose = camAt(f, [
    { at: 0, pos: [-3.5, 1.5, 3.2], look: [4, -0.3, -0.5], fov: 42 },
    { at: th, pos: [-5, 2.2, 5], look: [3, 0, -0.6], fov: 44 },
    { at: outside, pos: [-6, 4.2, 7], look: [3, 0.8, -1], fov: 44 },
    { at: rev, pos: [-8, 3.5, 9], look: [2, 0, -1], fov: 44 },
  ], 20);
  const t = f + 90;
  const arrows = k01(f, rev, 16);
  return (
    <Macro f={f}>
      <Cam pose={pose} />
      <Punch f={f} hit={liquid} at={[0, 0, 0]} amt={0.03}><FibreBundle open={1} liquid={k01(f, liquid, 20)} f={t} /></Punch>
      <Cells f={t} />
      <FlowArrow at={[-2.2, 0, -0.25]} len={3.6} dir={1} k={arrows} color="#d8232f" f={f} r={0.1} />
      <FlowArrow at={[2.4, 1.55, 0.2]} len={3.6} dir={-1} k={arrows} color="#2f8fd8" f={f} r={0.1} />
      <FlowArrow at={[2.4, -1.55, 0.2]} len={3.6} dir={-1} k={k01(f, rev + 6, 16)} color="#2f8fd8" f={f} r={0.1} />
    </Macro>
  );
};
export default Fluid;
