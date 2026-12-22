// Dhruv: "ये तिरछी दीवार, ठीक ध्रुव तारे की ओर इशारा करती है।"
// From the foot of the wall's south end, its sloping edge climbing away to the chhatri: on "तिरछी" the edge lights from
// bottom to top; "दीवार": the day sky sinks into a deep twilight, the light falls; "ध्रुव": stars come out and the camera
// tilts up to the pole star blooming right above the line of the edge; "इशारा": a beam runs from the top of the edge
// straight on to the star.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Punch, Cam, camAt, k01, motion, PoleSky, SamratYantra, World } from "./props";

const Dhruv: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tir = m.at("तिरछी", 15);
  const deev = m.at("दीवार", 25);
  const dhruv = m.at("ध्रुव", 47);
  const ish = m.at("इशारा", 73);
  const pose = camAt(f, [
    { at: 0, pos: [-9, 1.8, 42], look: [0, 16, -4], fov: 52 },
    { at: tir, pos: [-8.6, 1.9, 41], look: [0, 18, -8], fov: 52 },
    { at: dhruv - 4, pos: [-7.5, 1.6, 39], look: [0, 36, -60], fov: 58 },
  ], 26);
  const dusk = 0.92 * k01(f, deev - 2, 24);
  return (
    <World f={f} look={[0, 10, 0]} ha={-1.4} dusk={dusk} shadowBox={50}>
      <Cam pose={pose} />
      <Punch f={f} hit={ish} at={pose.look} amt={0.002}><SamratYantra glowEdge={k01(f, tir, 14) * (1 + 0.6 * k01(f, ish, 10))} /></Punch>
      <PoleSky k={k01(f, dhruv - 10, 18)} beam={k01(f, ish, 22)} t={f} dist={110} />
    </World>
  );
};
export default Dhruv;
