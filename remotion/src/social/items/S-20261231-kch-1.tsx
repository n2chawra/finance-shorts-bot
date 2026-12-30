// Kuttanad, Kerala, cut across: a kettuvallam floats on the full canal on the left, the earth bund with its palms stands in
// the middle, and the paddy field with its farmer lies lower than the water on the right. Soft morning light, the words
// in the sky, the sea level drawn straight across. No depth is given: the sources disagree on it.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { Sky } from "./art-20261222-kch";
import { project, ShiftCam, type ShiftPose } from "./art-20261228-kch-1";
import { Kuttanad, PUMP } from "./art-20261231-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const POSE: ShiftPose = { pos: [1.35, 4.3, 17], look: [1.35, 3.05, 0], fov: 46, shift: 0 };
const px = (p: V3) => project(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[16, 26, 30]} shadowAt={[1, 0, -5]} shadowBox={16} fog={{ near: 60, far: 300 }} fogColor="#d3e6ea" exposure={1.05} softShadows={4}
    grade={{ base: "day", warmth: 0.08, contrast: 0.4, saturation: 1.15 }} ao={0.8}>
    <ShiftCam pose={POSE} w={W} h={H} />
    <Sky stops={[[0, "#1f78b8"], [0.7, "#4fa4d6"], [0.93, "#a5d3e6"], [1, "#e4efe6"]]} />
    <Kuttanad />
  </DayStage>
);

const One: React.FC = () => {
  const [, y0] = px([0, 0, 0]);
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420, background: "linear-gradient(rgba(4,56,104,.8), rgba(4,56,104,.5) 60%, rgba(4,56,104,0))" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} y1={y0} x2={W} y2={y0} stroke="#0f2c3b" strokeWidth={11} opacity={0.45} strokeDasharray="30 18" />
        <line x1={0} y1={y0} x2={W} y2={y0} stroke="#ffffff" strokeWidth={6} strokeDasharray="30 18" />
      </svg>
      <Headline kind="post" y={50} size={86} accent={brand.accent} align="center">यहाँ <b>नाव ऊपर</b> चलती है,<br /><b>धान नीचे</b> उगता है</Headline>
      <Callout kind="post" brand={brand} at={px([1.6, -0.75, 0])} x={px([1.6, 0, 0])[0]} y={px([0, -2.55, 0])[1]} text="मिट्टी का बाँध" size={40} />
      <Line kind="post" y={256} size={40} align="center" color="#0f2c3b" bg="#fff7e6">कुट्टनाड, केरल</Line>
      <Callout kind="post" brand={brand} at={px([PUMP[0] + 0.2, PUMP[1] + 0.45, PUMP[2]])} x={px([PUMP[0] + 0.6, 0, 0])[0]} y={px([0, -2.55, 0])[1]} text="पंप" size={40} />
      <div data-text style={{ position: "absolute", left: 40, top: y0 + 22, background: "#fff", color: "#0f2c3b", fontSize: 40, fontWeight: 800, lineHeight: 1.2, padding: "8px 20px", borderRadius: 12 }}>समुद्र तल</div>
      <Foot kind="post" brand={brand} source="स्रोत: FAO (विश्व कृषि विरासत)" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
