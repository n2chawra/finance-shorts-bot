// The disasters channel's honesty tag over a 3D shot (DOM; pass it in the stage's `overlay`): the
// channel's own wording (channel.json look.honestyTags), typewriter mono, top left, a dim plate with
// a red tick (red is the failure colour, so the tag reads as part of the investigation, not a logo).
// Quiet fine print (owner 2026-12-10): drawn at 65% of `size`, a see-through plate, softened ink, and
// data-probe="skip" (a legal line, like a credit, not text to read). A reconstruction tag shows for the
// first `hold` seconds after `at` (default 2.5) and fades unless `until` is given; `hold={0}` keeps it up.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import "../../doc/fonts";

/** The channel's tags, verbatim from channels/disasters-and-engineering-failures-expla/channel.json. */
export const HONESTY_TAGS = {
  reconstruction: "3D reconstruction · not actual footage",
  asReported: "as reported",
  principle: "general principle",
  paused: "time paused",
  speed2: "2× speed",
} as const;
export type HonestyKind = keyof typeof HONESTY_TAGS;

const MONO = "'Courier Prime', 'Courier New', monospace";
/** drawn size ÷ the `size` prop (was 1: 28–32 px tags across the top of every frame) */
const QUIET = 0.65;

export const HonestyTag: React.FC<{ kind?: HonestyKind; text?: string; at?: number; until?: number; top?: number; left?: number; size?: number; hold?: number }> = ({
  kind = "reconstruction", text, at = 0, until, top = 168, left = 48, size = 28, hold = 2.5,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const label = text ?? HONESTY_TAGS[kind];
  const recon = kind === "reconstruction" || /not actual footage/i.test(label);
  const end = until ?? (recon && hold > 0 ? Math.max(at, 0) + hold * fps : undefined);
  const o = interpolate(frame, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    * (end === undefined ? 1 : interpolate(frame, [end, end + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  if (o <= 0) return null;
  const s = size * QUIET;
  return (
    <div data-probe="skip" style={{ position: "absolute", top, left, opacity: o * 0.85, display: "flex", alignItems: "center", gap: 8, padding: "5px 11px 5px 8px",
      background: "rgba(6,8,12,0.34)", borderRadius: 3, fontFamily: MONO, fontWeight: 700, fontSize: s, letterSpacing: 0.4, color: "rgba(232,236,242,0.78)", whiteSpace: "nowrap" }}>
      <div style={{ width: 3, height: s * 0.95, background: "rgba(255,59,48,0.8)", borderRadius: 1 }} />
      {label}
    </div>
  );
};
