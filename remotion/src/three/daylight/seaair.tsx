// Low over the sea and on a green airfield (first made for v-20261230-21, a Martin-Baker seat): whitecaps and spray
// flecks that stream past a jet holding still in the world (`SeaFlecks`), the rooster tail of spray a low jet's wash
// throws off the water (`JetSpray`), a green airfield on a grey morning with a runway, an arched hangar, a control hut
// and a windsock (`Airfield`), the fighter's landing gear for `Fighter` from ejection.tsx when it is parked
// (`FighterGear`, with chocks), and a seat workshop: polished floor with yellow walkway lines, a back wall and long
// roof lamps (`SeatShop`), plus a seat stand to show a finished seat on (`SeatStand`).
// Units: metres, y up, the jet's nose toward +x. Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { finish } from "../materials";
import type { V3 } from "./stage";

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

/** whitecaps and spray flecks on the sea streaming past along -x at `speed` m a frame (the jet holds still) */
export const SeaFlecks: React.FC<{ f: number; speed: number; n?: number; spread?: number }> = ({ f, speed, n = 260, spread = 260 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: "#e9eef0", transparent: true, opacity: 0.55, depthWrite: false }), []);
  return (
    <group position={[0, 0.06, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = (random(`fx${i}`) - 0.5) * spread * 2;
        const x = ((((x0 - f * speed) % (spread * 2)) + spread * 3) % (spread * 2)) - spread;
        const z = (random(`fz${i}`) - 0.6) * spread;
        const s = 1.2 + random(`fs${i}`) * 3.5;
        return <mesh key={i} geometry={geo} material={m} position={[x, 0, z]} rotation-x={-Math.PI / 2} scale={[s * 2.4, s * 0.5, 1]} />;
      })}
    </group>
  );
};

/** the rooster tail of spray a low jet's wash throws up off the sea behind it (`at` under the jet's tail) */
export const JetSpray: React.FC<{ f: number; k?: number; at?: V3 }> = ({ f, k = 1, at = [-8, 0.4, 0] }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f2f5f6", transparent: true, opacity: 0.35, depthWrite: false }), []);
  if (k <= 0.02) return null;
  return (
    <group position={at}>
      {Array.from({ length: 34 }, (_, i) => {
        const u = ((i * 7 + f * 1.3) % 34) / 34;
        const x = -u * 46;
        const y = Math.sin(u * Math.PI) * 3.2 * k;
        const z = (random(`sp${i}`) - 0.5) * (2 + u * 7);
        const s = (0.8 + u * 3.6) * k;
        return <mesh key={i} material={m} position={[x, y, z]} scale={[s, s * 0.7, s]}><sphereGeometry args={[1, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

/** the green airfield: grass, a runway along x (centre dashes, edge lines), an arched hangar, a control hut and a
 * windsock that swings */
export const Airfield: React.FC<{ f: number }> = ({ f }) => {
  const grass = useMemo(() => finish(new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex("sa-grass", 512, 512, (g) => {
    g.fillStyle = "#4f6b3a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const x = random(`gb${i}`) * 512, y = random(`gc${i}`) * 512, r = 30 + random(`gr${i}`) * 80; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, random(`gk${i}`) < 0.5 ? "rgba(60,84,44,0.6)" : "rgba(104,132,74,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
    for (let i = 0; i < 9000; i++) { const v = random(`gd${i}`); g.fillStyle = v < 0.5 ? "#3f5a2e" : "#6f8f4f"; g.fillRect(random(`gx${i}`) * 512, random(`gy${i}`) * 512, 1.5, 3); }
  }, [50, 50]) })), []);
  const tar = useMemo(() => finish(new THREE.MeshStandardMaterial({ roughness: 0.85, map: canvasTex("sa-tar", 512, 512, (g) => {
    g.fillStyle = "#3d3f42"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) { const v = 46 + Math.floor(random(`tt${i}`) * 40); g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(random(`tx${i}`) * 512, random(`ty${i}`) * 512, 3, 3); }
    g.fillStyle = "rgba(30,30,32,0.5)"; for (let i = 0; i < 30; i++) g.fillRect(random(`tq${i}`) * 512, random(`tr${i}`) * 512, 60 + random(`ts${i}`) * 140, 4);
  }, [30, 3]) })), []);
  const white = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#e6e6e0", roughness: 0.7 })), []);
  const shed = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#6c7378", roughness: 0.55, metalness: 0.4 })), []);
  const door = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#3a3f44", roughness: 0.5, metalness: 0.5 })), []);
  const pole = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#cfd2d4", roughness: 0.4, metalness: 0.6 })), []);
  const sock = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#ff6a1a", roughness: 0.8 })), []);
  const sway = Math.sin(f * 0.05) * 0.08 + Math.sin(f * 0.13) * 0.04;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={grass}><planeGeometry args={[900, 900]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow material={tar}><planeGeometry args={[600, 30]} /></mesh>
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-290 + i * 20, 0.03, 0]} material={white}><planeGeometry args={[9, 0.6]} /></mesh>)}
      {[14.2, -14.2].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.03, z]} material={white}><planeGeometry args={[600, 0.4]} /></mesh>)}
      <group position={[-30, 0, -52]}>
        <mesh position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[1, 1, 0.55]} castShadow receiveShadow material={shed}><cylinderGeometry args={[11, 11, 40, 32, 1, false, 0, Math.PI]} /></mesh>
        <mesh position={[0, 3.2, 20.05]} material={door}><planeGeometry args={[18, 6.4]} /></mesh>
        <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2} material={tar}><planeGeometry args={[46, 50]} /></mesh>
      </group>
      <group position={[24, 0, -40]}>
        <mesh position={[0, 3, 0]} castShadow material={white}><boxGeometry args={[6, 6, 6]} /></mesh>
        <mesh position={[0, 7.2, 0]} castShadow material={door}><boxGeometry args={[6.6, 2.4, 6.6]} /></mesh>
      </group>
      <group position={[-16, 0, -20]}>
        <mesh position={[0, 3.5, 0]} castShadow material={pole}><cylinderGeometry args={[0.08, 0.1, 7, 10]} /></mesh>
        <group position={[0, 6.8, 0]} rotation-y={0.6 + sway} rotation-z={-0.9 + sway}>
          <mesh position={[0.9, 0, 0]} rotation-z={Math.PI / 2} castShadow material={sock}><cylinderGeometry args={[0.32, 0.18, 1.8, 14, 1, true]} /></mesh>
        </group>
      </group>
    </group>
  );
};

/** the jet's landing gear for a parked `Fighter` (its frame; lift the jet by `FIGHTER_GEAR_H` so the wheels sit on the
 * ground): a nose leg and two main legs under the wing roots, with wheel chocks in front of and behind each wheel */
export const FIGHTER_GEAR_H = 0.45;
export const FighterGear: React.FC<{ chocks?: boolean }> = ({ chocks = true }) => {
  const leg = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#c9ced2", roughness: 0.3, metalness: 0.9 })), []);
  const tyre = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#1d1e20", roughness: 0.9 })), []);
  const chock = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#ffd21a", roughness: 0.7 })), []);
  const wheels: { x: number; z: number; r: number }[] = [{ x: 4.4, z: 0, r: 0.24 }, { x: -1.6, z: 1.25, r: 0.32 }, { x: -1.6, z: -1.25, r: 0.32 }];
  const g = FIGHTER_GEAR_H;
  return (
    <group>
      {wheels.map((w, i) => (
        <group key={i} position={[w.x, -g, w.z]}>
          <mesh position={[0, w.r, 0]} rotation-x={Math.PI / 2} castShadow material={tyre}><cylinderGeometry args={[w.r, w.r, 0.18, 20]} /></mesh>
          <mesh position={[0, w.r + 0.45, 0]} castShadow material={leg}><cylinderGeometry args={[0.05, 0.06, 0.9, 10]} /></mesh>
          {chocks && [1, -1].map((s) => <mesh key={s} position={[s * (w.r + 0.16), 0.1, 0]} castShadow material={chock}><boxGeometry args={[0.26, 0.2, 0.34]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

/** the seat workshop: polished grey floor with yellow walkway lines, a pale back wall at z = -9 and long roof lamps
 * that come on along the row with `lit` 0..1 (left to right) */
export const SeatShop: React.FC<{ lit?: number }> = ({ lit = 1 }) => {
  const floor = useMemo(() => finish(new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, map: canvasTex("sa-floor", 512, 512, (g) => {
    g.fillStyle = "#7d8286"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) { const v = 112 + Math.floor(random(`wf${i}`) * 30); g.fillStyle = `rgba(${v},${v + 2},${v + 4},0.5)`; g.fillRect(random(`wx${i}`) * 512, random(`wy${i}`) * 512, 4, 4); }
  }, [10, 10]) })), []);
  const yellow = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#e8b51e", roughness: 0.6 })), []);
  const wall = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#d9dcdc", roughness: 0.8 })), []);
  const on = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff6e0", toneMapped: false }), []);
  const off = useMemo(() => new THREE.MeshBasicMaterial({ color: "#6d6a64" }), []);
  const dado = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#8d959c", roughness: 0.6, metalness: 0.2 })), []);
  const stripe = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#2f6fb0", roughness: 0.5 })), []);
  const seam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#a9aeb0" }), []);
  const rack = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#e0742a", roughness: 0.5, metalness: 0.4 })), []);
  const boxA = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#5a6b4a", roughness: 0.8 })), []);
  const boxB = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#b49a6a", roughness: 0.85 })), []);
  const sign = useMemo(() => new THREE.MeshBasicMaterial({ color: "#3ddc84", toneMapped: false }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={floor}><planeGeometry args={[80, 80]} /></mesh>
      {[-3.2, 3.2].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.01, z]} material={yellow}><planeGeometry args={[80, 0.14]} /></mesh>)}
      <mesh position={[0, 6, -9]} receiveShadow material={wall}><planeGeometry args={[80, 12]} /></mesh>
      {/* the wall: grey dado panels with seams, a blue stripe, racks of parts boxes and lit green signs */}
      <mesh position={[0, 1.2, -8.95]} receiveShadow material={dado}><planeGeometry args={[80, 2.4]} /></mesh>
      <mesh position={[0, 2.5, -8.94]} material={stripe}><planeGeometry args={[80, 0.18]} /></mesh>
      {Array.from({ length: 27 }, (_, i) => <mesh key={`s${i}`} position={[-39 + i * 3, 6, -8.93]} material={seam}><planeGeometry args={[0.05, 12]} /></mesh>)}
      {Array.from({ length: 7 }, (_, i) => (
        <group key={`r${i}`} position={[-30 + i * 9, 0, -8.4]}>
          {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 2.2, 0]} castShadow material={rack}><boxGeometry args={[0.08, 4.4, 0.08]} /></mesh>)}
          {[0.6, 1.8, 3.0, 4.2].map((y, j) => (
            <group key={y}>
              <mesh position={[0, y, 0]} castShadow receiveShadow material={rack}><boxGeometry args={[2.9, 0.06, 0.9]} /></mesh>
              {Array.from({ length: 4 }, (_, k) => <mesh key={k} position={[-1.05 + k * 0.7, y + 0.25, 0.05]} castShadow material={random(`bx${i}${j}${k}`) > 0.5 ? boxA : boxB}><boxGeometry args={[0.55, 0.44, 0.6]} /></mesh>)}
            </group>
          ))}
        </group>
      ))}
      {Array.from({ length: 4 }, (_, i) => <mesh key={`g${i}`} position={[-27 + i * 18, 5.6, -8.9]} material={sign}><boxGeometry args={[2.2, 0.7, 0.08]} /></mesh>)}
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-21 + i * 6, 7.6, 0]} material={lit * 8 > i ? on : off}><boxGeometry args={[3.6, 0.08, 0.4]} /></mesh>)}
    </group>
  );
};

/** a stand that holds a finished seat at working height: a steel foot, a post and a cradle under the pan */
export const SeatStand: React.FC = () => {
  const m = useMemo(() => finish(new THREE.MeshStandardMaterial({ color: "#2f6fb0", roughness: 0.5, metalness: 0.4 })), []);
  return (
    <group>
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow material={m}><boxGeometry args={[1.0, 0.08, 0.9]} /></mesh>
      <mesh position={[0, 0.42, 0]} castShadow material={m}><cylinderGeometry args={[0.07, 0.09, 0.76, 12]} /></mesh>
      <mesh position={[0, 0.8, 0]} castShadow material={m}><boxGeometry args={[0.7, 0.06, 0.6]} /></mesh>
    </group>
  );
};

export default {};
