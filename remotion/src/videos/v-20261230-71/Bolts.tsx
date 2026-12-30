// Bolts: "इसलिए तुरंत लोहे की छड़ें ठुकती हैं, ऊपर कंक्रीट की परत।"
// "तुरंत" close on the bare roof over the rig; "छड़ें" the camera pulls back as the support comes forward: steel bolts with
// their plates and the mesh over them; "कंक्रीट" the shotcrete arm sprays grey concrete over the mesh; "परत" wide: the roof is
// a smooth grey shell right up to the face.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { A, DriveBolt, Face, World, glide, k01, view } from "./world";

const BOLTS: [number, number][] = [[-1.4, -1.6], [-2.3, -2.9], [-1.0, -3.4], [-2.9, -1.4], [-0.6, -2.4]];

const Bolts: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const chad = m.at("छड़ें", 34);
  const kon = m.at("कंक्रीट", 76);
  const parat = m.at("परत", 89);
  // close on the bare roof by the face; on 'छड़ें' the bolts go up into it one by one (each spinning in, its plate ending
  // tight); on 'कंक्रीट' the camera moves back along the roof to the arm spraying grey concrete over the mesh; on 'परत' wide:
  // the shell runs back from the face
  const pose = glide(f, [
    { f: 0, pose: view(A.roofM!, 1.2) },
    { f: chad - 6, pose: view(A.roofM!, 0.85), len: 26 },
    { f: kon - 6, pose: view(A.sprayM!, 1), len: 24 },
    { f: parat - 2, pose: view(A.rear34!, 1), len: 22 },
  ], 0.02);
  const spray = 0.3 + 0.7 * k01(f, kon - 4, 34);
  return (
    <World f={f} pose={pose} under hit={chad + 4}>
      <Face t={6 + f / 30} drill={1} spray={spray}>
        {BOLTS.map(([x, z], i) => <DriveBolt key={i} x={x} z={z} u={(f - (chad - 6 + i * 7)) / 12} f={f} />)}
      </Face>
    </World>
  );
};
export default Bolts;
