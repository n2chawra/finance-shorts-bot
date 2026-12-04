// Shared bits for v-20261204-22 (the Panama Canal's locks): the dawn sky, an eased cue, the lock flight with its ship,
// the source pill.
import React from "react";
import { Easing } from "remotion";
import { ContainerShip, cue, JungleHills, LOCK, LockFlight, punch } from "../../three/index";
import type { LockFlightProps } from "../../three/index";

export const DAWN = { top: "#2a3f66", bottom: "#d9906a", glow: "rgba(255,190,120,0.14)" };
export const FOG = { color: "#6d7c96", near: 30, far: 90 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const SHIP_L = 7.4;
export const DRAFT = SHIP_L * 0.06;

/** Where the ship floats: x of its middle, the water level it floats on. */
export const Ship: React.FC<{ x: number; level: number; seed?: string; f?: number; hit?: number | number[] }> = ({ x, level, seed = "pan", f = 0, hit }) => (
  <group position={[x, level + 0.08 * punch(f, hit) + 0.015 * Math.sin(f / 18), 0]}>
    <ContainerShip length={SHIP_L} tiers={5} seed={seed} />
  </group>
);

/** The flight with the hills around it. */
export const Flight: React.FC<LockFlightProps & { hills?: boolean }> = ({ hills = true, ...p }) => (
  <group>
    <LockFlight {...p} />
    {hills && <JungleHills x0={-12} x1={3 * LOCK.L + 14} z={-12} y={1.0} />}
    {hills && <JungleHills x0={-12} x1={3 * LOCK.L + 14} z={13} y={0.6} seed="jh2" />}
  </group>
);

export const SourcePill: React.FC<{ text: string; top?: number; o?: number }> = ({ text, top = 1290, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: o }}>
    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#fff", background: "rgba(10,12,24,0.62)", padding: "6px 22px", borderRadius: 28 }}>{text}</div>
  </div>
);
export const SOURCE = "Data: ASME · Jun 2016";
export default { DAWN };
