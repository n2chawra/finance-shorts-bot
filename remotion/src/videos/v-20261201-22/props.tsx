// Shared bits for v-20261201-22 (TAT-8, the first fibre cable across an ocean): the sea backdrop and fog, an eased
// 0..1 cue, marine flecks drifting in the water.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, rnd } from "../../three/index";

export const SEA_BACK = { top: "#0a2a40", bottom: "#020a12", glow: "rgba(90,170,255,0.10)" };
export const SEA_FOG = { color: "#041726", near: 4, far: 18 };
export const DARK_BACK = { top: "#10152a", bottom: "#030409", glow: "rgba(255,80,110,0.08)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** Pale flecks drifting down through the water (a function of the frame). */
export const Flecks: React.FC<{ f: number; n?: number; seed?: string; color?: string; box?: [number, number, number]; at?: [number, number, number] }> = ({ f, n = 1000, seed = "fl", color = "#9fc4d8", box = [18, 7, 12], at = [2, 3.5, -1] }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const x = at[0] + (rnd(seed, i) - 0.5) * box[0] + ((f * 0.006 * (0.5 + rnd(seed, i + 9000))) % 2);
      const y = at[1] + box[1] / 2 - ((rnd(seed, i + 3000) * box[1] + f * 0.004) % box[1]);
      const z = at[2] + (rnd(seed, i + 6000) - 0.5) * box[2];
      return (
        <mesh key={i} position={[x, y, z]} material={glow(color, i % 3 === 0 ? 0.6 : 0.35)}>
          <sphereGeometry args={[i % 7 === 0 ? 0.035 : 0.022, 5, 4]} />
        </mesh>
      );
    })}
  </group>
);

/** A source pill at the top of the frame (the "Data: <source> · <month>" line for the figure on screen). */
export const SourcePill: React.FC<{ text: string; top?: number; o?: number }> = ({ text, top = 190, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: o }}>
    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#fff", background: "rgba(10,12,24,0.62)", padding: "6px 22px", borderRadius: 28 }}>{text}</div>
  </div>
);

/** The shared look of this video (the default export the code check asks of a props file). */
export default { SEA_BACK, SEA_FOG, DARK_BACK };
