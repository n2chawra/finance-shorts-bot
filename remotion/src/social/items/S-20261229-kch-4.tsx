// Navapur station, square-on and close: one bench fills the frame, the painted state line runs up the platform and through
// the middle of the bench, a passenger sits in each state. Front daylight; the words sit on the coach and on the floor.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { BOARD, Navapur } from "./art-20261229-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
const POSE: Pose = { pos: [0, 1.62, 4.75], look: [0, 0.72, 0.1], fov: 44 };
const at = (p: V3) => toScreen(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[-5, 9, 8]} shadowAt={[0, 0.6, 0]} shadowBox={4} fog={{ near: 30, far: 120 }} exposure={1.4} softShadows={8} ao={0.8}
    grade={{ base: "day", warmth: 0.12, contrast: 0.4, saturation: 1.14 }}>
    <StillCam pose={POSE} />
    <Navapur />
  </DayStage>
);

const tag = (x: number, bg: string, text: string) => (
  <div data-text style={{ position: "absolute", left: x, top: 1412, transform: "translateX(-50%)", padding: "4px 30px", borderRadius: 18, background: bg, color: "#fff", fontSize: 68, fontWeight: 900, lineHeight: 1.4, whiteSpace: "nowrap", boxShadow: "0 8px 22px rgba(0,0,0,.4)" }}>{text}</div>
);

const Picture: React.FC = () => {
  const [, y0] = at([0, BOARD.y1, BOARD.z + 0.02]), [, y1] = at([0, BOARD.y0, BOARD.z + 0.02]);
  return (
    <Slide kind="story" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 470, background: "linear-gradient(rgba(6,26,58,.72), rgba(6,26,58,.66) 80%, rgba(6,26,58,0))" }} />
      <Headline kind="story" y={240} size={102} align="center">एक बेंच, <b>दो राज्य!</b></Headline>
      <Line kind="story" y={366} size={46} align="center">नवापुर स्टेशन: सीमा बेंच के बीचोंबीच</Line>
      <div style={{ position: "absolute", left: 0, right: 0, top: y0, height: y1 - y0, display: "flex", alignItems: "center", justifyContent: "center", gap: 28, color: "#15140f", fontWeight: 800, whiteSpace: "nowrap" }}>
        <span data-text style={{ fontSize: 72, lineHeight: 1.3 }}>नवापुर</span><span data-text style={{ fontSize: 52, lineHeight: 1.2 }}>NAVAPUR</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 460, background: "linear-gradient(rgba(12,16,20,0), rgba(12,16,20,.42) 24%, rgba(12,16,20,.25))" }} />
      {tag(270, "#0f5d73", "महाराष्ट्र")}
      {tag(W - 270, "#8c3b12", "गुजरात")}
      <Foot kind="story" brand={brand} source="स्रोत: The Statesman (ANI)" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
