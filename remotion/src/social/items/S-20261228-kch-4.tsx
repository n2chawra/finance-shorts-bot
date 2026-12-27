// Hubballi's 1,507 m platform, the world's longest: from a drone over its near end on a clear morning, a 24-coach train
// stands at it and the platform goes on, far past the last coach.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { CloudSky } from "./art-20261225-kch-1";
import { HB, Hubballi, TRAIN_END, along } from "./art-20261228-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
/** the world is drawn at 0.16 units a metre, so 1.5 km fits inside the stage's sky */
const S = 0.16;
const k = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const POSE: Pose = { pos: k([66, 48, -17]), look: k([-100, 18, -10.5]), fov: 64 };
const px = (p: V3) => toScreen(k(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[78, 92, -88]} shadowAt={k([-240, 0, 0])} shadowBox={56} fog={{ near: 60, far: 430 }} fogColor="#dcdccb" exposure={1.5} softShadows={5} ao={0.8}
    grade={{ base: "day", warmth: 0.1, contrast: 0.44, saturation: 1.18 }}>
    <StillCam pose={POSE} />
    <CloudSky turn={1.2} />
    <group scale={S}><Hubballi /></group>
  </DayStage>
);

/** the platform's length, measured along its open edge */
const EDGE = Array.from({ length: 61 }, (_, i) => px(along((HB.len * (i / 60) ** 2.2), -HB.half - 0.1, HB.top).p));
const Measure: React.FC = () => {
  const wide = (i: number) => 13 * (1 - i / 60) ** 1.3 + 5;
  const ring = (g: number) => [...EDGE.map(([x, y], i) => `${x - wide(i) / 2 - g},${y}`), ...EDGE.map(([x, y], i) => `${x + wide(i) / 2 + g},${y}`).reverse()].join(" ");
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><polygon points={ring(3)} fill={brand.ink} opacity={0.75} /><polygon points={ring(0)} fill={brand.accent} /></svg>;
};

const end = px(along(HB.len, 0, HB.top).p), tail = px(along(TRAIN_END, HB.left, 4).p);
const Picture: React.FC = () => (
  <Slide kind="story" art={<Art />}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 640, background: "linear-gradient(rgba(6,40,84,.62), rgba(6,40,84,.5) 72%, rgba(6,40,84,0))" }} />
    <div data-text style={{ position: "absolute", left: W / 2, top: 250, transform: "translateX(-50%)", padding: "8px 28px", borderRadius: 40, background: brand.accent, color: brand.ink, fontSize: 42, fontWeight: 800, lineHeight: 1.4, whiteSpace: "nowrap" }}>क्या आप जानते हैं?</div>
    <Headline kind="story" y={350} size={80} align="center"><b>हुबली</b> में है दुनिया का <b>सबसे लंबा</b> रेलवे प्लेटफ़ॉर्म</Headline>
    <Measure />
    <Callout kind="story" brand={brand} at={end} x={826} y={end[1] - 112} text="प्लेटफ़ॉर्म यहाँ ख़त्म" />
    <Callout kind="story" brand={brand} at={tail} x={340} y={tail[1] - 66} size={37} text="24 डिब्बों की ट्रेन आधे से पहले ख़त्म" />
    <div data-text style={{ position: "absolute", left: 560, top: 1100, padding: "6px 26px", borderRadius: 18, background: brand.accent, color: brand.ink, fontSize: 78, fontWeight: 900, lineHeight: 1.3, whiteSpace: "nowrap", boxShadow: "0 8px 24px rgba(0,0,0,.4)" }}>1,<span style={{ marginLeft: "-0.1em" }}>507 मीटर</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 480, background: "linear-gradient(rgba(12,16,20,0), rgba(12,16,20,.7))" }} />
    <Foot kind="story" brand={brand} />
    <span data-text data-small style={{ position: "absolute", left: 54, bottom: 344, padding: "6px 16px", borderRadius: 12, background: "rgba(10,20,28,.78)", color: "#fff", fontSize: 26, fontWeight: 600, lineHeight: 1.35, whiteSpace: "nowrap" }}>स्रोत: Guinness World Records</span>
  </Slide>
);

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
