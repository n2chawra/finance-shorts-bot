// A Billion Switches, social day 2026-12-19: the pieces its two pictures share, on the 3D kit (three/).
// A still camera and a projector (so 2D words can point at 3D parts), a rod between two points, a coil spring,
// a canvas texture cache, and a person in a cleanroom suit for scale. Units are metres.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree, type ThreeElements } from "@react-three/fiber";
import { BevelGeometry } from "../../three/Bevel";
import * as THREE from "three";
import type { V3 } from "../../three/index";

export type Pose = { pos: V3; look: V3; fov: number };

/** the still camera */
export const StillCam: React.FC<{ pose: Pose }> = ({ pose }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    camera.fov = pose.fov;
    camera.near = 0.02; camera.far = 200;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** where a world point lands on the picture (px) */
export function toScreen(p: V3, pose: Pose, w: number, h: number): [number, number] {
  const c = new THREE.PerspectiveCamera(pose.fov, w / h, 0.02, 200);
  c.position.set(...pose.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...pose.look);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
}

const texCache = new Map<string, THREE.CanvasTexture>();
/** a texture drawn once on a canvas, cached by key */
export function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true): THREE.CanvasTexture {
  const k = `${key}|${repeat?.join("x") ?? ""}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(...repeat);
  texCache.set(k, t);
  return t;
}

/** a round rod from a to b */
export const Rod: React.FC<{ a: V3; b: V3; r: number; material: THREE.Material; seg?: number; cast?: boolean }> = ({ a, b, r, material, seg = 16, cast = true }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  const mid = A.clone().add(B).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q} material={material} castShadow={cast} receiveShadow>
      <cylinderGeometry args={[r, r, len, seg]} />
    </mesh>
  );
};

/** a coil spring along local +x from 0 to `len` */
export const Spring: React.FC<{ len: number; r: number; wire: number; turns: number; material: THREE.Material }> = ({ len, r, wire, turns, material }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = Math.round(turns * 40);
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(t * len, Math.cos(a) * r, Math.sin(a) * r));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 10, false);
  }, [len, r, wire, turns]);
  return <mesh geometry={geo} material={material} castShadow receiveShadow />;
};

/** orientation whose local x, y, z are the given world axes (x and y need not be exactly square) */
export function basis(x: V3, y: V3): THREE.Quaternion {
  const X = new THREE.Vector3(...x).normalize();
  const Z = new THREE.Vector3().crossVectors(X, new THREE.Vector3(...y)).normalize();
  const Y = new THREE.Vector3().crossVectors(Z, X);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
}

/** a capsule between two points (limbs) */
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; material: THREE.Material }> = ({ a, b, r, material }) => {
  const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={material} castShadow receiveShadow>
      <capsuleGeometry args={[r, Math.max(0.001, len), 6, 14]} />
    </mesh>
  );
};

/**
 * A person in a white cleanroom suit (hood, mask, goggles, boots, gloves), about `height` tall, facing local +z.
 * `hand` puts the right hand on a point in the person's own frame (simple two-bone reach).
 */
export const SuitPerson: React.FC<{ at: V3; yaw?: number; height?: number; suit: THREE.Material; trim: THREE.Material; visor: THREE.Material; glove: THREE.Material; hand?: V3 }> = ({
  at, yaw = 0, height = 1.76, suit, trim, visor, glove, hand,
}) => {
  const s = height / 1.76;
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const hipL = v(-0.1, 0.92, 0), hipR = v(0.1, 0.92, 0);
  const kneeL = v(-0.11, 0.5, 0.03), kneeR = v(0.11, 0.5, 0.01);
  const ankL = v(-0.12, 0.1, -0.01), ankR = v(0.12, 0.1, 0.0);
  const shL = v(-0.21, 1.42, 0), shR = v(0.21, 1.42, 0);
  const elL = v(-0.26, 1.13, 0.04), wrL = v(-0.24, 0.88, 0.1);
  const target = hand ? v(...hand) : v(0.27, 0.9, 0.08);
  // right arm: two bones of 0.3 and 0.28, elbow bent down and out
  const d = Math.min(0.57, shR.distanceTo(target));
  const dir = target.clone().sub(shR).normalize();
  const a = (0.3 * 0.3 - 0.28 * 0.28 + d * d) / (2 * d);
  const hgt = Math.sqrt(Math.max(0, 0.3 * 0.3 - a * a));
  const side = new THREE.Vector3(0.4, -1, -0.2).normalize();
  const perp = side.sub(dir.clone().multiplyScalar(side.dot(dir))).normalize();
  const elR = shR.clone().add(dir.clone().multiplyScalar(a)).add(perp.multiplyScalar(hgt));
  const wrR = shR.clone().add(dir.clone().multiplyScalar(d));
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      {/* legs and boots */}
      <Limb a={hipL} b={kneeL} r={0.075} material={suit} />
      <Limb a={kneeL} b={ankL} r={0.065} material={suit} />
      <Limb a={hipR} b={kneeR} r={0.075} material={suit} />
      <Limb a={kneeR} b={ankR} r={0.065} material={suit} />
      {[ankL, ankR].map((p, i) => (
        <mesh key={i} position={[p.x, 0.07, p.z + 0.04]} material={trim} castShadow receiveShadow>
          <capsuleGeometry args={[0.065, 0.12, 6, 12]} />
        </mesh>
      ))}
      {/* body: a loose suit, wider at the chest */}
      <mesh position={[0, 1.17, 0]} material={suit} castShadow receiveShadow scale={[1, 1, 0.72]}>
        <capsuleGeometry args={[0.19, 0.42, 8, 20]} />
      </mesh>
      <mesh position={[0, 0.94, 0]} material={suit} castShadow receiveShadow scale={[1, 0.6, 0.8]}>
        <sphereGeometry args={[0.18, 20, 14]} />
      </mesh>
      {/* the zip down the front */}
      <mesh position={[0, 1.18, 0.142]} material={trim}>
        <boxGeometry args={[0.012, 0.46, 0.006]} />
      </mesh>
      {/* arms */}
      <Limb a={shL} b={elL} r={0.06} material={suit} />
      <Limb a={elL} b={wrL} r={0.052} material={suit} />
      <Limb a={shR} b={elR} r={0.06} material={suit} />
      <Limb a={elR} b={wrR} r={0.052} material={suit} />
      {[wrL, wrR].map((p, i) => (
        <mesh key={i} position={p} material={glove} castShadow>
          <sphereGeometry args={[0.05, 14, 10]} />
        </mesh>
      ))}
      {/* hood over the head and shoulders, mask and goggles */}
      <mesh position={[0, 1.58, 0]} material={suit} castShadow receiveShadow scale={[1, 1.12, 1]}>
        <sphereGeometry args={[0.12, 24, 18]} />
      </mesh>
      <mesh position={[0, 1.47, 0]} material={suit} castShadow scale={[1.6, 0.6, 1.2]}>
        <sphereGeometry args={[0.12, 20, 12]} />
      </mesh>
      <mesh position={[0, 1.6, 0.085]} material={visor} scale={[1.1, 0.42, 0.55]}>
        <sphereGeometry args={[0.1, 20, 12]} />
      </mesh>
      <mesh position={[0, 1.535, 0.1]} material={trim} scale={[0.95, 0.5, 0.45]}>
        <sphereGeometry args={[0.08, 16, 10]} />
      </mesh>
    </group>
  );
};

/** a bevelled box (BevelBox's typing clashes with mesh `args`, so this one names them apart) */
export const BBox: React.FC<Omit<ThreeElements["mesh"], "args"> & { args: [number, number, number] }> = ({ args, children, ...mesh }) => (
  <mesh castShadow receiveShadow {...mesh}>
    <BevelGeometry args={args} />
    {children}
  </mesh>
);
