// Drill: "जो इतना सख़्त है, कि छेदों में बारूद भरकर तोड़ा जाता है।" (cut: deep in the rock, at the face)
// "सख़्त" the grey face fills the frame under the work lights; "छेदों" extreme on the spinning rods going into the face, holes
// opening in their pattern, water and dust spraying; "बारूद" the round is drilled out; "तोड़ा" the camera pulls back wide and
// the face breaks in a controlled blast, rubble and dust rolling toward the camera.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { A, Face, World, glide, k01, view } from "./world";

const Drill: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sakht = m.at("सख़्त", 19);
  const ched = m.at("छेदों", 42);
  const tod = m.at("तोड़ा", 71);
  // the rods spin into the face; on 'छेदों' the camera goes in close on the bits as the holes open in their pattern; on
  // 'तोड़ा' it pulls back to the whole rig in the cut as the face breaks in the round's blast
  const pose = glide(f, [
    { f: 0, pose: view(A.rear34C!, 1) },
    { f: Math.max(2, ched - 8), pose: view(A.faceX!, 1), len: 26 },
    { f: tod - 6, pose: view(A.rear34C!, 1.05), len: 22 },
  ], 0.02);
  return (
    <World f={f} pose={pose} under hit={tod}>
      <Face t={1 + f / 30} drill={0.12 + 0.18 * k01(f, sakht, 20) + 0.7 * k01(f, ched, 28)} spray={0.55} blast={f >= tod ? (f - tod) / 30 : -1} />
    </World>
  );
};
export default Drill;
