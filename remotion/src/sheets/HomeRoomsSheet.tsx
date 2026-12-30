/**
 * A test sheet for the How Your House Works rooms coded on 2026-12-29 and never drawn (flat/home: bathroom.tsx,
 * basement.tsx, yard.tsx, effects, reveal, acting), 1080×1920, one picture per frame: 0-2 the bathroom by day, by night
 * and opened (peel 0.6); 3-5 the basement; 6-8 the back yard; 9 the effects and reveals; 10 the actor poses. For checking
 * the pieces in stills; not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Bathroom, BathroomLight, BathWall, bathroomOpen } from "../flat/home/bathroom";
import { Basement, BasementLight, BasementUnder, basementOpen } from "../flat/home/basement";
import { BackYard, YardLight, YardUnder, yardOpen } from "../flat/home/yard";
import { Breath, CeilingStain, Drops, FloorWater, Steam } from "../flat/home/effects";
import { WallSlide, XrayLens } from "../flat/home/reveal";
import { Thermometer } from "../flat/home/stakes";
import { Actor, ActorBeam, POSES } from "../flat/home/acting";

const Svg: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = "#e6d9c2" }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>{children}</svg>
  </AbsoluteFill>
);

export const HomeRoomsSheet: React.FC = () => {
  const f = useCurrentFrame();
  const t = 40;
  const mode = f % 3;   // 0 day, 1 night, 2 open
  if (f <= 2) {
    const peel = mode === 2 ? 0.6 : 0;
    return <Svg><Bathroom t={t} shower={mode === 0 ? 0.8 : 0} curtain={0.4} faucet={{ drip: 1 }} peel={peel} wall={{ drain: 0.6, supply: 0.5, hot: 0.5 }} />
      <Actor x={700} y={1500} s={170} pose="reach" p={0.8} t={t} dir={-1} />
      <BathroomLight night={mode === 1 ? 0.8 : 0} lamp={mode === 1 ? 1 : 0} open={peel} holes={peel ? [bathroomOpen(peel)] : []} /></Svg>;
  }
  if (f <= 5) {
    const peel = mode === 2 ? 0.6 : 0;
    return <Svg><Basement t={t} bulb={1} day={mode === 1 ? 0 : 1} flood={mode === 0 ? 0.3 : 0} pump={1} sump={0.6} peel={peel} under={{ tile: 0.6, sewer: 0.5, table: 0.4 }} />
      <Actor x={620} y={1560} s={170} pose="bail" p={0.5} t={t} hold="bucket" water={0.6} />
      <BasementLight night={mode === 1 ? 0.86 : 0.3} lamp={1} open={peel} holes={peel ? [basementOpen(peel)] : []} /></Svg>;
  }
  if (f <= 8) {
    const peel = mode === 2 ? 0.6 : 0;
    return <Svg><BackYard t={t} season={mode === 1 ? "winter" : "summer"} rain={mode === 1 ? 0.6 : 0} hose={mode === 0 ? 0.8 : 0} sprinkler={mode === 0 ? 1 : 0} puddle={0.5} peel={peel} under={{ wet: 0.5, service: 0.6, sewer: { k: 0.5 }, roots: 1 }} />
      <Actor x={420} y={1600} s={170} pose="crouch" p={0.6} t={t} />
      <YardLight night={mode === 1 ? 0.8 : 0} porch={mode === 1 ? 1 : 0} open={peel} holes={peel ? [yardOpen(peel)] : []} /></Svg>;
  }
  if (f === 9) {
    const r = { x: 140, y: 1000, w: 800, h: 420 };
    return <Svg>
      <rect x={0} y={0} width={1080} height={700} fill="#f1ece2" />
      <CeilingStain x={540} y={80} w={360} k={0.7} t={t} floor={650} />
      <Steam x={250} y={600} t={t} />
      <Drops x={820} y0={120} y1={650} t={t} />
      <FloorWater x={540} y={660} rx={300} ry={40} k={0.8} t={t} />
      <Breath x={900} y={420} p={0.6} />
      <Thermometer x={120} y={160} h={380} k={0.3} t={t} />
      <WallSlide rect={r} k={0.5} front={<rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#d9c9a8" />} behind={<BathWall t={t} drain={0.6} supply={0.5} />} />
      <rect x={0} y={1460} width={1080} height={460} fill="#cdb894" />
      <XrayLens x={540} y={1690} r={180} k={1} t={t}><BasementUnder t={t} tile={1} sewer={1} /></XrayLens>
    </Svg>;
  }
  return <Svg>
    {POSES.map((pose, i) => <Actor key={pose} x={140 + (i % 3) * 400} y={520 + Math.floor(i / 3) * 600} s={150} pose={pose} p={0.6} t={t}
      hold={pose === "carry" ? "towel" : pose === "bail" ? "bucket" : pose === "crouch" ? "flashlight" : "none"} water={0.6} beam={1} />)}
    <ActorBeam x={540} y={1800} s={150} pose="crouch" p={0.6} t={t} hold="flashlight" beam={1} />
  </Svg>;
};
