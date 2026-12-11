// Deccan: "हैदराबाद का हलीम, {fact2}। आंध्र का बंदर लड्डू, {fact4}।" Telangana paints from Hyderabad with its haleem tag,
// then the camera glides to the coast and Andhra Pradesh paints with its laddu tag at Machilipatnam.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { F, FillBeat } from "./props";

const Deccan: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const a = m.at("hyd", 2);
  return (
  <FillBeat p={p} before={["West Bengal", "Madhya Pradesh", "Bihar"]} keys={[[0, F.deccan], ["andhra", F.ap]]}
    items={[
      { state: "Telangana", at: "hyd", tagAt: "haleem", figKey: "haleem", fallback: 2, stamp: "haleem", dish: "haleem", dishAt: "haleem", ddx: 200, ddy: 160, dx: 80, dy: -230 },
      { state: "Andhra Pradesh", at: "andhra", tagAt: "laddu", figKey: "laddu", fallback: 60, stamp: "laddu", dish: "laddu", dishAt: "laddu", ddx: 220, ddy: -60, dx: -60, dy: 230 },
    ]}
    children={() => <MapPin at={[78.47, 17.38]} r={24} k={m.pop(a, 8)} hit={a + 6} />} />
  );
};
export default Deccan;
