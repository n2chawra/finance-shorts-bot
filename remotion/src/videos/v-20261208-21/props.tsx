// Shared bits for v-20261208-21 (the 737 MAX 10's shrinking landing gear): backdrops, timing, the overlay (honesty
// tag and source line) and the hook's framing, which the loop returns to. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine } from "../../flat/kit";
import { cue, type V3 } from "../../three/index";

export const DUSK = { top: "#3b2a3a", bottom: "#0b0810", glow: "rgba(255,170,120,0.18)" };
export const SKY = { top: "#2d4a7a", bottom: "#d98c5a", glow: "rgba(255,190,130,0.2)" };
export const UNDER = { top: "#1a2a44", bottom: "#05070c", glow: "rgba(69,212,255,0.12)" };
export const FOG = { color: "#120c14", near: 20, far: 70 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

export const HOOK_LOOK: V3 = [-1.2, 1.0, 0];
export const HOOK_DIR: V3 = [-0.45, 0.32, 0.83];
export const HOOK_D = 12;

/** the overlay: the illustration tag when the beat asks for it, and the source line on the beat that shows it */
export const Over: React.FC<{ p: SceneProps }> = ({ p }) => {
  const tag = (p.beat.params as { tag?: string }).tag;
  return (
    <>
      {tag && (
        <div style={{ position: "absolute", right: 170, top: 300, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.62)",
          border: "2px solid rgba(255,255,255,0.4)", fontFamily: "Poppins", fontSize: 46, fontWeight: 600, letterSpacing: 2, color: "#e3e8f3" }}>
          ILLUSTRATION
        </div>
      )}
      <SourceLine p={p} />
    </>
  );
};
export default Over;
