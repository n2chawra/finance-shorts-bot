// Bend: "तो कुआँ सीधा उतरकर, चट्टान में जड़ की तरह मुड़ जाता है,"
// The same section (match). "कुआँ": a new well starts down from the
// platform's well slots through the seabed, the drill string turning and its bit cutting. "सीधा": close, the camera
// rides down with the bit as it goes straight down through the first layers. "चट्टान": the bore reaches the harder rock
// below the seabed and the bit starts to steer. "मुड़": wide: it curves away sideways toward the far part of the oil layer,
// and more wells grow from the platform and bend away to both sides the same way, like roots, one platform reaching wide.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { BedWorld, CamNow, camPath, k01, KB, mhbWellAt, motion, ReservoirGlow, WellGlow } from "./props";
import { Bed, add, seaT } from "./shots";

const Bend: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const kuan = m.at("कुआँ", 6);
  const seedha = Math.max(m.at("सीधा", 22), kuan + 8);
  const chattan = Math.max(m.at("चट्टान", 52), seedha + 14);
  const mud = Math.max(m.at("मुड़", 84), chattan + 14);
  const end = p.beat.frames;
  // the new well (E): straight down to the rock by "चट्टान", then through its bends to the end of the line
  // (the straight part is about 0.36 of the well's length: the bit reaches the kick-off in the rock on "चट्टान")
  const drill = f < chattan
    ? 0.36 * Math.min(1, Math.max(0, (f - kuan + 2) / Math.max(8, chattan - kuan + 2)))
    : 0.36 + 0.64 * Math.min(1, (f - chattan) / Math.max(12, end - 8 - chattan));
  const bit = mhbWellAt(2, drill);
  // the camera rides with the bit only once it is under the seabed (above it the jacket's braces would fill the frame)
  const ride = bit[1] < -7.9 ? bit : ([bit[0], -7.9, 0] as typeof bit);
  const roots = k01(f, mud - 2, 30);
  const pose = camPath(f, [
    KB(0, [8, -128, 205], [0, -152, 0], 46),
    // ride down with the bit, close
    { at: seedha, pos: add(ride, [1.4, 0.4, 5.2]), look: add(ride, [0, -0.6, 0]), fov: 44, glide: 18 },
    KB(mud, [20, -108, 320], [20, -122, 0], 48, 26),
  ], 22, 0.0, p.beat.frames);
  return (
    <BedWorld f={f} look={pose.look}>
      <CamNow pose={pose} />
      <Bed t={t} flow={0} drill={drill} wells={[roots, k01(f, mud + 6, 30), 1]} />
      <ReservoirGlow half={115} k={0.55} f={f} />
      {/* the new bore lit as it goes, a pulse running down it as it bends on "मुड़" */}
      <WellGlow i={2} k={drill} f={f} hit={mud} />
    </BedWorld>
  );
};
export default Bend;
