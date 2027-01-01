// Pamban effects (first made for v-20270101-71): small scene helpers that reach into the Pamban bridge's models
// (pamban.tsx) without changing them, and a cable run for the bridge's signal (pambanset.tsx):
// - useSetRef: the ref of the group round the bridge that the two hooks below reach into;
// - useSpanShift: the lift span's own group moved sideways after PambanLift places it (a what-if misaligned landing);
// - useGlassTowers / isTower / isTowerPaint: PambanLift's tower paint swapped for a glass-like material (see-through);
// - TroughCable: a signal cable along given points, with clips along the cable trough.
// Pure and deterministic: no clocks, no randomness, no figures or words; every change is undone when the beat unmounts.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { BevelGeometry } from "../Bevel";
import { rubber } from "../materials";
import { PB, spanY } from "./pamban";

/** a ref for the group a beat wraps round Bridge, for useSpanShift and useGlassTowers */
export const useSetRef = () => useRef<THREE.Group>(null);

/** shift the lift span's own group (Bridge > PambanLift > span) sideways by `dz`, after PambanLift has placed it */
export function useSpanShift(ref: React.RefObject<THREE.Group | null>, dz: number, lift: number) {
  useLayoutEffect(() => {
    const span = ref.current?.children[0]?.children[0]?.children[0];
    if (span && Math.abs(span.position.y - spanY(lift)) < 1e-4) span.position.z = dz;
  });
  useLayoutEffect(() => () => {
    const span = ref.current?.children[0]?.children[0]?.children[0];
    if (span) span.position.z = 0;
  }, [ref]);
}

/** true if this object is one of PambanLift's tower groups (the one carrying the machine room cabin at the top) */
export const isTower = (o: THREE.Object3D) => o.children.some((c) => Math.abs(c.position.y - PB.towerTop) < 1e-3);
export const isTowerPaint = (mat: THREE.Material) => {
  const k = (mat as THREE.Material & { customProgramCacheKey?: () => string }).customProgramCacheKey?.();
  return typeof k === "string" && k.startsWith("pamban|paint|0");
};

/** make PambanLift's towers glass-like: `k` 0 solid .. 1 see-through (Bridge > PambanLift > tower groups) */
export function useGlassTowers(ref: React.RefObject<THREE.Group | null>, k: number) {
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d7e9ee", roughness: 0.12, metalness: 0.35, transparent: true, opacity: 1, depthWrite: false }), []);
  useLayoutEffect(() => {
    const lift = ref.current?.children[0]?.children[0];
    if (!lift) return;
    glass.opacity = 1 - 0.8 * k;
    for (const tower of lift.children.filter(isTower)) {
      tower.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const orig = mesh.userData.pbOrig as THREE.Material | undefined;
        if (k > 0.01) {
          if (!orig && !Array.isArray(mesh.material) && isTowerPaint(mesh.material)) { mesh.userData.pbOrig = mesh.material; mesh.material = glass; }
        } else if (orig) { mesh.material = orig; delete mesh.userData.pbOrig; }
      });
    }
  });
  useLayoutEffect(() => () => {
    ref.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.userData?.pbOrig) { mesh.material = mesh.userData.pbOrig as THREE.Material; delete mesh.userData.pbOrig; }
    });
    glass.dispose();
  }, [ref, glass]);
}

/** a signal cable along `pts` (straight runs), with cable clips every 3 m along the trough (the run at deck level from
 * pts[1] toward the tower, up to x = −43.5) */
export const TroughCable: React.FC<{ pts: V3[] }> = ({ pts }) => {
  const m = rubber("#1f2021");
  return (
    <group>
      {pts.slice(1).map((b, i) => {
        const a = pts[i]!;
        const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const len = d.length();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        return (
          <mesh key={i} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow>
            <cylinderGeometry args={[0.05, 0.05, len, 8]} />
          </mesh>
        );
      })}
      {/* cable clips every few metres along the trough */}
      {Array.from({ length: 20 }, (_, i) => {
        const x = pts[1]![0] + 3 + i * 3;
        return x < -43.5 && <mesh key={i} material={m} position={[x, PB.deck - 0.2, -2.75]}><BevelGeometry args={[0.06, 0.14, 0.18]} radius={0.02} /></mesh>;
      })}
    </group>
  );
};

export default {};
