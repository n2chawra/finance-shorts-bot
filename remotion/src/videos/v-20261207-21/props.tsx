// Shared bits for v-20261207-21 (the GoldenPass Express gauge change): backdrops, timing, the overlay (honesty tag
// and source line) and the stations' set dressing. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine } from "../../flat/kit";
import { AlpHills, cue, LampPost } from "../../three/index";

export const DUSK = { top: "#2a2440", bottom: "#07080f", glow: "rgba(255,170,110,0.14)" };
export const SHED = { top: "#141a26", bottom: "#040509", glow: "rgba(255,178,62,0.12)" };
export const STEEL = { top: "#0d1828", bottom: "#03050a", glow: "rgba(69,212,255,0.14)" };
export const FOG = { color: "#07080f", near: 18, far: 60 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** the overlay: the illustration tag when the beat asks for it, and the source line on the beat that shows it */
export const Over: React.FC<{ p: SceneProps }> = ({ p }) => {
  const tag = (p.beat.params as { tag?: string }).tag;
  return (
    <>
      {tag && (
        <div style={{ position: "absolute", right: 170, top: 250, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.62)",
          border: "2px solid rgba(255,255,255,0.4)", fontFamily: "Poppins", fontSize: 46, fontWeight: 600, letterSpacing: 2, color: "#e3e8f3" }}>
          ILLUSTRATION
        </div>
      )}
      <SourceLine p={p} />
    </>
  );
};

/** lamps along a platform and the mountains behind the station */
export const StationDressing: React.FC<{ x0?: number }> = ({ x0 = -20 }) => (
  <group>
    <AlpHills />
    {Array.from({ length: 7 }, (_, i) => (
      <LampPost key={i} position={[x0 + i * 7, 0, -6.4]} />
    ))}
  </group>
);

import { glow, type V3 } from "../../three/index";
/** a glowing arrow from `a` to `b` (a shaft and a cone head), shown by k 0..1 */
export const Arrow: React.FC<{ a: V3; b: V3; color: string; k?: number; r?: number }> = ({ a, b, color, k = 1, r = 0.06 }) => {
  if (k <= 0.03) return null;
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(d[0], d[1], d[2]) || 1;
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // orient +y along d
  const yaw = Math.atan2(d[0], d[2]);
  const pitch = Math.acos(Math.max(-1, Math.min(1, d[1] / len)));
  const mat = glow(color, Math.round(Math.min(1, k) * 10) / 10);
  return (
    <group position={mid} rotation={[0, yaw, 0]}>
      <group rotation={[pitch, 0, 0]}>
        <mesh material={mat} position={[0, -r * 2, 0]}>
          <cylinderGeometry args={[r, r, len - r * 4, 12]} />
        </mesh>
        <mesh material={mat} position={[0, len / 2 - r * 2, 0]}>
          <coneGeometry args={[r * 2.4, r * 5, 16]} />
        </mesh>
      </group>
    </group>
  );
};

export default Over;
