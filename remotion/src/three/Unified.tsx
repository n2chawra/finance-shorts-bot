// Unified (2026-12-23, for v-20261223-21): Apple-silicon unified memory against a PC with a graphics card.
// `AppleSoc` (an M-series package lying flat: green-black substrate, the die split into a CPU cluster, a GPU block and a
// Neural Engine, cache and IO, two LPDDR packages beside it on the same substrate, a brushed lid that slides off),
// `MemoryPool` (the shared memory as a shallow glowing tank whose surface ripples), `PhotoTile` (a landscape photo card
// that can brighten, break into tiles and light tile by tile), `CoreBeam` (a beam drawn from a point to a point),
// `PcTower` (a gaming tower: glass side panel, motherboard, CPU under a tower cooler, RAM, a graphics card in the top
// PCIe x16 slot with its own memory chips, the bus trace between them, case fans), `CopyPipe` (a glass tube with data
// blocks queued and travelling through it), `Tap` (one outlet under a tank, its stream split into three troughs) and
// `TapGauge` (a bandwidth dial, no numbers). Illustrations, not to scale. No figures drawn here: labels come from params.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { fadeTree, rnd, TECH, type V3 } from "./core";
import { BevelGeometry } from "./Bevel";
import { Board, glow, mat, Scatter, xray } from "./Proc";
import { GPUBoard } from "./Hero";
import { canvasTexture, dieTexture, fanTexture, pcbTexture } from "./textures";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 20) => Math.round(c01(x) * n) / n;
const UPV = new THREE.Vector3(0, 1, 0);

/** Where a segment a→b sits: its middle, length and the rotation that turns +y onto it. */
function seg(a: V3, b: V3) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(UPV, len > 1e-6 ? d.clone().divideScalar(len) : UPV);
  return { mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3, len, quat };
}

/** A glowing emissive tile material (cores, LEDs that should read as lit in daylight and bloom on the void stage). */
const lit = (color: string, k: number, base = "#141a2c") =>
  mat("white", base, { emissive: color, emissiveIntensity: 0.04 + 2.6 * q(k), roughness: 0.32, metalness: 0.35 });

// ================================================================== Apple-silicon package

/** Layout of `AppleSoc` (units ≈ 1 cm; the package lies flat, top +y, centred on x/z, its solder balls on y = 0).
 * Die-local rectangles are [x0, z0, x1, z1] about the die's centre. `pt` holds world points (top surfaces) for beams,
 * labels and the camera: block centres on the die, both memory packages, the lid. */
export const UNI = (() => {
  const sub: V3 = [4.2, 0.14, 3.0];
  const ball = 0.05;
  const subTop = ball + sub[1];
  const die = { x: -0.75, z: 0, w: 2.1, d: 2.3, t: 0.07 };
  const dieTop = subTop + 0.02 + die.t;
  const tileTop = dieTop + 0.012;
  const blocks = {
    cpu: [-0.98, -1.08, 0.0, -0.36] as [number, number, number, number],
    gpu: [0.08, -1.08, 0.98, 0.3] as [number, number, number, number],
    ne: [-0.98, -0.26, -0.3, 0.44] as [number, number, number, number],
    media: [-0.22, -0.26, 0.0, 0.3] as [number, number, number, number],
    cache: [-0.98, 0.52, 0.98, 0.8] as [number, number, number, number],
    io: [-0.98, 0.88, 0.98, 1.08] as [number, number, number, number],
  };
  const mem = { x: 1.36, z: 0.72, w: 1.02, d: 1.28, t: 0.1 };
  const memTop = subTop + mem.t;
  const lidY = subTop + 0.16;  // the lid's top plate centre
  const mid = (r: [number, number, number, number]): V3 => [die.x + (r[0] + r[2]) / 2, tileTop, die.z + (r[1] + r[3]) / 2];
  return {
    sub, ball, subTop, die, dieTop, tileTop, blocks, mem, memTop, lidY, lidTop: lidY + 0.04, lidSlide: 4.8,
    pt: {
      die: [die.x, dieTop, die.z] as V3,
      cpu: mid(blocks.cpu), gpu: mid(blocks.gpu), ne: mid(blocks.ne), cache: mid(blocks.cache),
      memA: [mem.x, memTop, -mem.z] as V3, memB: [mem.x, memTop, mem.z] as V3, lid: [0, lidY + 0.04, 0] as V3,
    },
  } as const;
})();

export type SocBlock = "cpu" | "gpu" | "ne";

/** The core tiles of a block: [x, z, w, d] die-local; CPU = 4 performance cores (bigger) then 6 efficiency cores. */
export function socTiles(block: SocBlock): [number, number, number, number][] {
  const [x0, z0, x1, z1] = UNI.blocks[block];
  const out: [number, number, number, number][] = [];
  const cell = (cols: number, rows: number, zA: number, zB: number) => {
    const cw = (x1 - x0) / cols, rh = (zB - zA) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([x0 + (c + 0.5) * cw, zA + (r + 0.5) * rh, cw * 0.86, rh * 0.84]);
  };
  if (block === "cpu") {
    const zm = z0 + (z1 - z0) * 0.56;
    cell(4, 1, z0, zm);
    cell(6, 1, zm, z1);
  } else if (block === "gpu") cell(2, 5, z0, z1);
  else cell(4, 4, z0, z1);
  return out;
}

/** World point of core `i` of a block (top of the tile). */
export function socCore(block: SocBlock, i: number): V3 {
  const t = socTiles(block)[i] ?? socTiles(block)[0]!;
  return [UNI.die.x + t[0], UNI.tileTop, UNI.die.z + t[1]];
}

const BLOCK_COL: Record<SocBlock, string> = { cpu: TECH.amber, gpu: TECH.lime, ne: TECH.violet };
const BLOCK_BASE: Record<SocBlock, string> = { cpu: "#2a2333", gpu: "#1d2b2a", ne: "#251f3a" };

/** Solder balls under a slab: an instanced grid of small spheres (pitch `p`) on y = 0..h. */
const Balls: React.FC<{ w: number; d: number; p: number; h: number; seed?: string }> = ({ w, d, p, h }) => {
  const mesh = useMemo(() => {
    const nx = Math.floor(w / p), nz = Math.floor(d / p);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(h * 0.55, 8, 6), mat("solder"), nx * nz);
    const m = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      m.makeTranslation(-w / 2 + (i + 0.5) * (w / nx), h * 0.5, -d / 2 + (j + 0.5) * (d / nz));
      im.setMatrixAt(k++, m);
    }
    im.castShadow = true;
    return im;
  }, [w, d, p, h]);
  return <primitive object={mesh} />;
};

/** Cache arrays drawn once: rows of fine SRAM banks on dark silicon (a data texture for the cache strip). */
function cacheTexture(): THREE.CanvasTexture {
  return canvasTexture("uni-cache", 512, 96, (g) => {
    g.fillStyle = "#1a2036"; g.fillRect(0, 0, 512, 96);
    for (let i = 0; i < 16; i++) {
      const x = 6 + i * 31.6;
      g.fillStyle = i % 2 ? "#3c4a78" : "#46558a";
      g.fillRect(x, 8, 27, 80);
      g.fillStyle = "rgba(200,220,255,0.22)";
      for (let y = 10; y < 86; y += 4) g.fillRect(x + 1, y, 25, 1);
    }
  });
}

/** An Apple-silicon package lying flat (see `UNI`). `lid` 0 on → 1 slid off along +x; `cpuLit` / `gpuLit` / `neLit` glow
 * the blocks, `coreLit(block, i)` each core on top of that; `memLit` lights both memory packages and the wiring between
 * them and the die; `glass` turns lid and substrate see-through; `f` the frame, for a faint idle shimmer. `lidTone`
 * (optional) a darker aluminium for the lid, so a lid seen from above under a strong key light doesn't blow out. */
export const AppleSoc: React.FC<Group & {
  lid?: number; cpuLit?: number; gpuLit?: number; neLit?: number; coreLit?: (block: SocBlock, i: number) => number;
  memLit?: number; glass?: number; f?: number; seed?: string; lidTone?: string;
}> = ({ lid = 0, cpuLit = 0, gpuLit = 0, neLit = 0, coreLit, memLit = 0, glass = 0, f = 0, seed = "m5", lidTone, ...g }) => {
  const { sub, ball, subTop, die, dieTop, mem, lidY } = UNI;
  const gl = q(glass);
  const see = gl > 0 ? { transparent: true, opacity: q(1 - 0.82 * gl), depthWrite: gl < 0.5 } : undefined;
  const blockLit: Record<SocBlock, number> = { cpu: cpuLit, gpu: gpuLit, ne: neLit };
  const ml = q(memLit);
  const lidK = c01(lid);
  const lidPos: V3 = [lidK * UNI.lidSlide, lidY + 0.35 * Math.sin(Math.PI * Math.min(1, lidK * 1.6)), 0];
  return (
    <group {...g}>
      {/* substrate: bevelled green-black laminate with routed top, edge stripe and solder balls underneath */}
      <mesh position={[0, ball + sub[1] / 2, 0]} material={mat("pcb", "#0f241b", see)} castShadow receiveShadow>
        <BevelGeometry args={sub} radius={0.025} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, subTop + 0.0015, 0]} receiveShadow>
        <planeGeometry args={[sub[0] * 0.985, sub[2] * 0.98]} />
        <meshPhysicalMaterial map={pcbTexture(`${seed}-sub`, "map", "#10291d", 1024)} roughnessMap={pcbTexture(`${seed}-sub`, "rough", "#10291d", 1024)}
          roughness={1} metalness={0.25} clearcoat={0.6} clearcoatRoughness={0.2} transparent={gl > 0} opacity={1 - 0.85 * gl} depthWrite={gl < 0.5} />
      </mesh>
      <mesh position={[0, ball + 0.02, 0]} material={mat("gold", "#c9a34a")}><boxGeometry args={[sub[0] * 1.002, 0.012, sub[2] * 1.002]} /></mesh>
      <Balls w={sub[0] * 0.94} d={sub[2] * 0.92} p={0.14} h={ball} />
      {/* SMD capacitors scattered on the substrate (kept off the die and the memory), and a row along the die's edge */}
      <Scatter area={[sub[0] * 0.95, sub[2] * 0.92]} count={70} seed={`${seed}-caps`} part={[0.075, 0.035, 0.04]} preset="ceramic"
        position={[0, subTop, 0]} avoid={[[die.x, die.z, die.w + 0.18, die.d + 0.18], [mem.x, -mem.z, mem.w + 0.14, mem.d + 0.12], [mem.x, mem.z, mem.w + 0.14, mem.d + 0.12]]} />
      {Array.from({ length: 14 }, (_, i) => (
        <group key={`cap${i}`} position={[die.x - die.w / 2 + 0.1 + i * 0.148, subTop, die.z - die.d / 2 - 0.12]}>
          <mesh position={[0, 0.02, 0]} material={mat("ceramic", "#8a6a4a")}><BevelGeometry args={[0.06, 0.04, 0.1]} radius={0.006} /></mesh>
          {[-0.04, 0.04].map((z) => <mesh key={z} position={[0, 0.02, z]} material={mat("solder")}><boxGeometry args={[0.062, 0.042, 0.022]} /></mesh>)}
        </group>
      ))}
      {/* the die: underfill fillet, iridescent silicon with a fine floorplan, then the blocks */}
      <group position={[die.x, subTop, die.z]}>
        <mesh position={[0, 0.01, 0]} material={mat("blackPlastic", "#1c1f27", { roughness: 0.6 })}><BevelGeometry args={[die.w + 0.08, 0.02, die.d + 0.08]} radius={0.008} /></mesh>
        <mesh position={[0, 0.02 + die.t / 2, 0]} material={mat("silicon", "#30365e", { iridescence: 0.85, roughness: 0.12 })} castShadow receiveShadow>
          <BevelGeometry args={[die.w, die.t, die.d]} radius={0.01} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, dieTop - subTop + 0.001, 0]}>
          <planeGeometry args={[die.w * 0.985, die.d * 0.985]} />
          <meshPhysicalMaterial map={dieTexture(`${seed}-die`, [6, 6], 1024)} metalness={0.6} roughness={0.25} iridescence={0.7} iridescenceIOR={1.7}
            emissive="#ffffff" emissiveMap={dieTexture(`${seed}-die`, [6, 6], 1024)} emissiveIntensity={0.04 + 0.12 * q(Math.max(cpuLit, gpuLit, neLit))} />
        </mesh>
        {(Object.keys(blockLit) as SocBlock[]).map((b) => {
          const [x0, z0, x1, z1] = UNI.blocks[b];
          const bl = c01(blockLit[b]);
          return (
            <group key={b}>
              {/* the block's floor and a thin glowing outline */}
              <mesh position={[(x0 + x1) / 2, dieTop - subTop + 0.003, (z0 + z1) / 2]} material={mat("silicon", BLOCK_BASE[b], { roughness: 0.2 })}>
                <boxGeometry args={[x1 - x0, 0.006, z1 - z0]} />
              </mesh>
              {([[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]] as const).map(([a, b2, c, d], i) => (
                <mesh key={i} position={[(a + c) / 2, dieTop - subTop + 0.008, (b2 + d) / 2]} material={glow(BLOCK_COL[b], q(0.25 + 0.75 * bl))}>
                  <boxGeometry args={[Math.abs(c - a) + 0.012, 0.004, Math.abs(d - b2) + 0.012]} />
                </mesh>
              ))}
              {socTiles(b).map(([x, z, w, d], i) => {
                const own = coreLit ? c01(coreLit(b, i)) : 1;
                const shimmer = 0.06 * rnd(`${seed}-${b}`, i * 97 + Math.floor(f / 7));
                const k = bl * own + (bl > 0 ? shimmer * bl : 0);
                return (
                  <group key={i} position={[x, dieTop - subTop, z]}>
                    <mesh position={[0, 0.007, 0]} material={lit(BLOCK_COL[b], k, BLOCK_BASE[b])} castShadow><BevelGeometry args={[w, 0.012, d]} radius={0.004} /></mesh>
                    {/* the core's own L1 cache: a darker inset strip */}
                    <mesh position={[0, 0.0135, -d * 0.28]} material={mat("silicon", "#3c4775", { roughness: 0.15 })}><boxGeometry args={[w * 0.8, 0.002, d * 0.22]} /></mesh>
                  </group>
                );
              })}
            </group>
          );
        })}
        {/* media engines and display block, the system-level cache, the IO ring */}
        {(["media", "io"] as const).map((b) => {
          const [x0, z0, x1, z1] = UNI.blocks[b];
          return (
            <mesh key={b} position={[(x0 + x1) / 2, dieTop - subTop + 0.006, (z0 + z1) / 2]} material={mat("silicon", b === "io" ? "#40446a" : "#2f4a66", { roughness: 0.22 })}>
              <BevelGeometry args={[x1 - x0, 0.012, z1 - z0]} radius={0.004} />
            </mesh>
          );
        })}
        {(() => {
          const [x0, z0, x1, z1] = UNI.blocks.cache;
          return (
            <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, dieTop - subTop + 0.008, (z0 + z1) / 2]}>
              <planeGeometry args={[x1 - x0, z1 - z0]} />
              <meshStandardMaterial map={cacheTexture()} emissive={TECH.cyan} emissiveMap={cacheTexture()} emissiveIntensity={0.05 + 0.9 * ml} roughness={0.3} metalness={0.5} />
            </mesh>
          );
        })()}
        {/* IO pads along the die's +x edge, toward the memory */}
        {Array.from({ length: 18 }, (_, i) => (
          <mesh key={`pad${i}`} position={[die.w / 2 - 0.05, dieTop - subTop + 0.006, -die.d / 2 + 0.12 + i * 0.12]} material={mat("gold")}><boxGeometry args={[0.05, 0.006, 0.05]} /></mesh>
        ))}
      </group>
      {/* two LPDDR packages beside the die on the same substrate */}
      {[-mem.z, mem.z].map((z, n) => (
        <group key={`mem${n}`} position={[mem.x, subTop, z]}>
          <mesh position={[0, 0.012, 0]} material={mat("pcbDark", "#1a2030")}><BevelGeometry args={[mem.w + 0.06, 0.024, mem.d + 0.06]} radius={0.006} /></mesh>
          <mesh position={[0, 0.024 + (mem.t - 0.024) / 2, 0]} material={mat("glossy", "#0c0e13")} castShadow receiveShadow><BevelGeometry args={[mem.w, mem.t - 0.024, mem.d]} radius={0.018} /></mesh>
          {/* the memory's cells, shown as a faint grid that lights with memLit */}
          {Array.from({ length: 24 }, (_, i) => (
            <mesh key={i} position={[-mem.w * 0.36 + (i % 4) * mem.w * 0.24, mem.t + 0.001, -mem.d * 0.38 + Math.floor(i / 4) * mem.d * 0.152]} rotation-x={-Math.PI / 2}
              material={glow(TECH.cyan, q(0.05 + 0.85 * ml * (0.75 + 0.25 * rnd(`${seed}-cell${n}`, i + Math.floor(f / 9)))))}>
              <planeGeometry args={[mem.w * 0.19, mem.d * 0.12]} />
            </mesh>
          ))}
          <mesh position={[-mem.w * 0.4, mem.t + 0.002, -mem.d * 0.43]} rotation-x={-Math.PI / 2} material={mat("white", "#9aa0ac")}><circleGeometry args={[0.03, 16]} /></mesh>
          <mesh position={[0, 0.03, 0]} material={glow(TECH.cyan, q(0.1 + 0.9 * ml))}><boxGeometry args={[mem.w + 0.075, 0.006, mem.d + 0.075]} /></mesh>
        </group>
      ))}
      {/* the wiring between the die and both memory packages, through the substrate */}
      {[-mem.z, mem.z].flatMap((zc, n) => Array.from({ length: 7 }, (_, i) => {
        const z = zc - 0.42 + i * 0.14;
        const x0 = die.x + die.w / 2, x1 = mem.x - mem.w / 2 - 0.03;
        return (
          <mesh key={`w${n}-${i}`} position={[(x0 + x1) / 2, subTop + 0.004, z]} material={ml > 0.02 ? glow(TECH.cyan, q(0.2 + 0.8 * ml)) : mat("copper")}>
            <boxGeometry args={[x1 - x0, 0.006, 0.035]} />
          </mesh>
        );
      }))}
      {/* the lid: a brushed aluminium cover with a raised centre and a skirt that sits on the substrate */}
      {lidK < 0.999 && (
        <group position={lidPos}>
          <mesh material={mat("brushed", lidTone ?? "#c3c9d3", see)} castShadow receiveShadow><BevelGeometry args={[3.92, 0.08, 2.76]} radius={0.03} /></mesh>
          <mesh position={[-0.2, 0.05, 0]} material={mat("brushed", lidTone ?? "#d6dbe3", see)} castShadow><BevelGeometry args={[3.2, 0.03, 2.2]} radius={0.012} /></mesh>
          {([[0, -1.36, 3.92, 0.04], [0, 1.36, 3.92, 0.04], [-1.94, 0, 0.04, 2.76], [1.94, 0, 0.04, 2.76]] as const).map(([x, z, w, d], i) => (
            <mesh key={i} position={[x, -0.08, z]} material={mat("brushed", lidTone ?? "#aeb4bf", see)}><boxGeometry args={[w, 0.16, d]} /></mesh>
          ))}
          <mesh position={[1.62, 0.067, 1.08]} rotation-x={-Math.PI / 2} material={mat("brushed", "#9aa1ad", see)}><circleGeometry args={[0.06, 20]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ================================================================== the memory pool

/** A shallow round tank of glowing cyan "memory" (radius `r`, depth 0.3·r). `level` 0..1 fills it; `ripple` the idle
 * surface swell (0..1), driven by `f`; `rippleAt` a point (tank-local x, z) where a ring starts at frame `rippleF`;
 * `lit` how bright the liquid and the cells on its floor glow. Its rim top sits at y = 0.3·r + 0.06. */
export const MemoryPool: React.FC<Group & { r?: number; level?: number; ripple?: number; rippleAt?: V3; rippleF?: number; lit?: number; f?: number }> = ({
  r = 1.6, level = 0.8, ripple = 0.4, rippleAt, rippleF = 0, lit: litK = 0.7, f = 0, ...g
}) => {
  const depth = 0.3 * r;
  const R = 26, S = 72;
  const geo = useMemo(() => {
    const gg = new THREE.BufferGeometry();
    const pos = new Float32Array((R * S + 1) * 3);
    const idx: number[] = [];
    pos[0] = 0; pos[1] = 0; pos[2] = 0;
    for (let i = 1; i <= R; i++) for (let s = 0; s < S; s++) {
      const a = (s / S) * Math.PI * 2, rr = (i / R) * r * 0.965;
      const k = 1 + (i - 1) * S + s;
      pos[k * 3] = Math.cos(a) * rr; pos[k * 3 + 1] = 0; pos[k * 3 + 2] = Math.sin(a) * rr;
    }
    for (let s = 0; s < S; s++) idx.push(0, 1 + ((s + 1) % S), 1 + s);
    for (let i = 1; i < R; i++) for (let s = 0; s < S; s++) {
      const a = 1 + (i - 1) * S + s, b = 1 + (i - 1) * S + ((s + 1) % S), c = 1 + i * S + s, d = 1 + i * S + ((s + 1) % S);
      idx.push(a, b, c, b, d, c);
    }
    gg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    gg.setIndex(idx);
    gg.computeVertexNormals();
    return gg;
  }, [r]);
  const at = rippleAt;
  const t = at ? f - rippleF : -1;
  useLayoutEffect(() => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const amp = 0.018 * r * c01(ripple);
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), z = p.getZ(k);
      const d0 = Math.hypot(x, z) / r;
      let h = amp * (Math.sin(d0 * 9 - f * 0.12) * 0.45 + Math.sin(x * 3.1 / r * 2 + f * 0.09) * 0.3 + Math.sin(z * 4.3 / r * 2 - f * 0.1) * 0.3);
      if (at && t >= 0) {
        const d = Math.hypot(x - at[0], z - at[2]);
        const front = t * 0.035 * r;
        const env = Math.exp(-t / 45) * 0.06 * r;
        h += env * Math.exp(-((d - front) ** 2) / (0.02 * r * r)) * Math.cos((d - front) * 14 / r);
      }
      p.setY(k, h * (1 - d0 ** 6));
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  });
  const L = Math.max(0.02, c01(level)) * depth;
  const lk = q(litK);
  const floorTex = canvasTexture("uni-pool-floor", 512, 512, (cx) => {
    cx.fillStyle = "#06131c"; cx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) {
      const on = rnd("pool-cell", i * 24 + j) > 0.35;
      cx.fillStyle = on ? "rgba(90,230,255,0.85)" : "rgba(40,90,120,0.6)";
      cx.fillRect(6 + i * 21.1, 6 + j * 21.1, 16, 16);
    }
  });
  const ringR = at && t >= 0 ? 0.05 + t * 0.035 * r : 0;
  return (
    <group {...g}>
      {/* the tank: a bevelled brushed rim, a dark inner wall with a lit band, a floor of memory cells */}
      <mesh position={[0, depth / 2, 0]} material={mat("brushed", "#9ea6b3", { side: THREE.DoubleSide })} castShadow receiveShadow>
        <cylinderGeometry args={[r * 1.06, r * 1.1, depth + 0.06, 96, 1, true]} />
      </mesh>
      <mesh position={[0, depth / 2, 0]} material={mat("glossy", "#0b1622", { side: THREE.BackSide })}>
        <cylinderGeometry args={[r * 0.99, r * 0.99, depth + 0.04, 96, 1, true]} />
      </mesh>
      <mesh position={[0, depth + 0.03, 0]} rotation-x={-Math.PI / 2} material={mat("brushed", "#c7cdd6")} castShadow>
        <ringGeometry args={[r * 0.99, r * 1.06, 96]} />
      </mesh>
      <mesh position={[0, depth + 0.03, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#c7cdd6")}><torusGeometry args={[r * 1.08, 0.035, 10, 96]} /></mesh>
      <mesh position={[0, depth * 0.55, 0]} material={glow(TECH.cyan, q(0.15 + 0.5 * lk))}><cylinderGeometry args={[r * 0.985, r * 0.985, 0.025, 96, 1, true]} /></mesh>
      <mesh position={[0, 0.01, 0]} receiveShadow material={mat("pcbDark", "#141b26")}><cylinderGeometry args={[r * 1.1, r * 1.12, 0.02, 64]} /></mesh>
      <mesh position={[0, 0.022, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[r * 0.985, 96]} />
        <meshStandardMaterial map={floorTex} emissive="#ffffff" emissiveMap={floorTex} emissiveIntensity={0.05 + 0.45 * lk} roughness={0.4} />
      </mesh>
      {/* the liquid: a rippling surface over a translucent body */}
      <mesh position={[0, 0.022 + L / 2, 0]} material={mat("white", "#0e6f96", { transparent: true, opacity: 0.42, emissive: TECH.cyan, emissiveIntensity: q(0.08 + 0.3 * lk), roughness: 0.1, depthWrite: false })}>
        <cylinderGeometry args={[r * 0.98, r * 0.98, L, 96, 1, true]} />
      </mesh>
      <mesh geometry={geo} position={[0, 0.022 + L, 0]} material={mat("white", "#178fc0", {
        transparent: true, opacity: 0.72, emissive: TECH.cyan, emissiveIntensity: q(0.1 + 0.45 * lk), roughness: 0.05, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02,
        side: THREE.DoubleSide, depthWrite: false,
      })} />
      {ringR > 0 && ringR < r * 0.97 && at && (
        <mesh position={[at[0], 0.022 + L + 0.012, at[2]]} rotation-x={-Math.PI / 2} material={glow("#d8fbff", q(0.9 * Math.exp(-t / 40)))}>
          <ringGeometry args={[ringR, ringR + 0.04 * r, 64]} />
        </mesh>
      )}
    </group>
  );
};

// ================================================================== the photo

/** Where the two faces sit in the `people` photo: [u from the left, v from the top, radius], all 0..1 of the picture. */
export const PHOTO_FACES: [number, number, number][] = [[0.3, 0.6, 0.055], [0.42, 0.56, 0.052]];

/** The photo, drawn once: a dusk sky, a sun, three mountain ridges and a lake; `people` adds two friends on the shore
 * (their faces at `PHOTO_FACES`). */
export function photoTexture(people = false): THREE.CanvasTexture {
  return canvasTexture(people ? "uni-photo-people" : "uni-photo", 768, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 330);
    sky.addColorStop(0, "#2b5fb8"); sky.addColorStop(0.55, "#6fa4e0"); sky.addColorStop(1, "#ffc58a");
    g.fillStyle = sky; g.fillRect(0, 0, 768, 512);
    const sun = g.createRadialGradient(520, 240, 6, 520, 240, 120);
    sun.addColorStop(0, "rgba(255,247,214,1)"); sun.addColorStop(0.25, "rgba(255,214,140,0.9)"); sun.addColorStop(1, "rgba(255,190,120,0)");
    g.fillStyle = sun; g.fillRect(380, 110, 280, 260);
    g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(520, 240, 34, 0, Math.PI * 2); g.fill();
    const ridge = (y0: number, amp: number, col: string, seed: string) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, 512);
      for (let x = 0; x <= 768; x += 24) g.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x / 90 + rnd(seed, 0) * 6)) - amp * 0.6 * rnd(seed, x));
      g.lineTo(768, 512); g.closePath(); g.fill();
    };
    ridge(300, 120, "#5a6f9c", "r1");
    // snow on the far ridge's peaks
    ridge(330, 90, "#3d5277", "r2");
    ridge(370, 60, "#24384f", "r3");
    const lake = g.createLinearGradient(0, 380, 0, 512);
    lake.addColorStop(0, "#5b86c4"); lake.addColorStop(1, "#1d3350");
    g.fillStyle = lake; g.fillRect(0, 390, 768, 122);
    g.fillStyle = "rgba(255,230,180,0.55)";
    for (let i = 0; i < 9; i++) g.fillRect(470 + rnd("glint", i) * 90, 400 + i * 11, 30 + rnd("glint2", i) * 50, 3);
    g.fillStyle = "#18271c"; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 400); g.quadraticCurveTo(160, 380, 300, 430); g.lineTo(260, 512); g.closePath(); g.fill();
    if (!people) return;
    const person = (u: number, v: number, r: number, skin: string, hair: string, coat: string) => {
      const x = u * 768, y = v * 512, R = r * 512;
      g.fillStyle = coat; g.beginPath(); g.roundRect(x - R * 1.7, y + R * 1.05, R * 3.4, 512 - y, R * 1.2); g.fill();
      g.fillStyle = skin; g.fillRect(x - R * 0.35, y + R * 0.7, R * 0.7, R * 0.6);
      g.beginPath(); g.ellipse(x, y, R * 0.88, R, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - R * 0.45, R * 0.95, R * 0.62, 0, Math.PI, Math.PI * 2); g.fill();
      g.fillStyle = "#2a1c16";
      g.beginPath(); g.arc(x - R * 0.32, y + R * 0.02, R * 0.09, 0, Math.PI * 2); g.arc(x + R * 0.32, y + R * 0.02, R * 0.09, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#8a3a2e"; g.lineWidth = R * 0.08; g.beginPath(); g.arc(x, y + R * 0.3, R * 0.3, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    };
    const [a, b] = PHOTO_FACES;
    person(a![0], a![1], a![2], "#e8b48f", "#3b2418", "#c2452f");
    person(b![0], b![1], b![2], "#b97f5a", "#16110e", "#2f6fb0");
  });
}

/** A photo card, `w` wide (3:2), lying flat facing +y (or `upright`, facing +z), with a thin white border. `bright` 0..1
 * brightens it; `grid` [cols, rows] draws it as tiles, each tinted cyan by `tileLit(i)` (row-major from the top-left);
 * `split` 0..1 breaks it into those tiles (8 × 6 by default) drifting apart and up; `opacity` fades it. */
export const PhotoTile: React.FC<Group & { w?: number; bright?: number; split?: number; grid?: [number, number]; tileLit?: (i: number) => number; opacity?: number; upright?: boolean; tint?: string; people?: boolean }> = ({
  w = 1.6, bright = 0, split = 0, grid, tileLit, opacity = 1, upright = false, tint = TECH.cyan, people = false, ...g
}) => {
  const h = w / 1.5;
  const tex = photoTexture(people);
  const b = q(bright);
  const sp = c01(split);
  const tiled = !!grid || sp > 0.001;
  const [n, m] = grid ?? [8, 6];
  const tiles = useMemo(() => {
    if (!tiled) return [];
    const tw = w / n, th = h / m;
    return Array.from({ length: n * m }, (_, i) => {
      const c = i % n, rw = Math.floor(i / n);
      const geo = new THREE.PlaneGeometry(tw, th);
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (c + uv.getX(k)) / n, (m - 1 - rw + uv.getY(k)) / m);
      const x = -w / 2 + (c + 0.5) * tw, y = h / 2 - (rw + 0.5) * th;
      return { geo, x, y, tw, th };
    });
  }, [tiled, n, m, w, h]);
  const op = c01(opacity);
  if (op < 0.004) return null;
  const picMat = (key: string) => (
    <meshStandardMaterial key={key} map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.08 + 0.85 * b} color={new THREE.Color(1, 1, 1).multiplyScalar(0.85 + 0.3 * b)}
      roughness={0.35} metalness={0} transparent={op < 1} opacity={op} side={THREE.DoubleSide} />
  );
  const gap = 1 - 0.07 * Math.min(1, sp * 5);
  const face = (
    <group>
      {/* the border card and its back */}
      {sp < 0.6 && (
        <mesh position={[0, 0, -0.012]} castShadow>
          <BevelGeometry args={[w + 0.09, h + 0.09, 0.02]} radius={0.006} />
          <meshStandardMaterial color="#f4f2ec" roughness={0.6} transparent opacity={op * (1 - sp / 0.6)} />
        </mesh>
      )}
      {!tiled && <mesh position={[0, 0, 0.0005]}><planeGeometry args={[w, h]} />{picMat("one")}</mesh>}
      {tiles.map((t, i) => {
        const dx = t.x / (w / 2), dy = t.y / (h / 2);
        const out = sp * sp;
        const px = t.x + out * (dx * w * 0.35 + (rnd("ptile", i) - 0.5) * w * 0.25);
        const py = t.y + out * (dy * h * 0.35 + (rnd("ptile", i + 300) - 0.5) * h * 0.25);
        const pz = 0.001 + sp * (0.15 + 0.6 * rnd("ptile", i + 600)) * w * 0.5;
        const tl = tileLit ? q(tileLit(i)) : 0;
        return (
          <group key={i} position={[px, py, pz]} rotation={[sp * (rnd("ptr", i) - 0.5) * 0.8, sp * (rnd("ptr", i + 50) - 0.5) * 0.8, sp * (rnd("ptr", i + 99) - 0.5) * 0.6]}>
            <mesh geometry={t.geo} scale={[gap, gap, 1]} castShadow>{picMat(`t${i}`)}</mesh>
            {sp > 0.05 && (
              <mesh position={[0, 0, -0.008]}><boxGeometry args={[t.tw * gap, t.th * gap, 0.014]} /><meshStandardMaterial color="#e9eef6" roughness={0.5} transparent={op < 1} opacity={op} /></mesh>
            )}
            {tl > 0 && (
              <mesh position={[0, 0, 0.004]} material={glow(tint, q(tl * 0.6 * op))}><planeGeometry args={[t.tw * gap, t.th * gap]} /></mesh>
            )}
          </group>
        );
      })}
    </group>
  );
  return <group {...g}>{upright ? face : <group rotation-x={-Math.PI / 2}>{face}</group>}</group>;
};

// ================================================================== beam

/** A glowing tapered beam from `from` to `to`, drawn on by `k` 0..1, with a bright head while it travels. */
export const CoreBeam: React.FC<{ from: V3; to: V3; k?: number; color?: string; r?: number; opacity?: number }> = ({ from, to, k = 1, color = TECH.cyan, r = 0.035, opacity = 1 }) => {
  const kk = q(k, 40);
  if (kk <= 0.001 || opacity < 0.01) return null;
  const end: V3 = [from[0] + (to[0] - from[0]) * kk, from[1] + (to[1] - from[1]) * kk, from[2] + (to[2] - from[2]) * kk];
  const s = seg(from, end);
  const o = q(opacity);
  return (
    <group>
      <mesh position={s.mid} quaternion={s.quat} material={glow(color, o)}><cylinderGeometry args={[r * 0.6, r, s.len, 14]} /></mesh>
      <mesh position={s.mid} quaternion={s.quat} material={glow(color, q(0.25 * o))}><cylinderGeometry args={[r * 1.8, r * 2.6, s.len, 14, 1, true]} /></mesh>
      <mesh position={from} material={glow(color, o)}><sphereGeometry args={[r * 1.6, 14, 10]} /></mesh>
      {kk < 0.999 && <mesh position={end} material={glow("#ffffff", o)}><sphereGeometry args={[r * 2.2, 14, 10]} /></mesh>}
      {kk >= 0.999 && <mesh position={to} material={glow(color, q(0.6 * o))}><sphereGeometry args={[r * 2.4, 14, 10]} /></mesh>}
    </group>
  );
};

// ================================================================== the PC

/** Layout of `PcTower` (units ≈ 10 cm; the case stands on y = 0, front toward +x, the glass side panel on +z; the
 * motherboard against the far wall facing +z). Points are world (tower-local) positions for beams, labels, the camera. */
export const PC = (() => {
  const box = { l: 4.4, h: 4.6, w: 2.1 };            // x, y, z outside
  const board = { x: -0.75, y: 2.85, z: -0.9, w: 2.44, h: 3.05, t: 0.06 };
  const face = board.z + board.t / 2;                // the board's top surface (z)
  const cpu: V3 = [-0.6, 3.55, face + 0.08];
  const card = { x: -0.5, y: 2.35, z: -0.285, l: 3.0, w: 1.15 };
  const slot: V3 = [card.x - 0.45, card.y - 0.05, face + 0.06];
  const vramLocal: [number, number][] = [];
  for (let i = 0; i < 4; i++) { vramLocal.push([-0.2 + (i - 1.5) * 0.24, -0.38]); vramLocal.push([-0.2 + (i - 1.5) * 0.24, 0.38]); }
  vramLocal.push([0.38, -0.13], [0.38, 0.13], [-0.78, -0.13], [-0.78, 0.13]);
  // the card hangs fans-down (rotated half a turn about x): local (x, y, z) → (card.x + x, card.y - y, card.z - z)
  const chipY = card.y - 0.12;
  const vram: V3[] = vramLocal.map(([x, z]) => [card.x + x, chipY, card.z - z]);
  const ramX = [0.17, 0.26, 0.35, 0.44];
  return {
    box, board, face, cpu, card, slot, vram,
    chip: [card.x - 0.2, chipY, card.z] as V3,
    ram: [0.3, 3.55, face + 0.44] as V3, ramX, ramY: 3.55, ramLen: 1.33,
    cooler: [-0.6, 3.55, 0.12] as V3,
    /** the bus trace on the board, RAM → CPU → slot, on the board's surface */
    bus: [[0.3, 3.0, face + 0.004], [-0.15, 3.0, face + 0.004], [-0.6, 2.75, face + 0.004], [-0.6, 2.42, face + 0.004]] as V3[],
    panel: { z: box.w / 2 + 0.01, slide: 5.2 },
  } as const;
})();

/** A fan on +y (blades from a texture, a square frame with rounded corners, a hub), turned by `a` radians; `led` lights
 * its ring in `color`. */
const CaseFan: React.FC<Group & { r?: number; a?: number; led?: number; color?: string; frame?: boolean }> = ({ r = 0.55, a = 0, led = 0, color = TECH.cyan, frame = true, ...g }) => (
  <group {...g}>
    {frame && <mesh position={[0, 0, 0]} material={mat("blackPlastic", "#15171d")} castShadow><BevelGeometry args={[r * 2.2, 0.24, r * 2.2]} radius={0.06} /></mesh>}
    {frame && <mesh position={[0, 0.121, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", "#050608")}><circleGeometry args={[r * 1.02, 48]} /></mesh>}
    <mesh rotation-x={-Math.PI / 2} rotation-z={-a} position={[0, 0.13, 0]}>
      <circleGeometry args={[r, 48]} />
      <meshStandardMaterial map={fanTexture(7)} alphaTest={0.5} roughness={0.45} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.15, 0]} material={mat("glossy", "#1d2028")}><cylinderGeometry args={[r * 0.26, r * 0.28, 0.05, 32]} /></mesh>
    <mesh position={[0, 0.15, 0]} rotation-x={-Math.PI / 2} material={glow(color, q(0.1 + 0.9 * led))}><ringGeometry args={[r * 1.02, r * 1.1, 64]} /></mesh>
    {frame && [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
      <mesh key={i} position={[sx! * r * 0.95, 0.125, sz! * r * 0.95]} rotation-x={-Math.PI / 2} material={mat("brushed")}><circleGeometry args={[0.035, 12]} /></mesh>
    ))}
  </group>
);

/** The graphics card, modelled fans-up (backplate on y = 0) like Hero's GPUCard, with its own memory chips lit by
 * `vramLit`, the die by `gpuLit`, and `see` turning shroud, fins and backplate to x-ray. */
const TowerCard: React.FC<Group & { vramLit?: number; gpuLit?: number; see?: number; f?: number; seed?: string }> = ({ vramLit = 0, gpuLit = 0.3, see = 0, f = 0, seed = "pc-gpu", ...g }) => {
  const L = PC.card.l, W = PC.card.w;
  const s = q(see);
  const solid = s > 0 ? { transparent: true, opacity: q(1 - s), depthWrite: s < 0.5 } : undefined;
  const xr = s > 0.02;
  const vl = q(vramLit);
  const fins = useMemo(() => {
    const n = 80, hh = 0.26;
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, hh, W * 0.9), mat("aluminium"), n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { m.makeTranslation(-L * 0.43 + (i + 0.5) * (L * 0.86 / n), hh / 2, 0); im.setMatrixAt(i, m); }
    im.castShadow = true;
    return im;
  }, [L, W]);
  fins.material = s > 0 ? mat("aluminium", undefined, solid) : mat("aluminium");
  fins.visible = s < 0.98;
  const span = L * 0.86, fr = 0.4;
  return (
    <group {...g}>
      {/* backplate */}
      <mesh position={[0, 0.01, 0]} material={mat("brushed", "#3a3e48", solid)} castShadow><BevelGeometry args={[L, 0.02, W]} radius={0.006} /></mesh>
      <GPUBoard seed={seed} lit={gpuLit} position={[0, 0.05, 0]} />
      {/* the card's own memory chips: glowing tops over Hero's chips */}
      {PC.vram.map((_, i) => {
        const vx = PC.vram[i]![0] - PC.card.x, vz = PC.card.z - PC.vram[i]![2];
        return (
          <group key={i} position={[vx, 0.05 + 0.03 + 0.027, vz]}>
            <mesh rotation-x={-Math.PI / 2} material={glow(TECH.pink, q(0.05 + 0.95 * vl * (0.8 + 0.2 * rnd(`${seed}-v`, i + Math.floor(f / 8)))))}><planeGeometry args={[0.13, 0.09]} /></mesh>
          </group>
        );
      })}
      <primitive object={fins} position={[0, 0.09, 0]} />
      {[-0.28, -0.1, 0.1, 0.28].map((z, i) => (
        <mesh key={i} position={[0, 0.18, z * W]} rotation-z={Math.PI / 2} material={mat("copper", undefined, solid)}><cylinderGeometry args={[0.025, 0.025, L * 0.88, 12]} /></mesh>
      ))}
      {/* the shroud with three fans; its side plate and accent strip face -z (toward the glass once the card hangs) */}
      <group position={[0, 0.38, 0]}>
        {Array.from({ length: 4 }, (_, i) => {
          const x0 = -span / 2 + (i * span) / 3;
          const wb = i === 0 || i === 3 ? 0.22 : 0.08;
          const cx = i === 0 ? x0 - wb / 2 + 0.06 : i === 3 ? x0 + wb / 2 - 0.06 : x0;
          return <mesh key={i} position={[cx, 0.04, 0]} material={mat("glossy", "#16181e", solid)} castShadow><BevelGeometry args={[wb, 0.08, W]} radius={0.025} /></mesh>;
        })}
        {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0.04, sd * (W / 2 - 0.04)]} material={mat("glossy", "#16181e", solid)}><BevelGeometry args={[span, 0.08, 0.08]} radius={0.025} /></mesh>)}
        {Array.from({ length: 3 }, (_, i) => (
          <CaseFan key={i} r={fr} a={f * 0.5 + i * 0.9} frame={false} led={0.2} color={TECH.cyan} position={[-span / 2 + ((i + 0.5) * span) / 3, -0.13, 0]} />
        ))}
        <mesh position={[0, 0.02, -W / 2 - 0.014]} material={mat("brushed", "#7c838f", solid)}><BevelGeometry args={[L, 0.16, 0.025]} radius={0.008} /></mesh>
        <mesh position={[0, 0.06, -W / 2 - 0.03]} material={glow(TECH.cyan, q(0.5 * (1 - s)))}><boxGeometry args={[span * 0.9, 0.014, 0.006]} /></mesh>
        {xr && (
          <mesh position={[0, -0.12, 0]} material={xray(TECH.cyan, s)}><BevelGeometry args={[L * 1.01, 0.52, W * 1.02]} radius={0.04} /></mesh>
        )}
      </group>
      {/* the bracket at the back end and the power plug at the front end */}
      <mesh position={[-L / 2 - 0.02, 0.2, 0.05]} material={mat("brushed", "#9aa1ac")}><boxGeometry args={[0.03, 0.55, W * 1.05]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[-L / 2 - 0.04, 0.2, -0.3 + i * 0.25]} material={mat("blackPlastic")}><boxGeometry args={[0.02, 0.12, 0.18]} /></mesh>)}
      <mesh position={[L / 2 - 0.25, 0.16, -W / 2 + 0.07]} material={mat("blackPlastic")}><BevelGeometry args={[0.3, 0.12, 0.1]} radius={0.01} /></mesh>
    </group>
  );
};

/** A gaming PC tower (see `PC`). `panel` 0 on → 1 slid off the front (the tempered-glass side panel); `ramLit` the RAM
 * sticks' chips and light bars; `vramLit` the card's own memory chips; `gpuLit` its die; `cardSee` the card's shroud
 * to x-ray (its chips face down); `slotLit` the PCIe x16 slot's gold contacts; `busLit` the bus traces RAM → CPU →
 * slot, with pulses running on `f`; `cpuLit` the CPU; `fanLed` the case fans' rings; `f` spins the fans; `cardLift` 0..1
 * draws the card out of its slot toward +z and tips its fans toward the viewer (its chips show from the front). */
export const PcTower: React.FC<Group & {
  panel?: number; ramLit?: number; vramLit?: number; gpuLit?: number; cardSee?: number; slotLit?: number; busLit?: number; cpuLit?: number;
  fanLed?: number; f?: number; seed?: string; cardLift?: number;
}> = ({ panel = 0, ramLit = 0, vramLit = 0, gpuLit = 0.3, cardSee = 0, slotLit = 0, busLit = 0, cpuLit = 0, fanLed = 0.7, f = 0, seed = "pc", cardLift = 0, ...g }) => {
  const { box, board, face, card } = PC;
  const hl = box.l / 2, hw = box.w / 2;
  const steel = mat("glossy", "#1b1e25", { roughness: 0.38, metalness: 0.55, clearcoat: 0.4 });
  const rl = q(ramLit), sl = q(slotLit), bl = q(busLit), cl = q(cpuLit);
  const pk = c01(panel);
  const a = f * 0.35;
  return (
    <group {...g}>
      {/* ---- the case: floor, roof, back, front (mesh), the far side, feet, a PSU shroud */}
      <mesh position={[0, 0.06, 0]} material={steel} castShadow receiveShadow><BevelGeometry args={[box.l, 0.12, box.w]} radius={0.03} /></mesh>
      <mesh position={[0, box.h - 0.06, 0]} material={steel} castShadow receiveShadow><BevelGeometry args={[box.l, 0.12, box.w]} radius={0.03} /></mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={`top${i}`} position={[-1.4 + i * 0.35, box.h + 0.002, 0]} material={mat("blackPlastic", "#0a0b0e")}><boxGeometry args={[0.2, 0.006, box.w * 0.7]} /></mesh>
      ))}
      <mesh position={[-hl + 0.04, box.h / 2, 0]} material={steel} castShadow><BevelGeometry args={[0.08, box.h - 0.2, box.w]} radius={0.02} /></mesh>
      <mesh position={[0, box.h / 2, -hw + 0.03]} material={steel} receiveShadow><BevelGeometry args={[box.l, box.h, 0.06]} radius={0.02} /></mesh>
      {/* front: a vented mesh panel with a lit seam, the fans behind it show through */}
      <mesh position={[hl - 0.04, box.h / 2, 0]} material={mat("blackPlastic", "#14161b", { transparent: true, opacity: 0.55, depthWrite: false })}>
        <BevelGeometry args={[0.08, box.h - 0.2, box.w]} radius={0.02} />
      </mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[hl - 0.01, box.h / 2, sd * (hw - 0.05)]} material={steel}><BevelGeometry args={[0.1, box.h - 0.2, 0.1]} radius={0.02} /></mesh>)}
      <mesh position={[hl + 0.005, box.h / 2, hw - 0.12]} material={glow(TECH.violet, q(0.3 + 0.6 * fanLed))}><boxGeometry args={[0.01, box.h - 0.5, 0.02]} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <mesh key={`ft${i}`} position={[sx! * (hl - 0.3), -0.0, sz! * (hw - 0.2)]} material={mat("rubber")}><cylinderGeometry args={[0.12, 0.14, 0.06, 20]} /></mesh>
      ))}
      <mesh position={[0, 0.5, 0.0]} material={mat("glossy", "#1e2129", { roughness: 0.4, metalness: 0.5 })} castShadow receiveShadow><BevelGeometry args={[box.l - 0.16, 0.76, box.w - 0.12]} radius={0.03} /></mesh>
      <mesh position={[0.4, 0.885, hw - 0.07]} material={glow(TECH.cyan, q(0.25 + 0.5 * fanLed))}><boxGeometry args={[2.6, 0.012, 0.012]} /></mesh>
      {/* back: the IO cut-out, seven expansion brackets, the exhaust fan's grille */}
      <mesh position={[-hl - 0.002, 3.85, -0.55]} material={mat("brushed", "#8b929c")}><boxGeometry args={[0.01, 0.5, 0.25]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`br${i}`} position={[-hl - 0.004, 2.45 - i * 0.2, -0.1]} material={mat("brushed", i < 2 ? "#a7adb6" : "#70767f")}><boxGeometry args={[0.012, 0.15, 0.9]} /></mesh>
      ))}
      {/* ---- the case fans: three behind the front, one exhaust at the back near the CPU */}
      {[1.55, 2.75, 3.95].map((y, i) => (
        <CaseFan key={`cf${i}`} r={0.5} a={a + i * 0.7} led={fanLed} color={i === 1 ? TECH.violet : TECH.cyan} position={[hl - 0.22, y, 0.05]} rotation-z={-Math.PI / 2} />
      ))}
      <CaseFan r={0.48} a={-a} led={fanLed} color={TECH.cyan} position={[-hl + 0.22, 3.85, 0.05]} rotation-z={Math.PI / 2} />
      {/* ---- the motherboard */}
      <group position={[board.x, board.y, board.z]} rotation-x={Math.PI / 2}>
        <Board size={[board.w, board.h]} thick={board.t} seed={`${seed}-mb`} dark parts={180}
          avoid={[[0.15, -0.7, 0.9, 0.9], [0.9, -0.7, 0.4, 1.5], [-0.3, 0.55, 1.7, 0.25], [-0.3, 1.3, 1.7, 0.2]]} />
      </group>
      {/* IO shroud, VRM heatsinks round the socket, chipset and M.2 heatsinks, the 24-pin plug, the CMOS cell */}
      <mesh position={[-1.75, 3.85, face + 0.12]} material={mat("brushed", "#4a505b")} castShadow><BevelGeometry args={[0.38, 0.9, 0.24]} radius={0.04} /></mesh>
      <mesh position={[-1.12, 3.55, face + 0.11]} material={mat("brushed", "#5a616d")} castShadow><BevelGeometry args={[0.2, 0.9, 0.22]} radius={0.03} /></mesh>
      <mesh position={[-0.6, 4.2, face + 0.11]} material={mat("brushed", "#5a616d")} castShadow><BevelGeometry args={[0.9, 0.18, 0.22]} radius={0.03} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`vf${i}`} position={[-1.12, 3.2 + i * 0.13, face + 0.225]} material={mat("brushed", "#7b8390")}><boxGeometry args={[0.21, 0.04, 0.01]} /></mesh>
      ))}
      <mesh position={[0.05, 1.75, face + 0.05]} material={mat("brushed", "#3e444e")} castShadow><BevelGeometry args={[0.6, 0.5, 0.1]} radius={0.02} /></mesh>
      <mesh position={[-0.75, 2.02, face + 0.035]} material={mat("brushed", "#4a505b")}><BevelGeometry args={[1.0, 0.22, 0.07]} radius={0.02} /></mesh>
      <mesh position={[0.4, 2.6, face + 0.1]} material={mat("blackPlastic", "#202329")} castShadow><BevelGeometry args={[0.1, 0.55, 0.2]} radius={0.015} /></mesh>
      <mesh position={[-0.2, 1.62, face + 0.02]} rotation-x={Math.PI / 2} material={mat("solder")}><cylinderGeometry args={[0.1, 0.1, 0.03, 24]} /></mesh>
      {/* the second (x4) slot lower down */}
      <mesh position={[card.x - 0.45, 1.55, face + 0.05]} material={mat("blackPlastic", "#16181d")}><BevelGeometry args={[1.45, 0.1, 0.1]} radius={0.015} /></mesh>
      {/* ---- the CPU socket, the chip and the tower cooler over it */}
      <group position={[PC.cpu[0], PC.cpu[1], face]}>
        <mesh position={[0, 0, 0.02]} material={mat("brushed", "#8d949f")}><BevelGeometry args={[0.66, 0.66, 0.04]} radius={0.01} /></mesh>
        <mesh position={[0.36, 0, 0.04]} material={mat("brushed", "#b9bfc9")}><boxGeometry args={[0.02, 0.6, 0.02]} /></mesh>
        <mesh position={[0, 0, 0.05]} material={mat("brushed", "#cfd4dc")}><BevelGeometry args={[0.5, 0.5, 0.03]} radius={0.01} /></mesh>
        <mesh position={[0, 0, 0.07]} material={lit(TECH.amber, cl * 0.6, "#2a2a30")}><boxGeometry args={[0.3, 0.3, 0.004]} /></mesh>
        <mesh position={[0, 0, 0.1]} material={mat("copper", "#c97f4d")} castShadow><BevelGeometry args={[0.42, 0.42, 0.06]} radius={0.01} /></mesh>
        {/* heat pipes: out of the base along +z into the fin stack */}
        {[-0.15, -0.05, 0.05, 0.15].map((x, i) => (
          <mesh key={i} position={[x, (i % 2 ? 0.12 : -0.12), 0.65]} rotation-x={Math.PI / 2} material={mat("copper")} castShadow><cylinderGeometry args={[0.035, 0.035, 1.15, 12]} /></mesh>
        ))}
        {Array.from({ length: 30 }, (_, i) => (
          <mesh key={`fin${i}`} position={[-0.0, 0, 0.5 + i * 0.034]} material={mat("aluminium", "#d5d9e0")} castShadow receiveShadow><boxGeometry args={[1.0, 1.3, 0.012]} /></mesh>
        ))}
        <mesh position={[0, 0, 1.52]} material={mat("brushed", "#9ca3ae")} castShadow><BevelGeometry args={[1.02, 1.32, 0.04]} radius={0.01} /></mesh>
        {/* the cooler's fan on its front face (+x) */}
        <CaseFan r={0.52} a={a * 1.3} led={fanLed * 0.8} color={TECH.violet} position={[0.62, 0, 0.99]} rotation-z={-Math.PI / 2} />
      </group>
      {/* ---- the RAM: four sticks right of the socket, heat-spreaders and light bars */}
      {PC.ramX.map((x, i) => (
        <group key={`ram${i}`} position={[x, PC.ramY, face]}>
          <mesh position={[0, 0, 0.03]} material={mat("blackPlastic", "#1a1c21")}><BevelGeometry args={[0.07, PC.ramLen + 0.14, 0.06]} radius={0.01} /></mesh>
          <mesh position={[0, 0, 0.23]} material={mat("pcbDark", "#173322")}><boxGeometry args={[0.012, PC.ramLen, 0.32]} /></mesh>
          {Array.from({ length: 8 }, (_, j) => (
            <mesh key={j} position={[0.012, -PC.ramLen / 2 + 0.1 + j * 0.162, 0.24]} material={lit(TECH.cyan, rl * 0.7, "#101216")}><boxGeometry args={[0.012, 0.12, 0.1]} /></mesh>
          ))}
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[sd * 0.024, 0, 0.22]} material={mat("brushed", "#6a717d", rl > 0.3 ? { transparent: true, opacity: 0.5, depthWrite: false } : undefined)} castShadow>
              <BevelGeometry args={[0.022, PC.ramLen + 0.04, 0.38]} radius={0.008} />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.43]} material={glow(i % 2 ? TECH.violet : TECH.cyan, q(0.25 + 0.75 * Math.max(rl, 0.35 * fanLed)))}><BevelGeometry args={[0.07, PC.ramLen, 0.05]} radius={0.01} /></mesh>
        </group>
      ))}
      {/* ---- the PCIe x16 slot: a reinforced slot with gold contacts, then the card in it */}
      <group position={[PC.slot[0], PC.slot[1], face]}>
        <mesh position={[0, 0, 0.055]} material={mat("brushed", "#9aa1ab")} castShadow><BevelGeometry args={[1.5, 0.16, 0.11]} radius={0.02} /></mesh>
        <mesh position={[0, 0, 0.113]} material={mat("blackPlastic", "#08090b")}><boxGeometry args={[1.42, 0.05, 0.004]} /></mesh>
        {Array.from({ length: 36 }, (_, i) => (
          <mesh key={i} position={[-0.68 + i * 0.039, 0, 0.116]} material={sl > 0.02 ? glow(TECH.amber, q(0.3 + 0.7 * sl)) : mat("gold")}><boxGeometry args={[0.02, 0.04, 0.004]} /></mesh>
        ))}
        <mesh position={[0.82, 0, 0.06]} material={mat("blackPlastic", "#202329")}><BevelGeometry args={[0.1, 0.16, 0.12]} radius={0.015} /></mesh>
        {sl > 0.02 && <mesh position={[0, 0, 0.12]} material={glow(TECH.amber, q(0.35 * sl))}><boxGeometry args={[1.6, 0.26, 0.004]} /></mesh>}
      </group>
      <TowerCard vramLit={vramLit} gpuLit={gpuLit} see={cardSee} f={f} seed={`${seed}-gpu`} position={[card.x, card.y + 0.05 * c01(cardLift), card.z + 0.45 * c01(cardLift)]} rotation={[Math.PI - 0.5 * c01(cardLift), 0, 0]} />
      {/* ---- the bus: four parallel traces RAM → CPU → slot, with pulses */}
      {bl > 0.01 && PC.bus.slice(0, -1).flatMap((p0, si) => {
        const p1 = PC.bus[si + 1]!;
        return [-0.06, -0.02, 0.02, 0.06].map((o, k) => {
          const horiz = Math.abs(p1[1] - p0[1]) < Math.abs(p1[0] - p0[0]);
          const a0: V3 = horiz ? [p0[0], p0[1] + o, p0[2]] : [p0[0] + o, p0[1], p0[2]];
          const a1: V3 = horiz ? [p1[0], p1[1] + o, p1[2]] : [p1[0] + o, p1[1], p1[2]];
          const s = seg(a0, a1);
          return <mesh key={`bus${si}-${k}`} position={s.mid} quaternion={s.quat} material={glow(TECH.amber, q(0.25 + 0.75 * bl))}><cylinderGeometry args={[0.011, 0.011, s.len + 0.022, 6]} /></mesh>;
        });
      })}
      {bl > 0.01 && Array.from({ length: 4 }, (_, i) => {
        const u = ((f / 45 + i / 4) % 1) * (PC.bus.length - 1);
        const si = Math.floor(u), t = u - si;
        const p0 = PC.bus[si]!, p1 = PC.bus[si + 1]!;
        const p: V3 = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + 0.015];
        return <mesh key={`pulse${i}`} position={p} material={glow("#fff2d0", q(bl))}><sphereGeometry args={[0.045, 12, 8]} /></mesh>;
      })}
      {/* ---- the tempered-glass side panel on +z, with its black frame; slides off toward +x */}
      {pk < 0.999 && (
        <group position={[pk * PC.panel.slide, 0, PC.panel.z + 0.25 * Math.sin(Math.PI * Math.min(1, pk * 2))]}>
          <mesh position={[0, box.h / 2, 0]} material={mat("glass", "#9fb2c8", { opacity: 0.16 })}><BevelGeometry args={[box.l - 0.1, box.h - 0.1, 0.03]} radius={0.01} /></mesh>
          {([[0, box.h - 0.1, box.l - 0.1, 0.1], [0, 0.1, box.l - 0.1, 0.1], [-hl + 0.1, box.h / 2, 0.1, box.h - 0.1], [hl - 0.1, box.h / 2, 0.1, box.h - 0.1]] as const).map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0.018]} material={mat("glossy", "#0b0c0f")}><boxGeometry args={[w, h, 0.006]} /></mesh>
          ))}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
            <mesh key={`th${i}`} position={[sx! * (hl - 0.18), box.h / 2 + sy! * (box.h / 2 - 0.18), 0.03]} rotation-x={Math.PI / 2} material={mat("brushed")}><cylinderGeometry args={[0.05, 0.05, 0.03, 16]} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// ================================================================== the copy pipe

/** A long glass tube from `from` to `to` with `n` glowing data blocks in single file: `flow` 0..1 moves the file
 * through (at 0 they queue before the entrance; at 1 the last has left the far end unless `jam`); `jam` 0..1 bunches them
 * up against the far end; `dir` -1 runs it the other way; `color`, `opacity`. */
export const CopyPipe: React.FC<{ from: V3; to: V3; flow?: number; n?: number; jam?: number; dir?: 1 | -1; opacity?: number; color?: string; r?: number }> = ({
  from, to, flow = 0, n = 10, jam = 0, dir = 1, opacity = 1, color = TECH.cyan, r = 0.16,
}) => {
  const ref = useRef<THREE.Group>(null);
  const [a, b] = dir === 1 ? [from, to] : [to, from];
  const s = seg(a, b);
  const L = s.len;
  const cube = r * 1.05;
  const sp = (cube * 1.7) / L;
  const jg = (cube * 1.12) / L;
  const fl = c01(flow), jm = c01(jam);
  useLayoutEffect(() => fadeTree(ref.current, opacity));
  const rings = Math.max(2, Math.floor(L / 0.7));
  return (
    <group ref={ref} position={s.mid} quaternion={s.quat}>
      <mesh material={mat("glass", "#cfeaff", { opacity: 0.2 })}><cylinderGeometry args={[r, r, L, 40, 1, true]} /></mesh>
      <mesh material={glow(color, 0.08)}><cylinderGeometry args={[r * 0.98, r * 0.98, L, 40, 1, true]} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0, sd * L / 2, 0]}>
          <mesh material={mat("brushed", "#b9c0ca")} castShadow><cylinderGeometry args={[r * 1.35, r * 1.35, 0.16, 40, 1, true]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#d0d5dd")}><torusGeometry args={[r * 1.35, 0.02, 8, 40]} /></mesh>
          <mesh position={[0, sd * 0.081, 0]} rotation-x={sd > 0 ? -Math.PI / 2 : Math.PI / 2} material={glow(color, 0.6)}><ringGeometry args={[r * 1.0, r * 1.33, 40]} /></mesh>
        </group>
      ))}
      {Array.from({ length: rings }, (_, i) => (
        <mesh key={i} position={[0, -L / 2 + ((i + 1) * L) / (rings + 1), 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#9aa1ab")}><torusGeometry args={[r * 1.04, 0.012, 6, 40]} /></mesh>
      ))}
      {Array.from({ length: n }, (_, i) => {
        let u = fl * (1 + (n - 1) * sp + sp) - i * sp - sp * 0.5;
        if (jm > 0) u = Math.min(u, 1 - (i + 0.5) * jg + (1 - jm) * 2);
        if (u > 1 + sp) return null;
        const y = -L / 2 + u * L;
        const inside = u >= 0 && u <= 1;
        return (
          <mesh key={i} position={[0, y, 0]} rotation={[0.3 * i, u * 4 + i, 0.2 * i]} material={lit(color, inside ? 0.95 : 0.6, "#0d2233")} castShadow>
            <BevelGeometry args={[cube, cube, cube]} radius={cube * 0.12} />
          </mesh>
        );
      })}
    </group>
  );
};

// ================================================================== the tap

/** One glowing outlet under a tank (the group's origin is the tank's bottom face): a flange, a nozzle and a lip ring;
 * below it a stream `stream` 0..1 thick falls `drop` into a basin that splits it into one trough per target
 * (`targets`, group-local points, usually three); `limit` 0..1 flashes a red ring round the tap; `f` runs the water. */
export const Tap: React.FC<Group & { stream?: number; targets?: V3[]; limit?: number; f?: number; drop?: number; color?: string }> = ({
  stream = 0.6, targets = [[-1.6, -2.4, 0.8], [0, -2.4, 1.6], [1.6, -2.4, 0.8]], limit = 0, f = 0, drop = 1.4, color = TECH.cyan, ...g
}) => {
  const st = q(stream);
  const lm = q(limit);
  const sr = 0.02 + 0.1 * st;
  const basinY = -0.3 - drop;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.22));
  return (
    <group {...g}>
      <mesh position={[0, -0.03, 0]} material={mat("brushed", "#aab1bc")} castShadow><cylinderGeometry args={[0.36, 0.36, 0.06, 40]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * 0.3, -0.065, Math.sin((i / 8) * Math.PI * 2) * 0.3]} material={mat("solder")}><cylinderGeometry args={[0.025, 0.025, 0.02, 6]} /></mesh>
      ))}
      <mesh position={[0, -0.18, 0]} material={mat("brushed", "#c3c9d2")} castShadow><cylinderGeometry args={[0.14, 0.17, 0.24, 32]} /></mesh>
      <mesh position={[0, -0.3, 0]} rotation-x={Math.PI / 2} material={glow(color, q(0.35 + 0.65 * st))}><torusGeometry args={[0.13, 0.025, 10, 32]} /></mesh>
      {/* the valve wheel on the side */}
      <group position={[0.24, -0.15, 0]} rotation-z={Math.PI / 2}>
        <mesh material={mat("brushed")}><cylinderGeometry args={[0.03, 0.03, 0.16, 10]} /></mesh>
        <mesh position={[0, 0.1, 0]} rotation-x={Math.PI / 2} material={mat("white", "#c23a2a", { roughness: 0.4, clearcoat: 0.8 })}><torusGeometry args={[0.1, 0.018, 8, 24]} /></mesh>
      </group>
      {/* the limit ring */}
      {lm > 0 && (
        <group position={[0, -0.18, 0]} rotation-x={Math.PI / 2}>
          <mesh material={glow("#ff3b3b", q(lm * pulse))}><torusGeometry args={[0.3 + 0.06 * pulse, 0.035, 10, 48]} /></mesh>
          <mesh material={glow("#ff3b3b", q(0.35 * lm * (1 - pulse)))}><torusGeometry args={[0.45 + 0.2 * (1 - pulse), 0.02, 8, 48]} /></mesh>
        </group>
      )}
      {/* the stream */}
      {st > 0.01 && (
        <group>
          <mesh position={[0, -0.3 - drop / 2, 0]} material={glow(color, 0.9)}><cylinderGeometry args={[sr * 0.85, sr, drop, 20, 1, true]} /></mesh>
          <mesh position={[0, -0.3 - drop / 2, 0]} material={glow(color, 0.22)}><cylinderGeometry args={[sr * 1.6, sr * 2, drop, 20, 1, true]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => {
            const u = ((f / 20 + i / 5) % 1);
            return <mesh key={i} position={[0, -0.3 - u * drop, 0]} material={glow("#ffffff", 0.8)}><sphereGeometry args={[sr * 1.1, 10, 8]} /></mesh>;
          })}
        </group>
      )}
      {/* the basin and its splash */}
      <group position={[0, basinY, 0]}>
        <mesh material={mat("brushed", "#9ea6b3", { side: THREE.DoubleSide })} castShadow><cylinderGeometry args={[0.42, 0.32, 0.2, 40, 1, true]} /></mesh>
        <mesh position={[0, -0.1, 0]} material={mat("brushed", "#8b929e")}><cylinderGeometry args={[0.32, 0.32, 0.02, 40]} /></mesh>
        <mesh position={[0, 0.1, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#c3c9d2")}><torusGeometry args={[0.42, 0.025, 8, 40]} /></mesh>
        <mesh position={[0, 0.03, 0]} rotation-x={-Math.PI / 2} material={glow(color, q(0.2 + 0.7 * st))}><circleGeometry args={[0.39, 40]} /></mesh>
        {st > 0.01 && <mesh position={[0, 0.045, 0]} rotation-x={-Math.PI / 2} material={glow("#e6fdff", q(0.6 * (1 - ((f / 15) % 1))))}><ringGeometry args={[0.08 + 0.28 * ((f / 15) % 1), 0.11 + 0.28 * ((f / 15) % 1), 32]} /></mesh>}
      </group>
      {/* one trough per target, open on top, the flow glowing along it */}
      {targets.map((t, i) => {
        const dx = t[0], dz = t[2], dy = t[1] - basinY;
        const hz = Math.hypot(dx, dz);
        const len = Math.hypot(hz, dy);
        const yaw = Math.atan2(-dz, dx), pitch = Math.atan2(dy, hz);
        const tr = 0.14;
        return (
          <group key={i} position={[0, basinY, 0]} rotation-y={yaw}>
            <group rotation-z={pitch}>
              <mesh position={[len / 2 + 0.2, 0, 0]} rotation-z={-Math.PI / 2} material={mat("brushed", "#a9b0bb", { side: THREE.DoubleSide })} castShadow receiveShadow>
                <cylinderGeometry args={[tr, tr, len - 0.4, 24, 1, true, 0, Math.PI]} />
              </mesh>
              {[0.25, len - 0.2].map((x, k) => (
                <mesh key={k} position={[x, 0, 0]} rotation-y={Math.PI / 2} material={mat("brushed", "#c3c9d2")}><torusGeometry args={[tr, 0.016, 6, 24, Math.PI]} /></mesh>
              ))}
              {st > 0.01 && (
                <mesh position={[len / 2 + 0.2, -tr * 0.72, 0]} rotation-x={-Math.PI / 2} material={glow(color, q(0.4 + 0.5 * st))}>
                  <planeGeometry args={[len - 0.4, tr * 1.3 * (0.35 + 0.65 * st)]} />
                </mesh>
              )}
              {st > 0.01 && Array.from({ length: 4 }, (_, k) => {
                const u = ((f / 30 + k / 4 + i * 0.13) % 1);
                return <mesh key={`g${k}`} position={[0.25 + u * (len - 0.45), -tr * 0.65, 0]} material={glow("#ffffff", q(0.8 * st))}><sphereGeometry args={[0.03, 8, 6]} /></mesh>;
              })}
            </group>
          </group>
        );
      })}
    </group>
  );
};

/** A round gauge facing +z (radius `r`): a brushed bezel, a dark face, ticks and a green → amber → red arc, a needle
 * at `k` 0..1 (lower-left to lower-right through the top), a hub. No numbers: the figure is a label from params. */
export const TapGauge: React.FC<Group & { k?: number; r?: number; glowK?: number }> = ({ k = 0, r = 0.8, glowK = 0.6, ...g }) => {
  const ang = (t: number) => ((225 - 270 * c01(t)) * Math.PI) / 180;
  const arcs: [number, number, string][] = [[0, 0.6, TECH.lime], [0.6, 0.85, TECH.amber], [0.85, 1, "#ff3b3b"]];
  const kk = q(k, 60);
  const gk = q(glowK);
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#c3c9d2")} castShadow><cylinderGeometry args={[r * 1.12, r * 1.16, 0.14, 64]} /></mesh>
      <mesh position={[0, 0, 0.072]} material={mat("brushed", "#e0e4ea")}><torusGeometry args={[r * 1.06, r * 0.05, 12, 64]} /></mesh>
      <mesh position={[0, 0, 0.071]} material={mat("glossy", "#0b0f1a")}><circleGeometry args={[r, 64]} /></mesh>
      {arcs.map(([a0, a1, c], i) => (
        <mesh key={i} position={[0, 0, 0.076]} material={glow(c, q(0.35 + 0.6 * gk))}><ringGeometry args={[r * 0.78, r * 0.88, 48, 1, ang(a1), ang(a0) - ang(a1)]} /></mesh>
      ))}
      {Array.from({ length: 11 }, (_, i) => {
        const a = ang(i / 10);
        return (
          <mesh key={`t${i}`} position={[Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, 0.078]} rotation-z={a} material={mat("white", "#dfe6f2")}>
            <boxGeometry args={[i % 5 === 0 ? r * 0.14 : r * 0.08, r * 0.022, 0.004]} />
          </mesh>
        );
      })}
      <group position={[0, 0, 0.09]} rotation-z={ang(kk) - Math.PI / 2}>
        <mesh position={[0, r * 0.38, 0]} material={glow("#ff5a3c", 1)}><boxGeometry args={[r * 0.04, r * 0.82, 0.012]} /></mesh>
        <mesh position={[0, -r * 0.1, 0]} material={mat("blackPlastic", "#2a2d34")}><boxGeometry args={[r * 0.07, r * 0.2, 0.012]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.1]} rotation-x={Math.PI / 2} material={mat("brushed", "#9aa1ad")}><cylinderGeometry args={[r * 0.09, r * 0.09, 0.04, 24]} /></mesh>
      <mesh position={[0, 0, 0.13]} material={glass_()}><circleGeometry args={[r * 1.02, 64]} /></mesh>
    </group>
  );
};
const glass_ = () => mat("glass", "#dbeaff", { opacity: 0.12 });

