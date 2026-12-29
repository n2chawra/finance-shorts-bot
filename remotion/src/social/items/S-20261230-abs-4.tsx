/**
 * S-20261230-abs-4 (Story, fact): the quartz crystal in a standard quartz watch vibrates 32,768 times a second.
 * Looking down on a watchmaker's mat in cool bench light: a quartz watch face down with its back off (battery, coil,
 * circuit, the little can of the crystal, tweezers at it); a wide strip below shows that can cut open, the tuning-fork
 * crystal inside with its two prongs at both ends of their swing. The headline sits under the strip.
 */
import React from "react";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, Line, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { BATTERY, Bench, Board, Case, COIL, CRYSTAL, CutCrystal, FORK, Movement, onMove, SWING, TOP } from "./art-20261230-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.story;
const POSE: Pose = { pos: [5, 150, 66], look: [0.5, 5, 17.5], fov: 37 };
const PANEL = { x: 50, y: 1010, w: 980, h: 300 };
const PPOSE: Pose = { pos: [0.4, 7.2, 6.6], look: [-0.3, 0.75, 0], fov: 19.5 };
const px = (p: V3) => toScreen(p, POSE, W, H);
const pp = (p: V3) => { const q = toScreen(p, PPOSE, PANEL.w, PANEL.h); return [q[0] + PANEL.x, q[1] + PANEL.y] as const; };
/** a point on the tilted fork, in the close-up's world */
const fork = (x: number, z: number): V3 => [x, 1 - z * Math.sin(FORK.tilt), z * Math.cos(FORK.tilt)];

const Main: React.FC = () => (
  <DayStage sun={[14, 46, 10]} fog={{ near: 400, far: 900 }} shadowAt={[0, 4, 6]} shadowBox={62} softShadows={16} ao={0.7} exposure={1.3} grade={{ base: "day", saturation: 1.08 }} vignette={0.3} chroma={0}>
    <StillCam pose={POSE} /><Bench /><Case /><Movement />
  </DayStage>
);
const Close: React.FC = () => (
  <DayStage size={[PANEL.w, PANEL.h]} sun={[-14, 30, 22]} fog={{ near: 400, far: 900 }} shadowAt={[0, 0.5, 0]} shadowBox={8} softShadows={4} ao={0.5} exposure={1.25} vignette={0.35} chroma={0} grain={0}>
    <StillCam pose={PPOSE} /><Board /><CutCrystal />
  </DayStage>
);

const can = px(onMove(CRYSTAL.x, CRYSTAL.y + 1, CRYSTAL.z));
/** the little can ringed on the watch, and a line down to its close-up */
const Zoom: React.FC = () => {
  const r = 66, to = [PANEL.x + PANEL.w - 110, PANEL.y] as const, a = Math.atan2(to[1] - can[1], to[0] - can[0]);
  const from = [can[0] + Math.cos(a) * r, can[1] + Math.sin(a) * r];
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {[["#0b0f17", 11, 0.55], ["#ffffff", 5, 1]].map(([c, w, o], i) => (
        <g key={i} stroke={c as string} strokeWidth={w as number} opacity={o as number} fill="none" strokeLinecap="round">
          <circle cx={can[0]} cy={can[1]} r={r} /><line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
        </g>
      ))}
    </svg>
  );
};
/** the swing of the two prongs: small arcs off both tips */
const Swing: React.FC = () => {
  const mid = pp(fork(FORK.tip - 0.45, 0));
  const tips = [1, -1].map((s) => ({ s, a: pp(fork(FORK.tip, s * (FORK.half + SWING))), b: pp(fork(FORK.tip - 0.9, s * (FORK.half + SWING * 0.6))) }));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {tips.map(({ s, a, b }) => [0, 1, 2].map((k) => {
        const dx = a[0] - b[0], dy = a[1] - b[1], n = Math.hypot(dx, dy), side = Math.sign((-dy / n) * ((a[0] + b[0]) / 2 - mid[0]) + (dx / n) * ((a[1] + b[1]) / 2 - mid[1])) || s, ox = (-dy / n) * side, oy = (dx / n) * side, off = 14 + k * 15, grow = 1 + k * 0.16;
        const mx = (a[0] + b[0]) / 2 + dx * 0.35, my = (a[1] + b[1]) / 2 + dy * 0.35, hx = (dx / 2) * grow * 0.8, hy = (dy / 2) * grow * 0.8;
        return <path key={`${s}${k}`} d={`M ${mx - hx + ox * off} ${my - hy + oy * off} Q ${mx + ox * (off + 13)} ${my + oy * (off + 13)} ${mx + hx + ox * off} ${my + hy + oy * off}`} fill="none" stroke="#57d4ff" strokeWidth={6 - k} strokeLinecap="round" opacity={0.95 - k * 0.25} />;
      }))}
    </svg>
  );
};

const battery = px(onMove(BATTERY.x - 2.6, BATTERY.top, BATTERY.z + 2.4)), coil = px(onMove(COIL.x - 1.2, TOP + 2.6, COIL.z + 1.6));

const Picture: React.FC = () => (
  <Slide kind="story" bg="#16242b" art={<>
    <Main /><Scrim bottom={760} color="9,18,24" />
    <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 30, overflow: "hidden" }}><Close /></div>
    <div style={{ position: "absolute", left: PANEL.x - 7, top: PANEL.y - 7, width: PANEL.w + 14, height: PANEL.h + 14, borderRadius: 36, border: "7px solid #fff", boxSizing: "border-box", boxShadow: "0 12px 40px rgba(0,0,0,.55)" }} />
    <Zoom /><Swing />
  </>}>
    <Callout kind="story" brand={brand} at={[coil[0], coil[1]]} x={190} y={330} text="Coil" />
    <Callout kind="story" brand={brand} at={[battery[0], battery[1]]} x={190} y={915} text="Battery" />
    <Line kind="story" x={PANEL.x + 22} w={420} y={PANEL.y + 20} size={36} bg={brand.accent} color={brand.ink} weight={800}>Quartz crystal</Line>
    <Headline kind="story" y={1330} size={62} accent={brand.accent}>A standard quartz watch counts <b>32,768</b> vibrations a second</Headline>
    <Foot kind="story" brand={brand} source="Source: The Seiko Museum Ginza" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
