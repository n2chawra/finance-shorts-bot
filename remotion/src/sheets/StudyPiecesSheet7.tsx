/**
 * A test sheet for the 2026-12-17 study-rule piece `CountUpBig` (flat/countup.tsx), 1080×1920 over 60 frames: the
 * United States on the world map, and above it a coastline figure counting up from frame 6 and landing on frame 30
 * (the spoken word), with its label. For checking the piece in stills; not part of any video. The words and the
 * figure here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { CountUpBig } from "../flat/countup";
import { WorldMap } from "../flat/map";

export const StudyPiecesSheet7: React.FC = () => (
  <AbsoluteFill style={{ background: "#1d3a52" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <svg x={0} y={700} width={1080} height={800}>
        <WorldMap w={1080} h={800} fit={["United States of America"]} pad={60} kind="flat" />
      </svg>
      <CountUpBig x={540} y={460} fig="19,924 km" start={6} land={30} label="of coastline" />
    </svg>
  </AbsoluteFill>
);
