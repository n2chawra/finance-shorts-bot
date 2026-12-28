/**
 * S-20261229-abs-4 (Story, fact): a loaded freight-car wheel carries 36,000 pounds on a contact spot about the size of a
 * dime. Low beside the rail in late sun: the 36 inch wheel, its truck and the car above; a round lens shows the wheel
 * cut across at the glowing spot, with a dime next to it, both to scale.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { Bed, Car, CutWheel, Dime, DIME,  Rail, Spot, Trees, Truck } from "./art-20261229-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;
const POSE: Pose = { pos: [8.5, 1.3, 7], look: [1.85, 1.9, 0], fov: 62 };
const LENS = { x: 748, y: 1235, r: 250 }, D = LENS.r * 2;
const LPOSE: Pose = { pos: [1.45, 1.0, 0.75], look: [0.1, 0.03, 0], fov: 23 };
const SUN: V3 = [30, 10.5, 40];
const px = (p: V3) => toScreen(p, POSE, W, H), lx = (p: V3) => { const q = toScreen(p, LPOSE, D, D); return [q[0] + LENS.x - LENS.r, q[1] + LENS.y - LENS.r] as const; };

const Main: React.FC = () => (
  <DayStage sun={SUN} fog={{ near: 60, far: 520 }} fogColor="#e6d3b4" shadowAt={[-4, 2, 0]} shadowBox={18} softShadows={5} ao={0.45} exposure={1.75} grade={{ base: "day", warmth: 0.1, saturation: 1.1 }}>
    <StillCam pose={POSE} /><Bed /><Rail /><Rail z={-15.1} /><Truck /><Car /><Trees /><Dime turn={0.6} />
  </DayStage>
);
const Lens: React.FC = () => (
  <DayStage size={[D, D]} sun={[30, 34, 8]} fog={{ near: 60, far: 520 }} shadowAt={[0, 0, 0]} shadowBox={1.2} softShadows={3} exposure={1.2} ao={0} vignette={0}>
    <StillCam pose={LPOSE} /><Rail from={-6} to={6} /><Bed near={3000} /><Dime turn={0.93} /><Spot /><CutWheel />
  </DayStage>
);

const c = px([0, 0.02, 0.5]), spot = lx([0, 0, 0]), dime = lx([DIME.x, 0, 0]);
/** the two edges of the zoom: from the small ring to the big lens */
const Zoom: React.FC = () => {
  const s = 40, a = Math.atan2(LENS.y - c[1], LENS.x - c[0]), d = Math.hypot(LENS.y - c[1], LENS.x - c[0]), b = Math.acos((s - LENS.r) / d);
  const P = (k: number) => { const u = [Math.cos(a + k * b), Math.sin(a + k * b)] as const; return [c[0] + u[0] * s, c[1] + u[1] * s, LENS.x + u[0] * LENS.r, LENS.y + u[1] * LENS.r]; };
  const p = P(1), q = P(-1);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {[p, q].map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#fff" strokeWidth={4} opacity={0.9} />)}
      <defs><radialGradient id="glow"><stop offset="0" stopColor="#fffbd6" /><stop offset=".3" stopColor="#ffc93c" /><stop offset=".6" stopColor="#ff7a14" stopOpacity=".55" /><stop offset="1" stopColor="#ff5a00" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={c[0]} cy={c[1]} rx={30} ry={11} fill="url(#glow)" />
      <circle cx={c[0]} cy={c[1]} r={s} fill="none" stroke="#fff" strokeWidth={6} />
    </svg>
  );
};

const Picture: React.FC = () => (
  <Slide kind="story" bg="#1a130d" art={<>
    <Main /><Scrim top={560} bottom={420} color="22,14,8" /><Zoom />
    <div style={{ position: "absolute", left: LENS.x - LENS.r, top: LENS.y - LENS.r, width: D, height: D, borderRadius: "50%", overflow: "hidden" }}><Lens /></div>
    <div style={{ position: "absolute", left: LENS.x - LENS.r - 8, top: LENS.y - LENS.r - 8, width: D + 16, height: D + 16, borderRadius: "50%", border: "9px solid #fff", boxSizing: "border-box", boxShadow: "0 10px 40px rgba(0,0,0,.5)" }} />
  </>}>
    <Headline kind="story" y={252} size={86} accent="#ffc93c">This wheel puts <b>36,000&nbsp;pounds</b> on one tiny spot</Headline>
    <Line kind="story" x={70} w={370} y={1345} size={44} weight={800}>The spot is about the size of a dime</Line>
    <Line kind="story" x={428} w={300} align="center" y={Math.round(spot[1]) + 52} size={36} bg="#ffc93c" color={brand.ink} weight={800}>Contact spot</Line>
    <Line kind="story" x={Math.round(dime[0]) - 130} w={260} align="center" y={Math.round(dime[1]) + 80} size={36} bg={brand.paper} color={brand.ink} weight={800}>US dime</Line>
    <Line kind="story" x={600} w={300} align="center" y={1040} size={36} bg={brand.ink} color="#ffffff" weight={800}>Wheel</Line>
    <Foot kind="story" brand={brand} source="Source: Railway Age. Fully loaded freight car" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
