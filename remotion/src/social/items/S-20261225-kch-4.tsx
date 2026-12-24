// Rani ki Vav at Patan with the earth cut open along its length, seen from beside the entrance: the lawn at ground
// level on top, and under it the steps going down past four pillared pavilions to the tank and the round well.
// High afternoon sun from the cut side. The words sit low, on a plain lavender card that hints at the ₹100 note.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { RaniKiVav, RV, rv } from "./art-20261225-kch-4";

const brand = BRANDS["kaise-chalta-hai"];
const POSE: Pose = { pos: [38, 30, 82], look: [-3, -13, 5], fov: 43 };
const { w: W, h: H } = SIZE.story;
const at = (p: V3) => toScreen(p, POSE, W, H);
const LILAC = "#d9cdf0", INK = "#33235e";

const Art: React.FC = () => (
  <DayStage sun={[30, 34, 16]} shadowAt={[-5, -8, 2]} shadowBox={58} fog={{ near: 160, far: 620 }} fogColor="#cfd8c4" exposure={1.32} softShadows={10}>
    <StillCam pose={POSE} />
    <RaniKiVav />
  </DayStage>
);

const Picture: React.FC = () => {
  const pav = at([-6, 0, RV.Z0 - 21]);
  const steps = at([0, rv(0, 29)[1], RV.Z0 - 29]);
  const well = at([-RV.wellR * 0.75, -7, RV.Z0 - RV.wellU - RV.wellR * 0.66]);
  const top = at([0, 0, RV.Z0 + 5]);
  return (
    <Slide kind="story" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 700, background: "linear-gradient(rgba(24,16,10,0), rgba(24,16,10,.5) 40%, rgba(20,14,10,.8))" }} />
      <Callout kind="story" brand={brand} at={pav} x={330} y={330} text="रानी की वाव, पाटन" size={46} />
      <Callout kind="story" brand={brand} at={well} x={W - 190} y={well[1] - 230} text="कुआँ" size={46} />
      <Callout kind="story" brand={brand} at={top} x={236} y={1176} text="ज़मीन का तल" size={44} />
      <Callout kind="story" brand={brand} at={steps} x={steps[0] + 60} y={steps[1] + 170} text="सीढ़ियों के 7 तल" size={46} />
      {/* the lavender card */}
      <div style={{ position: "absolute", left: 56, right: 56, top: 1270, height: 250, borderRadius: 22, background: `linear-gradient(100deg, #e6dcf7, ${LILAC} 55%, #c6b6e6)`, boxShadow: "0 14px 40px rgba(0,0,0,.5)", border: `4px solid ${INK}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 10, borderRadius: 14, border: "2px solid rgba(51,35,94,.45)" }} />
        <svg width={968} height={250} style={{ position: "absolute", inset: 0, opacity: 0.16 }}>
          {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={160} cy={125} rx={30 + i * 22} ry={18 + i * 15} fill="none" stroke={INK} strokeWidth={2} />)}
        </svg>
        <div data-text style={{ position: "absolute", left: 36, top: 60, width: 260, textAlign: "center", fontSize: 100, fontWeight: 900, lineHeight: 1.2, color: INK }}>₹100</div>
        <div data-text style={{ position: "absolute", left: 318, right: 30, top: 38, fontSize: 66, fontWeight: 800, lineHeight: 1.24, color: INK }}>
          के नोट वाली इमारत<br /><span style={{ color: "#a3182f", fontWeight: 900 }}>ज़मीन के नीचे</span> है
        </div>
      </div>
      <Foot kind="story" brand={brand} source="स्रोत: RBI, UNESCO" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
