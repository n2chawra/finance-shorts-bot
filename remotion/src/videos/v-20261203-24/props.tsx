// Shared bits for v-20261203-24 (Tesla's bigger cell): the studio backdrops, an eased 0..1 cue, charge dots that
// run along an unrolled strip to its end (one tab) or straight up to its edge (tabless), and the source pill.
import React from "react";
import { Easing } from "remotion";
import { cue, Dots3D, glow, mat, rnd, TECH } from "../../three/index";
import type { V3 } from "../../three/index";

export const STUDIO = { top: "#1a1f33", bottom: "#05060c", glow: "rgba(80,200,255,0.10)" };
export const WARM = { top: "#2a1a14", bottom: "#070405", glow: "rgba(255,120,60,0.12)" };
export const FOG = { color: "#06070e", near: 9, far: 28 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** Charge dots on a strip lying along +x from x0 to x0 + len, `h` tall at height y0, on the plane z: running toward
 * the far end at `speed` (mode "tab"), or each rising straight up to the top edge (mode "edge"). */
export function stripDots(f: number, n: number, x0: number, len: number, y0: number, h: number, z: number, mode: "tab" | "edge", speed: number, seed = "d"): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const u = rnd(seed, i), v = rnd(seed, i + 500);
    if (mode === "tab") {
      const x = x0 + ((u * len + f * speed) % len);
      // dots near the far end squeeze up toward the tab at the top
      const near = Math.max(0, (x - (x0 + len * 0.85)) / (len * 0.15));
      return [x, y0 + h * (0.1 + 0.8 * v) * (1 - near) + h * near, z];
    }
    const y = y0 + ((v * h + f * speed) % h);
    return [x0 + u * len, y, z];
  });
}

/** A source pill (the "Data: <source> · <month>" line for the figure on screen). */
export const SourcePill: React.FC<{ text: string; top?: number; o?: number }> = ({ text, top = 1290, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: o }}>
    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#fff", background: "rgba(10,12,24,0.62)", padding: "6px 22px", borderRadius: 28 }}>{text}</div>
  </div>
);

/** Fine grid lines over a w × d top at height y (a bench, the floor), centred on (x, z). */
export const GridTop: React.FC<{ w: number; d: number; y: number; x?: number; z?: number; step?: number; color?: string }> = ({ w, d, y, x = 0, z = 0, step = 0.25, color = "#7d8899" }) => (
  <group position={[x, y, z]}>
    {Array.from({ length: Math.floor(w / step) + 1 }, (_, i) => (
      <mesh key={`a${i}`} position={[-w / 2 + i * step, 0, 0]} rotation-x={-Math.PI / 2} material={mat("clay", color)}><planeGeometry args={[0.012, d]} /></mesh>
    ))}
    {Array.from({ length: Math.floor(d / step) + 1 }, (_, i) => (
      <mesh key={`b${i}`} position={[0, 0, -d / 2 + i * step]} rotation-x={-Math.PI / 2} material={mat("clay", color)}><planeGeometry args={[w, 0.012]} /></mesh>
    ))}
  </group>
);

/** The lab around every beat: a gridded floor, a back wall of racks with small status lights, dust motes drifting
 * through the light (a function of the frame). */
export const Lab: React.FC<{ f: number; seed?: string; z?: number }> = ({ f, seed = "lab", z = -7 }) => (
  <group>
    <GridTop w={30} d={30} y={0.004} step={0.6} color="#2e3850" />
    {Array.from({ length: 14 }, (_, i) => (
      <group key={i} position={[-9.1 + i * 1.4, 0, z]}>
        <mesh position={[0, 2.4, 0]} material={mat("glossy", i % 2 ? "#151a26" : "#1b2131")}><boxGeometry args={[1.3, 4.8, 0.5]} /></mesh>
        {Array.from({ length: 10 }, (_, j) => (
          <mesh key={j} position={[-0.4 + (j % 2) * 0.8, 0.5 + Math.floor(j / 2) * 0.9, 0.26]} material={glow(rnd(seed, i * 10 + j) > 0.7 ? TECH.lime : TECH.cyan, (f + i * 7 + j * 11) % 50 < 38 ? 0.8 : 0.3)}>
            <boxGeometry args={[0.22, 0.05, 0.02]} />
          </mesh>
        ))}
        {Array.from({ length: 5 }, (_, j) => (
          <mesh key={`s${j}`} position={[0, 0.9 + j * 0.9, 0.26]} material={mat("clay", "#2a3246")}><boxGeometry args={[1.2, 0.02, 0.01]} /></mesh>
        ))}
      </group>
    ))}
    <Dots3D points={Array.from({ length: 360 }, (_, i) => [
      (rnd(seed, i) - 0.5) * 14 + Math.sin(f / 40 + i) * 0.2,
      0.2 + ((rnd(seed, i + 400) * 5 + f * 0.004) % 5),
      (rnd(seed, i + 800) - 0.5) * 10 - 1,
    ] as [number, number, number])} color="#9fb4d8" size={0.035} opacity={0.7} />
  </group>
);

export default { STUDIO, WARM, FOG };
