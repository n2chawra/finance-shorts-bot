// "{fact8} में गुजरात, महाराष्ट्र, {fact9} नागालैंड, {fact10} पंजाब और हरियाणा।" Gujarat and Maharashtra paint in on the west
// coast, the camera swings to Nagaland as the calendar flips, then to Punjab and Haryana as it flips again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { F, G60 } from "./props";

const Sixties: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} id="y60" names={G60} events={["gujarat", "maha", "naga", "punjab", "haryana"]} hit={"gujarat"}
    keys={[["start", F.west], ["naga", F.ne], ["punjab", F.nw]]} years={[["y1960", "gujarat"], ["y1963", "naga"], ["y1966", "punjab"]]} />
);
export default Sixties;
