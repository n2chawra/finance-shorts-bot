/**
 * A test reel for the flag pieces (src/flat/flagplay.tsx), 1080×1920, 180 frames: 0-90 Indonesia and Monaco side by
 * side, their difference ringed; 90-180 continent winners pinned on a close map of Asia and Europe with badges (sample
 * values). Not part of any video.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ContinentPodium, FlagPair } from "../flat/flagplay";
import { WorldMap } from "../flat/map";

const W = 1080, H = 1920;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const FlagPlaySheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: f < 90 ? "#2d5f86" : "#5f9fae" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < 90 ? (
          <FlagPair a="Indonesia" b="Monaco" y={220} k={k(f, 4, 30)} diffs={[{ x: 0.5, y: 0.5, r: 0.12, at: 50 }]} hit={75} />
        ) : (
          <WorldMap w={W} h={H} kind="flat" center={[62, 48]} scale={700} look="vintage" political={0.4}>
            <ContinentPodium hi={0} winners={[
              { name: "Russia", badge: "EUROPE", text: "SAMPLE", at: 100 },
              { name: "China", badge: "ASIA", text: "SAMPLE", at: 130, dy: 60, dx: 60 },
            ]} />
          </WorldMap>
        )}
      </svg>
    </AbsoluteFill>
  );
};
