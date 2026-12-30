// Hook: "ज़ोजिला की सड़क, साफ़ करते ही फिर बर्फ़ में दब जाती है।"
// Frame 0 (story.json first_ten.frame0, from 'drill'): deep in the mountain the rock face bursts at the camera in a
// controlled blast, rubble and dust filling the frame, for under a second. Then the pass: close on the snow cutter's drum
// chewing the wall taller than the truck, snow arcing from the chute (acts, "ज़ोजिला"); "सड़क" the camera pulls back over
// the cleared black road; "साफ़" the stretch behind shines; "दब" it cranes wide as snow pours off the slope onto the
// cleared road and it is white again (first_ten.on_screen: the cleared stretch white again, the chute still throwing).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { A, Face, Mountain, World, glide, k01, view } from "./world";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = 2 + f / 30;
  const sadak = m.at("सड़क", 33);
  const cut = Math.max(14, Math.min(26, sadak - 6));
  const dab = m.at("दब", 80);
  if (f < cut) {
    // the flash: the face bursting toward the camera, the camera thrown back a touch by it
    const pose = glide(f, [{ f: 0, pose: view(A.blastV!, 1) }], -0.05);
    return (
      <World f={f} pose={pose} under hit={2}>
        <Face t={3 + f / 30} drill={1} spray={0.6} blast={0.12 + f / 30} />
      </World>
    );
  }
  // the pass: front 3/4 on the drum chewing the wall, pull back over the cleared road on 'सड़क', crane wide on 'दब' as the
  // slope above pours down onto the stretch it has just cleared
  const pose = glide(f, [
    { f: cut, pose: view(A.drumF!, 0.9) },
    { f: Math.max(cut + 8, sadak), pose: view(A.passW!, 1), len: Math.max(40, dab + 10 - sadak) },
  ], 0.03);
  return (
    <World f={f} pose={pose} hit={dab + 18}>
      <Mountain t={t} traffic={false} bury={k01(f, dab - 8, 34)} run={1} blow={1} />
    </World>
  );
};
export default Hook;
