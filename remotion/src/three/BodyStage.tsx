// BodyStage (2026-12-27, Body Opened Up): the room a body part stands in. The first videos stood in near-black blue and
// the parts sank into it; the body videos people watch in the millions stand on a bright, soft, plain colour.
//
//   `BodyStage`       a soft bright backdrop (`tone`), a big soft key, a warm fill and a cool rim. One tone per video.
//   `OrganTurntable`  the approval sheet for an organ (generator/models.py): whole from four sides (frames 0-3), then two
//                     close-ups (4-5), in the same light the video uses.
import React from "react";
import { Freeze, useCurrentFrame } from "remotion";
import { Camera3D } from "./Camera3D";
import type { V3 } from "./core";
import { Stage3D } from "./Stage3D";

/** Mid-bright on purpose: bright enough to feel open, dark enough that wet highlights and the glass figure still show. */
export const BODY_TONES = {
  rose: { top: "#eba9b0", bottom: "#93506f", glow: "rgba(255,232,226,0.45)", rim: "#ffe3ea" },
  teal: { top: "#93d0cc", bottom: "#33728a", glow: "rgba(232,255,250,0.42)", rim: "#d9fff8" },
  amber: { top: "#f3c794", bottom: "#a85f49", glow: "rgba(255,244,220,0.45)", rim: "#fff0d6" },
  sky: { top: "#a5c9ee", bottom: "#4a69a8", glow: "rgba(236,246,255,0.45)", rim: "#e4f2ff" },
} as const;
export type BodyTone = keyof typeof BODY_TONES;

export type BodyStageProps = {
  /** the beat's frame (the scene is frozen on it) */
  f: number;
  tone?: BodyTone;
  children: React.ReactNode;
  overlay?: React.ReactNode;
  /** the rough size of what is shown, in scene units (a cut artery 8, a heart 1, a chest 0.4): places the fill light */
  size?: number;
  /** where it stands */
  at?: V3;
  dof?: number;
  light?: number;
};
export const BodyStage: React.FC<BodyStageProps> = ({ f, tone = "rose", children, overlay, size = 1, at = [0, 0, 0], dof = 0.3, light = 0.85 }) => {
  const t = BODY_TONES[tone];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: t.top, bottom: t.bottom, glow: t.glow }} floor={false} bloom={0.22} threshold={0.98} dof={dof} blur={0.5} vignette={0.22}
        light={light} rim={t.rim} keyFrom={[2.4, 4, 4.5]} shadowBox={Math.max(1, size * 1.5)} overlay={overlay}>
        <hemisphereLight args={["#ffffff", t.bottom, 0.55]} />
        <pointLight position={[at[0] - 0.9 * size, at[1] - 0.35 * size, at[2] + 1.2 * size]} intensity={0.9 * size * size} distance={6 * size} color="#ffd9c4" />
        {children}
      </Stage3D>
    </Freeze>
  );
};

const FROM: V3[] = [[0.75, 0.3, 0.85], [0, 0.08, 1], [-0.75, 0.38, -0.8], [0.3, 1.1, 0.6]];
const FOV = 32;
type Close = { look: V3; from: V3 };
/** `size`: width, height and depth of the organ around its centre `at`; `close`: two close-ups, where the camera looks and stands. */
export const OrganTurntable: React.FC<{ size: V3; at?: V3; close: [Close, Close]; tone?: BodyTone; children: React.ReactNode }> = ({ size, at = [0, 0, 0], close, tone = "rose", children }) => {
  const f = useCurrentFrame();
  const r = Math.hypot(...size) / 2;
  const dir = FROM[f];
  let pos: V3, look: V3;
  if (dir) {
    const d = (r * 1.08) / Math.sin((FOV * Math.PI) / 360) / Math.hypot(...dir);
    pos = [at[0] + dir[0] * d, at[1] + dir[1] * d, at[2] + dir[2] * d];
    look = at;
  } else {
    const c = close[f - FROM.length] ?? close[0];
    pos = c.from;
    look = c.look;
  }
  return (
    <BodyStage f={f} tone={tone} size={r * 2} at={at} dof={0}>
      <Camera3D keys={[{ f: 0, pos, look, fov: FOV }]} drift={0} blur={0} />
      {children}
    </BodyStage>
  );
};
