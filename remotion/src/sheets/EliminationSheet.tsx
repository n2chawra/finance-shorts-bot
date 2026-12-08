/**
 * A test reel for the elimination pieces (src/flat/eliminate.tsx), 1920 × 1080 (a long video), 360 frames: Europe framed
 * close, every country in play; round 1 (frame 40) its landlocked countries crack and drop off the map, round 2 (frame
 * 150) a sample rule takes most of the rest; the counter rolls with each round; from 250 the camera moves onto the two
 * survivors and their plates pop in. The rounds and the counts are made here by code from sample lists, standing in
 * for a beat's params (`field`, `rounds`, the counter's figures). Not part of any video.
 *   npx remotion still src/index.ts EliminationSheet out.png --frame=70   (also 130, 185, 290, 350)
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Eliminate, RoundSign, SurvivorBoard, SurvivorPlate, fitView, lerpView, type ElimRound } from "../flat/eliminate";
import { WorldMap } from "../flat/map";
import { FrameSize } from "../flat/kit";
import { LongCaptionBand } from "./longBand";

const W = 1920, H = 1080;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const FIELD = ["Norway", "France", "Sweden", "Belarus", "Ukraine", "Poland", "Austria", "Hungary", "Moldova", "Romania", "Lithuania", "Latvia",
  "Estonia", "Germany", "Bulgaria", "Greece", "Albania", "Croatia", "Switzerland", "Luxembourg", "Belgium", "Netherlands", "Portugal", "Spain",
  "Ireland", "Italy", "Denmark", "United Kingdom", "Iceland", "Slovenia", "Finland", "Slovakia", "Czechia", "Bosnia and Herz.", "Macedonia",
  "Serbia", "Montenegro", "Kosovo"];
const LANDLOCKED = ["Austria", "Switzerland", "Czechia", "Slovakia", "Hungary", "Serbia", "Macedonia", "Belarus", "Moldova", "Luxembourg", "Kosovo"];
const LAST = ["Norway", "Iceland"];
const ROUNDS: ElimRound[] = [
  { at: 40, out: LANDLOCKED, dur: 40 },
  { at: 150, out: FIELD.filter((n) => !LANDLOCKED.includes(n) && !LAST.includes(n)), dur: 60, order: "south" },
];
// the counter's figures, counted by code from the lists (a video's come from params.fig)
const STEPS = [
  { at: 0, value: String(FIELD.length) },
  { at: 80, value: String(FIELD.length - LANDLOCKED.length) },
  { at: 215, value: String(LAST.length) },
];
const EUROPE = { center: [12, 54] as [number, number], scale: 1350 };

export const EliminationSheet: React.FC = () => {
  const f = useCurrentFrame();
  const view = lerpView(EUROPE, fitView(LAST, W, H, { kind: "flat", pad: 200 }), k(f, 250, 300));
  const r2 = f >= 140;
  return (
    <FrameSize w={W} h={H}>
      <AbsoluteFill style={{ background: "#8ec5e0" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <WorldMap w={W} h={H} kind="flat" center={view.center} scale={view.scale} political={0.35} detail="50m">
            <Eliminate field={FIELD} rounds={ROUNDS} detail="50m" hi={f > 300 ? LAST : []} hit={f > 120 ? 128 : undefined} />
            <SurvivorPlate name="Norway" k={k(f, 305, 318)} dy={-170} />
            <SurvivorPlate name="Iceland" k={k(f, 315, 328)} dy={-140} />
          </WorldMap>
          {f < 245 ? (
            <RoundSign x={60} y={50} round={r2 ? "Round 2" : "Round 1"} rule={r2 ? "Sample rule here" : "Has a coastline"}
              k={r2 ? k(f, 140, 152) : k(f, 4, 18)} hit={r2 ? 160 : 30} out={r2 ? 230 : 132} color={r2 ? "#3a7fd5" : "#d8323c"} />
          ) : null}
          <SurvivorBoard x={1500} y={40} w={360} h={190} label="COUNTRIES LEFT" steps={STEPS} k={k(f, 8, 22)} />
          <LongCaptionBand w={W} h={H} />
        </svg>
      </AbsoluteFill>
    </FrameSize>
  );
};
