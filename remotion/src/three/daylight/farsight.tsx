// FarSight (first made for v-20261231-102): lets a beat's camera see past the stage's default 400 m far plane, for an
// airliner hundreds of metres above farm fields or a runway seen from the approach. Put it anywhere inside the stage,
// before or after Camera3D; it only sets the camera's near and far planes. A pure function of its props.
import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import type * as THREE from "three";

/** `far` metres (default 20 km) and `near` (default 0.5 m, so depth stays precise over the long range) */
export const FarSight: React.FC<{ far?: number; near?: number }> = ({ far = 20000, near = 0.5 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    if (camera.far !== far || camera.near !== near) {
      camera.far = far;
      camera.near = near;
      camera.updateProjectionMatrix();
    }
  });
  return null;
};

export default FarSight;
