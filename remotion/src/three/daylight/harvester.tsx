// A sugarcane chopper harvester in its field (first made for v-20261205-71, how one machine cuts, cleans and chops
// a sugarcane field into the trolley): a red tracked harvester whose two spiral crop dividers part the row, a
// knock-down roller, two base-cutter discs with blades on their rims, pairs of ribbed feed rollers up the throat,
// two chopper drums, a cleaning chamber with the primary extractor (a big fan in the hood on top that blows the
// light leaves out) and a slatted elevator arm that throws the clean pieces into a trolley; `see` turns its shell
// to glass so the stalk's path inside shows. Also: a cane field (instanced stalks with leaf crowns; the row being
// cut ends at the machine's front), a cut stubble field, a green tractor and trolley that fills, hand cutters with
// machetes and tied bundles, and a sugar-mill gate with a line of full trolleys, a cane heap and a board whose
// label and figure are props. Units: metres; the harvester faces +x, y up, the trolley side is +z.
// Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { dirtMap, leafMap, paintedIron } from "./materials";
import { Person, Tree } from "./models";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const fr = (x: number) => x - Math.floor(x);
const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (t: number) => { const x = clamp01(t); return x * x * (3 - 2 * x); };
/** a jolt that rings down after frame `hit` (a thing reacting on its word): 0 before, a damped bounce after */
export const jolt = (t: number, hit?: number, amp = 1) => {
  if (hit === undefined || t < hit) return 0;
  const d = t - hit;
  return amp * Math.sin(d * 1.1) * Math.exp(-d / 6);
};
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** the harvester's proportions (simplified from a typical chopper harvester: about 2.5 m wide, 4 m tall) */
export const HV = {
  /** the base cutters' x (the front of the cut) */
  cutX: 2.9,
  cutterR: 0.38,
  cutterZ: 0.33,
  dividerZ: 0.86,
  bodyX: [-2.6, 2.0] as [number, number],
  bodyY: [0.85, 2.5] as [number, number],
  half: 1.1,
  chopX: 0.35,
  chamberX: [-1.5, -0.2] as [number, number],
  hoodX: -0.85,
  hoodY: 2.5,
  hoodH: 0.95,
  /** the elevator: from the chamber's floor back and out over the trolley */
  elevBase: [-1.6, 0.7, 0.2] as V3,
  elevTop: [-5.4, 4.2, 3.3] as V3,
  /** the trolley runs alongside at this z */
  trolleyZ: 3.5,
};
/** the throat's floor height at x (it rises toward the back) */
export const throatY = (x: number) => 0.32 + (2.7 - x) * 0.22;
/** the sun of this set: a clear winter morning, low from the left */
export const CANE_SUN: V3 = [-20, 16, 18];

// ---- textures and materials ---------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  texCache.set(key, t);
  return t;
}

const matCache = new Map<string, THREE.Material>();
/** a cached standard material; `see` (quantised) makes it see-through */
function mat(key: string, make: () => THREE.MeshStandardMaterial, see = 0): THREE.Material {
  const s = q(see);
  const k = `${key}|${s}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = make();
  if (s > 0) {
    m.transparent = true;
    m.opacity = 1 - 0.86 * s;
    m.depthWrite = s < 0.5;
  }
  matCache.set(k, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1) => () => finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));

/** a cane stalk's skin: yellow-green with darker nodes every few centimetres and a purple blush */
const caneTex = () => canvasTex("cane-skin", 64, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 64, 0);
  grd.addColorStop(0, "#9a8a3c"); grd.addColorStop(0.5, "#d2c46a"); grd.addColorStop(1, "#8e7f37");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = "rgba(110,60,70,0.55)"; g.fillRect(0, y, 64, 9);
    g.fillStyle = "rgba(255,250,210,0.5)"; g.fillRect(0, y + 9, 64, 3);
  }
}, [1, 4]);
const leafTex = () => canvasTex("cane-leaves", 256, 256, (g) => {
  g.fillStyle = "#5c8a32"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const x = random(`lx${i}`) * 256;
    g.strokeStyle = random(`lc${i}`) > 0.5 ? "rgba(150,190,80,0.8)" : "rgba(40,70,25,0.8)";
    g.lineWidth = 2 + random(`lw${i}`) * 3;
    g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + (random(`lq${i}`) - 0.5) * 120, 128, x + (random(`le${i}`) - 0.5) * 200, 0); g.stroke();
  }
});
const stubbleTex = () => canvasTex("cane-stubble", 1024, 1024, (g) => {
  g.fillStyle = "#8f7552"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) {
    g.strokeStyle = random(`st${i}`) > 0.5 ? "rgba(214,190,120,0.75)" : "rgba(150,130,80,0.7)";
    g.lineWidth = 2;
    const x = random(`sx${i}`) * 1024, y = random(`sy${i}`) * 1024, a = random(`sa${i}`) * TAU, l = 10 + random(`sl${i}`) * 40;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let r = 0; r < 1024; r += 128) { g.fillStyle = "rgba(90,70,45,0.35)"; g.fillRect(0, r, 1024, 24); }
}, [24, 24]);
const billetTex = () => canvasTex("cane-billets", 512, 512, (g) => {
  g.fillStyle = "#a38f45"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = random(`bx${i}`) * 512, y = random(`by${i}`) * 512, a = random(`ba${i}`) * Math.PI;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = random(`bc${i}`) > 0.5 ? "#d9c873" : "#b8a24f"; g.fillRect(-26, -6, 52, 12);
    g.fillStyle = "rgba(110,60,70,0.6)"; g.fillRect(-4, -6, 5, 12);
    g.fillStyle = "#efe6b5"; g.fillRect(24, -6, 3, 12);
    g.restore();
  }
}, [3, 2]);

// ---- the field -----------------------------------------------------------------------------------------

type Stalk = { x: number; z: number; h: number; lean: number; yaw: number };
function rowStalks(z: number, x0: number, x1: number, seed: string, gap = 0.3): Stalk[] {
  const out: Stalk[] = [];
  for (let x = x0, i = 0; x < x1; x += gap, i++) {
    out.push({
      x: x + (random(`${seed}x${i}`) - 0.5) * gap * 0.8,
      z: z + (random(`${seed}z${i}`) - 0.5) * 0.35,
      h: 2.5 + random(`${seed}h${i}`) * 0.9,
      lean: (random(`${seed}l${i}`) - 0.5) * 0.22,
      yaw: random(`${seed}y${i}`) * TAU,
    });
  }
  return out;
}

/** instanced stalks and leaf crowns; `count` draws only the first n (the list is ordered so the cut end goes last) */
const StalkSet: React.FC<{ list: Stalk[]; count?: number; sway?: number }> = ({ list, count, sway = 0 }) => {
  const sRef = useRef<THREE.InstancedMesh>(null);
  const cRef = useRef<THREE.InstancedMesh>(null);
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.6 }), []);
  const crown = useMemo(() => new THREE.MeshStandardMaterial({ map: leafTex(), color: "#9ccf6a", roughness: 0.85, side: THREE.DoubleSide }), []);
  const n = Math.min(list.length, count ?? list.length);
  useLayoutEffect(() => {
    const s = sRef.current, c = cRef.current;
    if (!s || !c) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < list.length; i++) {
      const k = list[i]!;
      const lean = k.lean + Math.sin(sway + k.x * 0.4 + k.z) * 0.025;
      o.position.set(k.x + Math.sin(lean) * k.h * 0.5, k.h * 0.5, k.z);
      o.rotation.set(0, 0, -lean);
      o.scale.set(1, k.h, 1);
      o.updateMatrix(); s.setMatrixAt(i, o.matrix);
      o.position.set(k.x + Math.sin(lean) * (k.h - 0.1), k.h - 0.1, k.z);
      o.rotation.set(0, k.yaw, -lean);
      o.scale.set(1, 1, 1);
      o.updateMatrix(); c.setMatrixAt(i, o.matrix);
    }
    s.count = n; c.count = n;
    s.instanceMatrix.needsUpdate = true; c.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={sRef} args={[undefined, undefined, list.length]} castShadow receiveShadow material={skin}>
        <cylinderGeometry args={[0.024, 0.03, 1, 5]} />
      </instancedMesh>
      <instancedMesh ref={cRef} args={[undefined, undefined, list.length]} castShadow receiveShadow material={crown}>
        <coneGeometry args={[0.8, 0.75, 7, 1, true]} />
      </instancedMesh>
    </group>
  );
};

/** the cane farm: rows of standing cane on the far side (z below `edge`), the row being cut (at z 0) standing only
 * ahead of `cutAt`, stubble on the cut side, a tree line and huts far off; `t` sways the cane */
export const CaneFarm: React.FC<{ cutAt: number; x0?: number; x1?: number; edge?: number; rows?: number; t?: number; allStanding?: boolean }> = ({
  cutAt, x0 = -70, x1 = 90, edge = -0.7, rows = 22, t = 0, allStanding = false,
}) => {
  const far = useMemo(() => {
    const out: Stalk[] = [];
    for (let r = 0; r < rows; r++) out.push(...rowStalks(edge - 0.55 - r * 1.2, x0, x1, `fr${r}`, 0.34 + r * 0.01));
    return out;
  }, [x0, x1, edge, rows]);
  // the row being cut, ordered from the far end back so `count` ends at the machine's front
  const row = useMemo(() => rowStalks(0, x0, x1, "cut", 0.26).sort((a, b) => b.x - a.x), [x0, x1]);
  const near = useMemo(() => {
    if (!allStanding) return [] as Stalk[];
    const out: Stalk[] = [];
    for (let r = 0; r < 10; r++) out.push(...rowStalks(1.2 + r * 1.2, x0, x1, `nr${r}`, 0.34));
    return out;
  }, [x0, x1, allStanding]);
  const standing = allStanding ? row.length : row.filter((s) => s.x > cutAt).length;
  const soil = useMemo(() => new THREE.MeshStandardMaterial({ map: stubbleTex(), roughness: 1 }), []);
  const farSoil = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([60, 60]), color: "#7a6446", roughness: 1 }), []);
  const canopy = useMemo(() => new THREE.MeshStandardMaterial({ map: leafTex(), color: "#86b65a", roughness: 0.9 }), []);
  const hut = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9a37a", roughness: 0.9 }), []);
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8b4a33", roughness: 0.8 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), color: "#8fa86a", roughness: 0.85 }), []);
  const farEnd = edge - 0.55 - rows * 1.2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0, 60]} receiveShadow material={soil}><planeGeometry args={[x1 - x0 + 300, 120]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, -0.01, -150]} receiveShadow material={farSoil}><planeGeometry args={[x1 - x0 + 600, 300]} /></mesh>
      <StalkSet list={far} sway={t * 0.05} />
      <StalkSet list={row} count={standing} sway={t * 0.05} />
      {near.length > 0 && <StalkSet list={near} sway={t * 0.05} />}
      {/* the cane beyond the modelled rows: a leafy block at crown height so the field runs to the trees */}
      <mesh position={[(x0 + x1) / 2, 1.6, farEnd - 40]} castShadow receiveShadow material={canopy}><BevelGeometry args={[x1 - x0 + 200, 3.2, 80]} /></mesh>
      {Array.from({ length: 26 }, (_, i) => (
        <Tree key={i} at={[x0 - 60 + i * ((x1 - x0 + 120) / 25), 0, farEnd - 86 - random(`ct${i}`) * 30]} s={1.8 + random(`cs${i}`) * 1.4} seed={`cane${i}`} />
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <mesh key={`m${i}`} position={[x0 - 140 + i * ((x1 - x0 + 280) / 29), 4, farEnd - 150 - random(`cm${i}`) * 30]} scale={[20, 8 + random(`ch${i}`) * 5, 10]} material={leaf}>
          <icosahedronGeometry args={[1, 2]} />
        </mesh>
      ))}
      {[[-40, 70], [60, 90]].map(([x, z], i) => (
        <group key={`hut${i}`} position={[x!, 0, z!]}>
          <mesh position={[0, 1.4, 0]} castShadow receiveShadow material={hut}><BevelGeometry args={[6, 2.8, 4]} /></mesh>
          <mesh position={[0, 3.3, 0]} rotation-y={Math.PI / 4} castShadow material={roof}><coneGeometry args={[4.6, 1.8, 4]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** one hero stalk: base at `at`, tipped by `tilt` toward -x (falling into the machine), `len` long, its crown
 * on unless `bare` (leaves stripped) */
export const CaneStalk: React.FC<{ at: V3; tilt?: number; len?: number; bare?: boolean; yaw?: number; roll?: number; t?: number; hit?: number }> = ({
  at, tilt = 0, len = 3, bare = false, yaw = 0, roll = 0, t = 0, hit,
}) => {
  const skin = mat("stalk", () => new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.55 }));
  const crown = mat("stalk-crown", () => new THREE.MeshStandardMaterial({ map: leafTex(), color: "#9ccf6a", roughness: 0.85, side: THREE.DoubleSide }));
  return (
    <group position={at} rotation-y={yaw}>
      <group rotation-z={tilt + jolt(t, hit, 0.12)} rotation-x={roll}>
        <mesh position={[0, len / 2, 0]} castShadow material={skin}><cylinderGeometry args={[0.035, 0.042, len, 8]} /></mesh>
        {!bare && <mesh position={[0, len - 0.1, 0]} castShadow material={crown}><coneGeometry args={[0.75, 0.7, 7, 1, true]} /></mesh>}
        {!bare && [0.45, 0.75].map((y, i) => (
          <mesh key={i} position={[0.15 * (i ? -1 : 1), len * y, 0]} rotation-z={(i ? 1 : -1) * 0.9} castShadow material={crown}><BevelGeometry args={[0.7, 0.01, 0.06]} /></mesh>
        ))}
      </group>
    </group>
  );
};

// ---- the harvester ---------------------------------------------------------------------------------------

/** a helix around a cone (a crop divider's spiral), along +y, base radius r0 at y 0 to r1 at y len */
function helixCurve(r0: number, r1: number, len: number, turns: number): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const u = i / 80;
    const r = r0 + (r1 - r0) * u;
    pts.push(new THREE.Vector3(Math.cos(u * turns * TAU) * r, u * len, Math.sin(u * turns * TAU) * r));
  }
  return new THREE.CatmullRomCurve3(pts);
}

const Divider: React.FC<{ z: number; spin: number; m: { red: THREE.Material; steel: THREE.Material } }> = ({ z, spin, m }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(helixCurve(0.2, 0.03, 2.1, 3.5), 160, 0.035, 6, false), []);
  // the cone runs from its base high at the front of the body down to its tip on the ground ahead
  const base = new THREE.Vector3(2.55, 1.45, z);
  const tip = new THREE.Vector3(4.35, 0.12, z * 1.05);
  const dir = tip.clone().sub(base);
  const len = dir.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <group position={base} quaternion={quat}>
      <group rotation-y={spin * (z > 0 ? 1 : -1)}>
        <mesh position={[0, len / 2, 0]} castShadow material={m.red}><cylinderGeometry args={[0.03, 0.17, len, 16]} /></mesh>
        <mesh scale={[1, len / 2.1, 1]} castShadow material={m.steel} geometry={geo} />
      </group>
    </group>
  );
};

const Disc: React.FC<{ at: V3; spin: number; m: { steel: THREE.Material; blade: THREE.Material; dark: THREE.Material } }> = ({ at, spin, m }) => (
  <group position={at} rotation-y={spin}>
    <mesh castShadow material={m.steel}><cylinderGeometry args={[HV.cutterR, HV.cutterR, 0.04, 32]} /></mesh>
    <mesh position={[0, 0.22, 0]} material={m.dark}><cylinderGeometry args={[0.07, 0.09, 0.42, 12]} /></mesh>
    {Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * TAU;
      return (
        <mesh key={i} position={[Math.cos(a) * (HV.cutterR + 0.06), 0, Math.sin(a) * (HV.cutterR + 0.06)]} rotation-y={-a} castShadow material={m.blade}>
          <BevelGeometry args={[0.16, 0.012, 0.07]} />
        </mesh>
      );
    })}
  </group>
);

/** a ribbed roller across the throat (along z) */
const Roller: React.FC<{ at: V3; r: number; len: number; rot: number; m: THREE.Material; rib: THREE.Material; blades?: number }> = ({ at, r, len, rot, m, rib, blades = 6 }) => (
  <group position={at} rotation-z={rot}>
    <mesh rotation-x={Math.PI / 2} castShadow material={m}><cylinderGeometry args={[r, r, len, 20]} /></mesh>
    {Array.from({ length: blades }, (_, i) => {
      const a = (i / blades) * TAU;
      return (
        <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation-z={a} castShadow material={rib}>
          <BevelGeometry args={[0.07, 0.025, len * 0.98]} />
        </mesh>
      );
    })}
  </group>
);

/** the pieces and leaves inside, and the stalk being fed: `feed` 0..1 runs one stalk from the cutters up the
 * throat into the chopper; `mix` 0..1 shows the chopped pieces falling in the chamber with their leaves; `lift`
 * 0..1 sends the leaves up into the hood; `t` the frame */
const Inside: React.FC<{ t: number; feed: number; mix: number; lift: number; stalk: boolean }> = ({ t, feed, mix, lift, stalk }) => {
  const piece = mat("piece", () => new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.55 }));
  const leaf = mat("loose-leaf", () => new THREE.MeshStandardMaterial({ color: "#6fae3e", roughness: 0.8, side: THREE.DoubleSide }));
  const air = mat("air", () => new THREE.MeshStandardMaterial({ color: "#eaf4ff", roughness: 0.3, emissive: "#cfe6ff", emissiveIntensity: 0.6 }), 0.55);
  // the fed stalk: lies along the throat, butt first, sliding back by `feed`
  const sx = HV.cutX - 0.2 - feed * 2.7;
  const len = 2.4;
  const ang = Math.atan(0.22);
  const chop = HV.chopX;
  const visLen = Math.max(0, Math.min(len, sx + len - chop));
  const pieces: React.ReactNode[] = [];
  if (mix > 0.01) {
    for (let i = 0; i < 22; i++) {
      const ph = fr(t * 0.035 + random(`pp${i}`));
      const x = HV.chamberX[0] + 0.15 + random(`px${i}`) * (HV.chamberX[1] - HV.chamberX[0] - 0.3);
      const y = 2.0 - ph * 1.45;
      const z = (random(`pz${i}`) - 0.5) * 1.3;
      pieces.push(
        <mesh key={`p${i}`} position={[x, y, z]} rotation={[ph * 6 + i, i, ph * 4]} material={piece}>
          <cylinderGeometry args={[0.035, 0.035, 0.26, 7]} />
        </mesh>,
      );
    }
    for (let i = 0; i < 26; i++) {
      const ph = fr(t * 0.03 + random(`lp${i}`));
      const x = HV.chamberX[0] + 0.15 + random(`lx${i}`) * (HV.chamberX[1] - HV.chamberX[0] - 0.3);
      const fall = 2.0 - ph * 1.2;
      const rise = 1.4 + ph * (HV.hoodY + HV.hoodH - 1.2);
      const y = fall + (rise - fall) * lift;
      const z = (random(`lz${i}`) - 0.5) * 1.3 + Math.sin(t * 0.2 + i) * 0.08;
      pieces.push(
        <mesh key={`l${i}`} position={[x + Math.sin(t * 0.15 + i) * 0.1, y, z]} rotation={[t * 0.2 + i, i * 0.7, t * 0.13]} material={leaf}>
          <planeGeometry args={[0.32, 0.06]} />
        </mesh>,
      );
    }
    if (lift > 0.05) {
      for (let i = 0; i < 6; i++) {
        const ph = fr(t * 0.05 + i / 6);
        pieces.push(
          <mesh key={`a${i}`} position={[HV.hoodX + (i % 3 - 1) * 0.3, 0.9 + ph * 2.4, ((i % 2) - 0.5) * 0.6]} material={air}>
            <cylinderGeometry args={[0.025 * lift, 0.025 * lift, 0.5, 6]} />
          </mesh>,
        );
      }
    }
  }
  return (
    <group>
      {stalk && visLen > 0.02 && (
        <group position={[sx, throatY(sx) + 0.2, 0]} rotation-z={Math.PI / 2 + ang}>
          <mesh position={[0, -visLen / 2, 0]} material={piece}><cylinderGeometry args={[0.04, 0.045, visLen, 8]} /></mesh>
        </group>
      )}
      {stalk && feed > 0.75 && Array.from({ length: 5 }, (_, i) => {
        const u = (feed - 0.75) / 0.25;
        return (
          <mesh key={`c${i}`} position={[chop - 0.35 - i * 0.12 * u, throatY(chop) + 0.2 - u * 0.3 * (i + 1), (i - 2) * 0.12]} rotation={[i, i * 2, u * 3]} material={piece}>
            <cylinderGeometry args={[0.04, 0.04, 0.26, 7]} />
          </mesh>
        );
      })}
      {pieces}
    </group>
  );
};

/** the harvester at x (its local origin under the body), moving toward +x.
 * `run` frames of running (turns the dividers, cutters, rollers, choppers, fan, tracks and slats);
 * `see` 0..1 turns the shell to glass; `inside` shows the stalk path (see `Inside`); `blow` 0..1 sends leaves out of
 * the hood; `pour` 0..1 throws pieces off the elevator; `jam` 0..1 bends a tall stalk in the mouth */
export const Harvester: React.FC<{
  x: number; z?: number; run: number; see?: number; t: number;
  feed?: number; mix?: number; lift?: number; stalkIn?: boolean; blow?: number; pour?: number;
  fanFast?: number; elevSee?: number; hit?: number;
}> = ({ x, z = 0, run, see = 0, t, feed = 0, mix = 0, lift = 0, stalkIn = false, blow = 0, pour = 0, fanFast = 0, elevSee = 0, hit }) => {
  const red = mat("hv-red", () => new THREE.MeshStandardMaterial({ map: paintedIron("#c22a1f", "hvred"), roughness: 0.45, metalness: 0.25 }), see);
  const redSolid = mat("hv-red", () => new THREE.MeshStandardMaterial({ map: paintedIron("#c22a1f", "hvred"), roughness: 0.45, metalness: 0.25 }));
  const steel = mat("hv-steel", std("#9ea3a8", 0.35, 0.75));
  const blade = mat("hv-blade", std("#e6e9ec", 0.2, 0.9));
  const dark = mat("hv-dark", std("#2a2c2f", 0.7, 0.3));
  const track = mat("hv-track", std("#25272a", 0.85, 0.2));
  const glass = mat("hv-glass", () => new THREE.MeshStandardMaterial({ color: "#20303c", roughness: 0.1, metalness: 0.4, transparent: true, opacity: 0.7 }));
  const yellow = mat("hv-yellow", std("#e9b520", 0.45, 0.2));
  const roller = mat("hv-roller", std("#55595e", 0.5, 0.6));
  const elevShell = mat("hv-elev", () => new THREE.MeshStandardMaterial({ map: paintedIron("#c22a1f", "hvel"), roughness: 0.45, metalness: 0.25 }), elevSee);
  const rot = run * 0.25;
  const cutters = run * 0.6;
  // the elevator's line
  const B = new THREE.Vector3(...HV.elevBase);
  const T = new THREE.Vector3(...HV.elevTop);
  const eDir = T.clone().sub(B);
  const eLen = eDir.length();
  const eQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), eDir.clone().normalize());
  const slat = (run * 0.04) % 0.5;
  const [bx0, bx1] = HV.bodyX;
  const [by0, by1] = HV.bodyY;
  return (
    <group position={[x, jolt(t, hit, 0.05), z]} rotation-z={jolt(t, hit, 0.012)}>
      {/* the tracks: two crawlers with rollers and moving grousers */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.1, 0, s * 0.95]}>
          <RoundedBox args={[3.8, 0.8, 0.5]} radius={0.38} position={[0, 0.42, 0]} castShadow receiveShadow material={track} />
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[-1.4 + i * 0.7, 0.42, s * 0.26]} rotation-x={Math.PI / 2} material={steel}><cylinderGeometry args={[0.2, 0.2, 0.04, 16]} /></mesh>
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const u = (fr(i / 12 + run * 0.006)) * 3.4 - 1.7;
            return <mesh key={`g${i}`} position={[u, 0.82, 0]} material={dark}><BevelGeometry args={[0.08, 0.05, 0.52]} /></mesh>;
          })}
        </group>
      ))}
      {/* the body shell */}
      <RoundedBox args={[bx1 - bx0, by1 - by0, HV.half * 2]} radius={0.12} position={[(bx0 + bx1) / 2, (by0 + by1) / 2, 0]} castShadow receiveShadow material={red} />
      <mesh position={[(bx0 + bx1) / 2, by0 + 0.35, HV.half + 0.005]} material={see > 0.3 ? red : yellow}><BevelGeometry args={[bx1 - bx0 - 0.3, 0.12, 0.01]} /></mesh>
      {/* the throat housing in front, sloping down to the cutters */}
      <mesh position={[2.45, 0.95, 0]} rotation-z={-0.35} castShadow material={red}><BevelGeometry args={[1.3, 0.9, 1.15]} /></mesh>
      {/* the cab: glass on a red frame, a seat and wheel inside */}
      <group position={[1.35, by1, -0.35]}>
        <RoundedBox args={[1.5, 0.12, 1.4]} radius={0.04} position={[0, 0.06, 0]} castShadow material={redSolid} />
        <RoundedBox args={[1.5, 0.1, 1.45]} radius={0.04} position={[0, 1.42, 0]} castShadow material={redSolid} />
        <mesh position={[0, 0.75, 0]} material={glass}><BevelGeometry args={[1.42, 1.3, 1.36]} /></mesh>
        {[[-0.72, -0.7], [0.72, -0.7], [-0.72, 0.7], [0.72, 0.7]].map(([a, b], i) => (
          <mesh key={i} position={[a!, 0.75, b!]} castShadow material={dark}><BevelGeometry args={[0.06, 1.3, 0.06]} /></mesh>
        ))}
        <mesh position={[-0.2, 0.45, 0]} material={dark}><BevelGeometry args={[0.45, 0.5, 0.5]} /></mesh>
        <mesh position={[0.35, 0.75, 0]} rotation-z={0.6} material={dark}><torusGeometry args={[0.16, 0.02, 8, 20]} /></mesh>
      </group>
      {/* exhaust */}
      <mesh position={[-2.2, by1 + 0.45, -0.75]} castShadow material={dark}><cylinderGeometry args={[0.06, 0.06, 0.9, 10]} /></mesh>
      {/* crop dividers and the knock-down roller */}
      <Divider z={-HV.dividerZ} spin={rot} m={{ red, steel }} />
      <Divider z={HV.dividerZ} spin={rot} m={{ red, steel }} />
      <Roller at={[3.35, 0.95, 0]} r={0.12} len={1.4} rot={-rot} m={yellow} rib={steel} />
      {/* base cutters */}
      <Disc at={[HV.cutX, 0.14, -HV.cutterZ]} spin={cutters} m={{ steel, blade, dark }} />
      <Disc at={[HV.cutX, 0.14, HV.cutterZ]} spin={-cutters} m={{ steel, blade, dark }} />
      {/* feed rollers: pairs up the throat */}
      {Array.from({ length: 5 }, (_, i) => {
        const rx = 2.45 - i * 0.42;
        const y = throatY(rx);
        return (
          <group key={i}>
            <Roller at={[rx, y, 0]} r={0.12} len={0.95} rot={-rot * 1.3} m={roller} rib={yellow} />
            <Roller at={[rx, y + 0.42, 0]} r={0.12} len={0.95} rot={rot * 1.3} m={roller} rib={yellow} />
          </group>
        );
      })}
      {/* chopper drums: two drums with two long blades each */}
      {[-1, 1].map((s) => (
        <Roller key={s} at={[HV.chopX, throatY(HV.chopX) + 0.2 + s * 0.27, 0]} r={0.2} len={1.0} rot={-s * run * 0.5} m={roller} rib={blade} blades={2} />
      ))}
      {/* the cleaning chamber floor and the primary extractor: a hood with a fan, its outlet turned back */}
      <mesh position={[(HV.chamberX[0] + HV.chamberX[1]) / 2, 0.52, 0]} material={dark}><BevelGeometry args={[HV.chamberX[1] - HV.chamberX[0], 0.05, 1.5]} /></mesh>
      <group position={[HV.hoodX, HV.hoodY, 0]}>
        <mesh position={[0, HV.hoodH / 2, 0]} castShadow material={red}><cylinderGeometry args={[0.62, 0.7, HV.hoodH, 28, 1, true]} /></mesh>
        <mesh position={[-0.35, HV.hoodH + 0.15, 0]} rotation-z={0.9} castShadow material={redSolid}><cylinderGeometry args={[0.42, 0.55, 0.8, 24, 1, true]} /></mesh>
        <group position={[0, 0.4, 0]} rotation-y={run * (0.5 + fanFast * 0.6)}>
          <mesh material={dark}><cylinderGeometry args={[0.1, 0.1, 0.16, 12]} /></mesh>
          {Array.from({ length: 4 }, (_, i) => (
            <mesh key={i} rotation-y={(i / 4) * TAU} position={[0, 0, 0]}>
              <mesh position={[0.3, 0, 0]} rotation-x={0.45} material={steel}><BevelGeometry args={[0.5, 0.02, 0.18]} /></mesh>
            </mesh>
          ))}
        </group>
      </group>
      <Inside t={t} feed={feed} mix={mix} lift={lift} stalk={stalkIn} />
      {/* the elevator arm: a trough with slats, a secondary hood at its top */}
      <group position={B} quaternion={eQuat}>
        <mesh position={[eLen / 2, 0, 0]} castShadow material={elevShell}><BevelGeometry args={[eLen, 0.1, 0.85]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[eLen / 2, 0.22, s * 0.44]} castShadow material={elevShell}><BevelGeometry args={[eLen, 0.45, 0.04]} /></mesh>
        ))}
        {Array.from({ length: Math.floor(eLen / 0.5) }, (_, i) => (
          <mesh key={i} position={[i * 0.5 + slat, 0.12, 0]} material={yellow}><BevelGeometry args={[0.04, 0.16, 0.8]} /></mesh>
        ))}
        <mesh position={[eLen - 0.2, 0.55, 0]} rotation-z={-0.5} castShadow material={redSolid}><cylinderGeometry args={[0.3, 0.34, 0.6, 18, 1, true]} /></mesh>
      </group>
      {/* the elevator's prop leg */}
      <mesh position={[-2.6, 1.9, 1.0]} rotation-z={0.5} rotation-x={-0.4} castShadow material={steel}><cylinderGeometry args={[0.06, 0.06, 2.6, 8]} /></mesh>
      <Carried B={B} T={T} run={run} on={pour} />
      <LeafPlume at={[HV.hoodX - 0.7, HV.hoodY + HV.hoodH + 0.4, 0]} t={t} on={blow} />
      <Pour from={T} t={t} on={pour} />
    </group>
  );
};

/** pieces riding up the elevator between its slats */
const Carried: React.FC<{ B: THREE.Vector3; T: THREE.Vector3; run: number; on: number }> = ({ B, T, run, on }) => {
  const piece = mat("piece", () => new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.55 }));
  if (on < 0.02) return null;
  const n = 26;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = fr(i / n + run * 0.004);
        const p = B.clone().lerp(T, u);
        return (
          <mesh key={i} position={[p.x, p.y + 0.18, p.z + (random(`cz${i}`) - 0.5) * 0.5]} rotation={[0, random(`cy${i}`) * 3, 0.3]} material={piece}>
            <cylinderGeometry args={[0.04, 0.04, 0.26, 7]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** dry leaves blown out of the hood and drifting down behind the machine */
export const LeafPlume: React.FC<{ at: V3; t: number; on: number }> = ({ at, t, on }) => {
  const leaf = mat("plume-leaf", () => new THREE.MeshStandardMaterial({ color: "#c8b874", roughness: 0.8, side: THREE.DoubleSide }));
  const green = mat("plume-green", () => new THREE.MeshStandardMaterial({ color: "#8ea85a", roughness: 0.8, side: THREE.DoubleSide }));
  if (on < 0.02) return null;
  const n = Math.round(60 * on);
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const ph = fr(t * 0.012 + random(`lf${i}`));
        const vx = -1.5 - random(`lv${i}`) * 3.5;
        const vy = 2.2 + random(`lu${i}`) * 1.8;
        const vz = (random(`lz${i}`) - 0.5) * 3;
        const s = ph * 3.2;
        const x = vx * s;
        const y = vy * s - 1.1 * s * s;
        const z = vz * s + Math.sin(t * 0.1 + i) * 0.4 * ph;
        return (
          <mesh key={i} position={[x, Math.max(0.05 - at[1], y), z]} rotation={[t * 0.15 + i, i, t * 0.11 + i * 0.3]} material={i % 3 ? leaf : green}>
            <planeGeometry args={[0.36, 0.07]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** clean pieces thrown off the elevator's top in an arc and falling (into the trolley below) */
export const Pour: React.FC<{ from: THREE.Vector3; t: number; on: number }> = ({ from, t, on }) => {
  const piece = mat("piece", () => new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.55 }));
  if (on < 0.02) return null;
  const n = Math.round(40 * on);
  return (
    <group position={[from.x - 0.2, from.y + 0.2, from.z]}>
      {Array.from({ length: n }, (_, i) => {
        const ph = fr(t * 0.045 + random(`po${i}`));
        const s = ph * 0.9;
        const x = (-0.8 - random(`pvx${i}`) * 0.6) * s;
        const y = 0.6 * s - 4.2 * s * s;
        const z = (0.3 + (random(`pvz${i}`) - 0.5) * 0.9) * s;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[ph * 9 + i, i, ph * 7]} material={piece}>
            <cylinderGeometry args={[0.04, 0.04, 0.26, 7]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- the tractor and trolley ------------------------------------------------------------------------------

/** a green tractor pulling a high-sided trolley, facing +x, the tractor's rear axle at x; `fill` 0..1 the load,
 * `roll` the distance driven (turns the wheels) */
export const TractorTrolley: React.FC<{ x: number; z: number; fill: number; roll: number; tint?: string; tip?: number; t?: number; hit?: number }> = ({ x, z, fill, roll, tint = "#2f7d3a", tip = 0, t = 0, hit }) => {
  const green = mat(`tr-${tint}`, () => new THREE.MeshStandardMaterial({ map: paintedIron(tint, `tr${tint}`), roughness: 0.5, metalness: 0.2 }));
  const tyre = mat("tr-tyre", std("#1f2022", 0.9, 0.05));
  const rim = mat("tr-rim", std("#e3b51e", 0.5, 0.3));
  const box = mat("tr-box", () => new THREE.MeshStandardMaterial({ map: paintedIron("#3a6fa8", "trolley"), roughness: 0.55, metalness: 0.2 }));
  const load = mat("tr-load", () => new THREE.MeshStandardMaterial({ map: billetTex(), roughness: 0.8 }));
  const dark = mat("hv-dark", std("#2a2c2f", 0.7, 0.3));
  const wheel = (at: V3, r: number, w: number, key: string) => (
    <group key={key} position={at} rotation-z={-roll / r}>
      <mesh rotation-x={Math.PI / 2} castShadow material={tyre}><cylinderGeometry args={[r, r, w, 24]} /></mesh>
      <mesh rotation-x={Math.PI / 2} material={rim}><cylinderGeometry args={[r * 0.55, r * 0.55, w + 0.02, 16]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} rotation-z={(i / 10) * TAU} position={[0, 0, 0]}><mesh position={[r, 0, 0]} material={tyre}><BevelGeometry args={[0.08, 0.1, w + 0.04]} /></mesh></mesh>
      ))}
    </group>
  );
  const ly = 0.95 + 0.1 + fill * 1.25;
  return (
    <group position={[x, 0, z]}>
      {/* tractor */}
      {[-1, 1].map((s) => wheel([0, 0.78, s * 0.85], 0.78, 0.42, `r${s}`))}
      {[-1, 1].map((s) => wheel([2.3, 0.45, s * 0.75], 0.45, 0.25, `f${s}`))}
      <RoundedBox args={[2.2, 0.75, 0.8]} radius={0.12} position={[1.55, 1.15, 0]} castShadow material={green} />
      <RoundedBox args={[0.9, 0.5, 1.1]} radius={0.08} position={[0.1, 1.25, 0]} castShadow material={green} />
      {[-1, 1].map((s) => <mesh key={s} position={[0, 1.45, s * 0.85]} castShadow material={green}><BevelGeometry args={[1.2, 0.08, 0.5]} /></mesh>)}
      <mesh position={[-0.1, 1.75, 0]} material={dark}><BevelGeometry args={[0.4, 0.5, 0.45]} /></mesh>
      {[-0.55, 0.55].map((s, i) => <mesh key={i} position={[-0.45, 2.2, s]} material={dark}><cylinderGeometry args={[0.03, 0.03, 1.4, 6]} /></mesh>)}
      {[-0.55, 0.55].map((s, i) => <mesh key={`p${i}`} position={[0.45, 2.2, s]} material={dark}><cylinderGeometry args={[0.03, 0.03, 1.4, 6]} /></mesh>)}
      <mesh position={[0, 2.92, 0]} castShadow material={green}><BevelGeometry args={[1.3, 0.06, 1.35]} /></mesh>
      <mesh position={[2.1, 1.85, 0.25]} material={dark}><cylinderGeometry args={[0.04, 0.05, 0.9, 8]} /></mesh>
      {/* hitch and trolley */}
      <mesh position={[-1.1, 0.7, 0]} material={dark}><BevelGeometry args={[1.4, 0.1, 0.1]} /></mesh>
      <group position={[-4.1, Math.abs(jolt(t, hit, 0.08)), 0]} rotation-z={-tip * 0.6 + jolt(t, hit, 0.02)}>
        {[-1, 1].map((s) => wheel([0, 0.55, s * 1.0], 0.55, 0.3, `t${s}`))}
        <mesh position={[0, 0.98, 0]} castShadow receiveShadow material={box}><BevelGeometry args={[4.2, 0.12, 2.2]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0, 1.65, s * 1.08]} castShadow receiveShadow material={box}><BevelGeometry args={[4.2, 1.3, 0.06]} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={`e${s}`} position={[s * 2.08, 1.65, 0]} castShadow material={box}><BevelGeometry args={[0.06, 1.3, 2.2]} /></mesh>)}
        {fill > 0.02 && (
          <mesh position={[0, ly - 0.02, 0]} scale={[1, 1, 1]} receiveShadow material={load}>
            <BevelGeometry args={[4.1, 0.04, 2.1]} />
          </mesh>
        )}
        {fill > 0.8 && <mesh position={[0, ly, 0]} scale={[2.0, 0.45 * (fill - 0.8) * 5, 1.0]} castShadow material={load}><sphereGeometry args={[1, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>}
      </group>
    </group>
  );
};

// ---- the hand cutters ---------------------------------------------------------------------------------------

/** a cane cutter with a machete in his right hand: `swing` 0..1 brings it down; `strip` 0..1 the left hand pulls
 * along a stalk held at waist height */
export const Cutter: React.FC<{ feet: V3; yaw?: number; swing: number; shirt?: string; head?: string; t?: number; hit?: number }> = ({ feet, yaw = 0, swing, shirt = "#e7e2d3", head = "#c43a2e", t = 0, hit }) => {
  const blade = mat("machete", std("#c9ced2", 0.25, 0.85));
  const grip = mat("machete-grip", std("#5a3a22", 0.8, 0.0));
  const cloth = mat(`gamchha-${head}`, std(head, 0.85, 0.0));
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const local = (x: number, y: number, z: number): V3 => [feet[0] + x * c + z * s, feet[1] + y, feet[2] - x * s + z * c];
  const a = -0.6 + swing * 2.0;
  const hand = local(0.35 + Math.cos(a) * 0.25, 1.05 + Math.sin(-a) * 0.45 - swing * 0.35, 0.25);
  return (
    <group>
      <Person feet={feet} yaw={yaw} shirt={shirt} lean={0.35 + swing * 0.15 + jolt(t, hit, 0.08)} crouch={0.5} hands={[local(0.45, 0.85, -0.25), hand]} />
      <group position={hand} rotation-y={yaw} rotation-z={-a - 0.8}>
        <mesh position={[0, -0.06, 0]} material={grip}><BevelGeometry args={[0.04, 0.14, 0.04]} /></mesh>
        <mesh position={[0, 0.2, 0]} castShadow material={blade}><BevelGeometry args={[0.07, 0.42, 0.012]} /></mesh>
      </group>
      <mesh position={local(0.06, 1.62, 0)} castShadow material={cloth}><sphereGeometry args={[0.135, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
    </group>
  );
};

/** a tied bundle of stripped stalks lying along x */
export const Bundle: React.FC<{ at: V3; yaw?: number; n?: number; len?: number; t?: number; hit?: number }> = ({ at, yaw = 0, n = 9, len = 2.4, t = 0, hit }) => {
  const skin = mat("stalk", () => new THREE.MeshStandardMaterial({ map: caneTex(), roughness: 0.55 }));
  const tie = mat("tie", std("#6b8b3a", 0.8, 0));
  return (
    <group position={[at[0], at[1] + Math.abs(jolt(t, hit, 0.06)), at[2]]} rotation-y={yaw}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[(random(`bdx${i}`) - 0.5) * 0.2, 0.05 + (i % 3) * 0.07, (Math.floor(i / 3) - 1) * 0.07]} rotation-z={Math.PI / 2} castShadow material={skin}>
          <cylinderGeometry args={[0.035, 0.04, len, 7]} />
        </mesh>
      ))}
      {[-0.5, 0.5].map((x, i) => <mesh key={i} position={[x, 0.12, 0]} rotation-z={Math.PI / 2} material={tie}><torusGeometry args={[0.17, 0.02, 6, 16]} /></mesh>)}
    </group>
  );
};

// ---- the sugar mill ---------------------------------------------------------------------------------------

/** a sugar mill on a country road at evening: sheds, two chimneys with steam, a gate arch with its name board,
 * a fenced yard with a heap of cane; `t` moves the steam */
export const SugarMill: React.FC<{ t: number; heap?: number }> = ({ t, heap = 1 }) => {
  const wall = mat("mill-wall", std("#d8cbb3", 0.9, 0));
  const roofM = mat("mill-roof", () => new THREE.MeshStandardMaterial({ map: paintedIron("#8a8f92", "millroof"), roughness: 0.6, metalness: 0.4 }));
  const brick = mat("mill-brick", std("#9a5a3c", 0.9, 0));
  const steam = mat("mill-steam", () => new THREE.MeshStandardMaterial({ color: "#f2f2ef", roughness: 1, transparent: true, opacity: 0.55, depthWrite: false }));
  const road = mat("mill-road", () => new THREE.MeshStandardMaterial({ map: dirtMap([30, 3]), color: "#b89f7c", roughness: 1 }));
  const yard = mat("mill-yard", () => new THREE.MeshStandardMaterial({ map: dirtMap([20, 20]), color: "#a08a6a", roughness: 1 }));
  const load = mat("tr-load", () => new THREE.MeshStandardMaterial({ map: billetTex(), roughness: 0.8 }));
  const fence = mat("mill-fence", std("#5b6166", 0.6, 0.5));
  const name = useMemo(() => canvasTex("mill-name", 1024, 192, (g) => {
    g.fillStyle = "#1f4e8c"; g.fillRect(0, 0, 1024, 192);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 110px Poppins, Arial, sans-serif"; g.fillText("SUGAR MILL", 512, 100);
  }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow material={yard}><planeGeometry args={[400, 300]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-20, 0.02, 9]} receiveShadow material={road}><planeGeometry args={[240, 8]} /></mesh>
      {/* sheds */}
      {[[0, -30, 40, 14, 24], [38, -36, 26, 10, 18], [-36, -34, 22, 9, 16]].map(([x, z, w, h, d], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, h! / 2, 0]} castShadow receiveShadow material={wall}><BevelGeometry args={[w!, h!, d!]} /></mesh>
          <mesh position={[0, h! + 1.6, 0]} rotation-x={Math.PI / 2} rotation-z={Math.PI / 2} castShadow material={roofM}>
            <cylinderGeometry args={[d! / 2 + 0.5, d! / 2 + 0.5, w! + 0.6, 3, 1, false, 0, TAU]} />
          </mesh>
        </group>
      ))}
      {[[-8, -40], [8, -42]].map(([x, z], i) => (
        <group key={`ch${i}`} position={[x!, 0, z!]}>
          <mesh position={[0, 18, 0]} castShadow material={brick}><cylinderGeometry args={[1.0, 1.7, 36, 18]} /></mesh>
          {Array.from({ length: 6 }, (_, j) => {
            const ph = fr(t * 0.01 + j / 6 + i * 0.3);
            return <mesh key={j} position={[ph * 10, 37 + ph * 14, ph * 3]} scale={1.5 + ph * 5} material={steam}><icosahedronGeometry args={[1, 1]} /></mesh>;
          })}
        </group>
      ))}
      {/* gate arch */}
      <group position={[14, 0, 4.5]}>
        {[-5, 5].map((x) => <mesh key={x} position={[x, 3.2, 0]} castShadow material={wall}><BevelGeometry args={[1, 6.4, 1]} /></mesh>)}
        <mesh position={[0, 6.9, 0]} castShadow material={wall}><BevelGeometry args={[11.6, 1.2, 1.1]} /></mesh>
        <mesh position={[0, 6.9, 0.56]}><planeGeometry args={[9, 1.0]} /><meshStandardMaterial map={name} roughness={0.6} /></mesh>
      </group>
      {/* fence along the road */}
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={`f${i}`} position={[-90 + i * 2.6, 1.0, 4.6]} material={fence}><BevelGeometry args={[0.08, 2, 0.08]} /></mesh>
      ))}
      <mesh position={[-38, 1.9, 4.6]} material={fence}><BevelGeometry args={[104, 0.06, 0.06]} /></mesh>
      <mesh position={[-38, 1.0, 4.6]} material={fence}><BevelGeometry args={[104, 0.06, 0.06]} /></mesh>
      {/* the heap of cane in the yard */}
      <mesh position={[24, 0, -10]} scale={[13, 4.5 * heap + 0.5, 7]} castShadow receiveShadow material={load}><sphereGeometry args={[1, 32, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
      <mesh position={[0, 0, -12]} scale={[9, 3.5, 6]} castShadow receiveShadow material={load}><sphereGeometry args={[1, 32, 16, 0, TAU, 0, Math.PI / 2]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <Tree key={`t${i}`} at={[-120 + i * 26, 0, 40 + random(`mt${i}`) * 20]} s={1.6 + random(`ms${i}`) * 1.2} seed={`mill${i}`} />
      ))}
    </group>
  );
};

/** a painted board on two posts: a small label, a big figure and a line under it (all props); `k` 0..1 paints the
 * figure on */
export const ShareBoard: React.FC<{ at: V3; label: string; text: string; sub: string; k: number; yaw?: number; w?: number; t?: number; hit?: number }> = ({ at, label, text, sub, k, yaw = 0, w = 6, t = 0, hit }) => {
  const shown = k > 0.5 ? text : "";
  const tex = useMemo(() => canvasTex(`share-${label}-${shown}-${sub}`, 1024, 700, (g) => {
    g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 1024, 700);
    g.fillStyle = "#2f7d3a"; g.fillRect(0, 0, 1024, 180);
    g.strokeStyle = "#2f7d3a"; g.lineWidth = 18; g.strokeRect(9, 9, 1006, 682);
    g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 100px Poppins, Arial, sans-serif"; g.fillText(label, 512, 94);
    if (shown) {
      g.font = "bold 300px Poppins, Arial, sans-serif";
      const tw = g.measureText(shown).width;
      const fs = Math.min(300, Math.floor((300 * 900) / Math.max(1, tw)));
      g.fillStyle = "#1b1b1b"; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(shown, 512, 390);
    }
    g.fillStyle = "#3a3a3a"; g.font = "bold 70px Poppins, Arial, sans-serif"; g.fillText(sub, 512, 610);
  }), [label, shown, sub]);
  const post = mat("board-post", std("#6d5a44", 0.8, 0));
  const h = w * (700 / 1024);
  const pop = 1 + Math.sin(clamp01((k - 0.5) * 3) * Math.PI) * 0.06 + Math.abs(jolt(t, hit, 0.05));
  return (
    <group position={at} rotation-y={yaw}>
      {[-w * 0.42, w * 0.42].map((x) => (
        <mesh key={x} position={[x, -h / 2 - 1.1, -0.12]} castShadow material={post}><BevelGeometry args={[0.18, h + 2.2, 0.18]} /></mesh>
      ))}
      <group scale={[pop, pop, 1]}>
        <mesh position={[0, 0, -0.06]} castShadow material={post}><BevelGeometry args={[w + 0.2, h + 0.2, 0.1]} /></mesh>
        <mesh><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
      </group>
    </group>
  );
};

export { sm as smooth };
