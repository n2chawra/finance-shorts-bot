// Ladder: "इसकी छन्नी है गर्मी: टावर नीचे गरम, ऊपर ठंडा होता है।"
// The whole tower: its front slices open from top to bottom and a glow climbs up inside it, orange-hot at the foot
// fading to cool blue at the top (the heat is the sieve). "नीचे": the camera drops to the foot; "गरम": the bottom dial's
// needle swings into the red and a red "गरम" sign drops in; "ऊपर": the camera rises up the opened column past tray
// after tray; "ठंडा": at the top the glow is blue, the top dial's needle sits low and a blue "ठंडा" sign drops in.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, HeatCore, k01, motion, Tag, World } from "./props";

const Ladder: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const neeche = m.at("नीचे", 54);
  const garam = m.at("गरम", 63);
  const upar = m.at("ऊपर", 83);
  const thanda = m.at("ठंडा", 87);
  const pose = camPath(f, [
    { at: 0, pos: [-17.5, 7.8, 12.5], look: [-6, 5.5, 0], fov: 46 },
    { at: 1, pos: [24, 28, 60], look: [0, 27, 0], fov: 46, glide: 26 },
    { at: neeche - 10, pos: [9.8, 10.2, 17.5], look: [0, 9.2, 0], fov: 42, glide: 24 },
    { at: upar - 14, pos: [9.0, 47.2, 16.5], look: [0, 46.2, 0], fov: 42, glide: 28 },
  ], 22, 0.03, 122);
  const heat = k01(f, 14, 40);
  return (
    <World f={f} look={pose.look} shadowBox={pose.pos[2] > 40 ? 60 : 24}>
      <CamNow pose={pose} />
      <Punch f={f} hit={garam} at={[0, 10, 0]} amt={0.01}>
        <CrudeColumn t={f + 1040} cut={k01(f, 2, 26)} heat={0.35 + 0.6 * heat} bubble={() => 0}
          dials={[0.2 + 0.75 * k01(f, garam - 4, 14), 0.5 - 0.35 * k01(f, thanda - 4, 14)]} flows={{ feed: 0.012 }} />
      </Punch>
      <HeatCore k={0.9 * heat} upTo={0.05 + 0.95 * k01(f, 10, 50)} />
      <Tag at={[4.3, 12.2, 3.4]} w={2.6} ry={0.37} text="गरम" bg="#d2341c" f={f} hit={garam} />
      <Tag at={[0.9, 49.0, 3.4]} w={2.4} ry={0.5} text="ठंडा" bg="#2a78c9" f={f} hit={thanda} />
    </World>
  );
};
export default Ladder;
