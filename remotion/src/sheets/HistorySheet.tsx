/**
 * A test reel for the map-history pieces (src/flat/history.tsx), 1920 × 1080 (a long video), 300 frames: 0-150
 * Czechoslovakia painted in as one state from today's Czechia and Slovakia, a split line cut along their border, then
 * the two halves taking their own colours and easing apart; 150-300 a sample state made of a modern country plus a
 * ring it held and minus a ring it had not won, then its border moving west across that land, with a year pill. The
 * rings, lines and words stand in for a beat's params (the director's rings from the script's sources). Not part of any video.
 *   npx remotion still src/index.ts HistorySheet out.png --frame=30   (also 90, 140, 215, 290)
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BorderShift, Realm, SplitLine } from "../flat/history";
import { MapLabel, WorldMap } from "../flat/map";
import { FrameSize } from "../flat/kit";
import { LongCaptionBand } from "./longBand";

const W = 1920, H = 1080;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// roughly the Czech-Slovak border, west to east (a video's comes from params)
const CZ_SK: [number, number][] = [[16.9, 48.62], [17.2, 48.87], [17.55, 48.95], [17.9, 49.05], [18.15, 49.3], [18.55, 49.5], [18.85, 49.52]];
// sample rings: land a state held, land it had not yet won
const HELD: [number, number][] = [[23.5, 54.2], [26.5, 54.6], [27.5, 52.4], [24.2, 51.6], [23.6, 52.6]];
const NOT_YET: [number, number][] = [[14.1, 53.9], [16.6, 54.3], [17.3, 52.7], [15.6, 51.3], [14.6, 51.0], [14.2, 52.5]];

export const HistorySheet: React.FC = () => {
  const f = useCurrentFrame();
  const split = k(f, 105, 125);
  return (
    <FrameSize w={W} h={H}>
      <AbsoluteFill style={{ background: "#5f9fae" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          {f < 150 ? (
            <WorldMap w={W} h={H} kind="flat" center={[17.6, 49.2]} scale={9500} look="vintage" political={0.4} detail="50m"
              only={["Czechia", "Slovakia", "Germany", "Poland", "Austria", "Hungary", "Ukraine", "Slovenia", "Croatia"]}>
              {f < 105 ? (
                <Realm names={["Czechia", "Slovakia"]} fill="#c0392b" k={k(f, 5, 45)} from={[14.4, 50.1]} label="CZECHOSLOVAKIA" labelAt={[17.4, 49.55]} labelSize={64} hit={100} />
              ) : (
                <g>
                  <Realm names={["Czechia"]} fill="#c0392b" shift={[-26 * split, -10 * split]} label="CZECHIA" labelSize={60} />
                  <Realm names={["Slovakia"]} fill="#3a7fd5" k={1} shift={[26 * split, 10 * split]} label="SLOVAKIA" labelSize={60} />
                </g>
              )}
              <SplitLine via={CZ_SK} k={k(f, 62, 98)} land={["Czechia", "Slovakia"]} out={130} />
            </WorldMap>
          ) : (
            <WorldMap w={W} h={H} kind="flat" center={[21, 52.3]} scale={4200} look="vintage" political={0.4} detail="50m">
              <Realm names={["Poland"]} add={[HELD]} cut={[NOT_YET]} fill="#8e44ad" k={k(f, 152, 185)} label="SAMPLE STATE" labelAt={[20.6, 52.2]} />
              <BorderShift from={[[16.8, 54.4], [17.2, 52.7], [16.0, 51.1]]} to={[[14.3, 54.2], [14.6, 52.6], [14.9, 51.0]]} k={k(f, 200, 270)} color="#8e44ad"
                land={["Poland", "Germany", "Czechia"]} label="SAMPLE YEAR" labelAt={[16.4, 53.6]} />
              <MapLabel at={[10.4, 50.9]} text="GERMANY" k={1} size={52} />
            </WorldMap>
          )}
          <LongCaptionBand w={W} h={H} />
        </svg>
      </AbsoluteFill>
    </FrameSize>
  );
};
