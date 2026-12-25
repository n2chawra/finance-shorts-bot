// Hirakud Dam from above its road: a walker with a backpack starts down onto the dam; ahead of them the gated spillway,
// the earth dam, then the low dykes winding off along the lake. A dotted line marks the whole walk.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { Hirakud, MAIN_END, on, Trekker } from "./art-20261226-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
const POSE: Pose = { pos: [0, 3.5, 0], look: [0, 3.5 - 10 * Math.tan((13.5 * Math.PI) / 180), -10], fov: 55 };
const at = (p: V3) => toScreen(p, POSE, W, H);
const KM = 25.8, PACE = 5, HOURS = Math.floor(KM / PACE);

const crest = (k: number, up = 0.5): [number, number] => { const { p } = on(k); return at([p.x, p.y + up, p.z]); };
const path = (a: number, b: number) => Array.from({ length: 121 }, (_, i) => crest(a + ((b - a) * i) / 120)).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

const walk = on(1.7);

const Art: React.FC = () => (
  <DayStage sun={[-70, 82, 34]} shadowAt={[-4, -6, -38]} shadowBox={52} fog={{ near: 90, far: 520 }} fogColor="#c3dae6" exposure={1.45} softShadows={6}>
    <StillCam pose={POSE} />
    <Hirakud />
    <Trekker at={[walk.p.x - 0.35, walk.p.y + 0.02, walk.p.z]} yaw={-0.12} />
  </DayStage>
);

const Picture: React.FC = () => (
  <Slide kind="story" art={<Art />}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 620, background: "linear-gradient(rgba(8,66,130,.62), rgba(8,66,130,.46) 65%, rgba(8,66,130,0))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 480, background: "linear-gradient(rgba(12,20,14,0), rgba(12,20,14,.62))" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {/* from the walker's feet, round his right side, onto the crest */}
      <path d={`M838 1490C960 1370 985 1120 ${crest(5).map((v) => v.toFixed(1)).join(" ")}`} fill="none" stroke={brand.accent} strokeWidth={10} strokeLinecap="round" strokeDasharray="1 22" />
      <path d={path(5, MAIN_END)} fill="none" stroke={brand.accent} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 19" />
      <path d={path(MAIN_END, 16.4)} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" strokeDasharray="1 12" />
    </svg>
    <Headline kind="story" y={244} size={78}>हीराकुंड बांध पैदल पार करो:<br /><b style={{ fontSize: 104, lineHeight: 1.5 }}>{HOURS} घंटे से ज़्यादा</b></Headline>
    <Line kind="story" y={478} size={38}>तटबंध समेत, {PACE} किमी/घंटा की चाल से</Line>
    <Callout kind="story" brand={brand} at={crest(13.6)} x={690} y={800} text={`तटबंध मिलाकर कुल ${KM} किमी`} size={42} />
    <Callout kind="story" brand={brand} at={[262, 1130]} x={270} y={1390} text="मुख्य बांध 4.8 किमी" size={44} />
    <Foot kind="story" brand={brand} />
    <span data-text data-small style={{ position: "absolute", left: 58, top: 1526, padding: "8px 18px", borderRadius: 12, background: "rgba(10,24,34,.88)", color: "#ffffff", fontSize: 28, fontWeight: 700, lineHeight: 1.35 }}>स्रोत: ओडिशा सरकार</span>
  </Slide>
);

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
