// Hook: "तेल का ये पंप दिन-रात सिर क्यों हिलाता है?"
// The oil field at dawn: "तेल": the beam rocks, counterweights swinging; "पंप": the whole pump side-on mid-stroke;
// "दिन-रात": the camera glides toward the well head; "सिर": closer on the whole horse head dipping over the well, bridle and
// rod in frame (it dips with a bounce).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { FIRST, Field, SPEED, camFlow } from "./props";

export const TH0 = 1.2;
/** "सिर": the horse head whole, its bridle and the rod down to the well head (never so close it reads as a blue slab) */
export const HEAD_VIEW = (at: number) => ({ at, pos: [7.6, 4.9, 10.8] as [number, number, number], look: [3.9, 4.5, 0] as [number, number, number], fov: 42 });

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const oilW = m.at("तेल", 2);
  const pump = m.at("पंप", 22);
  const day = m.at("दिन-रात", 36);
  const head = m.at("सिर", 56);
  const pose = camFlow(f, [
    FIRST,
    { at: oilW + 4, pos: [-12.5, 3, 17], look: [2, 4.4, -2], fov: 44 },
    { at: pump, pos: [-3, 3.4, 13], look: [0.5, 3.8, 0], fov: 46 },
    { at: day, pos: [2.5, 3.6, 11], look: [3.6, 3.6, 0], fov: 44 },
    HEAD_VIEW(head),
  ], 30, 0.12);
  return <Field f={f} pose={pose} th={TH0 + SPEED * f} hit={head} at={[1, 3, 0]} />;
};
export default Hook;
