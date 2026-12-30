// Two places, one height scale: Umling La's black road snaking up bare brown slopes, with a loaded motorcycle and the
// yellow-topped stone close by, and under it, across a slanted cut, Everest's base camp with its yellow tents. A ruler
// down the left edge crosses both pictures and carries the two heights at their true spacing.
import React from "react";
import { DayStage } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { CampScene, RoadScene, STONE, landY } from "./art-20261231-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.story;
/** the slanted cut between the two pictures: its height at the left and at the right edge */
const CUT = { l: 1120, r: 1030 };
const TOP = { y: 0, h: 1130 }, LOW = { y: 1020, h: 900 };

const EYE: [number, number] = [0, 9];
const SX = 2.72, SZ = 0.2, STONE_AT: [number, number, number] = [SX, landY(SX, SZ), SZ], STONE_YAW = 0;
const ROAD: Pose = { pos: [EYE[0], 3.1, EYE[1]], look: [0, 4.1, -8], fov: 53 };
const CAMP_EYE: [number, number] = [0, 6];
const CAMP: Pose = { pos: [0, 4.6, 6], look: [0, 3.4, -10], fov: 48 };

/** both heights sit on one ruler: `road` and `camp` in feet, px at true spacing */
const HI = { ft: 19024, y: 975 }, LO = { ft: 17598, y: 1370 }, PX = (LO.y - HI.y) / (HI.ft - LO.ft);
const yOf = (ft: number) => HI.y + (HI.ft - ft) * PX;

const Ruler: React.FC = () => {
  const x = 78, ticks: number[] = []; for (let f = 17300; f <= 19400; f += 100) ticks.push(f);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <rect x={x - 40} y={yOf(19450)} width={56} height={yOf(17250) - yOf(19450)} rx={12} fill={brand.ink} opacity={0.82} />
      {ticks.map((f) => <line key={f} x1={x + 8} x2={x - (f % 500 ? 8 : 26)} y1={yOf(f)} y2={yOf(f)} stroke="#fff7e6" strokeWidth={f % 500 ? 3 : 5} />)}
      <line x1={x + 16} x2={x + 16} y1={LO.y} y2={HI.y + 16} stroke={brand.accent} strokeWidth={12} />
    </svg>
  );
};
const Height: React.FC<{ y: number; text: string; big?: boolean }> = ({ y, text, big }) => {
  const h = big ? 104 : 84;
  return (
    <div style={{ position: "absolute", left: 94, top: y - h / 2, height: h, display: "flex", alignItems: "center", filter: "drop-shadow(0 6px 14px rgba(0,0,0,.45))" }}>
      <div style={{ width: 0, height: 0, borderTop: `${h / 2}px solid transparent`, borderBottom: `${h / 2}px solid transparent`, borderRight: `30px solid ${big ? brand.accent : brand.paper}`, marginRight: -1 }} />
      <div data-text style={{ height: h, lineHeight: `${h}px`, padding: "0 26px 0 12px", borderRadius: "0 16px 16px 0", background: big ? brand.accent : brand.paper, color: brand.ink, fontWeight: 900, fontSize: big ? 68 : 54, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const Picture: React.FC = () => {
  const c = toScreen([SX + Math.sin(STONE_YAW) * STONE.d / 2, STONE_AT[1] + 0.14 + STONE.h / 2, SZ + Math.cos(STONE_YAW) * STONE.d / 2], ROAD, W, TOP.h);
  const cut = `polygon(0 ${CUT.l - LOW.y}px, 100% ${CUT.r - LOW.y}px, 100% 100%, 0 100%)`;
  return (
    <Slide kind="story" art={
      <>
        <div style={{ position: "absolute", left: 0, top: TOP.y, width: W, height: TOP.h, overflow: "hidden" }}>
          <DayStage size={[W, TOP.h]} sun={[-60, 52, 26]} shadowAt={[0, 0.5, 0]} shadowBox={16} softShadows={5} ao={0.6} fog={{ near: 90, far: 900 }} fogColor="#b9cfe4" exposure={1.4} vignette={0.1}
            grade={{ base: "day", contrast: 0.5, saturation: 1.14, warmth: 0.1 }}>
            <StillCam pose={ROAD} /><RoadScene eye={EYE} stone={STONE_AT} stoneYaw={STONE_YAW} />
          </DayStage>
        </div>
        <div style={{ position: "absolute", left: 0, top: LOW.y, width: W, height: LOW.h, overflow: "hidden", clipPath: cut }}>
          <DayStage size={[W, LOW.h]} sun={[40, 46, 34]} shadowAt={[0, 0.5, -8]} shadowBox={24} softShadows={5} ao={0.6} fog={{ near: 60, far: 700 }} fogColor="#c4d8ea" exposure={1.32} vignette={0.1}
            grade={{ base: "day", contrast: 0.5, saturation: 1.12, warmth: -0.05 }}>
            <StillCam pose={CAMP} /><CampScene eye={CAMP_EYE} />
          </DayStage>
        </div>
      </>
    }>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "linear-gradient(rgba(10,32,58,.55), rgba(10,32,58,.38) 60%, rgba(10,32,58,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, height: 170, background: "linear-gradient(rgba(15,28,38,0), rgba(15,28,38,.72) 42%, rgba(15,28,38,.72) 60%, rgba(15,28,38,0))" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={-10} y1={CUT.l + 1} x2={W + 10} y2={CUT.r - 1} stroke={brand.paper} strokeWidth={14} /></svg>
      <div style={{ position: "absolute", right: 0, top: CUT.r + 3, transformOrigin: "100% 0", transform: `rotate(${(Math.atan2(CUT.r - CUT.l, W) * 180) / Math.PI}deg)`, padding: "6px 46px 12px 26px", borderRadius: "0 0 0 16px", background: brand.paper }}>
        <span data-text style={{ color: brand.ink, fontSize: 36, fontWeight: 700, whiteSpace: "nowrap" }}>दो अलग जगहें, सिर्फ़ ऊँचाई की तुलना</span>
      </div>
      <Ruler />
      <Headline kind="story" y={256} size={92}><span style={{ display: "block", lineHeight: 1.34 }}>यह सड़क एवरेस्ट<br />बेस कैंप से <b>भी ऊँची!</b></span></Headline>
      <div data-text style={{ position: "absolute", left: c[0], top: c[1], transform: "translate(-50%,-50%)", textAlign: "center", fontWeight: 800, fontSize: 47, lineHeight: 1.3, color: "#1b1b1b", whiteSpace: "nowrap" }}>उमलिंग ला<br /><span style={{ fontSize: 40 }}>लद्दाख</span></div>
      <Height y={HI.y} text="19,024 फ़ीट" big />
      <Height y={LO.y} text="17,598 फ़ीट" />
      <Line kind="story" x={106} w={700} y={LO.y + 46} size={42} color={brand.ink} bg={brand.paper} weight={800}>एवरेस्ट बेस कैंप, नेपाल</Line>
      <Foot kind="story" brand={brand} source="स्रोत: Guinness World Records, PIB" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
