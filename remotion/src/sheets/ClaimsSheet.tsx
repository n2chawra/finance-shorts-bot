/**
 * A test reel for the claim pieces (src/flat/claims.tsx), 1080×1920: frames 0-90 Aksai Chin, framed tight, with
 * India's and China's claims hatched over each other (Natural Earth's disputed areas, data/disputed.json); 90-180 the
 * Kuril Islands claimed by Japan, held by Russia; 180-270 a sea claim drawn from a [lon, lat] ring and a claimed line
 * (sample shapes standing in for the script's data). Not part of any video.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ClaimZone } from "../flat/claims";
import { MapLabel, WorldMap } from "../flat/map";

const W = 1080, H = 1920;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const ClaimsSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#8ec5e0" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < 90 ? (
          <WorldMap w={W} h={H} kind="flat" center={[79.2, 35]} scale={9000} political={0.5} only={["India", "China", "Nepal", "Bhutan", "Pakistan", "Bangladesh", "Myanmar", "Afghanistan", "Tajikistan", "Kyrgyzstan"]} detail="50m">
            <ClaimZone area="Aksai Chin" k={k(f, 5, 60)} hit={80} claims={[{ party: "India", color: "#f08a2c" }, { party: "China", color: "#d8323c" }]} />
            <MapLabel at={[77, 33.2]} text="LADAKH" k={1} size={56} />
            <MapLabel at={[81.5, 36.6]} text="XINJIANG" k={1} size={56} />
          </WorldMap>
        ) : f < 180 ? (
          <WorldMap w={W} h={H} kind="flat" center={[146, 44]} scale={6000} political={0.5} detail="50m" only={["Japan", "Russia"]}>
            <ClaimZone area="Kuril Is." k={k(f, 95, 160)} hi={f > 165 ? 1 : undefined} claims={[{ party: "Russia", label: "HELD BY RUSSIA", color: "#3a7fd5" }, { party: "Japan", color: "#e8453c" }]} />
            <MapLabel at={[142.5, 43.2]} text="HOKKAIDO" k={1} size={46} />
          </WorldMap>
        ) : (
          <WorldMap w={W} h={H} kind="flat" center={[114, 12]} scale={2300} political={0.5} detail="50m"
            only={["China", "Vietnam", "Philippines", "Malaysia", "Brunei", "Indonesia", "Taiwan", "Laos", "Cambodia", "Thailand"]}>
            <ClaimZone k={k(f, 185, 250)} claims={[
              { party: "Country A", color: "#d8323c", poly: [[109, 18], [117, 21], [119, 15], [117, 8], [113, 4], [110, 7], [108.5, 12]] },
              { party: "Country B", color: "#3a7fd5", line: [[109.6, 21], [110.5, 16], [111.5, 11.5], [110.8, 7.5]] },
            ]} />
          </WorldMap>
        )}
      </svg>
    </AbsoluteFill>
  );
};
