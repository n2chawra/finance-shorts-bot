/**
 * A test sheet for the 2026-12-10 study-rule pieces (flat/studied.tsx), 1080×1920 over 60 frames: India's map with
 * Kerala filling red from frame 4 (`RegionFill`), a magnifying glass opening on Goa from frame 20 (`Magnifier`), a
 * share badge from frame 8 (`ShareBadge`), a year flying in from frame 2 (`DateFlyIn`), an icon popping on frame 6
 * (`IconPop`) and a knife cutting across from frame 14 (`ActionObject`). For checking the pieces in stills; not part
 * of any video. The words and figures here are sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { IndiaMap } from "../flat/india";
import { ActionObject, DateFlyIn, IconPop, Magnifier, RegionFill, ShareBadge } from "../flat/studied";

export const StudyPiecesSheet2: React.FC = () => (
  <AbsoluteFill style={{ background: "#9fd3e8" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Magnifier focus={[300, 1180]} lens={[760, 1250]} r={220} zoom={1.8} start={20}>
        <IndiaMap w={1080} h={1920} focus={["India"]} pad={120}>
          <RegionFill state="Kerala" start={4} color="#e8453c" />
        </IndiaMap>
      </Magnifier>
      <ShareBadge at={[560, 800]} to={[820, 640]} text="37%" label="land" start={8} />
      <DateFlyIn text="1956" sub="States" start={2} y={300} />
      <IconPop x={220} y={560} start={6}>
        <circle r={60} fill="#ffd84a" stroke="#1d1a2b" strokeWidth={8} />
      </IconPop>
      <ActionObject kind="knife" path={[[160, 980], [560, 900], [900, 1000]]} start={14} dur={24} />
      <ActionObject kind="rifle" path={[[120, 1500], [500, 1400], [900, 1460]]} start={14} dur={24} size={0.8} />
    </svg>
  </AbsoluteFill>
);
