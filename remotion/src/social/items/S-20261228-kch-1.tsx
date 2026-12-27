// The Qutub Minar in late light, seen from close to its foot: the wall facing us is taken away from bottom to top, and
// the 379 stone steps wind round the core all the way up.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, SIZE, Slide, type SocialItem } from "../kit";
import { Sky } from "./art-20261222-kch";
import { Climbers, coreR, Grounds, Minar, project, ShiftCam, type ShiftPose } from "./art-20261228-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
/** the world is drawn at 1 unit = 2.5 m */
const S = 0.4;
const k = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const POSE: ShiftPose = { pos: k([0, 7.5, 35]), look: k([0, 24.4, 0]), fov: 79, shift: 0.17 };
const px = (p: V3) => project(k(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[18, 44, 66]} shadowAt={k([0, 30, 0])} shadowBox={24} fog={{ near: 40, far: 190 }} fogColor="#e9c9a0" exposure={1.15} softShadows={5}
    grade={{ base: "day", warmth: 0.14, contrast: 0.4, saturation: 1.15 }} ao={0.8}>
    <ShiftCam pose={POSE} w={W} h={H} />
    <Sky stops={[[0, "#0f4a7c"], [0.5, "#2a74a8"], [0.8, "#74a9c4"], [0.94, "#eccb9c"], [1, "#f7d6a4"]]} />
    <group scale={S}>
      <Minar /><Grounds />
      <Climbers list={[[5, 10, 0.6], [6, 40, 0.6], [12, 20, 0.6], [13.2, -5, 0.6], [20, 30, 0.6], [27, 10, 0.6], [35, 20, 0.6], [43, 10, 0.6], [51, 20, 0.6]]} />
    </group>
  </DayStage>
);

const One: React.FC = () => {
  const core = px([0, 20.6, coreR(20.6)]), top = px([0.3, 72.6, 1.2]);
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(rgba(30,18,12,0), rgba(30,18,12,.88))" }} />
      <div className="social-headline" data-text style={{ position: "absolute", left: 60, top: 48, width: 520, fontWeight: 800, color: "#fff", fontSize: 78, lineHeight: 1.48, textShadow: "0 3px 18px rgba(0,0,0,.5)" }}>
        कुतुब मीनार<br />के अंदर<br /><span style={{ color: brand.accent, fontSize: 236, lineHeight: 0.98, fontWeight: 900, letterSpacing: "-0.03em" }}>379</span><br /><span style={{ color: brand.accent, fontSize: 104, lineHeight: 1.2 }}>सीढ़ियाँ</span>
      </div>
      <Callout kind="post" brand={brand} at={core} x={236} y={790} text="बीच का खंभा" size={40} />
      <Callout kind="post" brand={brand} at={top} x={934} y={170} text="72.5 मीटर" size={40} />
      <Foot kind="post" brand={brand} source="स्रोत: ASI, UNESCO" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
