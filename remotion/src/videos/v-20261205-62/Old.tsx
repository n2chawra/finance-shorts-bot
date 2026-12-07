// "सबसे पुराने, {fact6} के: असम, बिहार, ओडिशा, राजस्थान, यूपी और बंगाल।" The calendar drops with its year on "पुराने"; Assam,
// Bihar, Odisha, Rajasthan, Uttar Pradesh and West Bengal paint in on their names, the camera sweeping from the east to the north.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { F, G50 } from "./props";

const Old: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} id="old" names={G50} events={["assam", "bihar", "odisha", "raj", "up", "bengal"]} hit={"purane"}
    keys={[["start", F.east], ["raj", F.north]]} years={[["y1950", "purane"]]}
    tagAt={{ Assam: [92.8, 26.3], "West Bengal": [87.9, 23.4] }} />
);
export default Old;
