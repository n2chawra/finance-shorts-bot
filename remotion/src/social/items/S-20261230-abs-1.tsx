/**
 * S-20261230-abs-1 (post, cutaway): a car's wax thermostat cut in half where it sits, between the engine's coolant outlet
 * and the upper radiator hose, seen from the front and a little above in warm workshop light. The wax has pushed the cup
 * and its valve disc down off the seat, against the spring; hot coolant runs past it to the radiator. Words at the bottom.
 * Model: art-20261230-abs-1.tsx.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { AT, OPEN, ThermostatScene } from "./art-20261230-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;
const POSE: Pose = { pos: [3.0, 4.4, 23.2], look: [0, -1.0, 0], fov: 38 };

const Scene: React.FC = () => (
  <DayStage sun={[16, 15, 24]} shadowAt={[0, 0, 0]} shadowBox={12} softShadows={10} fog={{ near: 900, far: 4000 }} fogColor="#2a2622" toneMap="aces" exposure={0.74}
    focus={[0, -0.5, 0]} bokeh={1.8} grade={{ base: "day", warmth: 0.07, saturation: 1.08 }}>
    <StillCam pose={POSE} far={1200} />
    <ThermostatScene />
  </DayStage>
);

/** the coolant's way past the open valve, on one side of the cut */
const way = (k: number): V3[] => ([[1.95, -4.8], [2.1, -4.1], [2.2, -3.0], [2.22, -2.2], [2.2, -OPEN - 0.5], [2.12, -OPEN + 0.12], [1.75, -OPEN + 0.36], [1.3, -0.42], [1.08, 0.1], [1.02, 0.9], [0.95, 1.7], [0.72, 2.9], [0.66, 4.6]] as const).map(([x, y]) => [k * x, y, 0]);

const Picture: React.FC = () => {
  const s = (p: V3) => toScreen(p, POSE, W, H);
  const wax = s(AT.wax), pin = s(AT.pin), valve = s(AT.valve), spring = s(AT.spring);
  const paths = [-1, 1].map((k) => way(k).map(s));
  const d = (p: [number, number][]) => p.map(([x, y], i) => {
    if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const a = p[i - 1]!, b = p[Math.min(p.length - 1, i + 1)]!, q = p[Math.max(0, i - 2)]!;
    return `C${(a[0] + (x - q[0]) / 6).toFixed(1)} ${(a[1] + (y - q[1]) / 6).toFixed(1)} ${(x - (b[0] - a[0]) / 6).toFixed(1)} ${(y - (b[1] - a[1]) / 6).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <Slide kind="post" art={<Scene />}>
      <Scrim bottom={420} color="14,12,12" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="abs30-head" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={3.4} markerHeight={3.4} orient="auto"><path d="M0 0 10 5 0 10z" fill="#ffffff" /></marker>
        </defs>
        {paths.map((p, i) => (
          <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={d(p)} stroke="#7a1d05" strokeWidth={20} opacity={0.35} />
            <path d={d(p)} stroke="#ffffff" strokeWidth={10} markerEnd="url(#abs30-head)" />
          </g>
        ))}
      </svg>
      <Callout kind="post" brand={brand} at={pin} x={900} y={pin[1] - 60} text="Pin" size={42} />
      <Callout kind="post" brand={brand} at={valve} x={150} y={valve[1] - 30} text="Valve" size={42} />
      <Callout kind="post" brand={brand} at={spring} x={150} y={spring[1] + 40} text="Spring" size={42} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={wax[0]} y1={wax[1]} x2={850} y2={wax[1] + 60} stroke={brand.ink} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        <line x1={wax[0]} y1={wax[1]} x2={850} y2={wax[1] + 60} stroke={brand.accent} strokeWidth={5} strokeLinecap="round" />
        <circle cx={wax[0]} cy={wax[1]} r={13} fill={brand.accent} stroke={brand.ink} strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", right: 30, top: wax[1] - 4, whiteSpace: "nowrap", background: brand.ink, color: brand.paper, borderRadius: 14, padding: "12px 18px", textAlign: "center", fontSize: 36, fontWeight: 700, lineHeight: 1.22, boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>
        <span data-text style={{ display: "block", fontSize: 44, color: "#ffd98a" }}>Wax</span><span data-text style={{ display: "block" }}>begins to melt</span><span data-text style={{ display: "block" }}>at around <b style={{ color: "#ff9d6b" }}>180°F</b></span>
      </div>
      <Headline kind="post" bottom={104} size={74} accent={brand.accent}>This pellet of <b>wax</b> opens your engine&apos;s cooling valve</Headline>
      <Foot kind="post" brand={brand} source="Source: HowStuffWorks" />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
