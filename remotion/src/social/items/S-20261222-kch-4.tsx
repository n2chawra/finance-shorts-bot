// The Chenab rail bridge from downstream, the gorge cut open in front: the steel arch, the deck 359 m over the river
// bed with a train on it, and the Eiffel Tower (330 m) drawn at the same scale, standing on the same river bed
// under the arch. A plain side view at a long lens, so both heights read true. Morning light from the left.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { CH, ChenabBridge, Eiffel, Peaks, Sky, StillCam, toScreen, type Pose } from "./art-20261222-kch";

const brand = BRANDS["kaise-chalta-hai"];
const S = 0.1;
const POSE: Pose = { pos: [0, 21.5, 200], look: [0, 21.5, 0], fov: 22.4 };
const { w: W, h: H } = SIZE.story;
const at = (p: V3) => toScreen([p[0] * S, p[1] * S, p[2] * S], POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[-34, 15, 26]} shadowAt={[0, 18, 0]} shadowBox={40} fog={{ near: 200, far: 900 }} fogColor="#dbe4ea" exposure={1.3}>
    <StillCam pose={POSE} />
    <Sky stops={[[0, "#3d74b4"], [0.6, "#8fb4d8"], [1, "#dfe8ee"]]} />
    <group scale={S}>
      <Peaks />
      <ChenabBridge />
      <Eiffel at={[0, 0, 0]} />
    </group>
  </DayStage>
);

const Dim: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => (
  <>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={brand.ink} strokeWidth={11} strokeOpacity={0.7} />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={brand.accent} strokeWidth={6} />
    {[a, b].map(([x, y], i) => <line key={i} x1={x - 22} y1={y} x2={x + 22} y2={y} stroke={brand.accent} strokeWidth={6} strokeLinecap="round" />)}
  </>
);

const Picture: React.FC = () => {
  const bx = 150, ex = -120;
  const b0 = at([bx, 0, CH.cut]), b1 = at([bx, CH.deck, CH.cut]);
  const e0 = at([ex, 0, CH.cut]), e1 = at([ex, CH.eiffel, CH.cut]);
  const bed = at([0, 0, CH.cut]);
  return (
    <Slide kind="story" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: "linear-gradient(rgba(12,30,50,.55), rgba(12,30,50,.25) 60%, rgba(12,30,50,0))" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[[b1, "#ffffff"], [e1, brand.accent], [b0, "#ffffff"]].map(([p, c], i) => (
          <line key={i} x1={60} y1={(p as number[])[1]} x2={W - 60} y2={(p as number[])[1]} stroke={c as string} strokeWidth={3} strokeDasharray="14 12" opacity={0.85} />
        ))}
        <Dim a={b0} b={b1} />
        <Dim a={e0} b={e1} />
      </svg>
      <Headline kind="story" y={262} size={84} accent={brand.accent}>चिनाब पुल: <b>एफ़िल टॉवर</b> से भी ऊँचा</Headline>
      <Callout kind="story" brand={brand} at={[b0[0], (b0[1] + b1[1]) / 2 - 120]} x={W - 270} y={(b0[1] + b1[1]) / 2 - 240} text="पुल: 359 मीटर" size={46} />
      <Callout kind="story" brand={brand} at={[e0[0], (e0[1] + e1[1]) / 2 + 60]} x={300} y={(e0[1] + e1[1]) / 2 + 220} text="एफ़िल टॉवर: 330 मीटर" size={46} />
      <div data-text style={{ position: "absolute", left: 70, top: bed[1] - 64, fontSize: 38, fontWeight: 700, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>नदी तल</div>
      <Foot kind="story" brand={brand} source="स्रोत: PIB (रेल मंत्रालय), Eiffel Tower official site" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "story", slides: [Picture] };
export default item;
