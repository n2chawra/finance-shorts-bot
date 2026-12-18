// Why the Darjeeling toy train runs backwards: three slides of one zig-zag (a reverse) on a tea-garden hillside.
// 1: forward to the dead end; 2: back up the next leg, coaches first; 3: forward again, higher up. The whole Z is
// drawn faintly on every slide, the leg being run bright, with arrows in the direction the train moves.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { DarjeelingWorld, legLen, onLeg, StillCam, toScreen, ToyTrain, type Pose } from "./art-20261219-kch";

const brand = BRANDS["kaise-chalta-hai"];
const P1: Pose = { pos: [42, 9, 26], look: [8, 1, -4], fov: 50 };
const P2: Pose = { pos: [30, 12, 34], look: [-14, 1, -6], fov: 48 };
const P3: Pose = { pos: [60, 14, 30], look: [0, 2, -8], fov: 46 };
const { w: W, h: H } = SIZE.post;
const SOURCE = "स्रोत: UNESCO World Heritage Centre";

const Art: React.FC<{ pose: Pose; leg: number; head: number; engineFirst: boolean }> = ({ pose, leg, head, engineFirst }) => (
  <DayStage sun={[-16, 20, 14]} shadowAt={[0, 4, -4]} shadowBox={60} fog={{ near: 160, far: 700 }} fogColor="#dfe6e8" exposure={1.35}>
    <StillCam pose={pose} />
    <DarjeelingWorld train={<ToyTrain leg={leg} head={head} engineFirst={engineFirst} />} />
  </DayStage>
);

/** the Z as screen paths, a little above the rails */
const legPath = (pose: Pose, leg: number, from = 0, to = 1) => {
  const L = legLen(leg), out: [number, number][] = [];
  for (let i = 0; i <= 24; i++) { const p = onLeg(leg, L * (from + ((to - from) * i) / 24)); out.push(toScreen([p[0], p[1] + 0.25, p[2] + 1.0], pose, W, H)); }
  return out;
};
const d = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** the whole Z faint, the leg `on` bright from `from` to `to`, arrowheads along it */
const Path: React.FC<{ pose: Pose; on: number; from: number; to: number }> = ({ pose, on, from, to }) => {
  const bright = legPath(pose, on, from, to);
  const heads = [0.45, 0.98].map((t) => {
    const i = Math.round(t * (bright.length - 1)), a = bright[Math.max(0, i - 1)]!, b = bright[i]!;
    return { x: b[0], y: b[1], ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
  });
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {[0, 1, 2].map((l) => <path key={l} d={d(legPath(pose, l))} stroke="#ffffff" strokeOpacity={0.55} strokeWidth={5} strokeDasharray="10 12" fill="none" />)}
      <path d={d(bright)} stroke={brand.ink} strokeOpacity={0.6} strokeWidth={17} fill="none" strokeLinecap="round" />
      <path d={d(bright)} stroke={brand.accent} strokeWidth={9} fill="none" strokeLinecap="round" />
      {heads.map((h, i) => (
        <g key={i} transform={`translate(${h.x} ${h.y}) rotate(${h.ang})`}>
          <path d="M -8 -20 L 18 0 L -8 20 Z" fill={brand.accent} stroke={brand.ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}
    </svg>
  );
};

/** a light daylight scrim: just enough behind the headline and the foot */
const Light: React.FC<{ foot?: number }> = ({ foot = 160 }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 300, background: "linear-gradient(rgba(12,28,40,.42), rgba(12,28,40,.2) 60%, rgba(12,28,40,0))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: foot, background: "linear-gradient(rgba(12,28,40,0), rgba(12,28,40,.55))" }} />
  </>
);

const trainTag = (pose: Pose, leg: number, d0: number): [number, number] => { const p = onLeg(leg, d0); return toScreen([p[0], p[1] + 3, p[2]], pose, W, H); };

const One: React.FC = () => {
  const head = legLen(0) - 1.2;
  const t = trainTag(P1, 0, head - 8);
  return (
    <Slide kind="post" art={<Art pose={P1} leg={0} head={head} engineFirst />}>
      <Path pose={P1} on={0} from={0.05} to={0.97} />
      <Light />
      <Headline kind="post" size={78} accent={brand.accent}>यह ट्रेन पहाड़ पर <b>उल्टी</b> क्यों चलती है?</Headline>
      <Callout kind="post" brand={brand} at={t} x={t[0] - 40} y={t[1] - 120} text="पहले: आगे" size={42} />
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const Two: React.FC = () => {
  const head = legLen(1) * 0.8;
  const t = trainTag(P2, 1, head - 4);
  return (
    <Slide kind="post" art={<Art pose={P2} leg={1} head={head} engineFirst={false} />}>
      <Path pose={P2} on={1} from={0.04} to={0.97} />
      <Light />
      <Headline kind="post" size={78} accent={brand.accent}>मोड़ की जगह नहीं, तो पटरी <b>Z</b> जैसी</Headline>
      <Callout kind="post" brand={brand} at={t} x={t[0] + 30} y={t[1] - 120} text="फिर: पीछे की ओर" size={42} />
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const Three: React.FC = () => {
  const head = legLen(2) * 0.62;
  const t = trainTag(P3, 2, head - 8);
  return (
    <Slide kind="post" art={<Art pose={P3} leg={2} head={head} engineFirst />}>
      <Path pose={P3} on={2} from={0.03} to={0.97} />
      <Light foot={260} />
      <Headline kind="post" size={78} accent={brand.accent}>फिर <b>आगे</b>, और ट्रेन ऊपर पहुँच गई</Headline>
      <Callout kind="post" brand={brand} at={t} x={t[0]} y={t[1] - 110} text="फिर: आगे" size={42} />
      <Line kind="post" bottom={110} size={42} bg="rgba(15,44,59,.88)"><span style={{ color: brand.accent }}>1881</span> से यह ट्रेन ऐसे ही पहाड़ चढ़ रही है</Line>
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One, Two, Three] };
export default item;
