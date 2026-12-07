// "और उत्तर में सिक्किम, यानी नया महल।" Beat 2 stays on the hook's map: the camera slides north-west from Meghalaya on "उत्तर"
// and arrives over Sikkim on "में", Sikkim paints in with its tag on its name, the blackboard writes नया महल on "नया", and a palace
// roof rises on Sikkim with a punch on "महल".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/kit";
import { FillBeat } from "./Fill";
import { At, F, HOOK, Palace, PROMISE } from "./props";

const Promise: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} before={HOOK} names={PROMISE} events={["sikkim"]} writes={["naya"]}
    keys={[["start", F.meghalaya], ["mein", F.sikkim]]} tagDy={{ Sikkim: 90 }}>
    {(m) => {
      const mh = m.at("mahal", 40);
      return <At at={[88.5, 27.6]}>{(x, y) => <Alive x={x} y={y} hit={mh + 12}><Palace x={x} y={y} k={m.pop(mh - 6, 10)} /></Alive>}</At>;
    }}
  </FillBeat>
);
export default Promise;
