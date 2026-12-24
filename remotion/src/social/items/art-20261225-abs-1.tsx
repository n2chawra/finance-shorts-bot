// A Billion Switches, social day 2026-12-25: the helpers its picture needs, on the daylight kit.
// A still camera and a projector (so 2D words can point at 3D parts), cached materials and canvas textures.
import React, { useLayoutEffect } from "react";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";

export type Pose = { pos: V3; look: V3; fov: number };
const TAU = Math.PI * 2;

/** the still camera */
export const StillCam: React.FC<{ pose: Pose; far?: number }> = ({ pose, far = 900 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    camera.fov = pose.fov;
    camera.near = 0.05; camera.far = far;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
};

/** where a world point lands on the picture (px) */
export function toScreen(p: V3, pose: Pose, w: number, h: number): [number, number] {
  const c = new THREE.PerspectiveCamera(pose.fov, w / h, 0.05, 900);
  c.position.set(...pose.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...pose.look);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...p).project(c);
  return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
}


const texCache = new Map<string, THREE.CanvasTexture>();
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
const matCache = new Map<string, THREE.Material>();
export function mat<M extends THREE.Material>(key: string, make: () => M): M {
  const hit = matCache.get(key);
  if (hit) return hit as M;
  const m = make();
  matCache.set(key, m);
  return m;
}

export function speckle(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, cols: string[], r0: number, r1: number, alpha: number, y0 = 0, y1 = h) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + random(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[Math.floor(random(`${seed}c${i}`) * cols.length)]!;
    const r = r0 + random(`${seed}r${i}`) * (r1 - r0);
    g.beginPath();
    g.ellipse(random(`${seed}x${i}`) * w, y0 + random(`${seed}y${i}`) * (y1 - y0), r, r * (0.5 + random(`${seed}e${i}`) * 0.6), random(`${seed}o${i}`) * 3, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
}

