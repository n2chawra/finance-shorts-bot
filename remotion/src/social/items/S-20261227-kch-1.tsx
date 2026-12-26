// Hawa Mahal in morning light, seen from high up at its side: the famous five-storey street front is a thin screen
// whose top three floors are one room deep; behind the lower two floors lies a courtyard.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SIZE, Slide, type SocialItem } from "../kit";
import { Sky, StillCam, toScreen, type Pose } from "./art-20261222-kch";
import { Bazaar, FL, HALF, HawaMahal, PinkCity, ROOM } from "./art-20261227-kch-1";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const S = 0.4;
const k = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S];
const POSE: Pose = { pos: k([70, 52, 31]), look: k([1.5, 11.5, -5.5]), fov: 31.5 };
const px = (p: V3) => toScreen(k(p), POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[26, 44, 58]} shadowAt={k([0, 6, -6])} shadowBox={24} fog={{ near: 45, far: 210 }} fogColor="#f3d3b0" exposure={1.1} softShadows={6}
    grade={{ base: "day", warmth: 0.16, contrast: 0.4, saturation: 1.14 }} ao={0.8}>
    <StillCam pose={POSE} />
    <Sky stops={[[0, "#3c7db4"], [0.86, "#79acd0"], [0.95, "#e9cfae"], [1, "#f6d7b0"]]} />
    <group scale={S}><HawaMahal /><Bazaar /><PinkCity /></group>
  </DayStage>
);

const One: React.FC = () => {
  // the depth of each of the three upper floors, measured across its end wall
  const deep = [2, 3, 4].map((s) => [px([HALF[s]! + 0.2, FL[s + 1]! - 0.75, 0]), px([HALF[s]! + 0.2, FL[s + 1]! - 0.75, -ROOM])] as const);
  const [a, b] = deep[0]!;
  const win = px([3, FL[2]! + 2.6, 1.1]), yard = px([-4, 0.5, -20]);
  return (
    <Slide kind="post" art={<Art />}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: "linear-gradient(rgba(58,20,22,.86), rgba(58,20,22,.55) 60%, rgba(58,20,22,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130, background: "linear-gradient(rgba(38,18,16,0), rgba(38,18,16,.88))" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[["#0f2c3b", 18], [brand.accent, 9]].map(([c, w]) => (
          <g key={c} stroke={c as string} strokeWidth={w as number} strokeLinecap="round">
            {deep.map(([p, q], j) => <path key={j} d={`M${p[0]} ${p[1]}L${q[0]} ${q[1]}M${p[0]} ${p[1] - 18}v36M${q[0]} ${q[1] - 18}v36`} />)}
          </g>
        ))}
      </svg>
      <Callout kind="post" brand={brand} at={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]} x={682} y={1130} text="ऊपर की 3 मंज़िलें: सिर्फ़ एक कमरा गहरी" size={40} />
      <Callout kind="post" brand={brand} at={win} x={192} y={948} text="953 खिड़कियाँ" size={44} />
      <Callout kind="post" brand={brand} at={yard} x={920} y={440} text="पीछे आँगन" size={42} />
      <Headline kind="post" y={46} size={84} accent={brand.accent}>सामने से महल,<br />बगल से <b>बस एक कमरा!</b></Headline>
      <Foot kind="post" brand={brand} source="स्रोत: Incredible India, Atlas Obscura" />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One] };
export default item;
