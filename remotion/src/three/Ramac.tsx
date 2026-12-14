// Ramac (2026-12-13, for v-20261213-22, IBM's first hard drive): the IBM 350 disk unit of the RAMAC 305 system as the
// Computer History Museum and IBM describe it: a tall cabinet with a glass front, a vertical stack of fifty 24-inch disks
// on one spindle spun by a motor underneath, coated in brown iron oxide, and one access arm on a carriage beside the
// stack that moves up to the chosen disk, then slides in between two disks, where a fork of two heads reads the tracks
// above and below while riding on a film of air. `DiskStack` (centre of the spindle at the origin, the bottom disk at
// y = 0: `n`, `spin` angle, `hot` index of a lit disk, `gapOpen` widens the gap above `hot`, `track` 0..1 lights one ring
// on it, `spots` streams magnetic spots round that ring), `AccessArm` (its rail at `RAMAC.railX`: `y` height of the
// carriage, `reach` 0..1 slides the fork in over the disk, `lit`, `air` shows the air film under the heads; `f`/`hit`),
// `RamacCabinet` (the IBM-blue and grey cabinet round the stack: `see` turns the side panels to glass, `open` swings the
// front off; `hit` punches it), `CardBoxes` (long trays of punched cards on a table, `k` fills them, `riffle` flips the
// front cards), `OfficeRoom` (a 1950s computer room: tiled floor, a pale wall with a clock face, a long console desk),
// `RAMAC` (layout), `diskY(i)`. Units: metres. Pure functions of their props: no clocks, no Math.random. Figures come in
// from `params.fig`; nothing here types one. Illustrations, not to scale.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TECH, rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { brushedAluminium, paintedMetal, steel } from "./materials";
import { punch } from "./Turbofan";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;
const sh = { castShadow: true, receiveShadow: true } as const;

export const RAMAC = {
  n: 50,
  r: 0.305,
  pitch: 0.012,
  thick: 0.004,
  /** the arm's rail, beside the stack toward +x */
  railX: 0.48,
  /** cabinet outer size: width (x), height, depth (z) */
  W: 1.5, H: 1.72, D: 0.74,
  stackBase: 0.62,
  blue: "#2f5d8c",
  grey: "#c9ccc8",
};
/** the height of disk i (0 = bottom) in stack space */
export const diskY = (i: number, hot = -1, gapOpen = 0) => i * RAMAC.pitch + (hot >= 0 && i > hot ? 0.03 * c01(gapOpen) : 0);

const BB: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; material: THREE.Material }> = ({ args, radius, material, position, rotation }) => (
  <mesh position={position} rotation={rotation} material={material} {...sh}><BevelGeometry args={args} radius={radius} /></mesh>
);

const diskTex = new Map<string, THREE.CanvasTexture>();
function oxideTexture(): THREE.CanvasTexture {
  const hit = diskTex.get("ox");
  if (hit) return hit;
  const W = 512;
  const c = document.createElement("canvas");
  c.width = W; c.height = W;
  const g = c.getContext("2d")!;
  g.fillStyle = "#7a3f1e"; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = i % 2 ? "rgba(255,190,140,0.08)" : "rgba(40,15,5,0.12)";
    g.lineWidth = 3;
    g.beginPath(); g.arc(W / 2, W / 2, 40 + i * 5.2, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = "#b9bcc0"; g.beginPath(); g.arc(W / 2, W / 2, 34, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  diskTex.set("ox", t);
  return t;
}

export type DiskStackProps = { n?: number; spin?: number; hot?: number; gapOpen?: number; track?: number; spots?: number; f?: number; lit?: number;
  /** (2026-12-14, v-20261214-22) bare aluminium rims on every disk and a dark core between them, so the stack reads as
   * fifty separate disks with air between them instead of one brown drum. Off by default (draws as before). */
  rims?: boolean;
  /** (2026-12-14) 0..1: the disks above `hot` turn see-through (an x-ray), so the faces either side of the gap, and
   * what the heads do there, show from above. Default 0 (draws as before). */
  ghostAbove?: number };

/** The stack of disks on its spindle; the motor below the bottom disk. */
export const DiskStack: React.FC<DiskStackProps> = ({ n = RAMAC.n, spin = 0, hot = -1, gapOpen = 0, track = 0, spots = 0, f = 0, lit = 0, rims = false, ghostAbove = 0 }) => {
  const ghostK = hot >= 0 ? qz(ghostAbove) : 0;
  const nSolid = ghostK > 0.02 ? Math.min(n, hot + 1) : n;
  const ghostRef = useRef<THREE.InstancedMesh>(null);
  const ghostMat = useMemo(() => new THREE.MeshStandardMaterial({ map: oxideTexture(), roughness: 0.35, metalness: 0.2, transparent: true, opacity: 1, depthWrite: false }), []);
  ghostMat.opacity = 1 - 0.92 * ghostK;
  const ref = useRef<THREE.InstancedMesh>(null);
  const rimRef = useRef<THREE.InstancedMesh>(null);
  const rimMat = useMemo(() => brushedAluminium("#bba891"), []);
  const rimGeo = useMemo(() => new THREE.CylinderGeometry(RAMAC.r + 0.0008, RAMAC.r + 0.0008, RAMAC.thick * 0.45, 64, 1, true), []);
  const diskMat = useMemo(() => new THREE.MeshStandardMaterial({ map: oxideTexture(), roughness: 0.35, metalness: 0.35 }), []);
  const geo = useMemo(() => new THREE.CylinderGeometry(RAMAC.r, RAMAC.r, RAMAC.thick, 64), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(0, diskY(i, hot, gapOpen), 0);
      o.rotation.set(0, spin + i * 0.37, 0);
      o.updateMatrix();
      if (i < nSolid) m.setMatrixAt(i, o.matrix);
      else ghostRef.current?.setMatrixAt(i - nSolid, o.matrix);
      if (i < nSolid) rimRef.current?.setMatrixAt(i, o.matrix);
    }
    m.count = nSolid;
    m.instanceMatrix.needsUpdate = true;
    if (rimRef.current) { rimRef.current.count = nSolid; rimRef.current.instanceMatrix.needsUpdate = true; }
    if (ghostRef.current) ghostRef.current.instanceMatrix.needsUpdate = true;
  }, [n, spin, hot, gapOpen, rims, nSolid]);
  const ring = glow(TECH.cyan, qz(track));
  const spot = glow("#ffe08a", 1);
  const hy = hot >= 0 ? diskY(hot, hot, gapOpen) + RAMAC.thick / 2 + 0.001 : 0;
  const top = diskY(n - 1, hot, gapOpen);
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, diskMat, n]} castShadow receiveShadow />
      {rims && <instancedMesh ref={rimRef} args={[rimGeo, rimMat, n]} />}
      {nSolid < n && <instancedMesh ref={ghostRef} args={[geo, ghostMat, n - nSolid]} renderOrder={3} />}
      {rims && (() => {
        // the dark core between the disks, left out of an opened gap (and of the see-through disks) so the heads in it show
        const split = hot >= 0 && (gapOpen > 0.02 || ghostK > 0.02);
        const lo = split ? diskY(hot, hot, gapOpen) : top;
        const hi = split && ghostK <= 0.02 ? diskY(hot + 1, hot, gapOpen) : top;
        const core = paintedMetal("#17110d");
        return <>
          {lo > 0.001 && <mesh position={[0, lo / 2, 0]} material={core}><cylinderGeometry args={[RAMAC.r * 0.93, RAMAC.r * 0.93, lo, 48]} /></mesh>}
          {top - hi > 0.001 && <mesh position={[0, (hi + top) / 2, 0]} material={core}><cylinderGeometry args={[RAMAC.r * 0.93, RAMAC.r * 0.93, top - hi, 48]} /></mesh>}
        </>;
      })()}
      {/* the spindle and the motor under the stack */}
      <mesh position={[0, top / 2, 0]} material={steel("#d5d8dc")}><cylinderGeometry args={[0.035, 0.035, top + 0.1, 20]} /></mesh>
      <mesh position={[0, -0.12, 0]} material={paintedMetal("#3a3d42")} {...sh}><cylinderGeometry args={[0.13, 0.15, 0.2, 28]} /></mesh>
      <mesh position={[0, -0.025, 0]} material={brushedAluminium("#b8bcc2")}><cylinderGeometry args={[0.07, 0.07, 0.04, 24]} /></mesh>
      {lit > 0.02 && hot >= 0 && <mesh position={[0, hy - RAMAC.thick / 2, 0]} material={glow(TECH.amber, 0.45 * qz(lit))}><cylinderGeometry args={[RAMAC.r + 0.008, RAMAC.r + 0.008, RAMAC.thick * 1.6, 64, 1, true]} /></mesh>}
      {track > 0.02 && hot >= 0 && (
        <group position={[0, hy, 0]}>
          <mesh rotation-x={-Math.PI / 2} material={ring}><ringGeometry args={[0.215, 0.225, 96, 1, 0, Math.PI * 2 * c01(track)]} /></mesh>
          {spots > 0.02 && Array.from({ length: 28 }, (_, i) => {
            const a = (i / 28) * Math.PI * 2 + spin;
            const on = rnd("bits", i) > 0.45;
            return on ? <mesh key={i} position={[Math.cos(a) * 0.22, 0.002, Math.sin(a) * 0.22]} rotation-y={-a} material={spot} scale={[0.012, 0.004, 0.006 + 0.01 * qz(spots)]}><boxGeometry args={[1, 1, 1]} /></mesh> : null;
          })}
        </group>
      )}
      {/* f keeps the spots flickering while they pass */}
      <group userData={{ f }} />
    </group>
  );
};

export type AccessArmProps = { y: number; reach?: number; lit?: number; air?: number; f?: number; hit?: number | number[]; railTop?: number;
  /** (2026-12-14) false: `lit` lights a lamp strip on the carriage and the two heads instead of wrapping the carriage
   * in a see-through cyan box (it read as a glowing blob close up). Default true (draws as before). */
  glowBox?: boolean;
  /** (2026-12-14) thickness of the fork's fingers and heads, ×; 1.6 reads at a close shot. Default 1. */
  fingers?: number };

/** The access arm: a carriage on a vertical rail beside the stack and a fork that slides in toward the spindle. */
export const AccessArm: React.FC<AccessArmProps> = ({ y, reach = 0, lit = 0, air = 0, f = 0, hit, railTop = 0.7, glowBox = true, fingers = 1 }) => {
  const rail = useMemo(() => steel("#c4c8ce"), []);
  const body = useMemo(() => paintedMetal("#3c4048"), []);
  const arm = useMemo(() => brushedAluminium("#d6d9de"), []);
  const hot = glow(TECH.cyan, qz(lit));
  const s = 1 + 0.06 * punch(f, hit);
  const inX = RAMAC.railX - 0.04 - (RAMAC.railX - 0.2) * c01(reach);
  return (
    <group>
      {/* the rail and its lead screw */}
      {[-0.05, 0.05].map((z) => <mesh key={z} position={[RAMAC.railX + 0.06, railTop / 2 - 0.05, z]} material={rail} castShadow><cylinderGeometry args={[0.012, 0.012, railTop + 0.1, 12]} /></mesh>)}
      <mesh position={[RAMAC.railX + 0.12, railTop / 2 - 0.05, 0]} material={steel("#8d9299")}><cylinderGeometry args={[0.008, 0.008, railTop + 0.1, 10]} /></mesh>
      <group position={[0, y, 0]} scale={[s, s, s]}>
        {/* the carriage */}
        <BB args={[0.12, 0.09, 0.16]} radius={0.01} position={[RAMAC.railX + 0.08, 0, 0]} material={body} />
        {glowBox && lit > 0.02 && <mesh position={[RAMAC.railX + 0.08, 0, 0]} material={glow(TECH.cyan, 0.3 * qz(lit))}><boxGeometry args={[0.13, 0.095, 0.165]} /></mesh>}
        {!glowBox && lit > 0.02 && <>
          <mesh position={[RAMAC.railX + 0.08, 0.028, 0.0805]} material={hot}><boxGeometry args={[0.09, 0.008, 0.002]} /></mesh>
          <mesh position={[RAMAC.railX + 0.02, 0.028, 0]} material={hot}><boxGeometry args={[0.002, 0.008, 0.12]} /></mesh>
        </>}
        {/* the fork: two thin fingers straddling the disk, a head at each tip */}
        {[1, -1].map((side) => (
          <group key={side} position={[0, side * 0.007, 0]}>
            <mesh position={[(inX + RAMAC.railX + 0.04) / 2, 0, 0]} material={arm} castShadow><boxGeometry args={[RAMAC.railX + 0.04 - inX, 0.003 * fingers, 0.035 * Math.min(1.3, fingers)]} /></mesh>
            <mesh position={[inX + 0.01, 0, 0]} material={lit > 0.02 ? hot : paintedMetal("#2a2c30")}><boxGeometry args={[0.025, 0.005 * Math.min(1.2, fingers), 0.03]} /></mesh>
          </group>
        ))}
        {air > 0.02 && Array.from({ length: 10 }, (_, i) => {
          const u = ((f * 0.05 + i / 10) % 1);
          return <mesh key={i} position={[inX + 0.03 - 0.06 * u, 0.0025 * (i % 2 ? 1 : -1), -0.015 + 0.03 * (i / 10)]} material={glow("#bfe8ff", 0.8 * (1 - u) * qz(air))}><sphereGeometry args={[0.0018, 6, 4]} /></mesh>;
        })}
      </group>
    </group>
  );
};

/** The IBM 350's cabinet round the stack (the stack's spindle at the origin, the floor at y = -RAMAC.stackBase). */
export const RamacCabinet: React.FC<{ see?: number; open?: number; f?: number; hit?: number | number[] }> = ({ see = 0, open = 0, f = 0, hit }) => {
  const blue = useMemo(() => paintedMetal(RAMAC.blue), []);
  const grey = useMemo(() => paintedMetal(RAMAC.grey), []);
  const glassM = useMemo(() => mat("glass", "#d8eef8"), []);
  const seeK = qz(see);
  const ghost = seeK > 0.02 ? mat("clay", RAMAC.grey, { transparent: true, opacity: 1 - 0.95 * seeK, depthWrite: false }) : grey;
  const s = 1 + 0.02 * punch(f, hit);
  const y0 = -RAMAC.stackBase, W = RAMAC.W, H = RAMAC.H, D = RAMAC.D;
  return (
    <group position={[0.2, 0, 0]} scale={[s, s, s]}>
      {/* base plinth and top cap in IBM blue */}
      <BB args={[W, 0.12, D]} radius={0.02} position={[0, y0 + 0.06, 0]} material={blue} />
      <BB args={[W, 0.1, D]} radius={0.02} position={[0, y0 + H - 0.05, 0]} material={blue} />
      {/* back wall */}
      <BB args={[W, H - 0.22, 0.03]} radius={0.01} position={[0, y0 + H / 2, -D / 2 + 0.015]} material={grey} />
      {/* side panels: grey, turning to glass */}
      {[-1, 1].map((x) => <BB key={x} args={[0.03, H - 0.22, D]} radius={0.01} position={[x * (W / 2 - 0.015), y0 + H / 2, 0]} material={ghost} />)}
      {/* the front: a window over the stack, swinging away with `open` */}
      <group position={[-W / 2, y0 + H / 2, D / 2]} rotation-y={-1.9 * c01(open)}>
        {c01(open) < 0.98 && <>
          <BB args={[W, 0.3, 0.025]} radius={0.01} position={[W / 2, -H / 2 + 0.26, 0]} material={grey} />
          {seeK < 0.5 && <mesh position={[W / 2, 0.1, 0]} material={glassM}><boxGeometry args={[W - 0.1, H - 0.75, 0.012]} /></mesh>}
        </>}
      </group>
      {/* the IBM name plate */}
      <BB args={[0.32, 0.07, 0.01]} radius={0.004} position={[-W / 2 + 0.3, y0 + H - 0.05, D / 2 + 0.006]} material={paintedMetal("#e9ecef")} />
    </group>
  );
};

/** Long trays of punched cards on a table (the table top at y = 0); `riffle` flips the front cards. */
/** `perTray` (2026-12-14): cards in a full tray (default 30); 110 packs them tight as real card trays were.
 * `table` (2026-12-14): false leaves the table out, so trays can be placed (and moved) one by one on a shared table. */
export const CardBoxes: React.FC<{ k?: number; riffle?: number; trays?: number; f?: number; perTray?: number; table?: boolean }> = ({ k = 1, riffle = 0, trays = 4, f = 0, perTray = 30, table: withTable = true }) => {
  const card = useMemo(() => paintedMetal("#efe2b8"), []);
  const tray = useMemo(() => mat("clay", "#6b4a2b"), []);
  const table = useMemo(() => mat("clay", "#5a4632"), []);
  return (
    <group>
      {withTable && <BB args={[1.6, 0.05, 0.7]} radius={0.01} position={[0, -0.025, 0]} material={table} />}
      {Array.from({ length: trays }, (_, t) => {
        const z = -0.24 + t * (0.48 / Math.max(1, trays - 1));
        const nCards = Math.round(perTray * c01(k));
        return (
          <group key={t} position={[0, 0, z]}>
            <BB args={[1.4, 0.06, 0.11]} radius={0.008} position={[0, 0.03, 0]} material={tray} />
            {Array.from({ length: nCards }, (_, i) => {
              const x = -0.66 + i * (1.32 / perTray);
              const flip = c01(riffle * perTray - i) * (1 - c01(riffle * perTray - i - 3 * perTray / 30));
              return <mesh key={i} position={[x, 0.1, 0]} rotation-z={-0.18 - 0.5 * flip + 0.02 * Math.sin(f / 9 + i)} material={card}><boxGeometry args={[0.004, 0.09, 0.09]} /></mesh>;
            })}
          </group>
        );
      })}
    </group>
  );
};

/** A 1950s computer room: tiled floor at y = 0, a pale back wall with a wall clock, a long console desk. */
export const OfficeRoom: React.FC<{ lights?: number }> = ({ lights = 1 }) => {
  const floorTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? "#d9d4c7" : "#bdb6a6"; g.fillRect(x * 64, y * 64, 64, 64); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 10);
    return t;
  }, []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45, metalness: 0 }), [floorTex]);
  const wall = useMemo(() => paintedMetal("#e8e2d2"), []);
  const desk = useMemo(() => paintedMetal("#8a9096"), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={floor} receiveShadow><planeGeometry args={[14, 14]} /></mesh>
      <mesh position={[0, 2, -2.2]} material={wall} receiveShadow><boxGeometry args={[14, 4, 0.1]} /></mesh>
      <group position={[2.2, 2.6, -2.14]}>
        <mesh rotation-x={Math.PI / 2} material={paintedMetal("#f5f2ea")}><cylinderGeometry args={[0.28, 0.28, 0.04, 40]} /></mesh>
        <mesh position={[0, 0, 0.03]} rotation-z={0.6} material={paintedMetal("#222")}><boxGeometry args={[0.02, 0.2, 0.01]} /></mesh>
        <mesh position={[0, 0, 0.03]} rotation-z={-1.2} material={paintedMetal("#222")}><boxGeometry args={[0.02, 0.14, 0.01]} /></mesh>
      </group>
      <BB args={[2.4, 0.75, 0.8]} radius={0.03} position={[-2.6, 0.375, -1.2]} material={desk} />
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-3.5 + i * 0.36, 0.78, -1.0]} material={glow(i % 2 ? TECH.amber : "#ff5a4a", 0.6 * lights)}><sphereGeometry args={[0.025, 10, 8]} /></mesh>)}
    </group>
  );
};
