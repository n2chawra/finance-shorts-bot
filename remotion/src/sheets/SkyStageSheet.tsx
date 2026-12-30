/**
 * A test sheet for the flight sky (three/sky/SkyStage.tsx, 2026-12-30, Why Planes Do That): 1080×1920, four rows,
 * the `Tomcat` in each preset (golden, highAltitude, dusk, overcast), flying along −x with the clouds streaming back.
 * Not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DayStage, ShotCamera, type V3 } from "../three/daylight/stage";
import { SKY, SkyStage, type SkyPreset } from "../three/sky/SkyStage";
import { Tomcat } from "../three/Tomcat";

const cam = (pos: V3, look: V3, fov = 36) => [{ from: 0, to: 400, pos: [pos, pos] as [V3, V3], look: [look, look] as [V3, V3], fov: [fov, fov] as [number, number] }];
const ROWS: [SkyPreset, V3, V3][] = [
  ["golden", [14, 3, 30], [0, 0, 0]],
  ["highAltitude", [18, 8, 26], [0, -1, 0]],
  ["dusk", [-10, 2, 30], [0, 1, 0]],
  ["overcast", [16, -3, 28], [0, 1.5, 0]],
];

export const SkyStageSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#16202c" }}>
      {ROWS.map(([preset, pos, look], i) => (
        <AbsoluteFill key={preset} style={{ top: i * 480, height: 480 }}>
          <DayStage size={[1080, 480]} shadowBox={14} fog={{ near: 150, far: 900 }} fogColor={SKY[preset].fog} sun={SKY[preset].sun} quality="fast" ao={0}>
            <ShotCamera frame={f} shots={cam(pos, look)} />
            <SkyStage preset={preset} f={f} />
            <Tomcat f={f} sweep={40} gear={0} />
          </DayStage>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
