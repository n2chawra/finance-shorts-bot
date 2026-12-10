// Bevels: real objects never have razor edges; a small rounded edge catches a highlight line and is
// most of what makes a box read as "made" instead of CG. Drop-in replacements:
//   <mesh ...><boxGeometry args={[w, h, d]} /></mesh>  →  <mesh ...><BevelGeometry args={[w, h, d]} /></mesh>
//   or <BevelBox args={[w, h, d]} material={...} position={...} />
// Radius defaults to 3% of the smallest side (smoothness 3). Thin plates (smallest side under 8% of
// the middle one: floors, panels, labels) stay plain boxes, where a bevel would cost vertices and
// show nothing. Geometry is made per mesh and disposed when its size changes or it unmounts.
import type { ThreeElements } from "@react-three/fiber";
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";

type Args = [number, number, number] | readonly [number, number, number];

/** True when a w×h×d box is a thin plate (no visible bevel). */
export function isPlate(args: Args): boolean {
  const [a, b] = [...args].map(Math.abs).sort((x, y) => x - y) as [number, number, number];
  return a < 0.08 * b;
}

/** A bevelled box geometry (plain BoxGeometry for thin plates or radius 0). */
export function bevelBoxGeometry(args: Args, radius?: number, smoothness = 3): THREE.BufferGeometry {
  const [w, h, d] = args;
  const min = Math.min(Math.abs(w), Math.abs(h), Math.abs(d));
  const r = radius ?? min * 0.03;
  if (r <= 0 || isPlate(args)) return new THREE.BoxGeometry(w, h, d);
  return new RoundedBoxGeometry(w, h, d, smoothness, Math.min(r, min / 2 - 1e-4));
}

/** Use inside a <mesh> in place of <boxGeometry args={...} />. */
export const BevelGeometry: React.FC<{ args: Args; radius?: number; smoothness?: number }> = ({ args, radius, smoothness = 3 }) => {
  const [w, h, d] = args;
  const geo = useMemo(() => bevelBoxGeometry([w, h, d], radius, smoothness), [w, h, d, radius, smoothness]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <primitive object={geo} attach="geometry" />;
};

/** A bevelled box mesh: mesh props + `args` (w, h, d), `radius`, `smoothness`. Casts and receives
 * shadows unless told otherwise. */
export const BevelBox: React.FC<ThreeElements["mesh"] & { args: Args; radius?: number; smoothness?: number }> = ({
  args, radius, smoothness = 3, children, ...mesh
}) => (
  <mesh castShadow receiveShadow {...mesh}>
    <BevelGeometry args={args} radius={radius} smoothness={smoothness} />
    {children}
  </mesh>
);

/** An extruded shape with a rounded bevel on its front and back edges (for plates, brackets, cases
 * cut from a 2D outline). `bevel` defaults to 4% of the depth, 3 segments. */
export function bevelExtrude(shape: THREE.Shape | THREE.Shape[], depth: number, bevel = depth * 0.04, segments = 3, curveSegments = 24): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(1e-4, depth - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelOffset: -bevel, bevelSegments: segments, curveSegments,
  });
  g.translate(0, 0, -depth / 2 + bevel); // centred on z like a box
  return g;
}

/** A hook form of bevelExtrude that disposes its geometry. Pass a stable `key` for the shape. */
export function useBevelExtrude(key: string, make: () => THREE.Shape | THREE.Shape[], depth: number, bevel?: number): THREE.ExtrudeGeometry {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const g = useMemo(() => bevelExtrude(make(), depth, bevel), [key, depth, bevel]);
  useEffect(() => () => g.dispose(), [g]);
  return g;
}
