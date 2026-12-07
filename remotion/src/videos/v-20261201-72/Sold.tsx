// Sold: "आज सिर्फ़ बिक क्रिस्टल पेन ही, {fact5} से ज़्यादा बिके हैं।"
// Frame 0 (medium): clear pens pour onto a stationery shop counter; "सिर्फ़": the pile grows into a heap;
// "क्रिस्टल": the camera rises as it spills; "पेन": a tag on the heap shows the count; "ज़्यादा" (wide): the camera
// pulls back to the whole mountain of pens in the shop.
import React from "react";
import { Freeze } from "remotion";
import { drift } from "./props";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import { CountTag, PEN_FOG, PEN_SUN_CLASS, PenHeap, ShopCounter, croreText } from "../../three/daylight/pen";

type Params = { fig?: { sold?: string } };

const Sold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sold = (p.beat.params as Params).fig?.sold ?? "";
  const crystal = m.at("क्रिस्टल", 24);
  const pen = m.at("पेन", 34);
  const zyada = m.at("ज़्यादा", 60);
  const heap = Math.min(1, f / Math.max(20, zyada));
  const tag = k01(f, pen - 4, 10);
  const pose = drift(camAt(f, [
    { at: 0, pos: [0, 36, 80], look: [0, 10, 0], fov: 38 },
    { at: crystal, pos: [8, 52, 86], look: [4, 14, 0], fov: 38 },
    { at: pen, pos: [10, 40, 78], look: [8, 18, 4], fov: 38 },
    { at: zyada, pos: [0, 70, 150], look: [0, 26, -20], fov: 40 },
  ], 18), f);
  return (
    <Freeze frame={f}>
      <DayStage sun={PEN_SUN_CLASS} fog={PEN_FOG} shadowBox={70} shadowAt={[0, 0, 0]}>
        <Cam pose={pose} />
        <ShopCounter />
        <PenHeap at={[0, 0, 4]} k={heap} />
        <CountTag at={[8, 32, 18]} text={`${croreText(sold)}+`} k={tag} />
      </DayStage>
    </Freeze>
  );
};
export default Sold;
