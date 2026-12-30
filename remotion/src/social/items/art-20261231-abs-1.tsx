/**
 * The wire of a 115 kV line beside its lattice tower (S-20261231-abs-1). 1 unit = 10 cm; the line runs along x, the
 * conductor's middle is y = z = 0. Real proportions: a 2.9 cm stranded aluminium conductor, a 58 cm Stockbridge damper
 * (bolted aluminium clamp, stranded steel cable, a cast bell weight on each end) 1.2 m from the suspension clamp;
 * seven 25 cm porcelain discs; a tower with 1.2 m wide body and a 1.8 m arm; the ground is 18 m below.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle, type Pose } from "./art-20261225-abs-1";

const TAU = Math.PI * 2;
const R = (k: string) => random(`abs31-${k}`);
const std = (k: string, p: THREE.MeshStandardMaterialParameters) => mat(`abs31-${k}`, () => new THREE.MeshStandardMaterial(p));
const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs31-${k}`, () => new THREE.MeshPhysicalMaterial(p));

const CLAMP_X = -14, ARM_Y = 13.1, GROUND = -180, MESS_Y = -0.92;
/** the damper's middle */
export const DAMPER: V3 = [-2.2, MESS_Y, 0];

const spangle = (k: string, base: string, cols: string[], rep: [number, number]) => canvasTex(`abs31-${k}`, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, k, 512, 512, 900, cols, 4, 20, 0.3);
  speckle(g, `${k}f`, 512, 512, 5000, cols, 0.6, 2, 0.5);
}, rep);
const grain = (k: string, rep: [number, number]) => canvasTex(`abs31-g${k}`, 512, 512, (g) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
  speckle(g, `g${k}`, 512, 512, 14000, ["#5c5c5c", "#a2a2a2", "#6d6d6d", "#959595"], 0.8, 3, 0.6);
}, rep, false);

const M = {
  alu: () => std("alu", { color: "#b9bdc0", metalness: 0.8, roughness: 0.4 }),
  rod: () => std("rod", { color: "#d3d5d6", metalness: 0.75, roughness: 0.36 }),
  core: () => std("core", { color: "#4c4e50", metalness: 0.5, roughness: 0.8 }),
  steel: () => std("steel", { color: "#8f9499", metalness: 0.8, roughness: 0.4 }),
  bolt: () => std("bolt", { color: "#b4b8ba", metalness: 0.85, roughness: 0.32 }),
  cast: () => std("cast", { color: "#9fa5a9", map: spangle("cast", "#9da2a5", ["#b9bec1", "#7f8589", "#8d8a80"], [3, 2]), bumpMap: grain("cast", [4, 2]), bumpScale: 1.6, metalness: 0.4, roughness: 0.56 }),
  alcast: () => std("alcast", { color: "#c3c7c9", bumpMap: grain("al", [2, 2]), bumpScale: 1, metalness: 0.6, roughness: 0.46 }),
  galv: () => std("galv", { color: "#d2d6d8", map: spangle("galv", "#a6acaf", ["#c1c6c9", "#8d9498", "#979389"], [1, 1]), metalness: 0.35, roughness: 0.58, side: THREE.DoubleSide }),
  porcelain: () => phys("porc", { color: "#5f2d1c", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 }),
};

/** `n` round strands wound on radius `rad` along x from x0 to x1 */
function strands(n: number, rad: number, r: number, x0: number, x1: number, lay: number, hand = 1, perUnit = 7, ends = 0): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [], seg = Math.ceil((x1 - x0) * perUnit);
  for (let i = 0; i < n; i++) {
    const a = x0 + ends * R(`e${n}${i}`), b = x1 - ends * R(`f${n}${i}`);
    const pts = Array.from({ length: seg + 1 }, (_, k) => {
      const x = a + ((b - a) * k) / seg, t = hand * (x / lay) * TAU + (i / n) * TAU;
      return new THREE.Vector3(x, Math.cos(t) * rad, Math.sin(t) * rad);
    });
    out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 8));
  }
  return mergeGeometries(out)!;
}
const Cyl: React.FC<{ a: V3; b: V3; r: number; r2?: number; m: THREE.Material; n?: number }> = ({ a, b, r, r2 = r, m, n = 24 }) => {
  const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), len = d.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={va.addScaledVector(d, 0.5)} quaternion={quat} material={m} castShadow receiveShadow><cylinderGeometry args={[r2, r, len, n]} /></mesh>;
};
/** a hex bolt head with its washer, facing `dir` */
const Bolt: React.FC<{ at: V3; r: number; dir?: 1 | -1 }> = ({ at: [x, y, z], r, dir = 1 }) => (
  <group>
    <Cyl a={[x, y, z]} b={[x, y, z + dir * r * 0.25]} r={r * 1.45} m={M.bolt()} />
    <Cyl a={[x, y, z + dir * r * 0.25]} b={[x, y, z + dir * r * 1.05]} r={r} m={M.bolt()} n={6} />
    <Cyl a={[x, y, z + dir * r * 1.05]} b={[x, y, z + dir * r * 1.6]} r={r * 0.55} m={M.steel()} />
  </group>
);

export const Damper: React.FC = () => {
  const g = useMemo(() => {
    // the clamp seen along the line: a hook over the conductor, a neck, a barrel gripping the cable
    const s = new THREE.Shape();
    s.moveTo(-0.17, -0.3);
    s.bezierCurveTo(-0.36, -0.2, -0.36, 0.33, 0, 0.33);
    s.bezierCurveTo(0.36, 0.33, 0.36, -0.2, 0.17, -0.3);
    s.lineTo(0.16, MESS_Y + 0.24);
    s.bezierCurveTo(0.36, MESS_Y + 0.16, 0.32, MESS_Y - 0.25, 0, MESS_Y - 0.25);
    s.bezierCurveTo(-0.32, MESS_Y - 0.25, -0.36, MESS_Y + 0.16, -0.16, MESS_Y + 0.24);
    s.closePath();
    const clamp = new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 24 });
    clamp.translate(0, 0, -0.28); clamp.rotateY(Math.PI / 2);
    // the cast weight: an open bell mouth toward the clamp, a waist, a long heavy body, a rounded end
    const p = [[0.1, 0.25], [0.24, 0.02], [0.3, 0], [0.335, 0.05], [0.34, 0.28], [0.3, 0.4], [0.3, 0.5], [0.375, 0.64], [0.4, 0.8], [0.4, 1.42], [0.38, 1.56], [0.31, 1.67], [0.2, 1.73], [0, 1.75]] as const;
    const weight = new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 56);
    weight.rotateZ(-Math.PI / 2);
    return { clamp, weight, cable: strands(12, 0.078, 0.026, 0, 1.75, 1.1, -1, 16) };
  }, []);
  return (
    <group>
      <mesh geometry={g.clamp} material={M.alcast()} castShadow receiveShadow />
      {/* the bolted keeper on the near side */}
      <mesh position={[0, -0.33, 0.27]} material={M.alcast()} castShadow receiveShadow><boxGeometry args={[0.52, 0.5, 0.16]} /></mesh>
      <Bolt at={[0, -0.36, 0.35]} r={0.13} />
      <Bolt at={[0, -0.36, -0.2]} r={0.12} dir={-1} />
      {[0, Math.PI].map((yaw) => (
        <group key={yaw} position={[0, MESS_Y, 0]} rotation={[0, yaw, 0]}>
          <group rotation={[0, 0, -0.045]}>
            <mesh geometry={g.cable} material={M.steel()} castShadow receiveShadow />
            <Cyl a={[0, 0, 0]} b={[1.7, 0, 0]} r={0.075} m={M.core()} />
            <group position={[1.42, 0, 0]}><mesh geometry={g.weight} material={M.cast()} castShadow receiveShadow /></group>
          </group>
        </group>
      ))}
    </group>
  );
};

const discGeo = () => {
  const v = (a: readonly (readonly [number, number])[]) => new THREE.LatheGeometry(a.map(([r, y]) => new THREE.Vector2(r, y)), 56);
  return {
    // y = 0 is the disc's rim; the cap above, the pin below
    shed: v([[0.12, -0.12], [0.42, -0.1], [0.46, -0.3], [0.54, -0.3], [0.58, -0.06], [0.74, -0.04], [0.78, -0.24], [0.86, -0.24], [0.9, -0.02], [1.06, 0], [1.1, -0.14], [1.2, -0.14], [1.27, -0.05], [1.27, 0.02], [1.18, 0.09], [0.8, 0.2], [0.52, 0.34], [0.46, 0.42]]),
    cap: v([[0.5, 0.3], [0.52, 0.42], [0.46, 0.62], [0.4, 0.78], [0.3, 0.9], [0.26, 1.02], [0, 1.02]]),
  };
};
const InsulatorString: React.FC<{ yBottom: number }> = ({ yBottom }) => {
  const g = useMemo(discGeo, []);
  return (
    <group>
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i} position={[0, yBottom + i * 1.46, 0]}>
          <mesh geometry={g.shed} material={M.porcelain()} castShadow receiveShadow />
          <mesh geometry={g.cap} material={M.galv()} castShadow receiveShadow />
          <Cyl a={[0, -0.46, 0]} b={[0, 0, 0]} r={0.1} m={M.steel()} />
        </group>
      ))}
    </group>
  );
};

/** the boat-shaped clamp the wire rests in, its U-bolts, and the links up to the discs */
const Suspension: React.FC = () => {
  const boat = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.35, -0.02); s.quadraticCurveTo(-0.9, -0.46, 0, -0.5); s.quadraticCurveTo(0.9, -0.46, 1.35, -0.02);
    s.lineTo(1.2, 0.1); s.lineTo(-1.2, 0.1); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 3 });
    g.translate(0, 0, -0.3); return g;
  }, []);
  return (
    <group>
      <mesh geometry={boat} material={M.alcast()} castShadow receiveShadow />
      <mesh position={[0, 0.27, 0]} material={M.alcast()} castShadow><boxGeometry args={[1.3, 0.16, 0.56]} /></mesh>
      {[-0.45, 0.45].map((x) => [-0.24, 0.24].map((z) => (
        <group key={`${x}${z}`}><Cyl a={[x, -0.1, z]} b={[x, 0.62, z]} r={0.06} m={M.steel()} /><Cyl a={[x, 0.35, z]} b={[x, 0.48, z]} r={0.12} m={M.bolt()} n={6} /></group>
      )))}
      {[-0.38, 0.38].map((z) => <mesh key={z} position={[0, 0.5, z]} material={M.galv()} castShadow><boxGeometry args={[0.4, 1.7, 0.09]} /></mesh>)}
      <Cyl a={[0, -0.12, -0.55]} b={[0, -0.12, 0.55]} r={0.12} m={M.bolt()} />
      <Cyl a={[0, 1.2, -0.55]} b={[0, 1.2, 0.55]} r={0.12} m={M.bolt()} />
      <Cyl a={[0, 1.1, 0]} b={[0, 1.85, 0]} r={0.22} r2={0.16} m={M.galv()} />
    </group>
  );
};

/** steel angle from a to b: two legs `w` wide, open toward `inward` */
function angle(a: V3, b: V3, w: number, inward: V3): THREE.BufferGeometry {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), y = B.clone().sub(A), len = y.length(); y.normalize();
  const x = new THREE.Vector3(...inward).sub(A.clone().add(B).multiplyScalar(0.5)); x.addScaledVector(y, -x.dot(y)).normalize();
  const z = new THREE.Vector3().crossVectors(x, y).normalize(), t = w * 0.13;
  const u = x.clone().add(z).normalize(), v = x.clone().sub(z).normalize();
  const one = (d: THREE.Vector3, n: THREE.Vector3) => {
    const g = new THREE.BoxGeometry(w, len, t);
    g.applyMatrix4(new THREE.Matrix4().makeBasis(d, y, n).setPosition(A.clone().add(B).multiplyScalar(0.5).addScaledVector(d, w / 2)));
    return g;
  };
  // right-handed bases keep the faces outward
  const right = (d: THREE.Vector3) => new THREE.Vector3().crossVectors(d, y);
  return mergeGeometries([one(u, right(u)), one(v, right(v))])!;
}

/** a double-circuit lattice tower; its arm tips at z = 0 and z = -2·BODY_Z, the line through x = 0 */
const BODY = -24;
function towerGeo(): THREE.BufferGeometry {
  const g: THREE.BufferGeometry[] = [], mid = (y: number): V3 => [0, y, BODY];
  const half = (y: number) => (y > -20 ? 6 : 6 + (-20 - y) * 0.15);
  const c = (i: number, y: number): V3 => { const h = half(y); return [[-h, h, h, -h][i % 4]!, y, BODY + [h, h, -h, -h][i % 4]!]; };
  const levels = [GROUND, -138, -102, -72, -46, -20, -8, 4, ARM_Y, 23, 34, 45, 56, 66, 76, 86, 96];
  for (let k = 0; k < levels.length - 1; k++) {
    const y0 = levels[k]!, y1 = levels[k + 1]!, my = (y0 + y1) / 2;
    for (let i = 0; i < 4; i++) {
      g.push(angle(c(i, y0), c(i, y1), 1.25, mid(my)));
      g.push(angle(c(i, y0), c(i + 1, y1), 0.7, mid(my)), angle(c(i + 1, y0), c(i, y1), 0.7, mid(my)));
      g.push(angle(c(i, y1), c(i + 1, y1), 0.75, mid(y1 + 0.01)));
    }
  }
  for (const y of [ARM_Y, 45, 76]) for (const s of [1, -1]) {
    const tip: V3 = [0, y, BODY - s * BODY], f = s > 0 ? 0 : 2, up = y === ARM_Y ? 23 : y + 10;
    const lo = [c(f, y), c(f + 1, y)], hi = [c(f, up), c(f + 1, up)];
    const L = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const axis: V3 = [0, y + 3, BODY - s * BODY * 0.55];
    for (const q of [...lo, ...hi]) g.push(angle(q, tip, 0.95, axis));
    const T = [0, 0.27, 0.52, 0.76];
    for (let j = 1; j < T.length; j++) {
      const t0 = T[j - 1]!, t1 = T[j]!;
      g.push(angle(L(lo[0]!, tip, t1), L(lo[1]!, tip, t1), 0.55, axis), angle(L(lo[0]!, tip, t0), L(lo[1]!, tip, t1), 0.55, axis));
      for (const e of [0, 1]) g.push(angle(L(lo[e]!, tip, t1), L(hi[e]!, tip, t1), 0.55, axis), angle(L(hi[e]!, tip, t0), L(lo[e]!, tip, t1), 0.55, axis));
    }
  }
  return mergeGeometries(g)!;
}
/** bolted plates where the members of our arm and body meet, and the step bolts on one leg */
const Joints: React.FC = () => (
  <group>
    {[-8, 4, ARM_Y, 23].map((y) => [-6, 6].map((x) => (
      <group key={`${x}${y}`} position={[x, y, BODY + 6.08]}>
        <mesh material={M.galv()} position={[x > 0 ? -0.9 : 0.9, 0, 0]} castShadow><boxGeometry args={[2.2, 2.4, 0.12]} /></mesh>
        {[[0.4, 0.8], [0.4, 0], [0.4, -0.8], [1.3, 0.5], [1.3, -0.5]].map(([a, b], i) => <Bolt key={i} at={[(x > 0 ? -1 : 1) * a!, b!, 0.06]} r={0.16} />)}
      </group>
    )))}
    {Array.from({ length: 14 }, (_, i) => <Cyl key={i} a={[6, -18 + i * 3.8, BODY + 6]} b={[7.7, -18 + i * 3.8, BODY + 6]} r={0.1} m={M.steel()} />)}
    <mesh position={[0, ARM_Y - 0.15, -0.2]} material={M.galv()} castShadow><boxGeometry args={[1.7, 1.2, 1.1]} /></mesh>
    <Cyl a={[0, ARM_Y - 1.5, 0]} b={[0, ARM_Y - 0.5, 0]} r={0.16} m={M.steel()} />
  </group>
);

/** a wire hanging from support to support, seen from afar */
const FarWire: React.FC<{ from: V3; to: V3; sag: number; r?: number }> = ({ from, to, sag, r = 0.145 }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => {
    const t = i / 40; return new THREE.Vector3(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - 4 * sag * t * (1 - t), from[2] + (to[2] - from[2]) * t);
  })), 160, r, 8), [from, to, sag, r]);
  return <mesh geometry={g} material={M.alu()} />;
};

const skyTex = () => canvasTex("abs31-sky", 2048, 1024, (g) => {
  g.scale(0.5, 0.5);
  const l = g.createLinearGradient(0, 0, 0, 1040);
  l.addColorStop(0, "#2e6fb0"); l.addColorStop(0.55, "#5d9bcd"); l.addColorStop(0.82, "#a5cbe0"); l.addColorStop(0.95, "#efe0c4"); l.addColorStop(1, "#f6d9ae");
  g.fillStyle = l; g.fillRect(0, 0, 4096, 2048);
  for (let i = 0; i < 90; i++) {
    const cx = R(`cx${i}`) * 4096, cy = 560 + R(`cy${i}`) * 400, s = (0.35 + R(`cs${i}`)) * (1.25 - (cy - 560) / 480);
    for (let j = 0; j < 22; j++) {
      const x = cx + (R(`px${i}-${j}`) - 0.5) * 330 * s, up = R(`py${i}-${j}`), y = cy - up * 44 * s, r = (40 + 50 * R(`pr${i}-${j}`)) * s;
      const c = up < 0.3 ? "196,190,196" : "255,246,232", d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, `rgba(${c},.5)`); d.addColorStop(0.5, `rgba(${c},.28)`); d.addColorStop(1, `rgba(${c},0)`);
      g.save(); g.translate(x, y); g.scale(1, 0.42); g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
    }
  }
});
const FIELD = 26000, CELL = 1500;
const groundTex = () => canvasTex("abs31-ground", 2048, 2048, (g) => {
  const px = 2048 / FIELD, n = Math.ceil(FIELD / CELL), cols = ["#7f9a45", "#a8a34e", "#5f8440", "#c5ac5e", "#8b9a48", "#6f8f3f", "#b59a5a"];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = i * CELL * px, y = j * CELL * px, s = CELL * px;
    g.fillStyle = cols[Math.floor(R(`fc${i}-${j}`) * cols.length)]!; g.fillRect(x, y, s + 1, s + 1);
    g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); g.strokeStyle = "rgba(50,55,15,.22)"; g.lineWidth = 1.5;
    const v = R(`fd${i}-${j}`) > 0.5;
    for (let k = 0; k < s; k += 5) { g.beginPath(); if (v) { g.moveTo(x + k, y); g.lineTo(x + k, y + s); } else { g.moveTo(x, y + k); g.lineTo(x + s, y + k); } g.stroke(); }
    g.restore();
  }
  speckle(g, "gr", 2048, 2048, 2500, ["#4d6a2c", "#d1bd74", "#6c7f38"], 4, 26, 0.16);
});

const ROAD_X = -1650;
const Land: React.FC = () => {
  const trees = useMemo(() => {
    const at: [number, number, number][] = [];
    // hedgerows on the field edges, then woods toward the hills
    for (let i = -8; i <= 8; i++) for (let k = 0; k < 120; k++) {
      if (R(`h${i}-${k}`) > 0.42) continue;
      const u = (k / 120 - 0.5) * FIELD + R(`hu${i}-${k}`) * 90, w = i * CELL + (R(`hw${i}-${k}`) - 0.5) * 60;
      at.push([u, w, 55 + 60 * R(`hs${i}-${k}`)]); if (k % 2) at.push([w, u, 55 + 60 * R(`ht${i}-${k}`)]);
    }
    for (let k = 0; k < 2600; k++) { const a = R(`wa${k}`) * TAU, d = 5200 + R(`wd${k}`) * 3600; at.push([Math.cos(a) * d, Math.sin(a) * d, 90 + 80 * R(`ws${k}`)]); }
    return at.filter(([x, z]) => Math.hypot(x, z) > 900 && (-0.848 * x - 0.53 * z) / Math.hypot(x, z) > 0.84 && Math.abs(x - ROAD_X) > 110 && !(Math.abs(x + 2150) < 420 && Math.abs(z + 1500) < 420));
  }, []);
  const crown = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.16 * Math.sin(v.x * 6 + 1) * Math.cos(v.z * 5) + 0.12 * Math.sin(v.y * 8 + v.x * 3);
      p.setXYZ(i, v.x * k, v.y * k, v.z * k);
    }
    g.computeVertexNormals(); return g;
  }, []);
  const inst = useMemo(() => {
    const m = new THREE.InstancedMesh(crown, std("leaf", { color: "#ffffff", roughness: 0.95 }), trees.length), o = new THREE.Object3D();
    trees.forEach(([x, z, s], i) => {
      o.position.set(x, GROUND + s * 0.55, z); o.scale.set(s * 0.6, s * 0.68, s * 0.6); o.rotation.y = i; o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, new THREE.Color(["#4c6b2c", "#5c7a33", "#3f5f2b", "#75803a"][i % 4]!));
    });
    m.frustumCulled = false; return m;
  }, [trees, crown]);
  const hills = useMemo(() => [[9300, 520, "#6f8a78"], [10800, 1000, "#8ea6ab"]].map(([rad, h, col], q) => {
    const n = 360, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU, y = Number(h) * (0.5 + 0.26 * Math.sin(a * 7 + q) + 0.15 * Math.sin(a * 17 + q * 2) + 0.05 * Math.sin(a * 43));
      pos.push(Math.cos(a) * Number(rad), GROUND - 30, Math.sin(a) * Number(rad), Math.cos(a) * Number(rad), GROUND + y, Math.sin(a) * Number(rad));
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    return { g, m: mat(`abs31-hill${q}`, () => new THREE.MeshBasicMaterial({ color: String(col), side: THREE.DoubleSide, fog: false })) };
  }), []);
  const box = (k: string, at: V3, size: V3, color: string) => <mesh key={k} position={[at[0], GROUND + at[1], at[2]]} material={std(`b${color}`, { color, roughness: 0.8 })}><boxGeometry args={size} /></mesh>;
  const roof = (k: string, at: V3, w: number, l: number, h: number, color: string) => (
    <mesh key={k} position={[at[0], GROUND + at[1] - h / 2, at[2] - l / 2]} material={std(`r${color}`, { color, roughness: 0.7, side: THREE.DoubleSide })}>
      <extrudeGeometry args={[new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]), { depth: l, bevelEnabled: false }]} />
    </mesh>
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND, 0]} material={std("ground", { map: groundTex(), roughness: 1 })}><planeGeometry args={[FIELD, FIELD]} /></mesh>
      <primitive object={inst} />
      {hills.map((h, i) => <mesh key={i} geometry={h.g} material={h.m} />)}
      {box("road", [ROAD_X, 1.5, 0], [75, 3, FIELD], "#76777a")}
      {/* a farm by the road, for size */}
      {box("barn", [-2150, 45, -1420], [150, 90, 230], "#9c3b2b")}{roof("barnr", [-2150, 120, -1420], 165, 245, 60, "#b8bcbd")}
      {box("house", [-1960, 35, -1130], [110, 70, 120], "#f0e8d8")}{roof("houser", [-1960, 95, -1130], 130, 140, 50, "#5a4a44")}
      <Cyl a={[-2280, GROUND, -1230]} b={[-2280, GROUND + 150, -1230]} r={34} m={std("silo", { color: "#cfd3d3", roughness: 0.5 })} />
    </group>
  );
};

/** the still camera with a long reach, and the kit's small sky put away (this place is wider than it) */
export const LongCam: React.FC<{ pose: Pose; far: number }> = ({ pose, far }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera, scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    camera.position.set(...pose.pos); camera.up.set(0, 1, 0); camera.lookAt(...pose.look);
    camera.fov = pose.fov; camera.near = 1; camera.far = far; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    scene.children.forEach((o) => { if (o.userData.sky) o.visible = false; });
  });
  return null;
};

export const LineScene: React.FC = () => {
  const g = useMemo(() => ({
    wire: strands(16, 0.121, 0.0225, -26, 9, 3.4, 1), armor: strands(14, 0.187, 0.04, CLAMP_X - 7.5, CLAMP_X + 7.5, 5, -1, 6, 0.25), tower: towerGeo(),
  }), []);
  const next = CLAMP_X - 2600;
  return (
    <group>
      <mesh material={mat("abs31-sky", () => new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, fog: false, toneMapped: false }))}><sphereGeometry args={[11500, 64, 48]} /></mesh>
      <Land />
      <mesh geometry={g.wire} material={M.alu()} castShadow receiveShadow />
      <Cyl a={[-26, 0, 0]} b={[9, 0, 0]} r={0.115} m={M.core()} />
      <mesh geometry={g.armor} material={M.rod()} castShadow receiveShadow />
      <group position={[DAMPER[0], 0, 0]}><Damper /></group>
      <group position={[CLAMP_X, 0, 0]}>
        <Suspension /><InsulatorString yBottom={2.2} /><mesh geometry={g.tower} material={M.galv()} castShadow receiveShadow /><Joints />
        <group position={[0, 0, 2 * BODY]}><Suspension /><InsulatorString yBottom={2.2} /></group>
      </group>
      <FarWire from={[-26, 0, 0]} to={[next, 0, 0]} sag={45} />
      <FarWire from={[260, -14, 2 * BODY]} to={[CLAMP_X, 0, 2 * BODY]} sag={2} /><FarWire from={[CLAMP_X, 0, 2 * BODY]} to={[next, 0, 2 * BODY]} sag={45} />
      <mesh geometry={g.tower} material={M.galv()} position={[next, 0, 0]} />
    </group>
  );
};
