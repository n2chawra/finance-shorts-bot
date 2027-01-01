// Pieces for the Mackinac set of v-20270102-111 ("Pick a Lane"; built-like-that, 2027-01-02), added beside mackinac.tsx:
// a camera set while the frame is drawn (with near/far planes), the figure's sign on the storm shift (an arrow across the
// gap and its text facing the camera; the text comes in as a prop), grit shaken off the grating, and the Mackinaw City
// lawn (grass in the wind and a gravel park drive). Pure functions of their props; scatter is seeded.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { V3 } from "./stage";
import { overlookPoint } from "./mackinac";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export type Pose = { pos: V3; look: V3; fov: number };

/** the camera set while the frame is drawn */
export const CamC: React.FC<{ pose: Pose; near?: number; far?: number }> = ({ pose, near, far }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    let dirty = false;
    if (camera.fov !== pose.fov) { camera.fov = pose.fov; dirty = true; }
    if (near != null && camera.near !== near) { camera.near = near; dirty = true; }
    if (far != null && camera.far !== far) { camera.far = far; dirty = true; }
    if (dirty) camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

// ---- the figure's sign on the shift -------------------------------------------------------------------------------

function labelTex(text: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 320;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 1024, 320);
  let px = 230;
  g.font = `800 ${px}px Poppins, "Helvetica Neue", Arial, sans-serif`;
  while (g.measureText(text).width > 960 && px > 60) { px -= 8; g.font = `800 ${px}px Poppins, "Helvetica Neue", Arial, sans-serif`; }
  g.textAlign = "left"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = 34; g.strokeStyle = "#0a0c12"; g.strokeText(text, 30, 165);
  g.fillStyle = "#ffffff"; g.fillText(text, 30, 165);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** An arrow across the gap from the outline's edge `from` to the swayed deck edge `to` (both at the deck), and the text
 * standing just past its head, turned to face the camera at `eye`. `k` 0..1 writes it on; `h` the text height (m). */
export const ShiftSign: React.FC<{ from: V3; to: V3; text: string; eye: V3; k: number; h?: number; hit?: number; f?: number }> = ({ from, to, text, eye, k, h = 7, hit = -99, f = 0 }) => {
  const tex = useMemo(() => labelTex(text), [text]);
  const txtM = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false, fog: false }), [tex]);
  const arrowM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthTest: false, toneMapped: false, fog: false }), []);
  const edgeM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#0a0c12", transparent: true, depthTest: false, toneMapped: false, fog: false, opacity: 0.6 }), []);
  const a = cl(k);
  if (a <= 0.001) return null;
  txtM.opacity = a; arrowM.opacity = a; edgeM.opacity = 0.6 * a;
  const punch = 1 + 0.18 * Math.max(0, 1 - Math.abs(f - hit - 4) / 8);
  const dx = to[0] - from[0];
  const len = Math.max(0.01, Math.abs(dx));
  const head = Math.min(len * 0.45, 3.2);
  const shaft = Math.max(0.01, len - head);
  const y = from[1];
  const thick = 0.9;
  // the text's plane faces the eye (turned about y only, then tipped toward it)
  const w = h * (1024 / 320);
  const base = new THREE.Vector3(to[0], y + h * 0.1, to[2]);
  const dir = new THREE.Vector3(eye[0], eye[1], eye[2]).sub(base).normalize();
  const m4 = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), dir, new THREE.Vector3(0, 1, 0));
  const q = new THREE.Quaternion().setFromRotationMatrix(m4);
  // lookAt points -z at dir for a camera; a plane's front is +z, so turn it round
  q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI));
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
  const c = base.clone().addScaledVector(right, w / 2 + 0.6);
  const tp: V3 = [c.x, c.y, c.z];
  const sign = Math.sign(dx) || 1;
  return (
    <group renderOrder={20}>
      {/* the arrow on the gap, flat at the deck, facing up toward the camera */}
      <mesh position={[from[0] + (sign * shaft) / 2, y, from[2]]} material={edgeM} renderOrder={20}><boxGeometry args={[shaft, 0.1, thick * 1.8]} /></mesh>
      <mesh position={[from[0] + (sign * shaft) / 2, y + 0.1, from[2]]} material={arrowM} renderOrder={21}><boxGeometry args={[shaft, 0.1, thick]} /></mesh>
      <mesh position={[to[0] - (sign * head) / 2, y + 0.1, from[2]]} rotation={[-Math.PI / 2, 0, -sign * Math.PI / 2]} material={arrowM} renderOrder={21}>
        <coneGeometry args={[thick * 1.7, head, 3]} />
      </mesh>
      <mesh position={tp} quaternion={q} scale={punch} material={txtM} renderOrder={22}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
};

// ---- grit shaken off the grating ----------------------------------------------------------------------------------

/** Specks and flakes falling from the grid overhead from frame `hit` (`f` frames), spread round `at`. */
export const Grit: React.FC<{ at: V3; f: number; hit: number; count?: number; spread?: number }> = ({ at, f, hit, count = 140, spread = 3 }) => {
  const geo = useMemo(() => new THREE.BoxGeometry(0.025, 0.025, 0.025), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b625a", roughness: 0.9 }), []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const u = f - hit;
  const o = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    for (let i = 0; i < count; i++) {
      const r = (j: number) => { const x = Math.sin((i * 7 + j) * 12.9898) * 43758.5453; return x - Math.floor(x); };
      const start = r(1) * 12, tt = Math.max(0, (u - start) / 30);
      const fall = 0.5 * 9.8 * tt * tt;
      const vis = u >= start && fall < 14;
      o.position.set(at[0] + (r(2) - 0.5) * spread + tt * 0.8, at[1] - fall, at[2] + (r(3) - 0.5) * spread);
      o.rotation.set(tt * 9 * r(4), tt * 7, 0);
      o.scale.setScalar(vis ? 0.35 + r(5) * 0.7 : 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  if (u < 0) return null;
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
};

// ---- the Mackinaw City lawn -----------------------------------------------------------------------------------------

/** the overlook's x on the south shore (the whole bridge north of it, the towers a little right of north) */
export const LAWN_X = -300;
/** a point on the lawn: x along the shore, d metres inland from the water's edge (ground height included) */
export const lawnAt = (x: number, d: number): V3 => overlookPoint(LAWN_X + x, -1, d);

function grassMat(u: { uT: { value: number }; uWind: { value: number } }) {
  const m = new THREE.MeshStandardMaterial({ color: "#86a84c", roughness: 0.9 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT, uWind;").replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec3 gp = instanceMatrix[3].xyz; float hk = clamp(position.y / 0.16 + 0.5, 0.0, 1.0);
        float sw = (0.3 + 0.7 * uWind) * (0.5 + 0.5 * sin(uT * 2.3 + gp.x * 0.9 + gp.z * 0.5)) + 0.18 * sin(uT * 7.0 + gp.x * 3.0);
        transformed.x += hk * hk * 0.07 * sw; transformed.z += hk * hk * 0.025 * sw; }
      #endif`);
  };
  m.customProgramCacheKey = () => "setC-grass";
  return m;
}

/** Blades of grass over the lawn (x ±w/2, d from d0 to d1) but not on the drive (d in `skip`), and the drive itself: a
 * worn gravel lane between the fence and the lawn. */
export const LawnC: React.FC<{ t: number; wind?: number; count?: number; w?: number; d0?: number; d1?: number; drive?: [number, number] }> = ({ t, wind = 0.5, count = 26000, w = 34, d0 = 15.6, d1 = 42, drive = [17.2, 22.2] }) => {
  const u = useMemo(() => ({ uT: { value: 0 }, uWind: { value: 0 } }), []);
  const mat = useMemo(() => grassMat(u), [u]);
  u.uT.value = t; u.uWind.value = wind;
  const blade = useMemo(() => new THREE.ConeGeometry(0.011, 0.2, 3), []);
  const mats = useMemo(() => {
    const o = new THREE.Object3D();
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < count; i++) {
      const r = (j: number) => { const x = Math.sin((i * 5 + j) * 78.233 + 1.3) * 43758.5453; return x - Math.floor(x); };
      const x = (r(0) - 0.5) * w, d = d0 + r(1) * (d1 - d0);
      if (d > drive[0] - 0.2 && d < drive[1] + 0.2) continue;
      const p = lawnAt(x, d);
      o.position.set(p[0], p[1] + 0.08, p[2]);
      o.rotation.set((r(2) - 0.5) * 0.5, r(3) * 6, (r(4) - 0.5) * 0.5);
      o.scale.setScalar(0.6 + r(2) * 0.9);
      o.updateMatrix();
      out.push(o.matrix.clone());
    }
    return out;
  }, [count, w, d0, d1, drive[0], drive[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const ref = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
  }, [mats]);
  // the drive: a strip following the ground, gravel grey-brown with two worn tracks
  const road = useMemo(() => {
    const g = new THREE.PlaneGeometry(w + 30, drive[1] - drive[0], 40, 4).rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), d = (drive[0] + drive[1]) / 2 + p.getZ(i);
      const q = lawnAt(x, d);
      p.setXYZ(i, q[0], q[1] + 0.05, q[2]);
    }
    const idx = g.index!;
    for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, a); }
    g.computeVertexNormals();
    return g;
  }, [w, drive[0], drive[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const roadM = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#9a8f7e"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) {
      const x = (Math.sin(i * 12.99) * 43758.5) % 1, y = (Math.sin(i * 78.23) * 12345.6) % 1;
      g.fillStyle = i % 3 ? "rgba(70,62,52,0.35)" : "rgba(220,210,190,0.35)";
      g.fillRect(Math.abs(x) * 256, Math.abs(y) * 256, 2, 2);
    }
    g.fillStyle = "rgba(80,70,58,0.35)"; g.fillRect(0, 60, 256, 34); g.fillRect(0, 162, 256, 34);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 1); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  }, []);
  return (
    <group>
      <mesh geometry={road} material={roadM} receiveShadow />
      <instancedMesh ref={ref} args={[blade, mat, mats.length]} castShadow={false} receiveShadow frustumCulled={false} />
    </group>
  );
};


export default {};
