// A double-action six-shot revolver and how its cylinder turns (first made for v-20261218-72, Sholay's three clicks):
// the revolver in its own units (1 unit = 10 cm, barrel along +x, the top chamber in line with the barrel at y 0, the
// cylinder's axis at `REV.axis`): frame with a see-through side plate on `ghost`, barrel, front sight, wooden grip,
// trigger that swings back on `pull`, hammer that rises on `cock` 0..1 and falls, the hand (pawl) that rises from the
// trigger on `pawl` and pushes a tooth of the ratchet star on the cylinder's back, the cylinder stop that drops into a
// notch on `lock`; the cylinder (`Cylinder`): six chambers turning by `rot` (in chambers), each loaded or empty
// (`loaded`), each hole able to glow a colour (`glow`), a spin blur; the cylinder swings out of the frame on `swing`.
// Places: a rocky ravine hideout at noon (sand, seeded boulders, dry scrub, a flat rock as a table, a cloth tent, a dead
// tree), a gunsmith's workbench under a hanging lamp, the ravine's rim against the sky with a circling vulture, a gloved
// hand that holds the revolver up, muzzle flashes and smoke puffs, standing coins that tip over, a cartridge belt.
// Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** hard noon sun over the ravine */
export const RAVINE_SUN: V3 = [-10, 16, 8];
export const RAVINE_FOG = { near: 30, far: 220 };
export const RAVINE_FOG_COLOR = "#e8d9bd";
/** the workbench: warm lamp light from above-front */
export const BENCH_SUN: V3 = [4, 14, 10];
export const BENCH_FOG = { near: 6, far: 40 };
export const BENCH_FOG_COLOR = "#cbbfae";

const matCache = new Map<string, THREE.Material>();
export function rm(key: string, color: string, rough = 0.6, metal = 0.05, o = 1, emissive?: string, glow = 0): THREE.Material {
  const oo = Math.round(clamp01(o) * 20) / 20;
  const g = q(glow, 10);
  const k = `rv${key}|${color}|${rough}|${metal}|${oo}|${emissive ?? ""}|${g}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, transparent: oo < 1, opacity: oo, depthWrite: oo >= 0.95, side: THREE.DoubleSide }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = g * 2.6; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `rvb${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1 || additive, opacity: o, depthWrite: o >= 1 && !additive,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  matCache.set(k, m);
  return m;
}
export const Glow: React.FC<{ at: V3; s: number; color: string; o?: number }> = ({ at, s, color, o = 0.8 }) => {
  const glow = glowTexture();
  if (s <= 0.001 || o <= 0.01) return null;
  return (
    <sprite position={at} scale={[s, s, 1]}>
      <spriteMaterial map={glow} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};
export const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number }> = ({ a, b, r, m, seg = 10 }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const len = Math.max(0.001, d.length());
  const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={qq} material={m} castShadow><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};
/** a springy bump on a word */
export const kick = (f: number, hit: number | undefined, len = 16) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI) * (1 - (f - hit) / len));

// ---- the revolver ------------------------------------------------------------------------------------------

/** proportions (units of 10 cm): the cylinder's axis sits below the barrel by the chamber circle's radius */
export const REV = { axis: -0.145, chamberR: 0.145, cylR: 0.24, cylLen: 0.62, hole: 0.05, barrel: [0.36, 1.5] as [number, number] };

const blued = () => rm("blued", "#2c3036", 0.3, 0.9);
const bluedO = (o: number) => rm("bluedo", "#2c3036", 0.3, 0.9, o);
const brass = () => rm("brass", "#c99a3e", 0.3, 0.95);
const wood = () => rm("wood", "#6a3a1e", 0.55, 0.05);

/** the cylinder alone, its axis along x through the origin, chamber 0 at the top when `rot` is 0; `rot` turns it by
 * chambers (counter-clockwise seen from behind); `glow[i]` lights hole i; `ratchet` shows the star on its back; `hit` a
 * click on its word */
export const Cylinder: React.FC<{ rot: number; loaded: boolean[]; glow?: (string | null)[]; glowK?: number; ratchet?: boolean; blur?: number; o?: number; hit?: number; t?: number; star?: number }> = ({ rot, loaded, glow, glowK = 1, ratchet = true, blur = 0, o = 1, hit, t = 0, star = 0 }) => {
  const bodyGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, REV.cylR, 0, TAU, false);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + (i * TAU) / 6;
      const h = new THREE.Path();
      h.absarc(Math.cos(a) * REV.chamberR, Math.sin(a) * REV.chamberR, REV.hole, 0, TAU, true);
      s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: REV.cylLen, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 32 });
    g.translate(0, 0, -REV.cylLen / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, []);
  const fluteGeo = useMemo(() => new THREE.CylinderGeometry(0.03, 0.03, REV.cylLen * 0.7, 10), []);
  const m = o < 1 ? bluedO(o) : blued();
  const bump = hit !== undefined ? kick(t, hit, 12) * 0.05 : 0;
  return (
    <group rotation-x={-(rot * TAU) / 6} scale={1 + bump}>
      <mesh geometry={bodyGeo} material={m} castShadow receiveShadow />
      {/* flutes between the chambers */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI / 2 + ((i + 0.5) * TAU) / 6;
        return <mesh key={`fl${i}`} position={[0.03, Math.sin(a) * (REV.cylR + 0.005), Math.cos(a) * -(REV.cylR + 0.005)]} rotation-z={Math.PI / 2} geometry={fluteGeo} material={rm("flute", "#16181b", 0.4, 0.8, o)} />;
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const a = Math.PI / 2 + (i * TAU) / 6;
        const y = Math.sin(a) * REV.chamberR, z = -Math.cos(a) * REV.chamberR;
        const col = glow?.[i];
        return (
          <group key={i} position={[0, y, z]}>
            {loaded[i] ? (
              <group>
                {/* the case rim and primer at the back, the bullet nose at the front */}
                <mesh position={[-REV.cylLen / 2 - 0.012, 0, 0]} rotation-z={Math.PI / 2} material={brass()}><cylinderGeometry args={[REV.hole * 1.18, REV.hole * 1.18, 0.02, 20]} /></mesh>
                <mesh position={[-REV.cylLen / 2 - 0.023, 0, 0]} rotation-z={Math.PI / 2} material={rm("primer", "#d8c08a", 0.3, 0.9)}><cylinderGeometry args={[REV.hole * 0.4, REV.hole * 0.4, 0.006, 14]} /></mesh>
                <mesh rotation-z={Math.PI / 2} material={brass()}><cylinderGeometry args={[REV.hole * 0.96, REV.hole * 0.96, REV.cylLen * 0.96, 16]} /></mesh>
                <mesh position={[REV.cylLen / 2 - 0.03, 0, 0]} rotation-z={-Math.PI / 2} material={rm("lead", "#8c7d6c", 0.5, 0.3)}><coneGeometry args={[REV.hole * 0.9, 0.06, 16]} /></mesh>
              </group>
            ) : (
              <mesh rotation-z={Math.PI / 2} material={basic("#07080a", o)}><cylinderGeometry args={[REV.hole * 0.95, REV.hole * 0.95, REV.cylLen * 0.99, 16, 1, true]} /></mesh>
            )}
            {col && glowK > 0.02 && (
              <group>
                <mesh position={[-REV.cylLen / 2 - 0.03, 0, 0]} rotation-y={Math.PI / 2} material={basic(col, 0.9 * glowK)}><ringGeometry args={[REV.hole * 1.05, REV.hole * 1.45, 28]} /></mesh>
                <mesh position={[REV.cylLen / 2 + 0.03, 0, 0]} rotation-y={Math.PI / 2} material={basic(col, 0.9 * glowK)}><ringGeometry args={[REV.hole * 1.05, REV.hole * 1.45, 28]} /></mesh>
                <Glow at={[-REV.cylLen / 2 - 0.05, 0, 0]} s={0.22 * glowK} color={col} o={0.7 * glowK} />
              </group>
            )}
          </group>
        );
      })}
      {/* the ratchet star on the back face */}
      {ratchet && (
        <group position={[-REV.cylLen / 2 - 0.02, 0, 0]}>
          <mesh rotation-z={Math.PI / 2} material={rm("star", "#b6bcc3", 0.25, 1, 1, "#ffd27a", star)}><cylinderGeometry args={[0.045, 0.045, 0.02, 6]} /></mesh>
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i * TAU) / 6 + Math.PI / 6;
            return <mesh key={i} position={[0, Math.sin(a) * 0.05, -Math.cos(a) * 0.05]} rotation-x={a} material={rm("star", "#b6bcc3", 0.25, 1, 1, "#ffd27a", star)}><BevelGeometry args={[0.02, 0.04, 0.03]} /></mesh>;
          })}
        </group>
      )}
      {/* a blur ring while it spins fast */}
      {blur > 0.05 && <mesh rotation-y={Math.PI / 2} material={basic("#9aa3ac", 0.25 * blur)}><ringGeometry args={[REV.chamberR - REV.hole, REV.chamberR + REV.hole, 48]} /></mesh>}
    </group>
  );
};

/** the whole revolver (units of 10 cm, barrel along +x). `ghost` turns the side plate see-through over the lockwork */
export const Revolver: React.FC<{
  t: number; rot: number; loaded: boolean[]; glow?: (string | null)[]; glowK?: number; cock?: number; pull?: number; pawl?: number; lock?: number;
  swing?: number; ghost?: number; blur?: number; hit?: number; star?: number; ring?: number;
}> = ({ t, rot, loaded, glow, glowK, cock = 0, pull = 0, pawl = 0, lock = 1, swing = 0, ghost = 0, blur = 0, hit, star = 0, ring = 0 }) => {
  const g = clamp01(ghost);
  const frameM = g > 0.01 ? bluedO(1 - 0.75 * g) : blued();
  const bump = hit !== undefined ? kick(t, hit, 14) * 0.03 : 0;
  const steel = rm("steel", "#aeb5bd", 0.25, 1);
  const hot = rm("hotpawl", "#e8b04a", 0.3, 0.9, 1, "#ffb347", 0.6);
  return (
    <group scale={1 + bump}>
      {/* barrel with its rib, ejector shroud and front sight */}
      <mesh position={[(REV.barrel[0] + REV.barrel[1]) / 2, 0, 0]} rotation-z={Math.PI / 2} material={blued()} castShadow><cylinderGeometry args={[0.085, 0.09, REV.barrel[1] - REV.barrel[0], 24]} /></mesh>
      <mesh position={[REV.barrel[1] - 0.01, 0, 0]} rotation-z={Math.PI / 2} material={basic("#050505")}><cylinderGeometry args={[0.035, 0.035, 0.03, 16]} /></mesh>
      <mesh position={[0.85, -0.12, 0]} rotation-z={Math.PI / 2} material={blued()} castShadow><cylinderGeometry args={[0.035, 0.035, 0.95, 12]} /></mesh>
      <mesh position={[REV.barrel[1] - 0.07, 0.11, 0]} material={blued()}><BevelGeometry args={[0.06, 0.06, 0.03]} /></mesh>
      {/* frame: top strap, bottom, standing breech, front of the window */}
      <mesh position={[0.02, 0.16, 0]} material={frameM} castShadow><BevelGeometry args={[0.78, 0.1, 0.16]} /></mesh>
      <mesh position={[-0.02, -0.43, 0]} material={frameM} castShadow><BevelGeometry args={[0.86, 0.12, 0.16]} /></mesh>
      <mesh position={[-0.42, -0.12, 0]} material={frameM} castShadow><BevelGeometry args={[0.16, 0.66, 0.16]} /></mesh>
      <mesh position={[0.37, -0.2, 0]} material={frameM} castShadow><BevelGeometry args={[0.06, 0.38, 0.16]} /></mesh>
      {/* the lockwork behind the see-through plate */}
      <group position={[-0.42, -0.36, 0.02]}>
        {/* the hand (pawl): rises from the trigger to the ratchet */}
        <mesh position={[0.08, 0.1 + 0.1 * clamp01(pawl), 0.0]} material={pawl > 0.05 ? hot : steel}><BevelGeometry args={[0.04, 0.2, 0.03]} /></mesh>
        {/* the cylinder stop: a small lever under the cylinder */}
        <mesh position={[0.4, 0.12 + 0.03 * clamp01(lock), 0]} rotation-z={0.2} material={steel}><BevelGeometry args={[0.18, 0.03, 0.03]} /></mesh>
        {/* mainspring */}
        <Rod a={[-0.2, -0.05, 0]} b={[-0.3, -0.5, 0]} r={0.015} m={steel} />
      </group>
      {/* the hammer: pivots behind the breech, spur back */}
      <group position={[-0.5, -0.02, 0]} rotation-z={0.9 * clamp01(cock)}>
        <mesh position={[0.02, 0.12, 0]} material={blued()} castShadow><BevelGeometry args={[0.08, 0.24, 0.1]} /></mesh>
        <mesh position={[-0.06, 0.24, 0]} rotation-z={0.7} material={blued()}><BevelGeometry args={[0.14, 0.05, 0.1]} /></mesh>
      </group>
      {/* the trigger and its guard */}
      <group position={[-0.24, -0.47, 0]} rotation-z={-0.45 * clamp01(pull)}>
        <mesh position={[0.0, -0.1, 0]} rotation-z={-0.25} material={blued()}><BevelGeometry args={[0.05, 0.2, 0.05]} /></mesh>
      </group>
      <mesh position={[-0.2, -0.56, 0]} rotation-z={Math.PI} material={blued()}><torusGeometry args={[0.14, 0.022, 8, 24, Math.PI]} /></mesh>
      {/* grip */}
      <group position={[-0.56, -0.52, 0]} rotation-z={-0.32}>
        <mesh position={[0, -0.26, 0]} material={wood()} castShadow><BevelGeometry args={[0.24, 0.62, 0.22]} /></mesh>
        <mesh position={[0, -0.26, 0.112]} material={rm("medal", "#c9a24a", 0.3, 0.9)}><circleGeometry args={[0.03, 16]} /></mesh>
      </group>
      {/* the cylinder in its window (swings out to +z about a crane axis below it) */}
      <group position={[0, REV.axis - 0.2, 0]} rotation-x={swing * 1.25}>
        <group position={[0, 0.2, 0]}>
          <Cylinder rot={rot} loaded={loaded} glow={glow} glowK={glowK} blur={blur} star={star} />
        </group>
      </group>
      {/* a ring of light on the chamber in line with the barrel */}
      {ring > 0.02 && <mesh position={[-0.33, 0, 0]} rotation-y={Math.PI / 2} material={basic("#ffe07a", 0.85 * ring)}><ringGeometry args={[0.065, 0.09, 32]} /></mesh>}
    </group>
  );
};

// ---- places -------------------------------------------------------------------------------------------------

const sandTex = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#c9a878"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      g.globalAlpha = 0.08 + random(`sd${i}`) * 0.12;
      g.fillStyle = random(`sdc${i}`) > 0.5 ? "#a88655" : "#dcc296";
      g.fillRect(random(`sdx${i}`) * 512, random(`sdy${i}`) * 512, 2 + random(`sdw${i}`) * 6, 2 + random(`sdh${i}`) * 4);
    }
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(30, 30);
    return tex;
  };
})();

/** a seeded boulder */
export const Boulder: React.FC<{ at: V3; s: number; seed: string; color?: string }> = ({ at, s, seed, color = "#b58e62" }) => (
  <mesh position={at} rotation={[random(`${seed}a`) * 3, random(`${seed}b`) * 3, random(`${seed}c`) * 3]} scale={[s * (0.8 + random(`${seed}x`) * 0.5), s * (0.55 + random(`${seed}y`) * 0.4), s * (0.8 + random(`${seed}z`) * 0.5)]} material={rm("boulder", color, 0.95, 0)} castShadow receiveShadow>
    <dodecahedronGeometry args={[1, 1]} />
  </mesh>
);

/** a dry scrub bush */
export const Scrub: React.FC<{ at: V3; s?: number; seed: string }> = ({ at, s = 1, seed }) => (
  <group position={at} scale={s}>
    {Array.from({ length: 9 }, (_, i) => {
      const a = random(`${seed}${i}`) * TAU, l = 0.4 + random(`${seed}l${i}`) * 0.5;
      return <Rod key={i} a={[0, 0, 0]} b={[Math.cos(a) * l * 0.6, l, Math.sin(a) * l * 0.6]} r={0.015} m={rm("twig", "#6d5136", 0.9, 0)} seg={5} />;
    })}
    <mesh position={[0, 0.5, 0]} scale={[0.5, 0.3, 0.5]} material={rm("scrubleaf", "#8a8a4e", 1, 0, 0.85)}><icosahedronGeometry args={[1, 0]} /></mesh>
  </group>
);

/** the ravine hideout: sand, boulders, scrub, a cloth tent, a dead tree and a flat rock table whose top is at `RAVINE.table` */
export const RAVINE = { table: [0, 0.82, 0] as V3 };
export const Ravine: React.FC<{ t: number }> = ({ t }) => {
  const sand = useMemo(() => finish(new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={sand} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
      {/* the flat rock table */}
      <mesh position={[0, 0.4, 0]} material={rm("tablerock", "#a9855b", 0.9, 0)} castShadow receiveShadow scale={[1.3, 0.42, 0.9]}><dodecahedronGeometry args={[1, 1]} /></mesh>
      <mesh position={[0, 0.8, 0]} material={rm("tabletop", "#b8936a", 0.95, 0)} receiveShadow><cylinderGeometry args={[1.05, 1.15, 0.06, 9]} /></mesh>
      {/* ravine walls: rows of big boulders on both sides and behind */}
      {Array.from({ length: 16 }, (_, i) => <Boulder key={`b${i}`} at={[-14 + i * 1.9, 1.5 + random(`rb${i}`) * 2, -9 - random(`rz${i}`) * 4]} s={2.4 + random(`rs${i}`) * 2} seed={`rv${i}`} />)}
      {Array.from({ length: 8 }, (_, i) => <Boulder key={`c${i}`} at={[-12 + i * 3.2, 1 + random(`cb${i}`) * 1.5, 9 + random(`cz${i}`) * 3]} s={2 + random(`cs${i}`) * 1.6} seed={`rc${i}`} color="#a98257" />)}
      {Array.from({ length: 7 }, (_, i) => <Boulder key={`s${i}`} at={[-6 + i * 2.1, 0.2, -3 - random(`sz${i}`) * 2]} s={0.4 + random(`ss${i}`) * 0.5} seed={`rs${i}`} />)}
      {Array.from({ length: 8 }, (_, i) => <Scrub key={`sc${i}`} at={[-8 + i * 2.3, 0, -2.4 - random(`scz${i}`) * 3]} s={0.7 + random(`scs${i}`) * 0.6} seed={`sc${i}`} />)}
      {/* a cloth tent */}
      <group position={[-4.5, 0, -4.5]} rotation-y={0.4}>
        <mesh position={[0, 1.1, 0]} rotation-y={Math.PI / 4} material={rm("tent", "#8d6e4c", 0.95, 0)} castShadow><coneGeometry args={[2.1, 2.2, 4, 1, true]} /></mesh>
        <Rod a={[0, 0, 0]} b={[0, 2.5, 0]} r={0.04} m={rm("pole", "#4a3220", 0.9, 0)} />
      </group>
      {/* a dead tree */}
      <group position={[4.8, 0, -5]}>
        <Rod a={[0, 0, 0]} b={[0.2, 3.2, 0]} r={0.12} m={rm("bark", "#5c4a3a", 0.95, 0)} />
        <Rod a={[0.15, 2.3, 0]} b={[1.3, 3.4, 0.2]} r={0.06} m={rm("bark", "#5c4a3a", 0.95, 0)} />
        <Rod a={[0.18, 2.8, 0]} b={[-0.9, 3.8, -0.2]} r={0.05} m={rm("bark", "#5c4a3a", 0.95, 0)} />
      </group>
      {/* heat haze dust drifting low */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={`d${i}`} position={[-6 + ((t * 0.02 + i * 1.3) % 12), 0.3 + random(`dh${i}`) * 0.4, -1 - random(`dz${i}`) * 3]} material={rm("dust", "#e2cda6", 1, 0, 0.25)}><sphereGeometry args={[0.25 + random(`ds${i}`) * 0.2, 8, 6]} /></mesh>
      ))}
    </group>
  );
};

/** a cartridge belt lying on the rock: a leather band with brass loops */
export const CartridgeBelt: React.FC<{ at: V3; yaw?: number; k?: number }> = ({ at, yaw = 0, k = 1 }) => (
  <group position={at} rotation-y={yaw} scale={[1, 1, clamp01(k)]}>
    <mesh rotation-x={-Math.PI / 2} material={rm("belt", "#5a3a22", 0.8, 0)} receiveShadow><planeGeometry args={[0.9, 0.08]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-0.4 + i * 0.072, 0.014, 0]} rotation-x={Math.PI / 2} material={rm("brass", "#c99a3e", 0.3, 0.95)}><cylinderGeometry args={[0.012, 0.012, 0.06, 10]} /></mesh>)}
  </group>
);

/** a gunsmith's workbench: plank top at y 0.95, a cloth, tools, an oil can, a hanging lamp, a pegboard wall */
export const Workbench: React.FC = () => {
  const w = rm("bench", "#7b5230", 0.7, 0.02);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={rm("wfloor", "#57493c", 0.95, 0)} receiveShadow><planeGeometry args={[30, 30]} /></mesh>
      <mesh position={[0, 0.9, 0]} material={w} castShadow receiveShadow><BevelGeometry args={[2.4, 0.1, 1.1]} /></mesh>
      {[[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].map(([x, z], i) => <mesh key={i} position={[x!, 0.43, z!]} material={w}><BevelGeometry args={[0.08, 0.86, 0.08]} /></mesh>)}
      <mesh position={[0, 0.952, 0.05]} rotation-x={-Math.PI / 2} material={rm("cloth", "#3f5a3a", 1, 0)} receiveShadow><planeGeometry args={[1.0, 0.6]} /></mesh>
      <mesh position={[0, 1.6, -0.62]} material={rm("peg", "#a88b62", 0.9, 0)} receiveShadow><boxGeometry args={[2.6, 1.3, 0.04]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[-0.9 + i * 0.45, 1.6, -0.58]} rotation-z={0.3 * (i % 2 ? 1 : -1)} material={rm("tool", "#5d646b", 0.4, 0.9)}><BevelGeometry args={[0.04, 0.4, 0.02]} /></mesh>)}
      <group position={[0.85, 0.95, -0.25]}>
        <mesh position={[0, 0.09, 0]} material={rm("oilcan", "#b8322b", 0.5, 0.3)} castShadow><cylinderGeometry args={[0.07, 0.08, 0.18, 20]} /></mesh>
        <Rod a={[0, 0.18, 0]} b={[-0.1, 0.34, 0]} r={0.006} m={rm("tool", "#5d646b", 0.4, 0.9)} />
      </group>
      <group position={[-0.8, 0.96, 0.2]} rotation-y={0.5}>
        <mesh material={rm("screwdriver", "#d2a52a", 0.5, 0.1)}><BevelGeometry args={[0.12, 0.03, 0.03]} /></mesh>
        <Rod a={[0.06, 0, 0]} b={[0.24, 0, 0]} r={0.005} m={rm("tool", "#5d646b", 0.4, 0.9)} />
      </group>
      <group position={[0, 2.4, 0.1]}>
        <Rod a={[0, 0.6, 0]} b={[0, 0.1, 0]} r={0.008} m={rm("cord", "#222", 0.9, 0)} />
        <mesh material={rm("shade", "#2f5d4a", 0.5, 0.3)}><cylinderGeometry args={[0.08, 0.26, 0.22, 24, 1, true]} /></mesh>
        <mesh position={[0, -0.06, 0]} material={basic("#fff1cf")}><sphereGeometry args={[0.07, 12, 8]} /></mesh>
        <pointLight position={[0, -0.2, 0]} intensity={8} distance={5} color="#ffe6b8" />
      </group>
    </group>
  );
};

/** the ravine's rim: a rocky ledge across the frame, the sky beyond, far ridges */
export const RavineRim: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} material={rm("rimsand", "#b8956a", 1, 0)} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <Boulder key={i} at={[-10 + i * 1.8, 0.4, -1.5 - random(`rr${i}`) * 2]} s={1 + random(`rrs${i}`) * 1.2} seed={`rim${i}`} />)}
    {Array.from({ length: 9 }, (_, i) => <Boulder key={`f${i}`} at={[-60 + i * 15, -6, -70]} s={14 + random(`fr${i}`) * 8} seed={`far${i}`} color="#c4a37a" />)}
  </group>
);

/** a vulture circling: body, head and broad wings that flex; `at` its circle's centre */
export const Vulture: React.FC<{ t: number; at: V3; r?: number; veer?: number }> = ({ t, at, r = 4, veer = 0 }) => {
  const a = t * 0.02 + veer * 1.2;
  const flap = Math.sin(t * 0.25) * (0.2 + 0.5 * clamp01(veer));
  const m = rm("vult", "#2a2420", 0.9, 0);
  return (
    <group position={[at[0] + Math.cos(a) * r, at[1] + veer * 2, at[2] + Math.sin(a) * r]} rotation-y={-a} scale={0.6}>
      <mesh scale={[0.5, 0.18, 0.18]} material={m}><sphereGeometry args={[1, 12, 8]} /></mesh>
      <mesh position={[0.55, 0.05, 0]} material={rm("vhead", "#c9b4a0", 0.8, 0)}><sphereGeometry args={[0.09, 10, 8]} /></mesh>
      {[1, -1].map((sd) => (
        <group key={sd} rotation-x={sd * (0.1 + flap)}>
          <mesh position={[0, 0, sd * 0.85]} scale={[0.35, 0.03, 0.8]} material={m}><sphereGeometry args={[1, 10, 6]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** a gloved hand and forearm holding a grip at the origin, the forearm reaching back-down along -x/-y */
export const GlovedHand: React.FC = () => {
  const glove = rm("glove", "#3b2a1e", 0.8, 0), sleeve = rm("sleeve", "#5b4a33", 0.95, 0);
  return (
    <group>
      <mesh position={[0, 0, 0]} scale={[0.07, 0.1, 0.07]} material={glove} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
      <Rod a={[-0.02, -0.05, 0]} b={[-0.3, -0.45, 0.05]} r={0.045} m={sleeve} />
      <mesh position={[0.04, 0.03, 0.05]} scale={[0.03, 0.05, 0.03]} material={glove}><sphereGeometry args={[1, 10, 8]} /></mesh>
    </group>
  );
};

/** a muzzle flash and a puff of smoke at a point, `k` frames since the shot, pointing along +x */
export const MuzzleFlash: React.FC<{ at: V3; k: number; s?: number; dir?: V3 }> = ({ at, k, s = 1, dir = [1, 0, 0] }) => {
  if (k < 0 || k > 60) return null;
  const fl = k < 5 ? 1 - k / 5 : 0;
  const u = k / 60;
  return (
    <group position={at}>
      {fl > 0 && <Glow at={[dir[0] * 0.1 * s, dir[1] * 0.1 * s, dir[2] * 0.1 * s]} s={0.9 * s * (0.6 + fl)} color="#ffd27a" o={fl} />}
      {fl > 0 && <pointLight intensity={30 * fl} distance={4 * s} color="#ffc46a" />}
      {Array.from({ length: 6 }, (_, i) => {
        const d = (k / 60) * s * (0.6 + random(`mf${i}`) * 0.6);
        return <mesh key={i} position={[dir[0] * d + (random(`mx${i}`) - 0.5) * 0.15 * s, dir[1] * d + u * 0.4 * s, dir[2] * d + (random(`mz${i}`) - 0.5) * 0.15 * s]} material={rm("mpuff", "#d8d2c6", 1, 0, 0.5 * (1 - u))}><sphereGeometry args={[0.08 * s * (1 + u * 3), 10, 8]} /></mesh>;
      })}
    </group>
  );
};

/** a coin standing on its edge that tips over from `fall` (frames since; -1 stands), or spins and settles on `spin`/`settle` */
export const Coin: React.FC<{ at: V3; t: number; fall?: number; spin?: number; settle?: number; s?: number; yaw?: number }> = ({ at, t, fall = -1, spin = -1, settle = -1, s = 1, yaw = 0 }) => {
  const m = rm("coin", "#d8b45a", 0.3, 0.95);
  let rx = 0, ry = yaw, y = 0.05 * s;
  if (fall >= 0) { const k = clamp01(fall / 14); rx = (Math.PI / 2) * k * k; y = 0.05 * s * Math.cos(rx) + 0.006 * s; }
  if (spin >= 0) {
    const st = settle >= 0 ? clamp01(settle / 24) : 0;
    ry = yaw + (spin - (settle >= 0 ? settle : 0)) * 0.6 + (settle >= 0 ? settle * 0.6 * (1 - st * 0.5) : 0);
    rx = (Math.PI / 2) * st * st + 0.12 * (1 - st) * Math.sin(t * 0.9);
    y = 0.05 * s * Math.cos(rx) + 0.006 * s;
  }
  return (
    <group position={[at[0], at[1] + y, at[2]]} rotation-y={ry}>
      <group rotation-x={rx}>
        <mesh rotation-x={Math.PI / 2} material={m} castShadow><cylinderGeometry args={[0.05 * s, 0.05 * s, 0.008 * s, 28]} /></mesh>
      </group>
    </group>
  );
};

/** a painted arc on the sand round a giant cylinder (seen from above): from chamber `a` across `n` chambers, `k` 0..1 */
export const ChamberArc: React.FC<{ r: number; a: number; n: number; k: number; color: string; w?: number }> = ({ r, a, n, k, color, w = 0.18 }) => {
  if (k <= 0.02) return null;
  const start = Math.PI / 2 + (a * TAU) / 6 - TAU / 12;
  return (
    <mesh rotation-y={Math.PI / 2} material={basic(color, 0.9)}>
      <ringGeometry args={[r, r + w, 48, 1, start, ((n * TAU) / 6) * clamp01(k)]} />
    </mesh>
  );
};

/** chalk words on a rock (a prop text, never typed here); `k` 0..1 writes it on from the left */
export const ChalkMark: React.FC<{ at: V3; text: string; k: number; w?: number; yaw?: number; flat?: boolean }> = ({ at, text, k, w = 0.5, yaw = 0, flat = true }) => {
  const kk = Math.round(clamp01(k) * 10) / 10;
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 160;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 512, 160);
    g.fillStyle = "#f6f1e4"; g.textAlign = "left"; g.textBaseline = "middle";
    let s = 110;
    g.font = `bold ${s}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`;
    while (s > 30 && g.measureText(text).width > 480) { s -= 6; g.font = `bold ${s}px Poppins, 'Noto Sans Devanagari', Arial, sans-serif`; }
    g.fillText(text, 16, 84);
    for (let i = 0; i < 400; i++) { g.clearRect(random(`ck${i}`) * 512, random(`cy${i}`) * 160, 3, 2); }
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, [text]);
  if (kk <= 0) return null;
  return (
    <group position={at} rotation-y={yaw}>
      <mesh rotation-x={flat ? -Math.PI / 2 : 0} position={[(-w / 2) * (1 - kk), 0, 0]} scale={[kk, 1, 1]}>
        <planeGeometry args={[w, w * 0.3125]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** a spent brass case (units of the cylinder): `k` 0..1 slides it out along -x and lets it fall over */
export const Shell: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  if (k <= 0) return null;
  const out = clamp01(k * 1.6), fall = clamp01((k - 0.6) / 0.4);
  return (
    <group position={[at[0] - out * (REV.cylLen * 0.9) - fall * 0.2, at[1], at[2]]} rotation-z={fall * 1.2}>
      <mesh rotation-z={Math.PI / 2} material={rm("brass", "#c99a3e", 0.3, 0.95)} castShadow><cylinderGeometry args={[REV.hole * 0.95, REV.hole * 0.95, REV.cylLen * 0.9, 16, 1, true]} /></mesh>
      <mesh position={[-REV.cylLen * 0.45, 0, 0]} rotation-z={Math.PI / 2} material={rm("brass", "#c99a3e", 0.3, 0.95)}><cylinderGeometry args={[REV.hole * 1.18, REV.hole * 1.18, 0.02, 20]} /></mesh>
    </group>
  );
};

export default {};
