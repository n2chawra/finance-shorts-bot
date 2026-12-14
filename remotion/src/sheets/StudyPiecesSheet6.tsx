/**
 * A test sheet for the 2026-12-14 study-rule piece `MapToGround` (flat/studied2.tsx), 1920×1080 over 90 frames: the
 * world map framed on Iceland, then from frame 20 the camera tilts down off the map into a harbour at eye level (a
 * quay, a boat, two characters) over 24 frames, and back to the map from frame 70. For checking the piece in stills;
 * not part of any video. The words here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { MapToGround } from "../flat/studied2";
import { WorldMap } from "../flat/map";
import { Char } from "../flat/cast";
import { INK } from "../flat/kit";

const Harbour: React.FC = () => (
  <g>
    <rect x={0} y={700} width={1920} height={380} fill="#3d8fc4" />
    <rect x={0} y={640} width={1100} height={80} fill="#8a6a45" stroke={INK} strokeWidth={6} />
    <path d="M1250 720 L1750 720 L1680 820 L1320 820 Z" fill="#e0352b" stroke={INK} strokeWidth={6} />
    <rect x={1440} y={560} width={14} height={160} fill={INK} />
    <path d="M1454 570 L1620 700 L1454 700 Z" fill="#fff8e6" stroke={INK} strokeWidth={5} />
    <Char x={520} y={650} s={150} talk={0.5} />
    <Char x={760} y={650} s={150} top="#f2a33a" armR={[150, 30]} />
  </g>
);

export const StudyPiecesSheet6: React.FC = () => (
  <AbsoluteFill style={{ background: "#1d3a52" }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <MapToGround start={20} back={70} w={1920} h={1080}
        map={<WorldMap w={1920} h={1080} fit={["Iceland", "Norway"]} pad={120} kind="flat" />}
        scene={<Harbour />} />
    </svg>
  </AbsoluteFill>
);
