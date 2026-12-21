// Why Jaipur's Samrat Yantra is about 27 m tall, three slides in one winter-morning light (22 December, 10 a.m.):
// 1. the whole instrument from the east, visitors at its foot for size: the gnomon's sloping edge with its staircase
//    and the chhatri on top, the east hour scale in front;
// 2. from the south, up the stairs: the gnomon's shadow lying across the west hour scale;
// 3. close on the west scale: the shadow's edge between the marks, a visitor on the steps beside it.
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, SIZE, Slide, type SocialItem } from "../kit";
import { edgePoint, Human, quadPoint, SamratYantra, StillCam, SY, SY_SUN, toScreen, type Pose } from "./art-20261222-kch";

const brand = BRANDS["kaise-chalta-hai"];
const { w: W, h: H } = SIZE.post;
const SOURCE = "स्रोत: Jantar Mantar (jantarmantar.org)";
const SUN = SY_SUN.clone().multiplyScalar(150).toArray() as V3;
const P1: Pose = { pos: [46, 31, 50], look: [-1, 9, -6], fov: 42 };
const P2: Pose = (() => {
  // from high in the south-west, looking down onto the west scale's curved face; the gnomon to the right
  const p = quadPoint(-1, Math.PI / 3, 0, 0);
  return { pos: [p[0] - 6, p[1] + 21, p[2] + 21], look: [p[0] + 0.5, p[1] - 1.5, p[2] - 1], fov: 54 };
})();
// the shadow's edge on the west scale at 10 a.m.: 60° down from the scale's outer top
const EDGE_A = Math.PI / 3;
const P3: Pose = (() => {
  const p = quadPoint(-1, EDGE_A, -0.4, 0), c = quadPoint(-1, EDGE_A - 0.04, -6, 2.6);
  return { pos: [c[0], c[1] + 0.8, c[2]], look: [p[0], p[1], p[2]], fov: 36 };
})();

const visitors = (
  <group>
    <Human at={[6, 0, 24]} yaw={-2.2} shirt="#c2362f" pants="#2b3445" saree skin="#8a5a3c" />
    <Human at={[7.2, 0, 23.2]} yaw={-2.4} shirt="#f2f0ea" pants="#3a4b66" skin="#9a6a4a" />
    <Human at={[3.6, 0, 20.5]} yaw={-1.2} shirt="#2f7d6b" pants="#2b3445" skin="#7a4e34" s={0.62} />
    <Human at={[23, 0, 10]} yaw={-2.6} shirt="#f0b429" pants="#3c3a36" saree skin="#8a5a3c" />
    <Human at={[24.4, 0, 9.4]} yaw={-2.8} shirt="#3a6fb0" pants="#2b3445" skin="#9a6a4a" />
    <Human at={[0, edgePoint(0, 4.2)[1] + 0.05, edgePoint(0, 4.2)[2]]} yaw={-Math.PI / 2} shirt="#e8e2d0" pants="#4a3a2a" skin="#8a5a3c" />
    <Human at={[0.4, edgePoint(0, 9.6)[1] + 0.05, edgePoint(0, 9.6)[2]]} yaw={-Math.PI / 2} shirt="#d8452e" pants="#2b3445" skin="#9a6a4a" />
    <Human at={[-6, 0, 22]} yaw={-0.8} shirt="#6a4c93" pants="#2b3445" skin="#8a5a3c" />
  </group>
);

const scaleVisitor = (() => {
  const p = quadPoint(-1, EDGE_A - 0.22, 1.75, 0);
  return <Human at={[p[0], p[1] + 0.05, p[2]]} yaw={0.6} shirt="#c2362f" pants="#2b3445" saree skin="#8a5a3c" />;
})();

const Art: React.FC<{ pose: Pose; box: number; at: V3; close?: boolean; punch?: boolean }> = ({ pose, box, at, close, punch }) => (
  <DayStage sun={SUN} shadowAt={at} shadowBox={box} fog={{ near: 140, far: 520 }} fogColor="#e6dccb" exposure={1.3} softShadows={close ? 6 : 14}
    grade={punch ? { base: "day", warmth: 0.14, contrast: 0.42, saturation: 1.15 } : { base: "day", warmth: 0.1 }} focus={close ? quadPoint(-1, EDGE_A, 0, 0) : null} bokeh={close ? 2 : 3}>
    <StillCam pose={pose} />
    <SamratYantra people={close ? visitors : <>{visitors}{scaleVisitor}</>} shade={EDGE_A} />
  </DayStage>
);

const Light: React.FC<{ top?: number; foot?: number }> = ({ top = 330, foot = 200 }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: top, background: "linear-gradient(rgba(20,34,52,.6), rgba(20,34,52,.28) 60%, rgba(20,34,52,0))" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: foot, background: "linear-gradient(rgba(20,20,20,0), rgba(20,20,20,.6))" }} />
  </>
);

const Dim: React.FC<{ a: [number, number]; b: [number, number] }> = ({ a, b }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={brand.ink} strokeWidth={11} strokeOpacity={0.7} />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={brand.accent} strokeWidth={6} />
    {[a, b].map(([x, y], i) => <line key={i} x1={x - 24} y1={y} x2={x + 24} y2={y} stroke={brand.accent} strokeWidth={6} strokeLinecap="round" />)}
  </svg>
);

const One: React.FC = () => {
  const top = toScreen([SY.T / 2 + 0.6, SY.H, SY.zN + 0.3], P1, W, H);
  const base = toScreen([SY.T / 2 + 0.6, 0, SY.zN + 0.3], P1, W, H);
  const scale = toScreen(quadPoint(1, 1.05, 0, 0), P1, W, H);
  return (
    <Slide kind="post" art={<Art pose={P1} box={48} at={[4, 8, 0]} punch />}>
      <Light />
      <Dim a={top} b={base} />
      <Headline kind="post" size={78} accent={brand.accent}>यह धूपघड़ी <b>27 मीटर</b> ऊँची क्यों बनी?</Headline>
      <Callout kind="post" brand={brand} at={[(top[0] + base[0]) / 2, (top[1] + base[1]) / 2]} x={(top[0] + base[0]) / 2 - 150} y={(top[1] + base[1]) / 2 + 40} text="27 मीटर" size={42} />
      <Callout kind="post" brand={brand} at={scale} x={Math.min(W - 230, scale[0] + 40)} y={scale[1] + 190} text="समय का पैमाना" size={40} />
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const Two: React.FC = () => {
  const edge = toScreen(quadPoint(-1, EDGE_A, 0.4, 0), P2, W, H);
  return (
    <Slide kind="post" art={<Art pose={P2} box={40} at={[-8, 8, -2]} />}>
      <Light />
      <Headline kind="post" size={76} accent={brand.accent}>बड़ी धूपघड़ी, तो छाया <b>तेज़</b> सरकती है</Headline>
      <Callout kind="post" brand={brand} at={edge} x={edge[0] + 120} y={edge[1] + 230} text="दीवार की छाया" size={40} />
      <Line kind="post" bottom={104} size={40} bg="rgba(15,44,59,.9)">छाया का किनारा पैमाने पर समय बताता है</Line>
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const Three: React.FC = () => {
  const edge = toScreen(quadPoint(-1, EDGE_A, 0.5, 0), P3, W, H);
  return (
    <Slide kind="post" art={<Art pose={P3} box={9} at={quadPoint(-1, EDGE_A, 0, 0)} close />}>
      <Light foot={260} />
      <Headline kind="post" size={70} accent={brand.accent}>इसलिए यह लगभग <b>2 सेकंड</b> तक सही समय बताती है</Headline>
      <Callout kind="post" brand={brand} at={edge} x={edge[0] + 60} y={edge[1] - 170} text="छाया का किनारा" size={40} />
      <Line kind="post" bottom={104} size={40} bg="rgba(15,44,59,.9)">पैमाना बड़ा, तो निशान दूर-दूर</Line>
      <Foot kind="post" brand={brand} source={SOURCE} />
    </Slide>
  );
};

const item: SocialItem = { channel: "kaise-chalta-hai", kind: "post", slides: [One, Two, Three] };
export default item;
