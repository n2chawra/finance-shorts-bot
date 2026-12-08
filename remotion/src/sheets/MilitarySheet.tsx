/**
 * A test reel for the military-geography pieces (src/flat/military.tsx), 1080×1920: frames 0-120 the Indian Ocean with a
 * base on Diego Garcia, a no-fly zone and a fleet of three ships sailing from the Gulf of Aden toward
 * India; 120-240 an alternate-history front sweeping east across Europe. Sample positions only. Not part of any video.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Base, Fleet, Front, NoFlyZone } from "../flat/military";
import { WorldMap } from "../flat/map";

const W = 1080, H = 1920;
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const MilitarySheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#8ec5e0" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {f < 120 ? (
          <WorldMap w={W} h={H} kind="flat" center={[66, 6]} scale={1500} political={0.5}>
            <NoFlyZone center={[58.5, 21]} km={300} k={k(f, 10, 40)} hit={70} label="NO-FLY ZONE" />
            <Fleet via={[[47, 12.5], [55, 12], [62, 9], [70, 6.5], [77, 5.2]]} k={k(f, 20, 110)} ships={3} label="FLEET" />
            <Base at={[72.4, -7.3]} k={k(f, 5, 25)} hit={90} label="DIEGO GARCIA" flag="United Kingdom" />
          </WorldMap>
        ) : (
          <WorldMap w={W} h={H} kind="flat" center={[15, 50]} scale={1500} political={0.6} look="vintage">
            <Front from={[[2, 54], [4, 50.5], [6, 47.5], [7, 44]]} to={[[16, 54.5], [15, 51], [14, 47.5], [13.5, 45.5]]} k={k(f, 130, 225)} color="#3a7fd5" hit={232} />
          </WorldMap>
        )}
      </svg>
    </AbsoluteFill>
  );
};
