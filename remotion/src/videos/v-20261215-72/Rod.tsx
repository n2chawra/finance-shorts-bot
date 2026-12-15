// Rod: "इसका सिर एक लंबी छड़ को, कुएँ में ऊपर-नीचे खींचता है।"
// "सिर": the horse head swings down, the bridle paying out; "लंबी": the carrier bar drops and the polished rod slides in;
// "छड़": close on the rod through the stuffing box; "कुएँ": the camera sinks below the ground line, the rod string running
// on down the cut-open well; "ऊपर-नीचे": the whole string strokes up and down in the tubing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Field, SPEED, camFlow } from "./props";
import { HEAD_VIEW, TH0 } from "./Hook";

const Rod: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const head = m.at("सिर", 8);
  const rod = m.at("छड़", 40);
  const well = m.at("कुएँ", 64);
  const both = m.at("ऊपर-नीचे", 88);
  const pose = camFlow(f, [
    HEAD_VIEW(0),
    { at: head, pos: [7.2, 3.4, 8.2], look: [4.2, 3.0, 0], fov: 42 },
    { at: rod, pos: [5.7, 1.7, 2.4], look: [4.2, 1.4, 0], fov: 40 },
    { at: well, pos: [4.2, -2.6, 9], look: [4.2, -5, 0], fov: 46 },
    { at: both, pos: [4.45, -11.4, 6.4], look: [4.2, -12.3, 0], fov: 44 },
  ], 24, 0.1);
  return <Field f={f} pose={pose} th={TH0 + SPEED * (f + 96)} hit={head} at={[4, 2, 0]} />;
};
export default Rod;
