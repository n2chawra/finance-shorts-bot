/**
 * A test sheet for the turning globe's horizon (`WorldMap kind="globe"`) and the street-level rising water (`RisingWater`),
 * 1080×1920 over 120 frames: the Earth hanging in space turning under its graticule (a pin on the far side hides), then a street of houses with the
 * water climbing up it. For checking the pieces in stills; not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Graticule, MapPin, WorldMap } from "../flat/map";
import { RisingWater } from "../flat/water";

export const WaterSheet: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0c1230" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform="translate(0 -380)">
        <WorldMap w={1080} h={1920} kind="globe" look="vintage" political={0.3} lon0={-40 + t * 1.5} center={[0, 20]} scale={430}>
          <Graticule step={20} color="#e8f8ff" width={2} equator={1} />
          <MapPin at={[-74, 40.7]} k={1} color="#ffd84a" r={24} />
        </WorldMap>
        </g>
        <RisingWater x={60} y={1080} w={960} h={700} k={Math.min(1, t / 110)} t={t} />
      </svg>
    </AbsoluteFill>
  );
};
