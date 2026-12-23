// Outer: "और बाहर, पूरे स्टेडियम को घेरे, स्टील का एक भारी छल्ला।"
// Above the roof at the inner ring, the camera follows one cable out over the clear roof to the roof's back edge
// ("बाहर"), the cable glowing; "घेरे": a heavy steel ring truss lights up there and the light runs right round the whole
// stadium as the camera pulls out wide; "भारी": a cut in close on one stretch of it: the deep lattice of its four chords
// and the cable ends pinned into its gusset plates, glowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, KB, KS, k01, MOT, MoteraWorld, motion, RingSweep } from "./props";
import { Bowl, SectorSet } from "./shots";

const Outer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bahar = m.at("बाहर", 12);
  const ghere = m.at("घेरे", 60);
  const bhari = m.at("भारी", 98);
  if (f >= bhari - 1) {
    const g = f - bhari;
    const pose = camPath(f, [KS(bhari - 1, [-30, 16, 24], [0, 36, 0], 50), KS(bhari, [-26, 14, 20], [0, 36, -1], 48, 34)], 22, 0.03, p.beat.frames);
    const blink = g < 6 ? Math.sin(((g + 1) / 7) * Math.PI) : 0;
    return (
      <MoteraWorld f={f} look={pose.look} near clear exposure={1.2 + 1.0 * blink}>
        <CamNow pose={pose} />
        <SectorSet f={f} n={3} membrane={0.85} highlight="outer" glow={0.5 + 0.5 * k01(f, bhari + 2, 10)} />
      </MoteraWorld>
    );
  }
  const pose = camPath(f, [
    KB(0, [0, 104, 44], [0, 40, 104], 46),
    KB(bahar, [4, 88, 150], [0, 40, 126], 46, 34),
    KB(ghere, [-220, 260, 330], [0, 30, 0], 48, 28),
  ], 22, 0.03, p.beat.frames);
  const ring = k01(f, ghere - 2, 10);
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 28 ? 40 : 18}>
      <CamNow pose={pose} />
      <Bowl membrane={0.08} cables={0.3 + 0.6 * k01(f, bahar - 2, 10) * (1 - 0.5 * ring)} outerRing={ring} />
      <group scale={0.2}>
        <RingSweep d={MOT.outer} y={(MOT.outerTop + MOT.outerBot) / 2} u={k01(f, ghere, 32)} k={ring} r={3.4} f={f} hit={ghere + 30} />
      </group>
    </MoteraWorld>
  );
};
export default Outer;
