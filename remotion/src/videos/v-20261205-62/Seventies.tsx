// "{fact11} हिमाचल, {fact12} मणिपुर, मेघालय, त्रिपुरा, और {fact13} सिक्किम।" Himachal paints in in the north-west, the camera
// swings to the north-east for Manipur, Meghalaya and Tripura, then Sikkim, the calendar flipping on each year.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { F, G71 } from "./props";

const Seventies: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} id="y71" names={G71} events={["himachal", "manipur", "meghalaya", "tripura", "sikkim"]} hit={"himachal"}
    keys={[["start", F.nw], ["manipur", F.ne]]} years={[["y1971", "himachal"], ["y1972", "manipur"], ["y1975", "sikkim"]]} />
);
export default Seventies;
