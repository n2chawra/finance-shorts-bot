// Shared bits for v-20261206-22 (Mazda's rotary engine): backdrops, timing helpers and the rotor schedule that follows
// one face from the intake round to the exhaust across the beats. Geometry only: no figures here.
import { Easing } from "remotion";
import { cue, type V3 } from "../../three/index";

export const NIGHT = { top: "#0f1622", bottom: "#030508", glow: "rgba(60,140,255,0.10)" };
export const BLUE = { top: "#0c1a2c", bottom: "#03060b", glow: "rgba(58,160,255,0.16)" };
export const EMBER = { top: "#24120a", bottom: "#070302", glow: "rgba(255,122,26,0.16)" };
export const ASH = { top: "#1a1b1f", bottom: "#050506", glow: "rgba(160,165,175,0.10)" };
export const DAWN = { top: "#3b2a3a", bottom: "#0b0810", glow: "rgba(255,170,120,0.16)" };
export const FOG = { color: "#05070b", near: 14, far: 40 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** rotor angle θ for which face 0's chamber centre sits at angle c (faceAngle = θ + π/3) */
export const thetaFor = (c: number) => c - Math.PI / 3;
/** the stroke milestones of face 0's chamber centre: bottom (exhaust end / intake start), right (full), top (spark), left, bottom */
export const C_BOTTOM = -Math.PI / 2;
export const C_RIGHT = 0;
export const C_TOP = Math.PI / 2 - 0.08;
export const C_LEFT = Math.PI;
export const C_DOWN = (3 * Math.PI) / 2;

export const FACE: V3 = [0, 0, 0];
export const FRONT: V3 = [0.12, 0.1, 0.99];
/** look a little below the subject so it sits above the captions */
export const LOOK: V3 = [0, -0.45, 0];
export default LOOK;

import React from "react";
import { glow } from "../../three/index";
/** a stream of glowing round puffs from `a` to `b`, drifting with the frame (intake mist, exhaust smoke) */
export const Stream: React.FC<{ a: V3; b: V3; f: number; color: string; k?: number; n?: number; r?: number; speed?: number }> = ({ a, b, f, color, k = 1, n = 18, r = 0.06, speed = 0.03 }) => {
  if (k <= 0.05) return null;
  const mat = glow(color, Math.round(Math.min(1, k) * 10) / 10);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (i / n + f * speed) % 1;
        const w = 0.08 * Math.sin(i * 1.7 + f * 0.1);
        return (
          <mesh key={i} position={[a[0] + (b[0] - a[0]) * u + w, a[1] + (b[1] - a[1]) * u - w, a[2] + (b[2] - a[2]) * u]} material={mat}>
            <sphereGeometry args={[r * (0.7 + 0.3 * Math.sin(i)), 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};
