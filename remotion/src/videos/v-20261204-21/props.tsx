// Shared bits for v-20261204-21 (the GE9X's fan): the night apron, an eased cue, the engine on its wing, the source pill.
import React from "react";
import { Easing } from "remotion";
import { cue, Dots3D, glow, mat, rnd, Turbofan, WideBody, TECH } from "../../three/index";
import type { TurbofanProps } from "../../three/index";

export const NIGHT = { top: "#14203a", bottom: "#04060c", glow: "rgba(90,170,255,0.10)" };
export const FOG = { color: "#060a14", near: 12, far: 40 };
export const EY = 2.2; // the engine's centre height on the apron
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** The apron at night: taxiway edge lights in rows, a far line of blue lights, floodlight masts, drifting mist. */
export const Apron: React.FC<{ f: number; seed?: string }> = ({ f, seed = "apron" }) => (
  <group>
    {Array.from({ length: 24 }, (_, i) => (
      <mesh key={`b${i}`} position={[-14 + i * 1.6, 0.05, -9]} material={glow(TECH.cyan, (f + i * 5) % 40 < 30 ? 0.9 : 0.5)}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
    ))}
    {Array.from({ length: 16 }, (_, i) => (
      <mesh key={`y${i}`} position={[-12 + i * 2.2, 0.03, 6]} material={glow("#ffd36b", 0.8)}><sphereGeometry args={[0.06, 8, 6]} /></mesh>
    ))}
    {/* the hangar behind: a tall ribbed wall with lit window bands and a big door frame */}
    <mesh position={[0, 6, -8]} material={mat("clay", "#1a2233")}><boxGeometry args={[44, 12, 0.3]} /></mesh>
    {Array.from({ length: 23 }, (_, i) => (
      <mesh key={`r${i}`} position={[-22 + i * 2, 6, -7.8]} material={mat("brushed", "#2c3648")}><boxGeometry args={[0.18, 12, 0.2]} /></mesh>
    ))}
    {[3.2, 7.4].map((y) => (
      <mesh key={`wb${y}`} position={[0, y, -7.75]} material={glow("#7fb4ff", 0.55)}><boxGeometry args={[44, 0.35, 0.05]} /></mesh>
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={`lp${i}`} position={[-14 + i * 4, 10.5, -7.6]} material={glow("#fff1c9", (f + i * 9) % 60 < 52 ? 0.95 : 0.7)}><boxGeometry args={[1.4, 0.25, 0.1]} /></mesh>
    ))}
    {/* painted guide line */}
    <mesh position={[0, 0.006, 1.6]} rotation-x={-Math.PI / 2} material={mat("clay", "#c9a23a")}><planeGeometry args={[30, 0.08]} /></mesh>
    {[-10, 10].map((x) => (
      <group key={x} position={[x, 0, -11]}>
        <mesh position={[0, 4, 0]} material={mat("brushed", "#3a4250")}><cylinderGeometry args={[0.08, 0.12, 8, 10]} /></mesh>
        <mesh position={[0, 8.1, 0]} material={glow("#fff1c9", 0.95)}><boxGeometry args={[1.2, 0.3, 0.3]} /></mesh>
      </group>
    ))}
    <Dots3D points={Array.from({ length: 220 }, (_, i) => [
      (rnd(seed, i) - 0.5) * 22 + Math.sin(f / 50 + i) * 0.3,
      0.2 + ((rnd(seed, i + 400) * 7 + f * 0.005) % 7),
      (rnd(seed, i + 800) - 0.5) * 14 - 2,
    ] as [number, number, number])} color="#9fb4d8" size={0.035} opacity={0.6} />
  </group>
);

/** The engine at (0, EY, 0) on its pylon under a wide-body's wing. */
export const OnWing: React.FC<TurbofanProps & { wing?: boolean }> = ({ wing = true, ...t }) => (
  <group position={[0, EY, 0]}>
    <Turbofan {...t} pylon={wing ? 2.0 : undefined} />
    {wing && <WideBody y={2.75} body={4.6} />}
  </group>
);

/** A source pill (the "Data: <source> · <month>" line for the figure on screen). */
export const SourcePill: React.FC<{ text: string; top?: number; o?: number }> = ({ text, top = 1290, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: o }}>
    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#fff", background: "rgba(10,12,24,0.62)", padding: "6px 22px", borderRadius: 28 }}>{text}</div>
  </div>
);

export const SOURCE = "Data: GE Aerospace · Sep 2020";
export default { NIGHT, FOG };
