// Shared bits for v-20261202-22 (how a Go board gave us the QR code): backdrops, an eased 0..1 cue, a green tick and
// a phone hovering over a code with its camera view.
import React from "react";
import { Easing } from "remotion";
import { cue, glow, Phone, TECH } from "../../three/index";

export const WARM = { top: "#2b1f1a", bottom: "#07060a", glow: "rgba(255,170,90,0.14)" };
export const COOL = { top: "#121a30", bottom: "#03050b", glow: "rgba(90,160,255,0.12)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** A green tick (read OK), `k` 0..1 draws it in. */
export const Tick: React.FC<{ k: number; position?: [number, number, number]; s?: number }> = ({ k, position = [0, 0, 0], s = 1 }) => {
  if (k <= 0) return null;
  const m = glow("#3dff8a", Math.min(1, k * 1.5));
  return (
    <group position={position} scale={s * (0.6 + 0.4 * k)}>
      <mesh position={[-0.12, -0.05, 0]} rotation-z={-0.8} material={m}><boxGeometry args={[0.07, 0.25, 0.04]} /></mesh>
      <mesh position={[0.1, 0.06, 0]} rotation-z={0.6} material={m}><boxGeometry args={[0.07, 0.48, 0.04]} /></mesh>
    </group>
  );
};

/** A phone held screen-up over a code, tilted toward the viewer, a cone of light from its camera. */
export const HeldPhone: React.FC<{ position: [number, number, number]; beam?: number; tilt?: number }> = ({ position, beam = 0, tilt = 0.5 }) => (
  <group position={position} rotation-x={tilt}>
    <Phone glowScreen={1} />
    {beam > 0 && (
      <mesh position={[0, -0.9, 0]} material={glow(TECH.cyan, 0.12 * beam)}>
        <coneGeometry args={[1.1, 1.8, 32, 1, true]} />
      </mesh>
    )}
  </group>
);

/** The shared look of this video (the default export the code check asks of a props file). */
export default { WARM, COOL };
