/**
 * S-20261228-abs-4 (Story, fact): Concorde grew 6 to 10 inches longer in flight as its airframe heated. The plane from
 * above and behind, over the clouds and the Earth's curve; at the tail two lines mark its length on the ground and in
 * flight. The stretch is 8 inches (the middle of the range) drawn 25 times bigger, computed on the model and said so.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { Concorde, EarthBelow, EXAG, LEN, NOSE, project, RollCam, sect, STRETCH, type RollPose } from "./art-20261228-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;
const YAW = (-36 * Math.PI) / 180, EL = (34 * Math.PI) / 180, D = 143, LOOK: V3 = [4.58, -2.65, -7.95];
const POSE: RollPose = { pos: [LOOK[0] + D * Math.sin(YAW) * Math.cos(EL), LOOK[1] + D * Math.sin(EL), LOOK[2] - D * Math.cos(YAW) * Math.cos(EL)], look: LOOK, fov: 30, roll: -26 };
const px = (p: V3) => project(p, POSE, W, H);

const Art: React.FC = () => (
  <DayStage sun={[46, 52, 22]} fog={{ near: 600, far: 900 }} shadowAt={[0, 0, -4]} shadowBox={40} softShadows={5} exposure={1.1} grade={{ base: "day", warmth: 0.04, saturation: 1.12 }}>
    <RollCam pose={POSE} /><EarthBelow pose={POSE} aspect={W / H} /><Concorde />
  </DayStage>
);

const TIP_Y = sect(LEN).y, COLD = NOSE - LEN, HOT = NOSE - LEN * STRETCH; // the tail tip's place on the ground and in flight
const at = (x: number, z: number): V3 => [x, TIP_Y, z];
const OUT = -8.6, cold = px(at(-10.1, COLD)), hot = px(at(OUT, HOT));
const P = (p: [number, number]) => p.map((n) => n.toFixed(1)).join(" ");

const Marks: React.FC = () => {
  // the tail beyond its ground length, tinted
  const ds = Array.from({ length: 21 }, (_, i) => LEN / STRETCH + (LEN - LEN / STRETCH) * (i / 20));
  const t0 = px([0, sect(ds[0]!).y, NOSE - ds[0]! * STRETCH]), t1 = px(at(0, HOT)), tl = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]), nx = -(t1[1] - t0[1]) / tl, ny = (t1[0] - t0[0]) / tl;
  const rim = (s: number) => ds.map((d) => { const k = sect(d), c = px([0, k.y, NOSE - d * STRETCH]), o = s * (k.h * 25 + 2); return [c[0] + nx * o, c[1] + ny * o] as [number, number]; });
  const a = px(at(-2.9, COLD)), b = px(at(-2.9, HOT)), u = [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])] as const;
  const head = (p: [number, number], s: number) => `M${P([p[0] - s * u[0] * 20 - u[1] * 13, p[1] - s * u[1] * 20 + u[0] * 13])}L${P(p)}L${P([p[0] - s * u[0] * 20 + u[1] * 13, p[1] - s * u[1] * 20 - u[0] * 13])}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <polygon points={[...rim(1), ...rim(-1).reverse()].map((p) => P(p).replace(" ", ",")).join(" ")} fill="#ffd84a" stroke={brand.ink} strokeWidth={2} />
      {[[brand.ink, 13], [brand.accent, 7]].map(([c, w]) => <path key={c} d={`M${P(px(at(-1.1, COLD)))}L${P(cold)}`} stroke={c as string} strokeWidth={w as number} strokeDasharray={w === 7 ? "26 9" : undefined} />)}
      {[[brand.ink, 13], ["#ffd84a", 7]].map(([c, w]) => <path key={c} d={`M${P(px(at(-0.2, HOT)))}L${P(hot)}M${P(a)}L${P(b)}${head(b, 1)}${head(a, -1)}`} fill="none" stroke={c as string} strokeWidth={w as number} strokeLinejoin="round" strokeLinecap="round" />)}
    </svg>
  );
};

const Picture: React.FC = () => (
  <Slide kind="story" bg="#0b0f17" art={<><Art /><Marks /></>}>
    <Scrim top={420} bottom={420} color="6,12,24" />
    <Headline kind="story" y={250} size={88} accent="#ffd84a">Concorde grew <b>6&nbsp;to 10&nbsp;inches</b> longer in flight</Headline>
    <Line kind="story" x={Math.round(cold[0]) + 6} w={500} y={Math.round(cold[1]) - 40} size={38} bg={brand.accent} color={brand.ink} weight={800}>On the ground</Line>
    <Line kind="story" x={Math.round(hot[0]) + 6} w={600} y={Math.round(hot[1]) - 40} size={38} bg="#ffd84a" color={brand.ink} weight={800}>In flight, airframe hot</Line>
    <Line kind="story" bottom={378} w={520} size={36} weight={700}>Stretch drawn {EXAG}× bigger</Line>
    <Foot kind="story" brand={brand} source="Source: British Airways" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
