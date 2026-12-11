// South: "गोवा की बेबिंका, {fact9}। तमिलनाडु का पालकोवा, {fact8}।" Goa paints on the west coast with its bebinca tag,
// then the camera sweeps to Tamil Nadu and its palkova tag pops at Srivilliputtur.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { F, FillBeat } from "./props";

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const a = m.at("goa", 2);
  return (
  <FillBeat p={p} before={["West Bengal", "Madhya Pradesh", "Bihar", "Telangana", "Andhra Pradesh"]} keys={[[0, F.goa], ["tn", F.south]]}
    items={[
      { state: "Goa", at: "goa", tagAt: "bebinca", figKey: "bebinca", fallback: 2, stamp: "bebinca", dish: "bebinca", dishAt: "bebinca", ddx: 200, ddy: 120, dx: 40, dy: -260 },
      { state: "Tamil Nadu", at: "tn", tagAt: "palkova", figKey: "palkova", fallback: 60, stamp: "palkova", dish: "palkova", dishAt: "palkova", ddx: 200, ddy: -40, dx: 60, dy: -260 },
    ]}
    children={() => <MapPin at={[74.0, 15.35]} r={24} k={m.pop(a, 8)} hit={a + 6} />} />
  );
};
export default South;
