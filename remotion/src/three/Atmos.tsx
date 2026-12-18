// Atmos: depth for dark 3D stages, so a night sky, space or a plain wall doesn't read as an empty frame
// (How Tech's long-video item tech-long-3d-empty-frames, 2026-12-18). Lifted from the Starlink long
// video's own kit (remotion/src/videos/L-20261123-21/kit.tsx: Dust and Stars), which passed the
// empty-frame gate once every place had them. Additive; nothing else in the kit changes.
import React from "react";
import { glowTexture, rnd, type V3 } from "./core";
import { glow } from "./Proc";

/** Where the motes sit: a shell round `c` from radius `r0` to `r1`, each mote `size` world units. */
export type MotesSpec = { c: V3; r0: number; r1: number; size: number; n?: number; color?: string; seed?: string };

/**
 * Motes: thousands of soft glowing specks in a shell round the place (seeded), turning very slowly with
 * the frame `f`. Put one in every dark place (night sky, space, a bare hall) so the frame has depth and
 * texture instead of flat black; frame the camera on things, the motes only fill the space between them.
 */
export const Motes: React.FC<{ f: number; spec: MotesSpec; opacity?: number; spin?: number }> = ({ f, spec, opacity = 0.95, spin = 0.0007 }) => {
  const n = spec.n ?? 3600;
  const seed = spec.seed ?? "dust";
  const [cx, cy, cz] = spec.c;
  const arr = React.useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rnd(seed, i * 3), v = rnd(seed, i * 3 + 1), w = rnd(seed, i * 3 + 2);
      const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1), r = spec.r0 + (spec.r1 - spec.r0) * Math.sqrt(w);
      a[i * 3] = r * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = r * Math.cos(ph);
      a[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    return a;
  }, [n, seed, spec.r0, spec.r1]);
  return (
    <group position={[cx, cy, cz]} rotation-y={f * spin}>
      <points userData={{ noClip: true, noFade: true }}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[arr, 3]} /></bufferGeometry>
        <pointsMaterial map={glowTexture()} size={spec.size} sizeAttenuation transparent opacity={opacity} depthWrite={false}
          blending={2} color={spec.color ?? "#8fc2ff"} toneMapped={false} />
      </points>
    </group>
  );
};

/**
 * StarDome: small glowing stars on a far dome of radius `r` (seeded), brightness `bright` 0..1, turning
 * by `spin` a frame. For space and night skies behind a satellite, a rocket or a city: the sky then has
 * texture without pulling the eye off the subject.
 */
export const StarDome: React.FC<{ n?: number; r?: number; bright?: number; seed?: string; f?: number; spin?: number }> = ({ n = 140, r = 60, bright = 0.6, seed = "stars", f = 0, spin = 0 }) => (
  <group rotation-y={f * spin}>
    {Array.from({ length: n }, (_, i) => {
      const u = rnd(seed, i * 3), v = rnd(seed, i * 3 + 1);
      const th = u * Math.PI * 2, ph = Math.acos(0.15 + 0.85 * v);
      const o = Math.round(Math.max(0, Math.min(1, bright * (0.4 + 0.6 * rnd(seed, i * 3 + 2)))) * 20) / 20;
      return (
        <mesh key={i} position={[r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)]} material={glow("#dfe8ff", o)}>
          <sphereGeometry args={[0.09 + 0.08 * rnd(seed, i), 6, 4]} />
        </mesh>
      );
    })}
  </group>
);
