/**
 * S-20261231-abs-4 (Story, fact): NASA's crawler-transporter goes 32 feet on a gallon of diesel.
 * From knee height on the gravel in low morning sun: a one-gallon can right at the lens, 32 feet measured from it to a
 * crew member, and behind them the crawler with the launcher and the whole Moon rocket. Headline in the sky beside it.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { Can, Crawler, FEET32, Place, S, ShiftCam, shiftPx, Worker, type Shift } from "./art-20261231-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;
const VIEW: Shift = { pos: [25.5, 0.46, 42.5], yaw: 0.76, f: 578, horizon: 1370 };
/** depth and side of the can from the lens, m */
const at = (d: number, l: number): V3 => { const s = Math.sin(VIEW.yaw), c = Math.cos(VIEW.yaw); return [VIEW.pos[0] - d * s + l * c, 0, VIEW.pos[2] - d * c - l * s]; };
const CAN = at(1.62, -0.8), END: V3 = [CAN[0], 0, CAN[2] - FEET32];
const px = (p: V3) => shiftPx(p, VIEW);

const Scene: React.FC = () => (
  <DayStage sun={[70, 62, 95]} shadowAt={[4, 8, 6]} shadowBox={30} softShadows={6} fog={{ near: 60, far: 620 }} fogColor="#cfdbe2" ao={0.8} exposure={1.3} chroma={0} grain={0} vignette={0.15} grade={{ base: "day", saturation: 1.12 }}>
    <ShiftCam view={VIEW} w={W} h={H} />
    <group scale={S}>
      <Place from={VIEW.pos} yaw={VIEW.yaw} clear={CAN} vab={[-620, 0, -60]} />
      <Crawler />
      {/* the sunlit gravel's light, thrown up under the deck */}
      {([[16, 1.2, 27], [0, 1.2, 28], [25, 1.2, 8]] as V3[]).map((p) => <pointLight key={p.join()} position={p} intensity={9} distance={16} decay={1.6} color="#ffeacb" />)}
      <Can at={CAN} yaw={VIEW.yaw + 0.12} />
      <Worker at={END} yaw={0.5} up />
      <Worker at={[21.5, 0, 12]} yaw={-1.6} vest="#ff7a1a" skin="#d9a27c" />
      <Worker at={[3, 0, 25.5]} yaw={0.2} vest="#ff7a1a" />
    </group>
  </DayStage>
);

/** the 32 feet on the ground, a tick each 4 feet */
const Measure: React.FC = () => {
  const p = (ft: number, dx = 0) => px([CAN[0] + dx, 0.02, CAN[2] - ft * 0.3048]);
  const a = p(0.9), b = p(32), path = `M${a} L${b}`, n = [4, 8, 12, 16, 20, 24, 28];
  const tick = (ft: number, h: number) => { const q = p(ft); return `M${q[0]} ${q[1] - h} V${q[1] + h}`; };
  const d = `${path} ${n.map((k) => tick(k, 13 - k * 0.2)).join(" ")} ${tick(32, 20)} ${tick(0.9, 24)}`;
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d={d} stroke={brand.ink} strokeWidth={15} opacity={0.6} strokeLinecap="round" fill="none" /><path d={d} stroke={brand.accent} strokeWidth={7} strokeLinecap="round" fill="none" /></svg>;
};

const can = px([CAN[0], 0.25, CAN[2]]), mid = px([CAN[0], 0.02, CAN[2] - 6]), truck = px([11, 6.3, 16.2]);
const Picture: React.FC = () => (
  <Slide kind="story" art={<><Scene /><Measure /><Scrim bottom={420} color="20,14,8" /></>}>
    <Callout kind="story" brand={brand} at={[can[0], can[1]]} x={248} y={can[1] - 132} text="1 gallon of diesel" />
    <Callout kind="story" brand={brand} at={[mid[0], mid[1]]} x={mid[0] + 20} y={mid[1] + 68} size={38} text="32 feet" />
    <Callout kind="story" brand={brand} at={truck} x={truck[0] - 250} y={truck[1] - 105} text="Crawler" />
    <Headline kind="story" y={270} w={530} size={84} accent={brand.accent}>NASA's rocket crawler goes <b>32 feet</b> on a gallon</Headline>
    <div style={{ position: "absolute", left: 60, bottom: 340, background: "rgba(11,15,23,.84)", borderRadius: 10, padding: "3px 14px", lineHeight: "32px", whiteSpace: "nowrap" }}>
      <span data-text data-small style={{ fontSize: 25, fontWeight: 700, color: "#ffffff" }}>Source: NASA, Crawler-Transporters fact sheet</span>
    </div>
    <Foot kind="story" brand={brand} />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
