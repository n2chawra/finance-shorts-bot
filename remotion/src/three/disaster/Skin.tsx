// Skin (2026-12-06, for v-20261206-41 Aloha Airlines): a hole torn in a hero's skin and the skin panel that peels off.
//   <SkinCut box={{ x: [0.45, 1.55], yAbove: 0.2 }} open>{<Jet … />}</SkinCut>
//     clips every mesh inside with a box in WORLD space (x0 < x < x1, y > yAbove, optional z range); `open` false keeps
//     the skin whole. Keep the hero unrotated at the origin (move the camera and the world instead), or the box stays
//     put while the hero moves. Inside faces are drawn, so the cut shows the cabin wall.
//   <SkinPanel x={[0.45, 1.55]} r={0.345} half={0.95} peel={…} fly={…} stress={…} />
//     the strip of cylinder skin (axis along x, `half` radians each side of the top) that covered the hole: it lifts
//     about its rear edge on `peel` 0..1, then tumbles back and up and is gone at `fly` 1. `stress` 0..1 walks it from
//     the skin colour through amber to red (red only for the failure).
// Pure functions of their props: no clocks, no randomness.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rampColor } from "./look";

export type SkinBox = { x: [number, number]; yAbove: number; z?: [number, number] };

export const SkinCut: React.FC<{ box: SkinBox; open?: boolean; children: React.ReactNode }> = ({ box, open = true, children }) => {
  const ref = useRef<THREE.Group>(null);
  const planes = useMemo(() => [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)], []);
  useLayoutEffect(() => {
    const [a, b, c, d, e] = planes as [THREE.Plane, THREE.Plane, THREE.Plane, THREE.Plane, THREE.Plane];
    a.constant = box.x[0];
    b.constant = -box.x[1];
    c.constant = open ? box.yAbove : 1e5;
    d.constant = box.z ? box.z[0] : -1e5; // no z range: always on the clipped side, so it never vetoes the cut
    e.constant = box.z ? -box.z[1] : -1e5;
    ref.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material || Array.isArray(mesh.material)) return;
      const mat = mesh.material as THREE.Material;
      if (mat.userData.skinCut) return;
      const cl = mat.clone();
      cl.userData = { ...mat.userData, skinCut: true };
      cl.clippingPlanes = planes;
      cl.clipIntersection = true;
      cl.clipShadows = true;
      cl.side = THREE.DoubleSide;
      mesh.material = cl;
    });
  });
  return <group ref={ref}>{children}</group>;
};

export const SkinPanel: React.FC<{ x: [number, number]; r: number; half: number; peel?: number; fly?: number; stress?: number; color?: string; flyTo?: [number, number, number] }> = ({
  x, r, half, peel = 0, fly = 0, stress = 0, color = "#e9edf1", flyTo = [-2.6, 1.2, 0.3],
}) => {
  const len = x[1] - x[0];
  const geo = useMemo(() => new THREE.CylinderGeometry(r * 1.004, r * 1.004, len, 40, 1, true, Math.PI * 1.5 - half, half * 2), [r, len, half]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }), [color]);
  const hot = rampColor(Math.min(1, Math.max(0, stress)));
  mat.color.set(color).lerp(hot, 0.55 * stress);
  mat.emissive.copy(hot);
  mat.emissiveIntensity = 0.45 * stress;
  if (fly >= 1) return null;
  const yc = r * Math.cos(half);
  const ang = 1.2 * peel + 3.5 * fly;
  return (
    <group position={[x[0] + flyTo[0] * fly, yc + flyTo[1] * fly, flyTo[2] * fly]} rotation-z={ang} rotation-x={1.4 * fly}>
      <mesh geometry={geo} material={mat} position={[len / 2, -yc, 0]} rotation-z={-Math.PI / 2} castShadow />
    </group>
  );
};
