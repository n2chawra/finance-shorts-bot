// Why the middle of the new Pamban rail bridge rises like a lift: one picture from over the sea on a late afternoon.
// The 72.5 m span hangs lifted 17 m between its two towers, a coast guard ship passes under it, a train waits on the
// low viaduct in front, the old bridge stands behind and the viaduct runs away to the island.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { CloudSky, MARK, Pamban } from "./art-20261225-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const SOURCE = "स्रोत: PIB, रेल मंत्रालय";
/** the world is drawn at 1 unit = 2.5 m, so 700 m of sea fits inside the stage's sky */
const S = 0.4;
const k = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const POSE: Pose = { pos: k([-172, 27, 92]), look: k([-17, 15.5, 0]), fov: 35.5 };
const SUN: V3 = [-120, 68, 40];
const px = (p: V3) => toScreen(k(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={SUN} shadowAt={k([-45, 14, 10])} shadowBox={52} fog={{ near: 110, far: 400 }} fogColor="#e6dcc2" exposure={1.24} softShadows={10}
    grade={{ base: "day", warmth: 0.14, contrast: 0.46, saturation: 1.18 }} ao={0.7}>
    <StillCam pose={POSE} />
    <CloudSky />
    <group scale={S}><Pamban /></group>
  </DayStage>
);

/** a measuring line with arrow heads between two picture points */
const Dim: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {[[brand.ink, 13, 0.7], [brand.accent, 7, 1]].map(([c, sw, o], i) => (
      <g key={i} stroke={c as string} strokeWidth={sw as number} strokeOpacity={o as number} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <polyline points={`${b[0] - 20},${b[1] + 26} ${b[0]},${b[1]} ${b[0] + 20},${b[1] + 26}`} />
        <line x1={a[0] - 26} y1={a[1]} x2={a[0] + 26} y2={a[1]} />
      </g>
    ))}
  </svg>
);

const One: React.FC = () => {
  const seat = px(MARK.seat), up = px(MARK.up), mid = px(MARK.spanMid), ship = px(MARK.ship);
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 470, background: "linear-gradient(rgba(6,40,52,0), rgba(6,40,52,.62) 42%, rgba(6,34,46,.9))" }} />
      <Dim a={[seat[0], seat[1]]} b={[up[0], up[1]]} />
      <Callout kind="post" brand={brand} at={[up[0], (seat[1] + up[1]) / 2]} x={Math.max(190, up[0] - 190)} y={(seat[1] + up[1]) / 2 - 10} text="17 मीटर ऊपर" size={42} />
      <Callout kind="post" brand={brand} at={mid} x={mid[0] + 60} y={mid[1] - 250} text="72.5 मीटर का हिस्सा" size={42} />
      <Callout kind="post" brand={brand} at={ship} x={Math.min(W - 230, ship[0] - 10)} y={ship[1] + 105} text="जहाज़ का रास्ता" size={40} />
      <Headline kind="post" bottom={112} size={80} accent={brand.accent}>पुल का बीच <b>लिफ्ट की तरह</b> क्यों उठता है?</Headline>
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
