// Shared bits for v-20261205-22 (the Bell helicopter's swashplate): night backdrop, the dark field, timing helpers
// and the hovering helicopter with a glowing rotor-disc ring. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, Helicopter, Hills, NightSky, punch, type V3 } from "../../three/index";

export const BACK = { top: "#0c1424", bottom: "#030509", glow: "rgba(120,170,255,0.08)" };
export const FOG = { color: "#04070d", near: 10, far: 30 };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
/** rotor turn per frame in the close shots (slowed so the blades read) */
export const SPIN = 0.09;
export const HOVER: V3 = [0, 1.6, 0];
export const LIVERY = { body: "#f2f3f4", band: "#1d3f7a", belly: "#2a2f36" };

export const Field: React.FC<{ y?: number; f?: number }> = ({ y = 0, f = 0 }) => (
  <>
    <NightSky cx={0} f={f} />
    <Hills position={[0, y - 0.9, 0]} size={40} height={1.6} bushes={400} seed="v0522" colors={{ low: "#101810", high: "#27301f", scrub: "#0b120b" }} />
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[-6 + i * 1.5, y + 0.02, -3 - (i % 3)]} material={glow("#ffd27a", 0.5)}>
        <sphereGeometry args={[0.04, 8, 6]} />
      </mesh>
    ))}
  </>
);

/** The helicopter hovering: `pitch` tips it nose-down (radians), `x` slides it forward, `y` its height. A glowing ring
 * marks the rotor disc, tipped with it; `ring` 0..1 its brightness. */
export const Heli: React.FC<{ f: number; pitch?: number; x?: number; y?: number; ring?: number; lights?: number; scale?: number; hit?: number | number[] }> = ({ f, pitch = 0, x = 0, y = HOVER[1], ring = 0, lights = 1, scale = 1, hit }) => (
  <group position={[x, y + 0.03 * Math.sin(f * 0.11), 0]} rotation-z={-pitch} scale={scale * (1 + 0.04 * punch(f, hit))}>
    <Helicopter length={2.2} rotor={f * 0.9} tail={f * 2.2} blur={0.9} livery={LIVERY} lights={lights} />
    {ring > 0.03 && (
      <mesh position={[0.044, 0.36, 0]} rotation-x={Math.PI / 2} material={glow("#7fd6ff", Math.round(ring * 10) / 10)}>
        <torusGeometry args={[1.36, 0.018, 8, 72]} />
      </mesh>
    )}
  </group>
);

/** a red cross of two glowing bars at `at`, scaled by k */
export const Cross: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 0.6 }) =>
  k > 0.03 ? (
    <group position={at} scale={k}>
      {[0.785, -0.785].map((r) => (
        <mesh key={r} rotation-z={r} material={glow("#ff4d3d", 0.9)}><boxGeometry args={[s, 0.07, 0.07]} /></mesh>
      ))}
    </group>
  ) : null;

export default Heli;
