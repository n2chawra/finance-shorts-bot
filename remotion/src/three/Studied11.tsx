// Study-rule piece for the 3D kit (2026-12-28), Kaise Chalta Hai: from the owner's study of 26 Dec (the half-full
// tanker truck Short). Technique only, on our own models. A pure function of the frame (`f`, default the Sequence's;
// timing in studied8Geo.ts `swapState`); it types no figures and no words.
import { useLayoutEffect, useMemo, useRef } from "react";
import React from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import type { V3 } from "./core";
import { glow } from "./Proc";
import { tintTree } from "./Studied8";
import { swapState } from "./studied8Geo";

export { swapState };

/** Shell swap with a white particle glow (rule model-material-morph): when the line moves to another variant of the
 * same thing (a diesel tanker to a milk tanker, a steel shell to an aluminium one, the liquid inside turning from
 * water to petrol), the model flashes white on the spoken word (`at`), the old variant (`from`) becomes the new one
 * (`to`) at the peak of the flash, and white sparks burst off it and fade, all in about a third of a second (`dur`
 * frames). Pass both variants as nodes on the same footing (for the liquid, two TankSlosh with different `liquid`);
 * `radius` is about the model's size in metres and `center` its middle, where the sparks start. */
export const ShellSwap: React.FC<{
  from: React.ReactNode;
  to: React.ReactNode;
  at: number;
  dur?: number;
  radius?: number;
  center?: V3;
  sparks?: number;
  seed?: number;
  f?: number;
}> = ({ from, to, at, dur = 8, radius = 1.5, center = [0, 0.8, 0], sparks = 60, seed = 1, f }) => {
  const own = useCurrentFrame();
  const frame = f ?? own;
  const s = swapState(frame, at, dur);
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => tintTree(ref.current, "#ffffff", 0.85 * s.white, "#ffffff", 1.6 * s.white));
  const dots = useMemo(() => Array.from({ length: sparks }, (_, i) => {
    const r = (k: string) => random(`swap${seed}|${i}|${k}`);
    const a = r("a") * Math.PI * 2, y = 2 * r("y") - 1, h = Math.sqrt(1 - y * y);
    return { dir: [Math.cos(a) * h, y, Math.sin(a) * h] as V3, reach: 0.9 + 0.6 * r("r"), size: 0.015 + 0.03 * r("s") };
  }), [sparks, seed]);
  const spark = useMemo(() => glow("#ffffff"), []);
  const fade = s.spark > 0 && s.spark < 1 ? 1 - s.spark : 0;
  return (
    <group>
      <group ref={ref} key={s.to ? "to" : "from"}>{s.to ? to : from}</group>
      {fade > 0 && dots.map((d, i) => {
        const k = radius * (0.55 + d.reach * 0.75 * Math.sqrt(s.spark));
        return (
          <mesh key={i} material={spark} position={[center[0] + d.dir[0] * k, center[1] + d.dir[1] * k, center[2] + d.dir[2] * k]} scale={d.size * radius * (0.4 + fade)} userData={{ noFade: true }}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};
