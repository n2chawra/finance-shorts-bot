/**
 * A test sheet for `MechanismMacro` (flat/mechanism.tsx, study rule mechanical-cutaway-explain), 1080×1920 over 90
 * frames: the switch's insides in macro, the arm clicking down from frame 30 to 60. For checking the piece in stills;
 * not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MechanismMacro } from "../flat/mechanism";

export const MechanismSheet: React.FC = () => {
  const t = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#141824" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <MechanismMacro x={540} y={820} s={0.9} click={Math.min(1, Math.max(0, (t - 30) / 30))} />
      </svg>
    </AbsoluteFill>
  );
};
